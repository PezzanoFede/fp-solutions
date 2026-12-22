// "Carica modello" (solo Ultra): legge la foto del modulo della ditta (bollettino o fattura)
// e ne descrive la struttura, così l'app lo ridisegna come documento vero e lo compila
// con i dati della sezione "Compila".
import Anthropic from '@anthropic-ai/sdk';

const LIMITE_MESE = 30; // ricostruzioni al mese per codice
const MAX_B64 = 7_000_000;
const RIGHE = ['spec', 'semp1', 'semp2', 'km', 'sponda', 'gru', 'mac3', 'solare', 'vuoto', 'serp', 'add', 'nol5'];

const E = {
  tipo: ['campi', 'tabella_ore', 'tabella_materiali', 'tabella_righe', 'testo', 'totali', 'firme', 'nota'],
  campo: ['num', 'data', 'cliente', 'via', 'cap', 'luogo', 'cap_luogo', 'mese_anno', 'luogo_data', 'destinatario', 'titolo', 'vuoto'],
  colonna: ['voce', 'nome', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'unita', 'totale', 'tariffa', 'importo', 'descrizione', 'quantita', 'prezzo', 'sconto', 'posizione', 'vuota'],
  riga: ['sezione', ...RIGHE, 'auto', 'nessuna'],
  voce: ['totMo', 'totInv', 'totMat', 'ribMo', 'ribInv', 'ribMat', 'manNr', 'netto', 'iva', 'arrotondamento', 'totale', 'lavoro', 'descrizione', 'firma_cliente', 'vuoto'],
};
const str = (d) => ({ type: 'string', description: d });
const ogg = (props) => ({ type: 'object', additionalProperties: false, required: Object.keys(props), properties: props });
const arr = (items, d) => ({ type: 'array', items, description: d });
const SCHEMA = ogg({
  leggibile: { type: 'boolean', description: 'false se la foto non è un modulo (bollettino o fattura) o non si legge' },
  ditta: ogg({ nome: str('Nome della ditta stampato in alto, o stringa vuota'), righe: arr({ type: 'string' }, 'Righe stampate sotto il nome: indirizzo, telefono, email, partita IVA…') }),
  logo: ogg({ presente: { type: 'boolean' }, x: { type: 'number' }, y: { type: 'number' }, w: { type: 'number' }, h: { type: 'number' } }),
  colore: str('Colore principale stampato (titoli, intestazioni), in formato #RRGGBB; #1b3a7a se tutto è nero'),
  carattere: { type: 'string', enum: ['sans', 'serif', 'mono'] },
  titolo: str('Titolo del modulo, es. "RAPPORTO DI LAVORO", o stringa vuota'),
  blocchi: arr(ogg({
    tipo: { type: 'string', enum: E.tipo },
    titolo: str('Intestazione stampata del blocco, o stringa vuota'),
    campi: arr(ogg({ etichetta: str('Etichetta stampata, es. "Cliente:"'), dato: { type: 'string', enum: E.campo }, larghezza: { type: 'integer', description: 'Larghezza su 12 colonne (1-12)' } }), 'Solo per tipo "campi": i campi di una riga, da sinistra a destra'),
    colonne: arr(ogg({ etichetta: str('Testo stampato in testa alla colonna'), dato: { type: 'string', enum: E.colonna } }), 'Solo per le tabelle: colonne da sinistra a destra'),
    righe: arr(ogg({ etichetta: str('Testo stampato nella prima cella della riga'), dato: { type: 'string', enum: E.riga } }), 'Solo per tabella_ore: righe stampate dall\'alto in basso'),
    righe_vuote: { type: 'integer', description: 'Tabelle materiali/righe: quante righe vuote ha il modulo. Testo: quante righe è alto il riquadro' },
    voci: arr(ogg({ etichetta: str('Etichetta stampata'), dato: { type: 'string', enum: E.voce } }), 'Per totali, testo (una voce) e firme'),
    testo: str('Solo per tipo "nota": il testo stampato (condizioni, coordinate bancarie…)'),
  }), 'Blocchi del modulo dall\'alto in basso, escluso l\'intestazione della ditta'),
});

