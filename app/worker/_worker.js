// Controllo accessi FedericoPezzanoInnovations: ogni cliente entra con un codice salvato nella lista CODICI (KV).
// Chiave = codice (maiuscolo), valore = piano: free, pro o ultra.
import { scansiona, impara } from '../server/scansiona.js';
import { modello } from '../server/modello.js';
import { sync } from '../server/sync.js';
const PIANI = ['free', 'pro', 'ultra'];
const COOKIE = 'fp_codice';

function leggiCookie(req) {
  const m = (req.headers.get('Cookie') || '').match(/(?:^|;\s*)fp_codice=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}
function pulisci(c) { return String(c || '').trim().toUpperCase().replace(/\s+/g, ''); }
async function pianoDi(env, codice) {
  if (!codice || codice.length < 6 || codice.length > 64) return null;
  let v = await env.CODICI.get(codice);
  if (!v) return null;
  v = v.trim();
  if (v.startsWith('{')) { try { v = JSON.parse(v).piano; } catch { return null; } }
  v = String(v).toLowerCase().trim();
  return PIANI.includes(v) ? v : null;
}
function vai(url, cookie) {
  const h = new Headers({ Location: url, 'Cache-Control': 'no-store' });
  if (cookie !== undefined) h.append('Set-Cookie', cookie);
  return new Response(null, { status: 303, headers: h });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;

    if (p === '/entra' && req.method === 'POST') {
      const f = await req.formData().catch(() => null);
      const codice = pulisci(f && f.get('codice'));
      const piano = await pianoDi(env, codice);
      if (!piano) { await new Promise(r => setTimeout(r, 800)); return vai('/?errore=1'); }
      return vai('/' + piano + '/', `${COOKIE}=${encodeURIComponent(codice)}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
    }
    if (p === '/api/account') {
      const codice = leggiCookie(req), piano = await pianoDi(env, codice);
      if (!piano) return new Response('{}', { status: 401, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
      const m = codice.length > 6 ? codice.slice(0, 4) + '•'.repeat(codice.length - 6) + codice.slice(-2) : codice;
      return new Response(JSON.stringify({ piano, codice: m }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
    if (p === '/api/sync') {
      const codice = leggiCookie(req);
      return sync(req, env, await pianoDi(env, codice), codice);
    }
    if (p === '/api/modello' && req.method === 'POST') {
      const codice = leggiCookie(req);
      return modello(req, env, await pianoDi(env, codice), codice);
    }
    if (p === '/api/impara' && req.method === 'POST') {
      return impara(req, env, await pianoDi(env, leggiCookie(req)));
    }
    if (p === '/api/scansiona' && req.method === 'POST') {
      const codice = leggiCookie(req);
      return scansiona(req, env, await pianoDi(env, codice), codice);
    }
    if (p === '/esci') return vai('/', `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);

    const seg = p.split('/')[1];
    const protetta = PIANI.includes(seg) && !p.endsWith('.webmanifest');
    if (p === '/' || p === '/index.html' || protetta) {
      const piano = await pianoDi(env, leggiCookie(req));
      if (p === '/' || p === '/index.html') {
        if (piano) return vai('/' + piano + '/');
      } else {
        if (!piano) return vai('/', `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
        if (seg !== piano) return vai('/' + piano + '/');
        const r = await env.ASSETS.fetch(req);
        const out = new Response(r.body, r);
        out.headers.set('Cache-Control', 'no-store');
        return out;
      }
    }
    return env.ASSETS.fetch(req);
  }
};
