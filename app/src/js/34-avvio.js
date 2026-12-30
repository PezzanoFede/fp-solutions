/* ---------- avvio ---------- */
const ls=lsGet(LSS);if(ls)SET={...SET0,...ls};LOGO=SET.logo||'';grandiAvvia();
arc=lsGet(LS)||{};
{let ch=0;for(const[k,r]of Object.entries(arc)){if(!r||typeof r!=='object'||Object.keys(r).every(x=>x==='salvato')){delete arc[k];ch=1;continue}if(!r.num){r.num=k;ch=1}}if(ch)lsSet(LS,arc)}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({S,view}));
function start(d){if(d?.S){S=fix(d.S);if(d.view==='Boll'){drawPaper();show('Boll')}else if(d.view==='Fatt'){drawSheet();show('Fatt')}else openEdit()}else show('List')}
show('List');hot?.ready?hot.ready(start):start(hot?.data);
$('where').textContent='I rapporti sono salvati su questo dispositivo. Fai un backup ogni tanto da «Impostazioni».';

/* --- effetti 3D e scansione --- */

(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!RM&&typeof show==='function'){const _s=show;show=function(v){const r=_s.apply(this,arguments);if(v==='List'||v==='Edit'||v==='Set'){const el=document.getElementById('v'+v);if(el){el.classList.remove('enter');void el.offsetWidth;el.classList.add('enter');clearTimeout(el._fx);el._fx=setTimeout(()=>el.classList.remove('enter'),1000)}}return r}}
if(RM||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
document.addEventListener('pointermove',e=>{const el=e.target.closest&&e.target.closest('.card.item,.popbtn');if(!el)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;el.style.setProperty('--ry',(x-.5)*6+'deg');el.style.setProperty('--rx',(.5-y)*8+'deg')},{passive:true});
})();


