# FedericoPezzanoInnovations – Rapporti e fatture

App in abbonamento per installatori: rapporti di lavoro (bollettini), fatture,
firma del cliente, scansione dei bollettini, modelli e cloud personale.

- **App clienti**: https://fpsolutions.pages.dev (progetto Cloudflare Pages `fpsolutions`)
- **Sito di vendita**: https://fpsolutions-sito.pages.dev (progetto `fpsolutions-sito`)

## Struttura

```
app/
  src/
    index.html          pagina dell'app (markup); CSS e JS vengono inseriti dal build
    styles/*.css        stili, inseriti in ordine di numero
    js/*.js             codice dell'app, diviso per funzione e unito in ordine di numero
    accesso.html        pagina d'ingresso con il codice d'accesso
    manifest.webmanifest
  public/               icone, caratteri (font/) e intestazioni HTTP (_headers)
  worker/_worker.js     server: controllo accessi e instradamento delle API
  server/
    sync.js             cloud personale (sincronizzazione dei rapporti)
    scansiona.js        "Scansiona rapporto" (Claude o Workers AI) e apprendimento
    modello.js          lettura dei modelli caricati (piano Ultra)
site/                   sito di vendita (index.html) e prova gratuita (demo.html)
scripts/build.mjs       costruisce dist/app e dist/site
.github/workflows/      pubblicazione automatica su Cloudflare
```

### Come è fatto il codice dell'app

- I file in `app/src/js/` sono **parti di un unico script**: il build li unisce in ordine
  (`00-inizio.js` apre un blocco `{`, `34-avvio.js` lo chiude). Non sono moduli separati:
  variabili e funzioni sono condivise tra i file.
- Molte funzioni vengono estese più avanti riassegnandole, per esempio
  `drawList=(o=>function(){…})(drawList)`. Se cerchi dove cambia un comportamento,
  cerca il nome della funzione in tutti i file.
- I tre piani usano **la stessa pagina**: il build crea `free/`, `pro/` e `ultra/`
  cambiando solo `window.FP_PLAN` (nome e limite di documenti, vedi `PIANI` in
  `scripts/build.mjs`). Le differenze tra i piani sono nel codice, controllando `PLAN.nome`.
- I dati del cliente restano nel browser (`localStorage`: `fp_rapporti`, `fp_impostazioni`)
  e vengono sincronizzati con `/api/sync` (KV `DATI`), una copia per codice d'accesso.
- `window.FP_VER` è l'impronta della versione: l'app controlla `/versione.json` e si
  aggiorna da sola quando cambia.

### Prova gratuita sul sito

`site/demo.html` è una **copia separata** dell'app (senza cloud né codice d'accesso, con la
ditta d'esempio). Quando cambi l'app, porta la stessa modifica anche lì.

## Lavorare in locale

Serve Node.js 22.

```bash
npm install
npm run build      # crea dist/app e dist/site
npm run dev        # app su http://localhost:8788 con archivi KV locali
npm run dev:sito   # sito su http://localhost:8789
```

In locale gli archivi sono vuoti. Per entrare serve un codice nella lista locale:

```bash
npx wrangler kv key put --local --namespace-id CODICI PROVA-ULTRA-1 ultra
```

## Pubblicare

A ogni push su `main` GitHub Actions pubblica app e sito (`.github/workflows/deploy.yml`).
Una volta sola, nel repository su GitHub, vai in **Settings → Secrets and variables →
Actions** e aggiungi:

- `CLOUDFLARE_API_TOKEN`: token Cloudflare con il permesso **Cloudflare Pages: Edit**
- `CLOUDFLARE_ACCOUNT_ID`: l'ID dell'account (si legge nella home di dash.cloudflare.com)

Da computer, con `npx wrangler login`: `npm run deploy` e `npm run deploy:sito`.

## Configurazione su Cloudflare (progetto `fpsolutions`)

Collegamenti già impostati nel pannello (Settings → Bindings); non sono nel codice:

| Nome | Tipo | A cosa serve |
|---|---|---|
| `CODICI` | KV `fp-codici-accesso` | codici dei clienti → piano (`free`, `pro`, `ultra`) |
| `DATI` | KV | cloud personale dei rapporti |
| `SCAN` | KV | contatori delle scansioni e statistiche anonime |
| `AI` | Workers AI | lettura di bollettini e modelli senza chiave Anthropic |
| `ANTHROPIC_API_KEY` | Secret (facoltativo) | lettura con Claude, più precisa |

**Aggiungere un cliente**: nella KV `fp-codici-accesso` crea una voce con chiave = codice in
maiuscolo (es. `ROSSI-7K4P-X9QM`) e valore = `free`, `pro` o `ultra`.
Per togliere l'accesso cancella la voce.

## Librerie esterne

Caricate al momento da cdnjs/jsdelivr: ExcelJS, html2canvas, jsPDF, pdf.js e Tesseract.js.
I caratteri in `app/public/font/` vengono da Liberation, Carlito, Caladea e DejaVu
(licenze libere OFL/simili).
