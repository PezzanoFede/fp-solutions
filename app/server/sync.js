// Cloud personale: rapporti e impostazioni di ogni account (codice d'accesso),
// per averli uguali su telefono, PC e tablet.
// Archivio: D1 (binding DB) se c'è, altrimenti KV (binding DATI).
// Ogni voce: chiave ('r:<numero>' per un rapporto, 's:<nome>' per un'impostazione),
// t = ora della modifica sul dispositivo (vince la più recente),
// u = ora in cui il server l'ha ricevuta (per scaricare solo le novità),
// uid = identità del rapporto (due rapporti diversi con lo stesso numero non si sovrascrivono),
// valore = JSON, oppure null se la voce è stata eliminata.

const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const MAXV_D1 = 1900000; // una voce: al massimo ~1,9 MB con D1
const MAXV_KV = 8000000; // e ~8 MB con KV (un modulo caricato può essere grande)
const MAXN = 400;     // voci per richiesta

async function contoDi(codice) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fp-conto:' + codice));
  return [...new Uint8Array(h)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

let tabellaPronta = false;
async function d1Pronto(db) {
  if (tabellaPronta) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS dati (conto TEXT NOT NULL, chiave TEXT NOT NULL, t INTEGER NOT NULL, u INTEGER NOT NULL, uid TEXT, valore TEXT, PRIMARY KEY (conto, chiave))'),
    db.prepare('CREATE INDEX IF NOT EXISTS dati_u ON dati (conto, u)'),
  ]);
  tabellaPronta = true;
}

// ---- archivio D1 ----
const D1 = {
  async leggi(env, conto, dal) {
    await d1Pronto(env.DB);
    const r = await env.DB.prepare('SELECT chiave, t, u, valore FROM dati WHERE conto = ? AND u > ? ORDER BY u').bind(conto, dal).all();
    return r.results || [];
  },
  async attuali(env, conto, chiavi) {
    await d1Pronto(env.DB);
    const out = {};
    for (let i = 0; i < chiavi.length; i += 80) {
      const part = chiavi.slice(i, i + 80);
      const r = await env.DB.prepare(`SELECT chiave, t, uid, valore IS NULL AS via FROM dati WHERE conto = ? AND chiave IN (${part.map(() => '?').join(',')})`).bind(conto, ...part).all();
      for (const x of r.results || []) out[x.chiave] = x;
    }
    return out;
  },
  async scrivi(env, conto, voci) {
    const st = env.DB.prepare('INSERT INTO dati (conto, chiave, t, u, uid, valore) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (conto, chiave) DO UPDATE SET t = excluded.t, u = excluded.u, uid = excluded.uid, valore = excluded.valore WHERE excluded.t >= dati.t');
    for (let i = 0; i < voci.length; i += 50) await env.DB.batch(voci.slice(i, i + 50).map((v) => st.bind(conto, v.chiave, v.t, v.u, v.uid || null, v.valore)));
  },
};

// ---- archivio KV (riserva) ----
const KV = {
  async indice(env, conto) { return (await env.DATI.get('x:' + conto, 'json')) || {}; },
  async leggi(env, conto, dal) {
    const ix = await KV.indice(env, conto), out = [];
    const ch = Object.keys(ix).filter((k) => ix[k][1] > dal).sort((a, b) => ix[a][1] - ix[b][1]);
    for (let i = 0; i < ch.length; i += 20) {
      const part = ch.slice(i, i + 20);
      const vals = await Promise.all(part.map((k) => (ix[k][3] ? null : env.DATI.get('d:' + conto + ':' + k))));
      part.forEach((k, j) => out.push({ chiave: k, t: ix[k][0], u: ix[k][1], valore: vals[j] }));
    }
    return out;
  },
  async attuali(env, conto, chiavi) {
    const ix = await KV.indice(env, conto), out = {};
    for (const k of chiavi) if (ix[k]) out[k] = { chiave: k, t: ix[k][0], uid: ix[k][2], via: ix[k][3] ? 1 : 0 };
    return out;
  },
  async scrivi(env, conto, voci) {
    const ix = await KV.indice(env, conto);
    for (const v of voci) {
      if (v.valore == null) await env.DATI.delete('d:' + conto + ':' + v.chiave); else await env.DATI.put('d:' + conto + ':' + v.chiave, v.valore);
      ix[v.chiave] = [v.t, v.u, v.uid || null, v.valore == null ? 1 : 0];
    }
    await env.DATI.put('x:' + conto, JSON.stringify(ix));
  },
};

export async function sync(req, env, piano, codice) {
  if (!piano) return J({ errore: 'accesso' }, 401);
  const A = env.DB ? D1 : env.DATI ? KV : null;
  if (!A) return J({ errore: 'non_attivo' }, 503);
  const conto = await contoDi(codice), ora = Date.now();
  try {
    if (req.method === 'GET') {
      const dal = Math.max(0, parseInt(new URL(req.url).searchParams.get('dal') || '0', 10) || 0);
      const voci = await A.leggi(env, conto, dal);
      return J({ ok: true, conto, ora, voci });
    }
    if (req.method !== 'POST') return J({ errore: 'metodo' }, 405);
    const body = await req.json().catch(() => null);
    const arr = body && Array.isArray(body.voci) ? body.voci.slice(0, MAXN) : null;
    if (!arr) return J({ errore: 'dati' }, 400);
    const pulite = [];
    for (const v of arr) {
      const chiave = String(v && v.chiave || '');
      if (!/^[rs]:[^\s]{1,80}$/.test(chiave)) continue;
      const valore = v.valore == null ? null : String(v.valore);
      if (valore && valore.length > (A === D1 ? MAXV_D1 : MAXV_KV)) continue;
      const t = Math.min(ora + 60000, Math.max(1, Number(v.t) || 1));
      pulite.push({ chiave, t, u: ora, uid: v.uid ? String(v.uid).slice(0, 80) : null, valore });
    }
    const att = await A.attuali(env, conto, pulite.map((v) => v.chiave));
    const ok = [], occupati = [], vecchie = [];
    for (const v of pulite) {
      const a = att[v.chiave];
      // stesso numero ma rapporto diverso (creato su un altro dispositivo): non sovrascrivere
      if (a && !a.via && v.chiave.startsWith('r:') && v.valore != null && a.uid && v.uid && a.uid !== v.uid) { occupati.push(v.chiave); continue; }
      if (a && a.t > v.t) { vecchie.push(v.chiave); continue; }
      ok.push(v);
    }
    if (ok.length) await A.scrivi(env, conto, ok);
    return J({ ok: true, conto, ora, salvate: ok.map((v) => v.chiave), occupati, vecchie });
  } catch (e) {
    return J({ errore: 'archivio', dettaglio: String(e && e.message || e).slice(0, 200) }, 500);
  }
}
