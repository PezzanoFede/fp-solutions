// "Scansiona rapporto": legge la foto di un bollettino cartaceo con Claude e restituisce i dati
// per compilare la prima scheda del rapporto. Solo per i piani Pro e Ultra.
import Anthropic from '@anthropic-ai/sdk';

const LIMITI = { pro: 50, ultra: 200 }; // scansioni al mese per codice
const MAX_B64 = 7_000_000;              // ~5 MB di immagine
const RIGHE = ['spec', 'semp1', 'semp2', 'km', 'sponda', 'gru', 'mac3', 'solare', 'vuoto', 'serp', 'add', 'nol5'];

const str = (d) => ({ type: 'string', description: d });
const RIGA = {
  type: 'object', additionalProperties: false, required: ['nome', 'giorni', 'totale'],
  properties: {
    nome: str("Nome dell'operaio o della voce, se scritto; altrimenti stringa vuota"),
    giorni: { type: 'array', items: { type: 'string' }, description: 'Sei valori, da lunedì a sabato: ore (o km, o giorni) di ogni giorno; stringa vuota se il giorno è vuoto' },
    totale: str('Totale della riga se è scritto solo il totale e non i giorni; altrimenti stringa vuota'),
  },
};
const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['leggibile', 'data', 'giorni_mese', 'cliente', 'luogo', 'cap', 'via', 'righe', 'materiali', 'lavoro'],
  properties: {
    leggibile: { type: 'boolean', description: 'false se la foto non è un bollettino di lavoro o è illeggibile' },
    data: str('Data del bollettino in formato AAAA-MM-GG, o stringa vuota'),
    giorni_mese: { type: 'array', items: { type: 'string' }, description: "Sei valori: il numero del giorno del mese scritto sopra le colonne da lunedì a sabato; stringa vuota se non c'è" },
    cliente: str('Cliente / committente'),
    luogo: str('Località del cantiere'),
    cap: str('CAP'),
    via: str('Via e numero civico'),
    righe: {
      type: 'object', additionalProperties: false, required: RIGHE,
      properties: Object.fromEntries(RIGHE.map((id) => [id, RIGA])),
    },
    materiali: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['descrizione', 'unita', 'quantita', 'prezzo'],
        properties: { descrizione: str('Descrizione del materiale'), unita: str('Unità, es. pz, m, kg; "pz" se non indicata'), quantita: str('Quantità'), prezzo: str('Prezzo unitario se scritto, altrimenti stringa vuota') },
      },
    },
    lavoro: str('Testo del lavoro eseguito, così come è scritto'),
  },
};

