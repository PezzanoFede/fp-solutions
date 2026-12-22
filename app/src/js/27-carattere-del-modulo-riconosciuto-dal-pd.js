/* ---------- carattere del modulo riconosciuto dal PDF ---------- */
const FAMF={sans:'"FPF sans",Arial,Helvetica,sans-serif',calibri:'"FPF calibri",Calibri,Carlito,sans-serif',serif:'"FPF serif","Times New Roman",Times,serif',cambria:'"FPF cambria",Cambria,Caladea,serif',mono:'"FPF mono","Courier New",monospace',dejavu:'"FPF dejavu","DejaVu Sans",Verdana,sans-serif'};
const XLSF={sans:'Arial',calibri:'Calibri',serif:'Times New Roman',cambria:'Cambria',mono:'Courier New',dejavu:'Verdana'};
function fontDaNome(nm){const raw=String(nm||'').replace(/^[A-Z]{6}\+/,'');const n=raw.toLowerCase().replace(/[-_ ,.]/g,'').replace(/(bold|italic|oblique|regular|semibold|light|medium|black|condensed|narrow|mt|ps|std|pro)+$/g,'');if(!n)return'';
 if(/calibri|carlito/.test(n))return'calibri';if(/cambria|caladea/.test(n))return'cambria';if(/verdana|dejavusans|tahoma|bitstreamvera/.test(n))return'dejavu';if(/courier|mono|cousine|consolas/.test(n))return'mono';
 if(/times|liberationserif|tinos|nimbusrom|georgia|garamond|bookantiqua|palatino|serif$/.test(n))return'serif';if(/arial|helvetica|arimo|liberationsans|nimbussans|freesans/.test(n))return'sans';
 const fam=raw.replace(/[-,].*$/,'').replace(/(Bold|Italic|Regular|MT|PS)+$/,'').replace(/([a-z])([A-Z])/g,'$1 $2').trim();return fam&&/^[\w ]{2,40}$/.test(fam)?'sys:'+fam:''}
function fontIdDi(k){const f=SET['mod'+k+'Font'];if(f)return f;const P=SET['mod'+k+'Parole'];return P&&P.font&&P.src===String(SET['mod'+k]||'').length?P.font:''}
const famCss=id=>id.startsWith('sys:')?`"${id.slice(4)}","FPF sans",Arial,sans-serif`:FAMF[id]||'';