(()=>{
const PN=(typeof PLAN!=='undefined'&&PLAN.nome)||'Free',OK=['Pro','Ultra'].includes(PN),CAM='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.2l1.8-3h6l1.8 3H20v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>',LOCK='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>';
$('eTitle').parentElement.insertAdjacentHTML('afterend',`<button type="button" class="scanbtn${OK?'':' locked'}" id="bScan">${CAM}Scansiona rapporto <span class="sb">${OK?'AI':'Pro'}</span></button>`);
document.body.insertAdjacentHTML('beforeend',`<dialog class="pop" id="dlgScan" aria-labelledby="scanTit"><div class="pophead"><b id="scanTit">Scansiona rapporto</b><button type="button" id="scanX" aria-label="Chiudi"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="popbody" id="scanBody"></div></dialog>`);
const D=$('dlgScan'),B=$('scanBody');let busy=false;
const up=()=>{say('Per passare a Pro o Ultra contatta FedericoPezzanoInnovations: il tuo codice e i tuoi rapporti restano gli stessi.')};
function vista(){
 if(!OK){B.innerHTML=`<div class="lock">${LOCK}</div><p style="margin:0 0 8px;font-size:18px;font-weight:700">Disponibile con i piani Pro e Ultra</p><p class="mut" style="margin:0">Fotografi il bollettino scritto a mano e l'app compila da sola cliente, data, ore, macchinari, materiali e lavoro eseguito. Il tuo piano attuale è <b>${esc(PN)}</b>.</p><div class="modbtns"><button type="button" data-sx="close">Chiudi</button><button type="button" class="pri" data-sx="up">Passa a Pro</button></div>`;return}
 B.innerHTML=`<p style="margin:8px 0 6px">Fotografa il bollettino cartaceo: l'app legge cliente, data, ore della settimana, macchinari, noleggi, materiali e lavoro eseguito, e compila la scheda <b>Compila</b>.</p>
 <p class="mut" style="margin:0">Consigli: foglio intero nell'inquadratura, ben illuminato e dritto. I dati letti vanno sempre controllati prima di salvare.</p>
 <div class="scanpick"><label class="btn pri">${CAM}Scatta una foto<input type="file" accept="image/*" capture="environment" data-sf></label><label class="btn">Scegli una foto dal telefono<input type="file" accept="image/*" data-sf></label></div>
 <p class="mut" style="margin:12px 0 0;font-size:12px">La foto viene inviata a un servizio di intelligenza artificiale (Anthropic) solo per leggerla e non resta nell'app.</p>`}
function prep(file){return new Promise((ok,ko)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{
 const k=Math.min(1,2000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
 const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
 try{const d=x.getImageData(0,0,c.width,c.height),p=d.data,h=new Uint32Array(256);for(let i=0;i<p.length;i+=16)h[(p[i]*77+p[i+1]*151+p[i+2]*28)>>8]++;
  let tot=0;for(const v of h)tot+=v;let lo=0,hi=255,a=0;for(;lo<255;lo++){a+=h[lo];if(a>tot*.01)break}a=0;for(;hi>0;hi--){a+=h[hi];if(a>tot*.02)break}
  if(hi-lo>40&&(lo>8||hi<247)){const sc=255/(hi-lo);for(let i=0;i<p.length;i+=4){p[i]=Math.max(0,Math.min(255,(p[i]-lo)*sc));p[i+1]=Math.max(0,Math.min(255,(p[i+1]-lo)*sc));p[i+2]=Math.max(0,Math.min(255,(p[i+2]-lo)*sc))}x.putImageData(d,0,0)}}catch{}
 ok(c.toDataURL('image/jpeg',.9))};im.onerror=()=>{URL.revokeObjectURL(u);ko(new Error('img'))};im.src=u})}
const ERR={piano:'La scansione è disponibile con i piani Pro e Ultra.',non_attivo:'La scansione non è ancora attiva: contatta FedericoPezzanoInnovations.',chiave:'La scansione non è attiva al momento: contatta FedericoPezzanoInnovations.',limite:'Hai usato tutte le scansioni di questo mese.',immagine:'La foto non è valida: riprova con un\'altra foto (JPG o PNG).',illeggibile:'Non riesco a leggere il bollettino: riprova con una foto più nitida e con tutto il foglio.',rifiuto:'Non è stato possibile leggere questa foto.',occupato:'Il servizio è occupato: riprova tra un minuto.',accesso:'Accesso scaduto: esci e rientra con il tuo codice.',servizio:'Errore del servizio di lettura: riprova.',rete:'Connessione assente o lenta: riprova quando sei online.',servizio_cf:'Il lettore automatico non ha risposto: riprova tra poco con una foto più nitida.'};
const cl=v=>String(v??'').trim().replace(/,/g,'.');
/* --- apprendimento scansione --- */
const LSI='fp_impara_v1',LSN='fp_scanlette_v1';
const ldJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const svJ=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const tz=v=>String(v==null?'':v).trim();
function memoria(){
 const I=ldJ(LSI,{corr:[],cif:{}});
 const rs=Object.values(arc||{}).filter(r=>r&&typeof r==='object').sort((a,b)=>(b.salvato||0)-(a.salvato||0)).slice(0,150);
 const uniq=(a,m)=>{const o=[],v=new Set();for(const x of a){const t=tz(x);const k=t.toLowerCase();if(t&&!v.has(k)){v.add(k);o.push(t)}if(o.length>=m)break}return o};
 return{correzioni:(I.corr||[]).slice(-40),cifre:I.cif||{},
  clienti:uniq(rs.map(r=>r.cliente),40),
  luoghi:uniq(rs.map(r=>[r.cap,r.luogo].map(tz).filter(Boolean).join(' ')),30),
  materiali:uniq(rs.flatMap(r=>(r.mat||[]).map(m=>m&&m.d)),60),
  nomi:uniq(rs.flatMap(r=>Object.values(r.rows||{}).map(x=>x&&x.nome)),20)}}
function fotoLetta(d){
 if(!S||!d)return;
 const ore={};Object.entries(d.righe||{}).forEach(([id,r])=>{if(!S.rows[id]||!r)return;const g=[0,1,2,3,4,5].map(i=>cl((r.giorni||[])[i]));if(g.some(Boolean)||cl(r.totale)||tz(r.nome))ore[id]={d:g,tot:cl(r.totale),nome:tz(r.nome)}});
 const L=ldJ(LSN,{});L[S.uid]={t:Date.now(),f:{cliente:tz(d.cliente),luogo:tz(d.luogo),cap:tz(d.cap),via:tz(d.via),data:tz(d.data)},dd:(d.giorni_mese||[]).map(cl),ore,mat:(d.materiali||[]).map(m=>tz(m&&m.descrizione)).filter(Boolean)};
 for(const k of Object.keys(L))if(Date.now()-L[k].t>30*864e5)delete L[k];svJ(LSN,L)}
function imparaDa(r){
 const L=ldJ(LSN,{});const F=r&&L[r.uid];if(!F)return;delete L[r.uid];svJ(LSN,L);
 const I=ldJ(LSI,{corr:[],cif:{}});I.corr=I.corr||[];I.cif=I.cif||{};
 const cif={},campi={};
 const digit=(l,v)=>{l=String(l).replace(/\D/g,'');v=String(v).replace(/\D/g,'');if(!l||l.length!==v.length)return;for(let i=0;i<l.length;i++)if(l[i]!==v[i]){const k=l[i]+'>'+v[i];cif[k]=(cif[k]||0)+1;I.cif[k]=(I.cif[k]||0)+1}};
 const segna=(c,l,v,dig)=>{l=tz(l);v=tz(v);if(!l||!v||l.toLowerCase()===v.toLowerCase())return;I.corr.push({c,l:l.slice(0,60),v:v.slice(0,60)});campi[c]=(campi[c]||0)+1;if(dig)digit(l,v)};
 ['cliente','luogo','cap','via'].forEach(k=>segna(k,F.f[k],r[k],k==='cap'));
 if(F.f.data)segna('data',F.f.data,r.data,1);
 (F.dd||[]).forEach((l,i)=>segna('giorno',l,(r.dd||[])[i],1));
 Object.entries(F.ore||{}).forEach(([id,o])=>{const R=(r.rows||{})[id];if(!R)return;
  if(o.nome)segna('nome',o.nome,R.nome,0);
  if(o.d.some(Boolean))o.d.forEach((l,i)=>segna('ore',l,(R.d||[])[i],1));else if(o.tot)segna('ore',o.tot,R.tot,1)});
 const now=(r.mat||[]).map(m=>tz(m&&m.d));
 F.mat.forEach((l,i)=>{if(now.some(x=>x.toLowerCase()===l.toLowerCase()))return;const k=now.length-F.mat.length+i;if(k>=0&&now[k])segna('materiale',l,now[k],0)});
 if(I.corr.length>80)I.corr=I.corr.slice(-80);svJ(LSI,I);
 if(Object.keys(cif).length||Object.keys(campi).length){try{fetch('/api/impara',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cifre:cif,campi})}).catch(()=>{})}catch{}}}
{const _s=save;save=async function(q){const ok=await _s(q);if(ok){try{imparaDa(S)}catch{}}return ok}}
function applica(d){
 if(/^\d{4}-\d{2}-\d{2}$/.test(d.data||''))S.data=d.data;
 ['cliente','luogo','cap','via','lavoro'].forEach(k=>{if(String(d[k]||'').trim())S[k]=String(d[k]).trim()});
 if(Array.isArray(d.giorni_mese)&&d.giorni_mese.some(x=>cl(x)))S.dd=[0,1,2,3,4,5].map(i=>cl(d.giorni_mese[i]).replace(/\D/g,''));
 let nr=0;const vv=[];
 Object.entries(d.righe||{}).forEach(([id,r])=>{const R=S.rows[id];if(!R||!r)return;const g=[0,1,2,3,4,5].map(i=>cl((r.giorni||[])[i]));
  const has=g.some(x=>x),tt=cl(r.totale);if(!has&&!tt&&!String(r.nome||'').trim())return;
  if(r.nome&&String(r.nome).trim())R.nome=String(r.nome).trim();
  if(has){R.d=g;R.tot=''}else if(tt)R.tot=tt;
  if(has||tt){nr++;vv.push(R.lab||id)}});
 const M=(d.materiali||[]).filter(m=>String(m.descrizione||'').trim()).map(m=>({d:String(m.descrizione).trim(),u:String(m.unita||'pz').trim()||'pz',q:cl(m.quantita),p:cl(m.prezzo)}));
 if(M.length){const old=S.mat.filter(m=>(m.d||'').trim()||n(m.q));S.mat=old.concat(M)}
 openEdit();
 return{nr,vv,nm:M.length}}