const SYSTEM = `Sei un esperto nel leggere bollettini di lavoro (rapporti di lavoro) di ditte di impianti in Svizzera italiana e in Italia: idraulica, riscaldamento, termopompe, sanitari. Il foglio è quasi sempre un modulo prestampato compilato A MANO, fotografato con il telefono in cantiere: può essere storto, ruotato, in ombra, piegato o con macchie.

Com'è fatto di solito il modulo:
- In alto: numero del bollettino (spesso stampato), cliente/committente, luogo, CAP, via, data.
- Una tabella "MANO D'OPERA" con una riga per l'operaio specializzato, una o due righe per gli operai semplici (aiuto), una per la trasferta in km; le colonne sono i giorni della settimana Lun Mar Mer Gio Ven Sab, a volte con il numero del giorno del mese scritto sopra, poi Totale, Tariffa, Importo.
- "MACCHINARI": furgone con sponda idraulica, furgone con gru, eventuale voce libera (ore per giorno).
- "MATERIALE A NOLEGGIO": pompa solare, pompa vuoto, pompa per serpentine, addolcitore portatile, eventuale voce libera.
- Una tabella di materiale di consumo: descrizione, unità, quantità, prezzo.
- Un riquadro "Lavoro eseguito" con testo libero, e la firma.

Come leggere:
1. Prima osserva tutto il foglio e individua le sezioni e le colonne dei giorni; poi leggi riga per riga, seguendo la riga con lo sguardo fino alla colonna giusta (non spostare i valori di una colonna).
2. Le cifre scritte a mano si confondono facilmente: 1 e 7, 4 e 9, 5 e 6, 0 e 6, 3 e 8. Usa il contesto: le ore di un giorno sono di solito tra 0.5 e 12; il totale della riga, se scritto, deve corrispondere alla somma dei giorni: se non torna, rileggi le cifre.
3. "½" o "1/2" = .5 (es. "7½" = "7.5"); "h", "ore", "km" non vanno copiati; un trattino, una barra o una casella vuota = stringa vuota.
4. I nomi degli operai, se scritti all'inizio della riga, vanno in "nome".
5. La data va in formato AAAA-MM-GG; i giorni sono scritti all'europea (giorno/mese/anno). Se manca l'anno, usa quello di oggi.
6. Per il testo del lavoro eseguito e per le descrizioni dei materiali, trascrivi in italiano corretto le parole che riconosci (anche se scritte in modo abbreviato o con errori), senza aggiungere informazioni.
7. Copia solo quello che c'è sul foglio: se un campo manca o è davvero illeggibile, lascia la stringa vuota. Non inventare.
8. Metti "leggibile" a false solo se la foto non è un bollettino di lavoro o se non si legge quasi nulla. Se si legge anche solo una parte, compila quella e lascia vuoto il resto.`;

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function scansiona(req, env, piano, codice) {
  if (!piano) return json({ errore: 'accesso' }, 401);
  if (!LIMITI[piano]) return json({ errore: 'piano' }, 403);
  if (!env.ANTHROPIC_API_KEY && !env.AI) return json({ errore: 'non_attivo' }, 503);

  const body = await req.json().catch(() => null);
  const img = body && typeof body.img === 'string' ? body.img : '';
  const tipo = body && ['image/jpeg', 'image/png', 'image/webp'].includes(body.tipo) ? body.tipo : 'image/jpeg';
  if (!img || img.length > MAX_B64 || !/^[A-Za-z0-9+/=]+$/.test(img.slice(0, 200))) return json({ errore: 'immagine' }, 400);
  const etichette = body.etichette && typeof body.etichette === 'object' ? body.etichette : {};
  const oggi = /^\d{4}-\d{2}-\d{2}$/.test(body.oggi || '') ? body.oggi : new Date().toISOString().slice(0, 10);

  // conteggio mensile per codice
  const mese = new Date().toISOString().slice(0, 7);
  const chiave = `scan:${codice}:${mese}`;
  const usate = env.SCAN ? parseInt(await env.SCAN.get(chiave) || '0', 10) : 0;
  if (usate >= LIMITI[piano]) return json({ errore: 'limite', usate, limite: LIMITI[piano] }, 429);

  const righe = RIGHE.map((id) => `${id} = ${String(etichette[id] || '(voce libera, se presente)').slice(0, 60)}`).join('\n');
  const globale = env.SCAN ? await env.SCAN.get('impara:globale', 'json').catch(() => null) : null;
  const testoUtente = `Oggi è il ${oggi}.\nRighe della griglia nell'app (codice = nome sul foglio):\n${righe}` + testoMemoria(body.memoria, globale);
  let dati, motore;
  if (env.ANTHROPIC_API_KEY) {
    const r = await conClaude(env, img, tipo, testoUtente);
    if (r.errore) return json(r.errore, r.stato);
    dati = r.dati; motore = 'claude';
  } else {
    const r = await conWorkersAI(env, img, tipo, testoUtente);
    if (r.errore) return json(r.errore, r.stato);
    dati = r.dati; motore = 'cloudflare';
  }
  dati = normalizza(dati);
  if (!dati.leggibile) return json({ errore: 'illeggibile' }, 422);

  if (env.SCAN) await env.SCAN.put(chiave, String(usate + 1), { expirationTtl: 60 * 60 * 24 * 40 });
  return json({ ok: true, dati, motore, usate: usate + 1, limite: LIMITI[piano] });
}