const SYSTEM = `Analizzi la foto del modulo di una ditta di impianti (bollettino di lavoro oppure fattura) e ne descrivi la STRUTTURA STAMPATA, così un'app lo può ridisegnare uguale e compilarlo con i propri dati.

Regole:
1. Descrivi solo ciò che è stampato (etichette, righe, colonne, caselle). Se il modulo è già compilato a mano, ignora la scrittura a mano.
2. Copia le etichette esattamente come sono stampate (maiuscole, abbreviazioni, due punti).
3. Elenca i blocchi dall'alto in basso. Ogni riga di campi affiancati (es. "Cliente ____  Data ____") è un blocco "campi"; usa "larghezza" (su 12) per riprodurre le proporzioni.
4. Collega ogni campo al dato dell'app: num (numero del rapporto/fattura), data, cliente, via, cap, luogo, cap_luogo (CAP e località insieme), mese_anno, luogo_data (es. "Lugano, 3 marzo"), destinatario (blocco indirizzo del cliente in una fattura), titolo (titolo/oggetto della fattura). Se un campo non corrisponde a nessun dato, usa "vuoto".
5. La griglia delle ore è "tabella_ore": colonne con i giorni → lun, mar, mer, gio, ven, sab; colonna del nome della voce → voce; nome operaio → nome; unità; totale (ore totali); tariffa (prezzo unitario); importo. Ogni riga stampata va collegata alla riga dell'app con lo stesso significato (l'elenco è nel messaggio). Le righe di titolo di sezione (es. "MANO D'OPERA:", "INVENTARIO:") hanno dato "sezione". Le righe vuote, dove si scrive a mano il nome dell'operaio o della voce, hanno "auto" (l'app ci mette le voci usate nel rapporto). Le righe stampate senza corrispondenza hanno "nessuna".
6. La tabella dei materiali è "tabella_materiali" (colonne: descrizione, unita, quantita, prezzo, importo). In una fattura la tabella delle posizioni è "tabella_righe" (colonne: posizione, descrizione, unita, quantita, prezzo, sconto, importo). Indica in "righe_vuote" quante righe vuote ha.
7. Riquadri di testo (lavoro eseguito, descrizione): tipo "testo" con una voce (lavoro o descrizione). Totali: tipo "totali" con le voci nell'ordine stampato (totMo = totale mano d'opera, totInv = totale inventario/macchinari/noleggi, totMat = totale materiali, ribMo/ribInv/ribMat = ribassi, manNr = numero manutenzioni, netto = totale senza IVA, iva, arrotondamento, totale = totale IVA inclusa). Firme: tipo "firme" (firma_cliente per il committente, vuoto per le altre). Testo fisso stampato (condizioni, banca): tipo "nota".
8. L'intestazione della ditta (nome, indirizzo, contatti) va in "ditta", non nei blocchi. Se c'è un logo grafico, "logo" ne indica il riquadro in percentuale dell'immagine (x, y, w, h da 0 a 100).
9. Per i campi che nell'elenco hanno una sola voce (es. il colore) scegli il valore più vicino a ciò che vedi. Metti "leggibile" a false solo se la foto non è un modulo.`;

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function modello(req, env, piano, codice) {
  if (!piano) return json({ errore: 'accesso' }, 401);
  if (piano !== 'ultra') return json({ errore: 'piano' }, 403);
  if (!env.ANTHROPIC_API_KEY && !env.AI) return json({ errore: 'non_attivo' }, 503);
  const body = await req.json().catch(() => null) || {};
  const img = typeof body.img === 'string' ? body.img : '';
  const tipo = ['image/jpeg', 'image/png', 'image/webp'].includes(body.tipo) ? body.tipo : 'image/jpeg';
  if (!img || img.length > MAX_B64 || !/^[A-Za-z0-9+/=]+$/.test(img.slice(0, 200))) return json({ errore: 'immagine' }, 400);
  const doc = body.doc === 'Fatt' ? 'fattura' : 'bollettino di lavoro';
  const et = body.etichette && typeof body.etichette === 'object' ? body.etichette : {};

  const chiave = `mod:${codice}:${new Date().toISOString().slice(0, 7)}`;
  const usate = env.SCAN ? parseInt(await env.SCAN.get(chiave) || '0', 10) : 0;
  if (usate >= LIMITE_MESE) return json({ errore: 'limite', limite: LIMITE_MESE }, 429);

  const testo = `Documento: ${doc}.\nRighe dell'app (codice = nome):\n${RIGHE.map((id) => `${id} = ${String(et[id] || 'voce libera').slice(0, 60)}`).join('\n')}`;
  const r = env.ANTHROPIC_API_KEY ? await conClaude(env, img, tipo, testo) : await conWorkersAI(env, img, tipo, testo, body.doc === 'Fatt' ? 'Fatt' : 'Boll', et);
  if (r.errore) return json(r.errore, r.stato);
  const lay = normalizza(r.dati);
  if (!lay.leggibile || !lay.blocchi.length) return json({ errore: 'illeggibile' }, 422);
  if (env.SCAN) await env.SCAN.put(chiave, String(usate + 1), { expirationTtl: 60 * 60 * 24 * 40 });
  return json({ ok: true, layout: lay, motore: env.ANTHROPIC_API_KEY ? 'claude' : 'cloudflare' });
}

