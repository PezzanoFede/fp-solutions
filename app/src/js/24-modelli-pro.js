/* ---------- modelli Pro ---------- */
const MDL=[['classico','Classico','Il modulo di sempre, con righe spesse'],['moderno','Moderno','Intestazioni su fondo azzurro, bordi arrotondati'],['essenziale','Essenziale','Pulito, solo linee orizzontali sottili'],['griglia','Griglia','Tutte le caselle chiuse, come un foglio tecnico'],['elegante','Elegante','Linee doppie, titolo centrato'],['compatto','Compatto','Righe più basse, tutto più stretto'],['blu','Blu','Fascia blu in alto e intestazioni azzurre'],['zebra','Righe alternate','Righe a strisce grigie, facili da leggere'],['cornice','Cornice','Pagina incorniciata, tabelle con angoli tondi'],['banda','Banda laterale','Striscia blu sul lato sinistro'],['antracite','Antracite','Intestazioni e sezioni su fondo grigio'],['arioso','Arioso','Righe alte e tanto spazio bianco']];
const mdlOk=()=>PLAN.nome==='Pro'||PLAN.nome==='Ultra';
const FMDL=[['f-sinistra','Destinatario a sinistra','Cliente e data sul lato sinistro della pagina'],['f-affiancato','Testata affiancata','Logo a sinistra, cliente a destra sulla stessa riga'],['f-finestra','Busta a finestra','Indirizzo in un riquadro, adatto alle buste con finestra'],['f-titolo','Con titolo FATTURA','Grande scritta FATTURA sopra la tabella'],['f-evidenza','Totale in evidenza','Totale finale in un riquadro azzurro'],['f-righeblu','Righe blu','Righe della tabella sottolineate in blu'],['f-piede','Piè di pagina moderno','Dati della ditta in fondo, allineati a sinistra con linea blu']];
const ALLM=()=>MDL.concat(FMDL);
const mdlCurF=()=>mdlOk()&&ALLM().some(m=>m[0]===SET.stileF)?SET.stileF:mdlCur();

const mdlCur=()=>mdlOk()&&MDL.some(m=>m[0]===SET.stile)?SET.stile:'classico';
const mdlCls=id=>id.startsWith('f-')?'fmdl-'+id.slice(2):'mdl-'+id;
function mdlApplica(el){if(!el)return;ALLM().forEach(m=>el.classList.remove(mdlCls(m[0])));if(el.classList.contains('tplmode')||el.classList.contains('laymode'))return;const c=el.id==='sheet'?mdlCurF():mdlCur();if(c!=='classico')el.classList.add(mdlCls(c))}
{const _p=drawPaper;drawPaper=function(){_p.apply(this,arguments);mdlApplica($('paper'))};
 const _s=drawSheet;drawSheet=function(){_s.apply(this,arguments);mdlApplica($('sheet'))}}