async function conClaude(env, img, tipo, testoUtente) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 1, timeout: 90_000 });
  let response;
  try {
    response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'high', format: { type: 'json_schema', schema: SCHEMA } },
      system: SYSTEM,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: tipo, data: img } },
          { type: 'text', text: testoUtente },
        ],
      }],
    });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) return { errore: { errore: 'chiave' }, stato: 503 };
    if (error instanceof Anthropic.RateLimitError) return { errore: { errore: 'occupato' }, stato: 503 };
    if (error instanceof Anthropic.BadRequestError) return { errore: { errore: 'immagine' }, stato: 400 };
    if (error instanceof Anthropic.APIError) return { errore: { errore: 'servizio', stato: error.status }, stato: 502 };
    return { errore: { errore: 'servizio' }, stato: 502 };
  }
  if (response.stop_reason === 'refusal') return { errore: { errore: 'rifiuto' }, stato: 422 };
  if (response.stop_reason === 'max_tokens') return { errore: { errore: 'servizio' }, stato: 502 };
  const testo = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  try { return { dati: JSON.parse(testo) }; } catch { return { errore: { errore: 'servizio' }, stato: 502 }; }
}

// Lettore di riserva, usato finché non c'è la chiave di Claude: Workers AI del conto Cloudflare.
const MODELLI_CF = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/google/gemma-3-12b-it'];
async function conWorkersAI(env, img, tipo, testoUtente) {
  const guida = SYSTEM + `\n\nRispondi SOLO con un oggetto JSON, senza altro testo, con questa struttura:\n{"leggibile":true,"data":"","giorni_mese":["","","","","",""],"cliente":"","luogo":"","cap":"","via":"","righe":{${RIGHE.map((id) => `"${id}":{"nome":"","giorni":["","","","","",""],"totale":""}`).join(',')}},"materiali":[{"descrizione":"","unita":"","quantita":"","prezzo":""}],"lavoro":""}`;
  let ultimo = 'servizio';
  for (const modello of MODELLI_CF) {
    try {
      const out = await env.AI.run(modello, {
        messages: [
          { role: 'system', content: guida },
          { role: 'user', content: [{ type: 'text', text: testoUtente }, { type: 'image_url', image_url: { url: `data:${tipo};base64,${img}` } }] },
        ],
        max_tokens: 4096,
        temperature: 0,
      });
      const r = out && out.response;
      const dati = typeof r === 'object' && r ? r : estraiJSON(String(r || ''));
      if (dati) return { dati };
      ultimo = 'servizio';
    } catch (e) {
      ultimo = 'servizio_cf';
      console.log('Workers AI', modello, String(e && e.message || e).slice(0, 300));
    }
  }
  return { errore: { errore: ultimo }, stato: 502 };
}
function estraiJSON(t) {
  t = t.replace(/```(?:json)?/g, '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; }
}
const S = (v) => (v === null || v === undefined ? '' : String(v)).trim();
function normalizza(d) {
  d = d && typeof d === 'object' ? d : {};
  const sei = (a) => [0, 1, 2, 3, 4, 5].map((i) => S(Array.isArray(a) ? a[i] : ''));
  const righe = {};
  for (const id of RIGHE) { const r = (d.righe && d.righe[id]) || {}; righe[id] = { nome: S(r.nome), giorni: sei(r.giorni), totale: S(r.totale) }; }
  return {
    leggibile: d.leggibile !== false,
    data: S(d.data), giorni_mese: sei(d.giorni_mese), cliente: S(d.cliente), luogo: S(d.luogo), cap: S(d.cap), via: S(d.via), righe,
    materiali: (Array.isArray(d.materiali) ? d.materiali : []).map((m) => ({ descrizione: S(m && m.descrizione), unita: S(m && m.unita), quantita: S(m && m.quantita), prezzo: S(m && m.prezzo) })).filter((m) => m.descrizione),
    lavoro: S(d.lavoro),
  };
}

// ---------- Apprendimento ----------
// Ogni ditta impara dalla propria scrittura: l'app tiene sul telefono le correzioni fatte a mano
// dopo ogni scansione e i nomi già usati, e li manda insieme alla foto. Il server non li salva.
// In più il server tiene statistiche ANONIME (solo coppie di cifre e nomi dei campi, nessun testo)
// comuni a tutte le ditte, così la lettura migliora per tutti con l'uso.
const T = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f`]/g, ' ').trim().slice(0, n);
const lista = (a, max, n) => (Array.isArray(a) ? a : []).map((x) => T(x, n)).filter(Boolean).slice(0, max);
const CAMPI = ['cliente', 'luogo', 'cap', 'via', 'data', 'ore', 'giorno', 'materiale', 'nome'];