async function conClaude(env, img, tipo, testo) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 1, timeout: 110_000 });
  let response;
  try {
    response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'high', format: { type: 'json_schema', schema: SCHEMA } },
      system: SYSTEM,
      messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: tipo, data: img } }, { type: 'text', text: testo }] }],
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
  const t = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  try { return { dati: JSON.parse(t) }; } catch { return { errore: { errore: 'servizio' }, stato: 502 }; }
}

const MODELLI_CF = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/google/gemma-3-12b-it'];
const GUIDA_CF = `Trascrivi il TESTO STAMPATO di questo modulo (bollettino di lavoro o fattura), dall'alto in basso, usando SOLO queste righe:
DITTA: nome della ditta in alto
INDIRIZZO: una riga di indirizzo o contatti della ditta (ripeti per ogni riga)
TITOLO: titolo del modulo
CAMPI: etichetta | etichetta | ...      (etichette stampate affiancate sulla stessa riga, es. CAMPI: Cliente: | Data:)
TABELLA: intestazione colonna 1 | colonna 2 | ...   (le intestazioni delle colonne di una tabella)
RIGA: testo stampato nella prima cella   (una per ogni riga della tabella; se la riga è vuota scrivi RIGA: -)
TESTO: etichetta di un riquadro da scrivere (es. Lavoro eseguito)
TOTALE: etichetta di un totale (una per riga, es. TOTALE: Totale netto)
FIRMA: etichetta della firma
NOTA: testo fisso stampato (condizioni, banca)
COLORE: colore principale del testo stampato in formato #RRGGBB

Regole: copia le parole esattamente come stampate. Ignora la scrittura a mano. Non aggiungere spiegazioni.
Esempio:
DITTA: IMPIANTI ROSSI SAGL
INDIRIZZO: Via del Lago 3 - 6900 Lugano
TITOLO: RAPPORTO DI LAVORO
CAMPI: Cliente: | Data:
CAMPI: Luogo: | CAP: | Via:
TABELLA: Mese | LU | MA | ME | GI | VE | SA | unità | totale ore | a Fr. | importo
RIGA: MANO D'OPERA:
RIGA: Operaio specializzato
RIGA: -
RIGA: MATERIALE DI CONSUMO:
RIGA: -
TOTALE: TOTALE MANO D'OPERA
TOTALE: TOTALE IMPORTO NETTO
TESTO: Lavoro eseguito
FIRMA: Per il committente
COLORE: #1b3a7a`;
async function conWorkersAI(env, img, tipo, testo, doc, et) {
  let ultimo = 'servizio';
  for (const m of MODELLI_CF) {
    try {
      const out = await env.AI.run(m, {
        messages: [{ role: 'system', content: GUIDA_CF }, { role: 'user', content: [{ type: 'text', text: 'Trascrivi questo modulo.' }, { type: 'image_url', image_url: { url: `data:${tipo};base64,${img}` } }] }],
        max_tokens: 2500, temperature: 0,
      });
      const r = out && out.response;
      const t = typeof r === 'string' ? r : (r ? JSON.stringify(r) : '');
      const lay = daTrascrizione(t, doc, et);
      if (lay.blocchi.length >= 2) return { dati: lay, cf: m };
      console.log('Workers AI modello: trascrizione povera', m, t.slice(0, 300));
    } catch (e) { ultimo = 'servizio_cf'; console.log('Workers AI modello', m, String(e && e.message || e).slice(0, 300)); }
  }
  return { errore: { errore: ultimo }, stato: 502 };
}