async function leggi(file){
 if(busy||!file)return;busy=true;let img;
 try{img=await prep(file)}catch{busy=false;B.innerHTML=`<p style="margin:12px 0">${ERR.immagine}</p><div class="modbtns"><button type="button" class="pri" data-sx="again">Riprova</button></div>`;return}
 B.innerHTML=`<div class="scanwait"><span class="scanimg"><img src="${img}" alt="Foto del bollettino"></span><b>Sto leggendo il bollettino…</b><span class="mut">Di solito servono 10–30 secondi.</span></div>`;
 const etichette={};Object.keys(S.rows).forEach(id=>etichette[id]=S.rows[id].lab||'');
 let r,j={};
 try{r=await fetch('/api/scansiona',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({img:img.split(',')[1],tipo:'image/jpeg',etichette,oggi:today(),memoria:memoria()})});j=await r.json().catch(()=>({}))}
 catch{j={errore:'rete'}}
 busy=false;
 if(!j.ok){B.innerHTML=`<p style="margin:12px 0 4px;font-weight:700">Scansione non riuscita</p><p class="mut" style="margin:0">${ERR[j.errore]||ERR.servizio}${j.errore==='limite'&&j.limite?` (${j.limite} al mese).`:''}</p><p class="mut" style="margin:6px 0 0;font-size:12px">Codice: ${esc(j.errore||'servizio')}${j.stato?' '+esc(j.stato):''}</p><div class="modbtns"><button type="button" data-sx="close">Chiudi</button><button type="button" class="pri" data-sx="again">Riprova</button></div>`;return}
 const x=applica(j.dati);try{fotoLetta(j.dati)}catch{}
 B.innerHTML=`<p style="margin:10px 0 4px;font-size:18px;font-weight:700">Scheda compilata</p><ul class="scanok">${S.cliente?`<li>Cliente: <b>${esc(S.cliente)}</b></li>`:''}<li>Data: <b>${esc(S.data)}</b></li>${x.nr?`<li>${x.nr} ${x.nr>1?'righe':'riga'} di ore e voci: ${x.vv.map(esc).join(', ')}</li>`:''}${x.nm?`<li>${x.nm} ${x.nm>1?'materiali':'materiale'}</li>`:''}${S.lavoro?'<li>Lavoro eseguito</li>':''}</ul>
 <p class="warn" style="margin-top:12px">Controlla tutti i campi prima di salvare: la lettura della scrittura a mano può contenere errori.</p>
 ${j.limite?`<p class="mut" style="margin:0">Scansioni usate questo mese: ${j.usate} di ${j.limite}</p>`:''}<button type="button" class="pri ok" data-sx="close">Controlla i dati</button>`}
$('bScan').onclick=()=>{if(busy){D.showModal();return}vista();D.showModal()};
$('scanX').onclick=()=>D.close();
D.addEventListener('click',e=>{if(e.target===D&&!busy){D.close();return}const b=e.target.closest('[data-sx]');if(!b)return;const a=b.dataset.sx;if(a==='close')D.close();else if(a==='up'){D.close();up()}else if(a==='again')vista()});
D.addEventListener('change',e=>{if(e.target.matches('[data-sf]'))leggi(e.target.files[0])});
})();
}