function topCifre(o, min, max) {
  return Object.entries(o && typeof o === 'object' ? o : {})
    .filter(([k, v]) => /^\d>\d$/.test(k) && Number(v) >= min)
    .sort((a, b) => b[1] - a[1]).slice(0, max)
    .map(([k, v]) => `letto ${k[0]} ma era ${k[2]} (${Math.round(Number(v))} volte)`);
}

export function testoMemoria(m, g) {
  m = m && typeof m === 'object' ? m : {};
  const parti = [];
  const corr = (Array.isArray(m.correzioni) ? m.correzioni : []).slice(-40)
    .filter((c) => c && CAMPI.includes(c.c) && T(c.l, 60) && T(c.v, 60))
    .map((c) => `${c.c}: "${T(c.l, 60)}" → "${T(c.v, 60)}"`);
  if (corr.length) parti.push('Errori fatti nelle scansioni precedenti e corretti a mano (letto → giusto):\n- ' + corr.join('\n- '));
  const cif = topCifre(m.cifre, 2, 8);
  if (cif.length) parti.push('Cifre che con questa scrittura sono state confuse: ' + cif.join('; ') + '.');
  const cli = lista(m.clienti, 40, 60), luo = lista(m.luoghi, 30, 60), mat = lista(m.materiali, 60, 70), nomi = lista(m.nomi, 20, 40);
  if (cli.length) parti.push('Clienti già noti: ' + cli.join(' | '));
  if (luo.length) parti.push('Località già note: ' + luo.join(' | '));
  if (nomi.length) parti.push('Nomi di operai e voci già usati: ' + nomi.join(' | '));
  if (mat.length) parti.push('Materiali usati di solito: ' + mat.join(' | '));
  let out = '';
  if (parti.length) {
    out += '\n\nMEMORIA DI QUESTA DITTA (imparata dai rapporti precedenti). Usala per risolvere i casi dubbi: ' +
      'se una parola scritta a mano somiglia a un nome noto, usa la grafia del nome noto; se una cifra è incerta, ' +
      'tieni conto delle confusioni già viste. Non copiare però nomi o valori che sul foglio non ci sono.\n' + parti.join('\n');
  }
  const gc = topCifre(g && g.cif, 3, 6);
  const gf = Object.entries((g && g.campi) || {}).filter(([k]) => CAMPI.includes(k)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
  if (gc.length || gf.length) {
    out += '\n\nSTATISTICHE DI TUTTI GLI UTENTI: ' + (gc.length ? 'confusioni di cifre più frequenti: ' + gc.join('; ') + '. ' : '') +
      (gf.length ? 'Campi corretti più spesso dopo la lettura: ' + gf.join(', ') + ': rileggili con più attenzione.' : '');
  }
  return out;
}

// POST /api/impara  { cifre: {"7>1": 2}, campi: {"cliente": 1} }  (solo conteggi, nessun testo)
export async function impara(req, env, piano) {
  if (!piano) return json({ errore: 'accesso' }, 401);
  if (!LIMITI[piano] || !env.SCAN) return json({ ok: true });
  const b = await req.json().catch(() => null) || {};
  const g = await env.SCAN.get('impara:globale', 'json').catch(() => null) || { cif: {}, campi: {}, n: 0, dal: new Date().toISOString().slice(0, 10) };
  let tot = 0;
  for (const [k, v] of Object.entries(b.cifre || {})) {
    const c = Math.min(5, Math.max(0, parseInt(v, 10) || 0));
    if (/^\d>\d$/.test(k) && k[0] !== k[2] && c && tot < 30) { g.cif[k] = (g.cif[k] || 0) + c; tot += c; }
  }
  for (const [k, v] of Object.entries(b.campi || {})) {
    const c = Math.min(5, Math.max(0, parseInt(v, 10) || 0));
    if (CAMPI.includes(k) && c) g.campi[k] = (g.campi[k] || 0) + c;
  }
  g.n = (g.n || 0) + 1; g.agg = new Date().toISOString();
  await env.SCAN.put('impara:globale', JSON.stringify(g));
  return json({ ok: true });
}