// ---------- dalle etichette stampate ai dati dell'app (regole) ----------
const low = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const GG_RE = [/^(lu|lun|lunedi|mo|montag)\b/, /^(ma|mar|martedi|di|dienstag)\b/, /^(me|mer|mercoledi|mi|mittwoch)\b/, /^(gi|gio|giovedi|do|donnerstag)\b/, /^(ve|ven|venerdi|fr|freitag)\b/, /^(sa|sab|sabato|samstag)\b/];
const GIORNI = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const giorno = (l) => { const x = low(l).replace(/[.:]/g, ''); for (let i = 0; i < 6; i++) if (GG_RE[i].test(x) && x.length <= 12) return i; return -1; };
export function campoDa(l, doc) {
  const x = low(l).replace(/[:.]+$/, '');
  if (!x) return 'vuoto';
  if ((/^(n|nr|no|num|numero)\b|n°|nº|numero|\bn\.?$|\bnr\.?\b|\bno\.$/.test(x)) && !/manut/.test(x)) return 'num';
  if (/\bdata\b|^data/.test(x)) return /luogo/.test(x) ? 'luogo_data' : 'data';
  if (/spett|egreg|destinat|gentil/.test(x)) return doc === 'Fatt' ? 'destinatario' : 'cliente';
  if (/client|committ|commiss|ditta cliente/.test(x)) return doc === 'Fatt' ? 'destinatario' : 'cliente';
  if (/cap\b.*(luogo|localit|citta)|(luogo|localit|citta).*\bcap\b|npa/.test(x)) return 'cap_luogo';
  if (/^cap\b|^c\.a\.p/.test(x)) return 'cap';
  if (/\bvia\b|indirizz|strada/.test(x)) return 'via';
  if (/luogo|localit|cantiere|comune|citta/.test(x)) return 'luogo';
  if (/mese|anno/.test(x)) return 'mese_anno';
  if (/oggetto|titolo|riferim/.test(x)) return 'titolo';
  return 'vuoto';
}
function colonnaDa(l, i, tab, doc) {
  const x = low(l).replace(/[:]+$/, ''), g = giorno(l);
  if (g >= 0) return GIORNI[g];
  if (/^(pos|n|nr|no)\.?$/.test(x)) return 'posizione';
  if (/sconto|ribass/.test(x)) return 'sconto';
  if (/prezz|tariff|costo/.test(x)) return tab === 'ore' ? 'tariffa' : 'prezzo';
  if (/^(u|un|um|u\.m)\.?$|\bunita\b|^unit$|^unita$/.test(x)) return 'unita';
  if (/quant|q\.?ta|^qt|pezzi|^pz$/.test(x)) return 'quantita';
  if (/tot.*ore|ore tot|^ore$/.test(x)) return 'totale';
  if (/import|totale|^tot|netto/.test(x)) return tab === 'ore' ? (/ore/.test(x) ? 'totale' : (/^tot\.?$/.test(x) ? 'totale' : 'importo')) : 'importo';
  if (/prezz|tariff|^a\b|^a fr|chf|fr\.|eur|€|p\.?\s?unit|costo/.test(x)) return tab === 'ore' ? 'tariffa' : 'prezzo';
  if (/nome|operai/.test(x) && tab === 'ore' && i > 0) return 'nome';
  if (i === 0 || /descr|articol|materia|voce|prestaz|lavor|mese/.test(x)) return tab === 'ore' ? 'voce' : 'descrizione';
  return 'vuota';
}
const PAROLE = { spec: /specializ|capo|montatore|install|tecnico/, semp: /sempl|aiut|manoval|apprend|operaio\b/, km: /\bkm\b|trasfert|chilom|spostam/, sponda: /sponda/, gru: /\bgru\b/, solare: /solar/, vuoto: /vuoto/, serp: /serpent/, add: /addolc/ };
export function rigaDa(l, et, presi) {
  const x = low(l);
  if (!x || /^[-–_.\s]*$/.test(x)) return 'auto';
  if (/[:]\s*$/.test(String(l).trim()) || /^(mano d|manodopera|inventar|macchin|noleg|attrezz|material)/.test(x) && String(l) === String(l).toUpperCase()) return 'sezione';
  const libero = (id) => !presi.has(id);
  for (const [k, re] of Object.entries(PAROLE)) {
    if (!re.test(x)) continue;
    if (k === 'semp') { for (const id of ['semp1', 'semp2']) if (libero(id)) return id; return 'nessuna'; }
    if (k === 'spec' && /sempl/.test(x)) continue;
    return libero(k) ? k : 'nessuna';
  }
  // somiglianza con i nomi delle voci dell'app
  const w = new Set(x.split(/[^a-z0-9]+/).filter((y) => y.length > 2));
  let best = '', bs = 0;
  for (const [id, lab] of Object.entries(et || {})) {
    if (!libero(id)) continue;
    const v = low(lab).split(/[^a-z0-9]+/).filter((y) => y.length > 2);
    const sc = v.filter((y) => w.has(y)).length / Math.max(1, Math.max(v.length, w.size));
    if (sc > bs) { bs = sc; best = id; }
  }
  return bs >= 0.5 ? best : 'nessuna';
}
function voceDa(l, doc) {
  const x = low(l);
  if (/firma/.test(x)) return /client|committ|accett/.test(x) ? 'firma_cliente' : 'vuoto';
  if (/manut/.test(x)) return 'manNr';
  if (/ribass|sconto/.test(x)) return /material/.test(x) ? 'ribMat' : /inventar|macchin|noleg/.test(x) ? 'ribInv' : 'ribMo';
  if (/mano d|manodop|lavoro/.test(x) && /tot/.test(x)) return 'totMo';
  if (/inventar|macchin|noleg|attrezz/.test(x)) return 'totInv';
  if (/material/.test(x)) return 'totMat';
  if (/arrotond/.test(x)) return 'arrotondamento';
  if (/imponib|netto|senza iva|iva escl|esclusa/.test(x)) return 'netto';
  if (/^(iva|i\.v\.a|mwst|tva)\b|^iva/.test(x)) return 'iva';
  if (/tot|da pagare|saldo|complessiv/.test(x)) return doc === 'Fatt' ? 'totale' : 'netto';
  return 'vuoto';
}
export function daTrascrizione(t, doc, et) {
  const lay = { leggibile: true, ditta: { nome: '', righe: [] }, logo: { presente: false, x: 0, y: 0, w: 0, h: 0 }, colore: '#1b3a7a', carattere: 'sans', titolo: '', blocchi: [] };
  const B = (tipo, x) => ({ tipo, titolo: '', campi: [], colonne: [], righe: [], righe_vuote: 0, voci: [], testo: '', ...x });
  let tab = null, ultimo = null, presi = new Set();
  const chiudi = () => { tab = null; };
  for (const raw of String(t || '').replace(/\r/g, '').split('\n')) {
    const m = /^\s*[*#\-•]*\s*([A-Za-zÀ-ú]+)\s*:\s*(.*)$/.exec(raw);
    if (!m) continue;
    const k = low(m[1]), v = m[2].replace(/\*+/g, '').trim();
    const parti = v.split('|').map((x) => x.trim()).filter((x, i, a) => x || a.length > 1);
    if (k === 'ditta') { lay.ditta.nome = v.slice(0, 80); continue; }
    if (k === 'indirizzo') { if (v) lay.ditta.righe.push(v.slice(0, 100)); continue; }
    if (k === 'titolo') { if (!lay.titolo) lay.titolo = v.slice(0, 80); continue; }
    if (k === 'colore') { const c = /#[0-9a-f]{6}/i.exec(v); if (c) lay.colore = c[0]; continue; }
    if (k === 'campi') { chiudi(); const c = parti.filter(Boolean); if (!c.length) continue; const w = Math.max(2, Math.floor(12 / c.length));
      lay.blocchi.push(B('campi', { campi: c.map((e) => ({ etichetta: e.slice(0, 60), dato: campoDa(e, doc), larghezza: w })) })); continue; }
    if (k === 'tabella') {
      const cols = parti; const ore = cols.filter((x) => giorno(x) >= 0).length >= 3;
      const tipo = ore ? 'tabella_ore' : (doc === 'Fatt' ? 'tabella_righe' : 'tabella_materiali');
      tab = B(tipo, { colonne: cols.map((e, i) => ({ etichetta: e.slice(0, 40), dato: colonnaDa(e, i, ore ? 'ore' : 'mat', doc) })) });
      lay.blocchi.push(tab); ultimo = tab; continue; }
    if (k === 'riga') {
      if (!tab) continue;
      if (tab.tipo === 'tabella_ore') {
        const d = rigaDa(v, et, presi);
        if (d === 'sezione' && /consumo|material/.test(low(v)) && !/noleg/.test(low(v))) { // i materiali nella stessa griglia: nuova tabella materiali
          const MAPM = { voce: ['descrizione', 'Descrizione'], unita: ['unita', ''], totale: ['quantita', 'Quantità'], tariffa: ['prezzo', ''], importo: ['importo', ''] };
          tab = B('tabella_materiali', { titolo: v.replace(/:\s*$/, ''), colonne: tab.colonne.filter((c) => MAPM[c.dato]).map((c) => ({ etichetta: MAPM[c.dato][1] || c.etichetta, dato: MAPM[c.dato][0] })), righe_vuote: 0 });
          lay.blocchi.push(tab); continue; }
        if (/^[-–_.\s]*$/.test(v) && tab.righe.length > 25) continue;
        tab.righe.push({ etichetta: d === 'auto' ? '' : v.slice(0, 60), dato: d }); if (RIGHE.includes(d)) presi.add(d);
      } else tab.righe_vuote = Math.min(30, tab.righe_vuote + 1);
      continue; }
    if (k === 'testo') { chiudi(); lay.blocchi.push(B('testo', { voci: [{ etichetta: v.slice(0, 60), dato: doc === 'Fatt' ? 'descrizione' : 'lavoro' }], righe_vuote: 4 })); continue; }
    if (k === 'totale' || k === 'totali') { chiudi(); const vs = parti.filter(Boolean).map((e) => ({ etichetta: e.slice(0, 60), dato: voceDa(e, doc) }));
      const prev = lay.blocchi[lay.blocchi.length - 1]; if (prev && prev.tipo === 'totali') prev.voci.push(...vs); else lay.blocchi.push(B('totali', { voci: vs })); continue; }
    if (k === 'firma') { chiudi(); const prev = lay.blocchi[lay.blocchi.length - 1]; const vs = (parti.filter(Boolean).length ? parti.filter(Boolean) : ['']).map((e) => ({ etichetta: e.slice(0, 60), dato: voceDa('firma ' + e, doc) }));
      if (prev && prev.tipo === 'firme') prev.voci.push(...vs); else lay.blocchi.push(B('firme', { voci: vs })); continue; }
    if (k === 'nota') { chiudi(); if (v) lay.blocchi.push(B('nota', { testo: v.slice(0, 600) })); continue; }
  }
  // tabelle ore senza righe stampate: righe libere
  for (const b of lay.blocchi) if (b.tipo === 'tabella_ore' && !b.righe.length) for (let i = 0; i < 6; i++) b.righe.push({ etichetta: '', dato: 'auto' });
  lay.blocchi = lay.blocchi.filter((b) => b.tipo !== 'tabella_materiali' || b.colonne.some((c) => c.dato === 'descrizione'));
  return lay;
}
function estraiJSON(t) {
  t = t.replace(/```(?:json)?/g, '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; }
}

const T = (v, n = 80) => (v === null || v === undefined ? '' : String(v)).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const en = (v, lista, def) => (lista.includes(v) ? v : def);
const num = (v, a, b, d) => { const x = Number(v); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d; };
const A = (v) => (Array.isArray(v) ? v : []);
export function normalizza(d) {
  d = d && typeof d === 'object' ? d : {};
  const lg = d.logo && typeof d.logo === 'object' ? d.logo : {};
  const blocchi = A(d.blocchi).slice(0, 40).map((b) => {
    b = b && typeof b === 'object' ? b : {};
    return {
      tipo: en(b.tipo, E.tipo, 'nota'),
      titolo: T(b.titolo),
      campi: A(b.campi).slice(0, 8).map((c) => ({ etichetta: T(c && c.etichetta, 60), dato: en(c && c.dato, E.campo, 'vuoto'), larghezza: Math.round(num(c && c.larghezza, 1, 12, 6)) })),
      colonne: A(b.colonne).slice(0, 14).map((c) => ({ etichetta: T(c && c.etichetta, 40), dato: en(c && c.dato, E.colonna, 'vuota') })),
      righe: A(b.righe).slice(0, 30).map((c) => ({ etichetta: T(c && c.etichetta, 60), dato: en(c && c.dato, E.riga, 'nessuna') })),
      righe_vuote: Math.round(num(b.righe_vuote, 0, 30, 0)),
      voci: A(b.voci).slice(0, 14).map((c) => ({ etichetta: T(c && c.etichetta, 60), dato: en(c && c.dato, E.voce, 'vuoto') })),
      testo: T(b.testo, 600),
    };
  }).filter((b) => b.campi.length || b.colonne.length || b.voci.length || b.testo || b.titolo);
  return {
    leggibile: d.leggibile !== false,
    ditta: { nome: T(d.ditta && d.ditta.nome), righe: A(d.ditta && d.ditta.righe).map((x) => T(x, 100)).filter(Boolean).slice(0, 6) },
    logo: { presente: !!lg.presente && num(lg.w, 0, 100, 0) > 1 && num(lg.h, 0, 100, 0) > 1, x: num(lg.x, 0, 100, 0), y: num(lg.y, 0, 100, 0), w: num(lg.w, 0, 100, 0), h: num(lg.h, 0, 100, 0) },
    colore: /^#[0-9a-fA-F]{6}$/.test(d.colore || '') ? d.colore : '#1b3a7a',
    carattere: en(d.carattere, ['sans', 'serif', 'mono'], 'sans'),
    titolo: T(d.titolo),
    blocchi,
  };
}
