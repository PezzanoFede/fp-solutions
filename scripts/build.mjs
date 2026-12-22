// Costruisce dist/app (app clienti) e dist/site (sito di vendita) dai sorgenti.
// Uso: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'app/src');
const OUT = join(ROOT, 'dist/app');
const SITE_OUT = join(ROOT, 'dist/site');

// Piani: nome mostrato e documenti al mese (0 = illimitati).
export const PIANI = {
  free: { nome: 'Free', limite: 10 },
  pro: { nome: 'Pro', limite: 50 },
  ultra: { nome: 'Ultra', limite: 0 },
};

const leggi = p => readFileSync(p, 'utf8');

// Inserisce nel modello HTML i file CSS e JS indicati con data-src.
function componi() {
  let html = leggi(join(SRC, 'index.html'));
  html = html.replace(/<style([^>]*?) data-src="([^"]+)"><\/style>/g, (_, attrs, f) => `<style${attrs}>${leggi(join(SRC, f))}</style>`);
  html = html.replace('<script data-src="js/*.js"></script>', () => {
    const dir = join(SRC, 'js');
    const js = readdirSync(dir).filter(f => f.endsWith('.js')).sort().map(f => leggi(join(dir, f))).join('');
    return `<script>${js}</script>`;
  });
  return html;
}

rmSync(join(ROOT, 'dist'), { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const base = componi();
const manifest = leggi(join(SRC, 'manifest.webmanifest'));
const pagine = {};
for (const [id, p] of Object.entries(PIANI)) {
  pagine[id] = base.replace('__FP_PLAN__', `{nome:"${p.nome}",limite:${p.limite}}`);
}
// Versione = impronta dei contenuti: l'app la usa per aggiornarsi da sola.
const ver = createHash('sha256').update(JSON.stringify(pagine)).update(leggi(join(SRC, 'accesso.html'))).digest('hex').slice(0, 12);
for (const [id, html] of Object.entries(pagine)) {
  mkdirSync(join(OUT, id), { recursive: true });
  writeFileSync(join(OUT, id, 'index.html'), html.replaceAll('__FP_VER__', ver));
  writeFileSync(join(OUT, id, 'manifest.webmanifest'), manifest.replaceAll('/pro/', `/${id}/`));
}
writeFileSync(join(OUT, 'index.html'), leggi(join(SRC, 'accesso.html')));
writeFileSync(join(OUT, 'versione.json'), JSON.stringify({ v: ver }));
cpSync(join(ROOT, 'app/public'), OUT, { recursive: true });

// Server (controllo accessi, cloud, scansione, modelli) in un unico _worker.js.
await build({
  entryPoints: [join(ROOT, 'app/worker/_worker.js')],
  bundle: true, format: 'esm', platform: 'browser', conditions: ['worker', 'browser'],
  minify: true, outfile: join(OUT, '_worker.js'), logLevel: 'warning',
});

// Sito di vendita: file statici così come sono.
if (existsSync(join(ROOT, 'site'))) cpSync(join(ROOT, 'site'), SITE_OUT, { recursive: true });

console.log('Fatto. Versione', ver, '→ dist/app e dist/site');