document.body.insertAdjacentHTML('beforeend','<dialog id="dlgMdl" class="pop" aria-labelledby="mdlTit"><div class="pophead"><b id="mdlTit">Scegli il modello</b><button type="button" data-mdx="close" aria-label="Chiudi"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="popbody" id="mdlBody"></div></dialog>');
document.querySelectorAll('[data-mod]').forEach(b=>{const n=document.createElement('button');n.className='zb';n.dataset.mdl=b.dataset.mod;n.textContent='Modelli';b.before(n)});
let mdlK='Boll';
function drawMdl(){const src=$(mdlK==='Boll'?'paper':'sheet');const W=mdlK==='Boll'?960:794,sc=(140/W);
 const tpl=src&&(src.classList.contains('tplmode')||src.classList.contains('laymode'));
 const base=src?src.cloneNode(true):null;if(base){base.removeAttribute('id');base.querySelectorAll('[contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));base.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));['tplmode','laymode'].forEach(c=>base.classList.remove(c))}
 const LK='<div class="lk"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg></div>';
 $('mdlBody').innerHTML=`<p class="mut" style="margin:0 0 6px">${mdlOk()?(mdlK==='Fatt'?'Il modello scelto qui vale solo per la fattura. In fondo trovi i modelli pensati apposta per la fattura.':'Il modello vale per il bollettino e, se non ne scegli uno a parte, anche per la fattura. Lo puoi cambiare quando vuoi: i dati restano uguali.'):'I modelli sono inclusi nei piani <b>Pro</b> e <b>Ultra</b>. Con il piano Free usi il modello Classico.'}</p>${tpl?'<p class="mut" style="margin:0 0 6px">Ora stai usando il tuo modulo caricato: il modello scelto qui si vede quando torni al modulo standard.</p>':''}
 ${(()=>{const cur=mdlK==='Fatt'?mdlCurF():mdlCur(),card=([id,nm,ds])=>{const on=cur===id,lock=!mdlOk()&&id!=='classico';return`<button type="button" class="mdlc${on?' on':''}" data-mdi="${id}"><div class="th" data-th="${id}"></div>${lock?LK:''}${on?'<span class="tag">In uso</span>':''}<b>${nm}</b><small>${ds}</small></button>`};return`<div class="mdlgrid">${MDL.map(card).join('')}</div>`+(mdlK==='Fatt'?`<p style="margin:18px 0 4px;font-weight:700">Solo per la fattura</p><div class="mdlgrid">${FMDL.map(card).join('')}</div>`:'')})()}
 <div class="modbtns">${mdlOk()?'':'<button type="button" class="pri" data-mdx="up">Passa a Pro</button>'}<button type="button" data-mdx="close">Chiudi</button></div>`;
 if(base)$('mdlBody').querySelectorAll('[data-th]').forEach(t=>{const c=base.cloneNode(true);ALLM().forEach(m=>c.classList.remove(mdlCls(m[0])));if(t.dataset.th!=='classico')c.classList.add(mdlCls(t.dataset.th));c.style.width=W+'px';c.style.transform='scale('+sc+')';t.appendChild(c)})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mdl]');if(!b)return;mdlK=b.dataset.mdl;drawMdl();$('dlgMdl').showModal()});
$('dlgMdl').addEventListener('click',e=>{const D=$('dlgMdl');if(e.target===D){D.close();return}
 const x=e.target.closest('[data-mdx]');if(x){if(x.dataset.mdx==='close')D.close();else{D.close();try{window.top.document.getElementById('prezzi').scrollIntoView({behavior:'smooth'})}catch{say('Per passare a Pro contatta FedericoPezzanoInnovations: i tuoi rapporti restano gli stessi.')}}return}
 const c=e.target.closest('[data-mdi]');if(!c)return;const id=c.dataset.mdi;
 if(!mdlOk()&&id!=='classico'){say('Questo modello è incluso nei piani Pro e Ultra.');return}
 if(mdlK==='Fatt')SET.stileF=id;else SET.stile=id;lsSet(LSS,SET);if(S){drawPaper();drawSheet();requestAnimationFrame(fit)}drawMdl();say('Modello «'+ALLM().find(m=>m[0]===id)[1]+'» applicato'+(mdlK==='Fatt'?' alla fattura.':'.'))});
/* ---------- carica modello: legge le scritte stampate del modulo e mette ogni dato nella sua casella ---------- */
let OCRP=null;
function caricaOCR(){if(window.Tesseract)return Promise.resolve();if(OCRP)return OCRP;
 OCRP=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';s.onload=()=>ok();s.onerror=()=>{OCRP=null;ko(new Error('ocr'))};document.head.appendChild(s)});return OCRP}
// foto pulita per la lettura: bianco e nero, più grande, senza le righe del modulo
function pulisciOCR(im){const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,s=Math.max(1,Math.min(2.5,2200/iw)),W=Math.round(iw*s),H=Math.round(ih*s);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.imageSmoothingQuality='high';x.drawImage(im,0,0,W,H);
 const d=x.getImageData(0,0,W,H),px=d.data,G=new Float32Array(W*H);for(let i=0,j=0;j<W*H;i+=4,j++)G[j]=(px[i]*299+px[i+1]*587+px[i+2]*114)/1000;
 const I=new Float64Array((W+1)*(H+1));for(let y=0;y<H;y++){let r=0;for(let a=0;a<W;a++){r+=G[y*W+a];I[(y+1)*(W+1)+a+1]=I[y*(W+1)+a+1]+r}}
 const R=Math.max(10,Math.round(W/90)),B=new Uint8Array(W*H);
 for(let y=0;y<H;y++){const ya=Math.max(0,y-R),yb=Math.min(H,y+R+1);for(let a=0;a<W;a++){const xa=Math.max(0,a-R),xb=Math.min(W,a+R+1);
  const m=(I[yb*(W+1)+xb]-I[ya*(W+1)+xb]-I[yb*(W+1)+xa]+I[ya*(W+1)+xa])/((yb-ya)*(xb-xa)),l=G[y*W+a];B[y*W+a]=(l<m*0.82&&l<225)||l<60?1:0}}
 const L=Math.round(W*0.04),K=new Uint8Array(W*H);
 for(let y=0;y<H;y++){let s0=-1;for(let a=0;a<=W;a++){const on=a<W&&B[y*W+a];if(on&&s0<0)s0=a;if(!on&&s0>=0){if(a-s0>=L)for(let q=s0;q<a;q++)K[y*W+q]=1;s0=-1}}}
 for(let a=0;a<W;a++){let s0=-1;for(let y=0;y<=H;y++){const on=y<H&&B[y*W+a];if(on&&s0<0)s0=y;if(!on&&s0>=0){if(y-s0>=L)for(let q=s0;q<y;q++)K[q*W+a]=1;s0=-1}}}
 for(let y=0;y<H;y++)for(let a=0;a<W;a++){let k=0;for(let dy=-2;dy<=2&&!k;dy++){const yy=y+dy;if(yy<0||yy>=H)continue;for(let dx=-2;dx<=2;dx++){const xx=a+dx;if(xx>=0&&xx<W&&K[yy*W+xx]){k=1;break}}}
  const v=B[y*W+a]&&!k?0:255,j=(y*W+a)*4;px[j]=px[j+1]=px[j+2]=v;px[j+3]=255}
 x.putImageData(d,0,0);return{cv,s}}
const nTxt=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9°%€]/g,'');
async function leggiScritte(im,gW,prog){await caricaOCR();const{cv,s}=pulisciOCR(im),f=gW/((im.naturalWidth||im.width)*s);
 const w=await Tesseract.createWorker('ita',1,{logger:m=>{if(prog&&m.status==='recognizing text')prog(m.progress)}});
 try{const{data}=await w.recognize(cv,{},{blocks:true});const out=[];let li=0;
  (data.blocks||[]).forEach(b=>(b.paragraphs||[]).forEach(p=>(p.lines||[]).forEach(l=>{li++;(l.words||[]).forEach(x=>{const n=nTxt(x.text);if(!n||x.confidence<5&&n.length<3)return;
   out.push({t:x.text,n,li,x0:x.bbox.x0*f,y0:x.bbox.y0*f,x1:x.bbox.x1*f,y1:x.bbox.y1*f,c:x.confidence})})})));return out}finally{w.terminate()}}
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,i)=>i);
 for(let i=1;i<=m;i++){const q=[i];for(let j=1;j<=n;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[n]}
const simile=(a,b)=>{const L=Math.max(a.length,b.length),d=lev(a,b);return L<=3?d===0:L<=5?d<=1:d/L<=0.25};
// cerca una frase (anche spezzata in più parole) sulla stessa riga
function trova(Wd,frasi,usate){const out=[];const per={};Wd.forEach((w,i)=>{(per[w.li]=per[w.li]||[]).push(i)});
 for(const li in per){const ix=per[li].sort((a,b)=>Wd[a].x0-Wd[b].x0);
  for(let a=0;a<ix.length;a++){if(usate&&usate.has(ix[a]))continue;let cat='',best=null;
   for(let b=a;b<Math.min(ix.length,a+6);b++){cat+=Wd[ix[b]].n;const ok=frasi.find(fr=>{const t=fr.replace(/[^a-z0-9°%€]/g,'');if(!(cat.length<=t.length+3&&simile(cat,t)))return false;const f0=Wd[ix[a]].n,fz=Wd[ix[b]].n,pf=t.slice(0,f0.length),sf=t.slice(-fz.length);return lev(f0,pf)<=Math.floor(f0.length*0.34)&&lev(fz,sf)<=Math.floor(fz.length*0.34)});
    if(ok){const ws=ix.slice(a,b+1).map(i=>Wd[i]);best={fr:ok,ids:ix.slice(a,b+1),x0:Math.min(...ws.map(w=>w.x0)),y0:Math.min(...ws.map(w=>w.y0)),x1:Math.max(...ws.map(w=>w.x1)),y1:Math.max(...ws.map(w=>w.y1)),li:+li}}
    if(cat.length>Math.max(...frasi.map(f=>f.length))+3)break}
   if(best){out.push(best);a+=best.ids.length-1}}}
 return out.sort((a,b)=>a.y0-b.y0||a.x0-b.x0)}
const OL={// etichette stampate: dato -> modi di scriverle
 num:['n°','nr','nr.','no.','numero','n.'],cliente:['cliente','committente','spett','ditta'],data:['data'],luogo:['luogo','localita','comune','citta'],cap:['cap','npa'],via:['via','indirizzo'],
 mese:['mese'],anno:['anno'],
 totMo:["totale mano d'opera",'totale manodopera','totale mano opera'],totInv:['totale inventario','totale macchinari','totale noleggi','totale noleggio','totale attrezzature'],totMat:['totale materiali','totale materiale','totale materiale di consumo'],
 manNr:['manutenzione termopompa','manutenzione','manutenzioni'],netto:['totale importo netto','importo netto','totale netto bollettino','totale bollettino','totale netto'],
 lavoro:['lavoro eseguito','lavori eseguiti','descrizione lavoro','descrizione del lavoro','lavoro svolto','descrizione lavori'],firma_cliente:['per il committente','firma del cliente','firma cliente','firma committente','il committente','committente']};
const OLF={destinatario:['egregio sigg','egregio','spettabile','spett','gentile','alla ditta','sigg','signor'],netto:['totale impianto','totale netto','imponibile','subtotale','totale parziale','totale iva esclusa','totale lavori'],
 iva:['iva'],arrotondamento:['arrotondamento','arrot'],totale:['totale complessivo iva inclusa','totale complessivo','totale fattura','totale da pagare','totale iva inclusa','totale generale','da pagare','totale']};
const ORIGHE=[['giorni',["mano d'opera",'manodopera','mano opera']],['sezione',['macchinari','materiale a noleggio','noleggio','noleggi','inventario','attrezzature']],['spec',['operaio specializzato','specializzato','capo squadra','montatore']],['semp',['operaio semplice','semplice','aiuto','manovale','apprendista']],
 ['km',['trasferta','km','chilometri','viaggio']],['sponda',['sponda idraulica','sponda']],['gru',['furgone con gru','gru','autogru']],['solare',['pompa solare','solare']],['vuoto',['pompa vuoto','vuoto']],['serp',['serpentine','serpentina','pompa x serpentine']],['add',['addolcitore portatile','addolcitore']]];
const ODAY={lun:'lun',lu:'lun',mar:'mar',ma:'mar',mer:'mer',me:'mer',gio:'gio',gi:'gio',ven:'ven',ve:'ven',sab:'sab',sa:'sab'};
function posaOCR(k,Wd,g){const W=g.W,H=g.H,P=(x,y,w,h)=>({x:+(x/W*100).toFixed(2),y:+(y/H*100).toFixed(2),w:+(Math.max(4,w)/W*100).toFixed(2),h:+(Math.max(4,h)/H*100).toFixed(2)});
 const B=k==='Boll',out=[],usate=new Set(),tabs=g.E.filter(e=>e.t==='t');
 const inTab=w=>tabs.find(t=>(w.x0+w.x1)/2>t.x1&&(w.x0+w.x1)/2<t.x2&&(w.y0+w.y1)/2>t.y&&(w.y0+w.y1)/2<t.y1);
 const hh=m=>Math.max(8,m.y1-m.y0);
 // fine del campo: prossima scritta sulla riga, linea verticale o bordo
 const fine=(m,x0)=>{const h=hh(m),cy=(m.y0+m.y1)/2;let s=W*0.97;{const nr=g.hs.filter(l=>Math.abs(l.y-cy)<h*3&&l.x2>x0+h);if(nr.length){const mx=Math.max(...nr.map(l=>l.x2));if(mx>x0+h*2)s=Math.min(s,mx-3)}}
  Wd.forEach(w=>{if(w.x0>x0+h*0.6&&Math.min(w.y1,m.y1)-Math.max(w.y0,m.y0)>0.4*h&&LAB.has(w)&&w.x0<s)s=w.x0-h*0.5});
  g.vs.forEach(v=>{if(v.x>x0+h*0.5&&v.x<s&&v.y1<cy&&v.y2>cy)s=v.x-3});const t=tabs.find(t=>cy>t.y&&cy<t.y1&&x0>=t.x1-3&&x0<=t.x2);if(t&&t.x2-4<s)s=t.x2-4;return s};
 const riga=(m,x0,x1)=>{const h=hh(m);let best=null;g.hs.forEach(l=>{if(l.y>m.y0+h*0.3&&l.y<m.y1+h*1.3&&l.x2>x0+h&&l.x1<x1-h&&(!best||Math.abs(l.y-m.y1)<Math.abs(best.y-m.y1)))best=l});return best};
 const LAB=new Set();
 const cerca=(map)=>{const res={};for(const key in map){const ms=trova(Wd,map[key]);if(ms.length)res[key]=ms;ms.forEach(m=>m.ids.forEach(i=>LAB.add(Wd[i])))}return res};
 const M=cerca(B?OL:OLF),usati=new Set();trova(Wd,['ribasso','sconto','per l impresa','materiale di consumo','materiali di consumo']).forEach(m=>m.ids.forEach(i=>LAB.add(Wd[i])));
 if(!B){const hl=new Set(trova(Wd,['descrizione articolo','descrizione','articolo','prestazione']).map(m=>m.li));for(const k of['netto','totale','iva','arrotondamento'])if(M[k]){M[k]=M[k].filter(m=>!hl.has(m.li));if(!M[k].length)delete M[k]}
  if(M.iva){const big=new Set([...(M.totale||[]),...(M.netto||[])].filter(m=>m.ids.length>1).flatMap(m=>m.ids));M.iva=M.iva.filter(m=>!m.ids.some(i=>big.has(i)));if(!M.iva.length)delete M.iva}}
 const prendi=key=>{const ms=(M[key]||[]).filter(m=>!m.ids.some(i=>usati.has(i)));if(!ms.length)return null;const m=key==='totale'?ms.slice().sort((a,b)=>b.ids.length-a.ids.length||b.y0-a.y0)[0]:ms[0];m.ids.forEach(i=>usati.add(i));return m};
 const valuta=(m,x1)=>Wd.find(w=>w.x0>=m.x1-2&&w.x0<Math.min(x1+2,m.x1+W*0.5)&&Math.min(w.y1,m.y1)-Math.max(w.y0,m.y0)>0.4*hh(m)&&/^(fr|chf|eur|€|nr|n°|n)$/.test(w.n));
 const CURX=[];const campo=(key,m,o={})=>{const h=hh(m);let x0=m.x1+h*0.35;const xe=fine(m,x0);let cur=o.cur!==false&&valuta(m,xe);if(cur&&/^(fr|chf|eur|€)$/.test(cur.n))CURX.push(cur);
  if(!cur&&o.cur!==false&&o.sib){const c2=o.sib.find(c=>c.x0>m.x1&&c.x0<xe);if(c2)cur={n:c2.n,x0:c2.x0,x1:c2.x1}}let nc=0;if(cur){x0=cur.x1+h*0.35;nc=/^(fr|chf|eur|€)$/.test(cur.n)?1:0}
  const x1=Math.max(x0+h*2,xe),ln=riga(m,x0,x1);let y0=m.y0-h*0.45,y1=m.y1+h*0.3;if(ln){y1=ln.y-1;y0=Math.min(y0,y1-h*1.7)}
  const f={k:key,...P(x0,y0,x1-x0,y1-y0)};if(nc)f.nc=1;if(o.al)f.al=o.al;out.push(f);return f};
 // campi di testata
 const TES=B?['num','cliente','data','luogo','cap','via','mese','anno']:[];
 for(const key of TES){const m=prendi(key);if(!m)continue;
  if(key==='num'&&m.y0>H*0.3)continue;if(key==='num'){const nx=Wd.find(w=>w.x0>m.x1&&w.x0<m.x1+W*0.15&&Math.abs(w.y0-m.y0)<hh(m)&&/^\d{2,6}$/.test(w.n));if(nx)continue}
  campo(key,m,{cur:false,al:['num','cap'].includes(key)?'c':''})}
 if(B&&!out.some(f=>f.k==='cliente')){const dm=(M.data||[]).find(m=>m.y0<H*0.3),tt=trova(Wd,['rapporto di lavoro','bollettino di lavoro','rapporto','bollettino']).find(m=>m.y0<H*0.3);
  if(dm&&tt&&dm.x0>tt.x1+W*0.15){const h=hh(dm),xa=tt.x1+(dm.x0-tt.x1)*0.33,xb=dm.x0-h;const ln=riga(dm,xa,xb);const y1=ln?ln.y-1:dm.y1+h*0.3;out.push({k:'cliente',...P(xa,y1-h*1.7,xb-xa,h*1.7)})}}
 // totali
 const TOT=B?['totMo','totInv','totMat','manNr','netto']:['netto','iva','arrotondamento','totale'];
 for(const key of TOT){const m0=(M[key]||[])[0];if(m0){const c=valuta(m0,W);if(c&&/^(fr|chf|eur|€)$/.test(c.n))CURX.push(c)}}
 for(const key of TOT){const m=prendi(key);if(!m)continue;if(key==='iva'&&Wd.some(w=>w.li===m.li&&/inclusa|esclusa|complessivo/.test(w.n)))continue;
  campo(key,m,{al:key==='manNr'?'c':'r',sib:CURX});
  if(B&&['totMo','totInv','totMat'].includes(key)){const rb=trova(Wd,['ribasso','sconto']).find(r=>Math.min(r.y1,m.y1)-Math.max(r.y0,m.y0)>0.4*hh(m)&&r.x0>m.x1);
   if(rb)campo({totMo:'ribMo',totInv:'ribInv',totMat:'ribMat'}[key],rb,{cur:false,al:'c'})}}
 // lavoro eseguito: tutta l'area sotto l'etichetta
 if(B){const m=prendi('lavoro');if(m){const h=hh(m),box=g.E.find(e=>(e.t==='b'||e.t==='t')&&m.x0>=e.x1-6&&m.x0<=e.x2&&m.y0>=e.y-6&&m.y0<e.y1);
  let y1=box?box.y1-4:Math.min(H*0.97,m.y1+H*0.16);const sot=trova(Wd,OL.firma_cliente.concat(['per l impresa','per limpresa','impresa','firma'])).find(f=>f.y0>m.y1+h);if(sot&&sot.y0-4<y1)y1=sot.y0-h*0.5;
  const x1=box?box.x2-6:W*0.96,x0=box?box.x1+6:m.x0;const ls=g.hs.filter(l=>l.y>m.y1+2&&l.y<y1+2&&l.x2-l.x1>(x1-x0)*0.5).map(l=>l.y).sort((a,b)=>a-b);
  const f={k:'lavoro',...P(x0,m.y1+h*0.25,x1-x0,y1-m.y1-h*0.25),ml:1};if(ls.length>=2){const dd=[];for(let i=1;i<ls.length;i++)dd.push(ls[i]-ls[i-1]);dd.sort((a,b)=>a-b);const sp=dd[dd.length>>1];if(sp>h*1.2){if(ls[0]-m.y1<sp*0.7&&ls.length>2)ls.shift();f.lh=+(sp*1654/W).toFixed(1);f.y=+((ls[0]-sp*0.92)/H*100).toFixed(2)}}
  out.push(f)}
  const fm=prendi('firma_cliente');if(fm){const h=hh(fm),xe=fine(fm,fm.x1+h*0.3),dx=xe-fm.x1;
   out.push(dx>W*0.15?{k:'firma_cliente',...P(fm.x1+h*0.3,fm.y0-h*2.4,dx-h*0.3,h*3.4)}:{k:'firma_cliente',...P(fm.x0,fm.y1+h*0.2,Math.min(W*0.4,W*0.97-fm.x0),h*4)})}}
 // destinatario della fattura
 if(!B){const m=prendi('destinatario');if(m){const h=hh(m),x1=Math.min(W*0.97,m.x0+W*0.42);out.push({k:'destinatario',...P(m.x0,m.y1+h*0.3,x1-m.x0,h*4.4)});
  if(!Wd.some(w=>w.y0>m.y1+h*4.6&&w.y0<m.y1+h*7.5&&w.x1>m.x0&&w.x0<x1))out.push({k:'luogo_data',...P(m.x0,m.y1+h*5.2,x1-m.x0,h*1.7)})}}
 // tabella delle ore (bollettino)
 if(B){let mat=null;
  const cand=tabs.slice();
  {const giorniDi=t=>Wd.filter(w=>ODAY[w.n]&&(w.x0+w.x1)/2>t.x1&&(w.x0+w.x1)/2<t.x2&&(w.y0+w.y1)/2>t.y&&(w.y0+w.y1)/2<t.y1).length;
   if(!tabs.some(t=>giorniDi(t)>=3)){const per={};Wd.forEach(w=>{if(ODAY[w.n])(per[w.li]=per[w.li]||[]).push(w)});const hl=Object.values(per).sort((a,b)=>b.length-a.length)[0];
    if(hl&&hl.length>=3){hl.sort((a,b)=>a.x0-b.x0);const h=Math.max(8,Math.max(...hl.map(w=>w.y1-w.y0))),hy=hl.reduce((a,w)=>a+(w.y0+w.y1)/2,0)/hl.length;
     const lab=Wd.filter(w=>w.x1<hl[0].x0-h&&w.y0>hy+h*0.5);const xL=Math.max(0,Math.min(...lab.map(w=>w.x0),hl[0].x0-W*0.25)-h*0.6);
     const wide=g.hs.filter(l=>l.y>hy-h*4&&l.x1<hl[0].x0&&l.x2>hl[hl.length-1].x1);const xR=wide.length?Math.max(...wide.map(l=>l.x2)):Math.min(W*0.97,Math.max(...Wd.filter(w=>Math.abs((w.y0+w.y1)/2-hy)<h*2.5).map(w=>w.x1))+h*2);
     let vx=g.vs.filter(v=>v.x>xL+h&&v.x<xR-h&&v.y1<hy+h*0.3&&v.y2>hy+h*0.8).map(v=>v.x).sort((a,b)=>a-b).filter((v,i,A)=>!i||v-A[i-1]>W*0.012);
     if(vx.length<hl.length+2){const di=hl.map(w=>GIORNI.indexOf(ODAY[w.n])),cs0=hl.map(w=>(w.x0+w.x1)/2);let sx=0,sy=0,sxx=0,sxy=0;di.forEach((d2,i)=>{sx+=d2;sy+=cs0[i];sxx+=d2*d2;sxy+=d2*cs0[i]});const nn=di.length,bb=(nn*sxy-sx*sy)/Math.max(1e-6,nn*sxx-sx*sx),aa=(sy-bb*sx)/nn;
      const cs=GIORNI.map((_,i)=>aa+bb*i),d=bb;vx=[cs[0]-d/2,...cs.map(c=>c+d/2)];
      const rw=Wd.filter(w=>Math.abs((w.y0+w.y1)/2-hy)<h*2.5&&w.x0>vx[vx.length-1]&&w.x1<xR).sort((a,b)=>a.x0-b.x0),gr=[];rw.forEach(w=>{const l=gr[gr.length-1];if(l&&w.x0-l.x1<h*1.2){l.x1=w.x1}else gr.push({x0:w.x0,x1:w.x1})});
      for(let i=1;i<gr.length;i++)vx.push((gr[i-1].x1+gr[i].x0)/2)}
     const xs=[xL,...vx.filter(v=>v>xL+h&&v<xR-h),xR];
     const top=g.hs.filter(l=>l.y<hy-h*0.6&&l.y>hy-h*5&&l.x2-l.x1>(xR-xL)*0.5).map(l=>l.y).sort((a,b)=>b-a)[0]||hy-h*1.6;
     const stop=trova(Wd,['materiale di consumo','materiali di consumo','totale mano d opera']).filter(m=>m.y0>hy).sort((a,b)=>a.y0-b.y0)[0];const bot=stop?stop.y1+h*0.5:Math.min(H*0.85,hy+H*0.45);
     const gl=[];g.hs.filter(l=>l.y>hy+h*0.6&&l.y<bot&&l.x2>xL&&l.x1<xR).sort((a,b)=>a.y-b.y).forEach(l=>{const q=gl.find(q=>Math.abs(q.y-l.y)<h*0.45);if(q){q.len+=Math.min(l.x2,xR)-Math.max(l.x1,xL);q.y=(q.y+l.y)/2}else gl.push({y:l.y,len:Math.min(l.x2,xR)-Math.max(l.x1,xL)})});
     let ys=gl.filter(q=>q.len>(xR-xL)*0.4).map(q=>q.y).sort((a,b)=>a-b).filter((v,i,A)=>!i||v-A[i-1]>h*0.9);
     const rl={};Wd.filter(w=>w.x1<xs[1]+h&&w.y0>hy+h*0.6&&w.y1<bot).forEach(w=>{(rl[w.li]=rl[w.li]||[]).push(w)});const rc=Object.values(rl).map(a=>a.reduce((s2,w)=>s2+(w.y0+w.y1)/2,0)/a.length).sort((a,b)=>a-b);
     if(ys.length<rc.length*0.7&&rc.length>=2){const st=(rc[rc.length-1]-rc[0])/(rc.length-1);ys=rc.map(c=>c-st*0.62);ys.push(rc[rc.length-1]+st*0.38)}
     ys=[top,...ys.filter(y=>y>top+h)];if(ys.length>=4)cand.push({t:'t',x1:xL,x2:xR,y:ys[0],y1:ys[ys.length-1],xs,ys,finta:1})}}}
  for(const t of cand){const nb=t.ys.length-1,nc=t.xs.length-1;if(nb<3||nc<4)continue;
   const parole=(r,c)=>Wd.filter(w=>{const cx=(w.x0+w.x1)/2,cy=(w.y0+w.y1)/2;return cx>t.xs[c]&&cx<t.xs[c+1]&&cy>t.ys[r]&&cy<t.ys[r+1]});
   let hb=-1;for(let r=0;r<Math.min(3,nb);r++){let dn=0;for(let c=0;c<nc;c++)if(parole(r,c).some(w=>ODAY[w.n]))dn++;if(dn>=3)hb=r}
   if(hb<0)continue;
   const cols=[];for(let c=0;c<nc;c++){const ws=[];for(let r=0;r<=hb;r++)ws.push(...parole(r,c));const tx=ws.map(w=>w.n).join(' ');let d='vuota';
    const dy=ws.map(w=>ODAY[w.n]).find(Boolean);if(c===0)d='voce';else if(dy)d=dy;else if(/importo|totaleeuro/.test(tx))d='importo';else if(/tariff|prezzo|^a$|\bfr\b|chf|€|eur/.test(tx)||/(^| )a (fr|chf|€|eur)/.test(tx))d='tariffa';else if(/total|^ore$|tot/.test(tx))d='totale';else if(/unit|^un$|^um$/.test(tx))d='unita';cols.push(d)}
   if(!cols.includes('importo')&&cols[nc-1]==='vuota')cols[nc-1]='importo';
   {const iv=cols.indexOf('ven');if(iv>0&&!cols.includes('sab')&&cols[iv+1]==='vuota')cols[iv+1]='sab';const it=cols.indexOf('totale'),ii=cols.indexOf('importo');if(!cols.includes('tariffa')&&it>0&&ii>it){const v=[];for(let c=it+1;c<ii;c++)if(cols[c]==='vuota')v.push(c);if(v.length===1)cols[v[0]]='tariffa'}}
   // l'unità stampata nelle righe: allora la colonna resta com'è
   const cols0=cols.slice();
   const cu=cols.indexOf('unita');if(cu>=0){let st=0;for(let r=hb+1;r<nb;r++)if(parole(r,cu).some(w=>/^(ore|km|gg|h|pz|giorni)$/.test(w.n)))st++;if(st>=2)cols[cu]='vuota'}
   const rows=[],ink=[];let fine2=nb,semp=0;const presi=new Set();
   for(let r=hb+1;r<nb;r++){const tx=parole(r,0).map(w=>w.n).join('');
    if(/materialidiconsumo|materialediconsumo|^materiali?$|consumo/.test(tx)){fine2=r;break}
    let id=null;for(const[rid,fr]of ORIGHE){if(fr.some(f=>{const q=f.replace(/[^a-z0-9]/g,'');return q.length<=4?tx===q||tx.includes(q)&&q.length>=3:tx.includes(q)||simile(tx,q)})){id=rid;break}}
    if(id==='giorni'&&rows.includes('giorni'))id='sezione';if(id==='semp')id=semp++?'semp2':'semp1';if(id&&id!=='sezione'&&id!=='giorni'&&presi.has(id))id=null;if(id&&id!=='sezione'&&id!=='giorni')presi.add(id);
    const ik=tx.length>=3?1:0;rows.push(id||'auto');ink.push(id&&id!=='sezione'&&id!=='giorni'?1:ik)}
   if(!rows.some(r=>S0ROW(r)))continue;
   const ys=t.ys.slice(hb,fine2+1),y0=ys[0],y1=ys[ys.length-1],w=t.x2-t.x1;
   out.push({k:'tab',tipo:'ore',...P(t.x1,y0,w,y1-y0),xs:t.xs.map(x=>+((x-t.x1)/w).toFixed(4)),ys:ys.map(y=>+((y-y0)/(y1-y0)).toFixed(4)),head:true,cols,rows,ink,cols0});
   if(fine2<nb-1){const yy=t.ys.slice(fine2+1),a=yy[0],z=yy[yy.length-1];
    const mx=[],mc=[];cols0.forEach((c,i)=>{const d=MAPM[c];if(i===0||d){mx.push(t.xs[i]);mc.push(i===0?'descrizione':d)}});mx.push(t.x2);
    mat={k:'tab',tipo:'mat',...P(t.x1,a,w,z-a),xs:mx.map(x=>+((x-t.x1)/w).toFixed(4)),ys:yy.map(y=>+((y-a)/(z-a)).toFixed(4)),head:false,cols:mc,rows:[]}}
   break}
  if(!mat){const ml=trova(Wd,['materiale di consumo','materiali di consumo','materiali','materiale']).find(m=>!out.some(f=>f.k==='tab'&&f.tipo==='ore'&&m.y0/H*100<f.y+f.h-0.5));
   if(ml){const h=hh(ml),ore=out.find(f=>f.k==='tab'&&f.tipo==='ore');const tl=Object.keys(M).filter(k2=>['totMo','totInv','totMat','netto'].includes(k2)).flatMap(k2=>M[k2]).filter(m=>m.y0>ml.y1).sort((a,b)=>a.y0-b.y0)[0];
    const xL=ore?ore.x/100*W:Math.max(0,ml.x0-h),xR=ore?(ore.x+ore.w)/100*W:W*0.96,a=ml.y1+h*0.4;let z=tl?tl.y0-h*0.6:Math.min(H*0.9,a+H*0.25);
    const hl=g.hs.filter(l=>l.y>a-2&&l.y<z+h&&l.x2-l.x1>(xR-xL)*0.5).map(l=>l.y).sort((p2,q)=>p2-q);if(hl.length&&hl[hl.length-1]<z+h&&hl[hl.length-1]>z-h*3)z=hl[hl.length-1];
    let ys=hl.filter(y=>y>=a-2&&y<=z+2);if(ys.length<3){const n0=Math.max(3,Math.round((z-a)/(h*2.4)));ys=Array.from({length:n0+1},(_,i)=>a+(z-a)*i/n0)}else{if(ys[0]>a+h)ys.unshift(a);if(ys[ys.length-1]<z-h)ys.push(z)}
    const y0=ys[0],y1=ys[ys.length-1],cy=(y0+y1)/2;const vx=g.vs.filter(v=>v.x>xL+W*0.02&&v.x<xR-W*0.02&&v.y1<cy&&v.y2>cy).map(v=>v.x).sort((p2,q)=>p2-q).filter((v,i,A)=>!i||v-A[i-1]>W*0.012);
    let vx2=vx;if(vx2.length<2&&ore){const oc=ore.xs.map(r=>ore.x/100*W+r*ore.w/100*W);vx2=[];(ore.cols0||ore.cols).forEach((c,i)=>{if(i>0&&MAPM[c])vx2.push(oc[i])})}
    const xs=[xL,...vx2,xR],mc=['descrizione'];
    for(let i=1;i<xs.length-1;i++){let d='vuota';if(ore){const oc=ore.xs.map(r=>ore.x/100*W+r*ore.w/100*W);const j=oc.findIndex(x=>Math.abs(x-xs[i])<W*0.012);if(j>=0)d=MAPM[ore.cols0?ore.cols0[j]:ore.cols[j]]||'vuota'}mc.push(d)}
    if(!mc.includes('importo'))mc[mc.length-1]='importo';if(!mc.includes('prezzo')&&mc.length>=3&&mc[mc.length-2]==='vuota')mc[mc.length-2]='prezzo';if(!mc.includes('quantita')&&mc.length>=4&&mc[mc.length-3]==='vuota')mc[mc.length-3]='quantita';
    mat={k:'tab',tipo:'mat',...P(xL,y0,xR-xL,y1-y0),xs:xs.map(x=>+((x-xL)/(xR-xL)).toFixed(4)),ys:ys.map(y=>+((y-y0)/(y1-y0)).toFixed(4)),head:false,cols:mc,rows:[]}}}
  if(mat)out.push(mat);out.forEach(f=>{delete f.cols0})}
 // righe della fattura: dalle intestazioni stampate
 if(!B){const HD=[['descrizione',['descrizione articolo','descrizione','articolo','prestazione','oggetto']],['posizione',['pos','pos.','n.','nr']],['unita',['un','unita','u.m.','um']],['quantita',['quantita','qta','qt','q.ta']],['sconto',['sconto','sc.','%']],['importo',['totale netto','importo','totale']],['prezzo',['p netto','prezzo','p.netto','prezzo unitario','netto']]];
  const hm=[];const us=new Set();for(const[d,fr]of HD){const ms=trova(Wd,fr).filter(m=>!m.ids.some(i=>us.has(i)||usati.has(i)));ms.forEach(m=>{hm.push({d,...m})});ms.forEach(m=>m.ids.forEach(i=>us.add(i)))}
  const lines={};hm.forEach(m=>{(lines[m.li]=lines[m.li]||[]).push(m)});const best=Object.values(lines).filter(l=>l.some(m=>m.d==='descrizione')).sort((a,b)=>b.length-a.length)[0];
  if(best&&(best.length>=3||best.length===2&&best.some(m=>m.d==='importo'||m.d==='prezzo'))){best.sort((a,b)=>a.x0-b.x0);const h=hh(best[0]);const lx=g.hs.find(l=>l.y>best[0].y1-2&&l.y<best[0].y1+h*1.6&&l.x2-l.x1>W*0.5);
   const x0=lx?lx.x1:Math.max(0,best[0].x0-h),x1=lx?lx.x2:W*0.97,ytop=lx?lx.y+3:best[0].y1+h*0.5;
   const tm=(M.netto||[]).concat(M.totale||[]).filter(m=>m.y0>ytop).sort((a,b)=>a.y0-b.y0)[0];const lb=g.hs.filter(l=>l.y>ytop+h*4&&l.x2-l.x1>W*0.4&&(!tm||l.y<tm.y0)).sort((a,b)=>b.y-a.y)[0];
   const ybot=lb?lb.y-3:tm?tm.y0-h:Math.min(H*0.8,ytop+H*0.4);
   const xs=[x0];for(let i=1;i<best.length;i++)xs.push((best[i-1].x1+best[i].x0)/2);xs.push(x1);const cols=best.map(m=>m.d);
   out.push({k:'titolo',...P(xs[cols.indexOf('descrizione')]||x0,ytop+h*0.6,(x1-x0)*0.6,h*1.8),b:1});out.push({k:'descrizione',...P(xs[cols.indexOf('descrizione')]||x0,ytop+h*2.8,(x1-x0)*0.62,h*3.6),ml:1,b:1});
   const r0=ytop+h*7,nr=Math.max(3,Math.min(20,Math.round((ybot-r0)/(h*2.8))));
   out.push({k:'tab',tipo:'righe',...P(x0,r0,x1-x0,ybot-r0),xs:xs.map(x=>+((x-x0)/(x1-x0)).toFixed(4)),ys:Array.from({length:nr+1},(_,i)=>+(i/nr).toFixed(4)),head:false,cols,rows:[]})}}
 {const t=out.find(f=>f.k==='tab'&&(f.tipo==='ore'||f.tipo==='righe'));if(t){const R2=t.x+t.w+0.6;out.forEach(f=>{if(f.k==='tab'||f.x+f.w<=R2)return;if(f.x<R2-2)f.w=+(R2-f.x).toFixed(2);else if(f.x<R2+12)f.x=+Math.max(0,R2-f.w).toFixed(2)})}}
 return out}
const S0ROW=r=>r&&r!=='auto'&&r!=='sezione'&&r!=='giorni';
// unisce: le caselle trovate dalle scritte valgono di più; le altre restano se non si sovrappongono
function unisciCampi(C1,C0,Wd,g){if(!C1||!C1.length)return C0;if(!C0)return C1;const ks=new Set(C1.filter(f=>f.k!=='tab').map(f=>f.k)),ts=new Set(C1.filter(f=>f.k==='tab').map(f=>f.tipo));
 const ov=(a,b)=>{const ix=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)),iy=Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));return ix*iy/Math.max(1e-6,Math.min(a.w*a.h,b.w*b.h))};
 const extra=C0.filter(f=>f.k==='tab'?!ts.has(f.tipo)&&!C1.some(c=>ov(c,f)>0.3):!ks.has(f.k)&&!C1.some(c=>ov(c,f)>0.25));const ha=x=>C1.some(c=>c.k===x),sopra=f=>Wd&&g&&f.k!=='tab'&&Wd.some(w=>{if(w.n.length<3)return false;const cx=(w.x0+w.x1)/2/g.W*100,cy=(w.y0+w.y1)/2/g.H*100;return cx>f.x&&cx<f.x+f.w&&cy>f.y&&cy<f.y+f.h});return[...C1,...extra.filter(f=>!sopra(f)).filter(f=>!(f.k==='cap_luogo'&&(ha('cap')||ha('luogo')))&&!(f.k==='data_luogo'&&ha('data')))]}
posaFoto=async function(k,L,prog){try{const im=new Image();im.src=SET['mod'+k];await im.decode();const g=geoModulo(im),C0=autoPos(k,L&&L.blocchi&&L.blocchi.length?L:defL(k),g);
  let C1=null,Wd=null;try{say('Leggo le scritte stampate del modulo…');Wd=paroleSalvate(k,g)||await Promise.race([leggiScritte(im,g.W,prog),new Promise((_,r)=>setTimeout(()=>r(new Error('tempo')),90000))]);C1=posaOCR(k,Wd,g)}catch(e){console.log('ocr',e&&e.message)}
  const C=unisciCampi(C1,C0,Wd,g);if(!C||!C.length)return false;SET['mod'+k+'Campi']=C;SET['mod'+k+'R']=+(im.height/im.width).toFixed(4);SET['mod'+k+'Letto']=C1?C1.length:0;delete SET['mod'+k+'Vista'];lsSet(LSS,SET);return true}catch(e){console.log(e);return false}};

