/* ---------- retro del foglio e caselle da sbarrare (modelli Ultra) ---------- */
// Ogni pagina di un modello usa le chiavi SET['mod'+k+suffisso]. Il retro è salvato in
// SET['mod'+k+'Retro'] con gli stessi suffissi; per leggerlo e disegnarlo lo si mette
// per un momento al posto del fronte (pagSet) e poi si rimette il fronte.
const PSUF=['','Parole','Lay','Campi','R','Vista','Font','Letto','Ck','CkU','CkNo','TxU','Ln','LnNo'];
const RB={};
function pagSnap(k){const o={};PSUF.forEach(s=>{if(SET['mod'+k+s]!==undefined)o[s]=SET['mod'+k+s]});return o}
function pagSet(k,o){PSUF.forEach(s=>{if(o[s]===undefined)delete SET['mod'+k+s];else SET['mod'+k+s]=o[s]})}
const retroDi=k=>{const r=SET['mod'+k+'Retro'];return PLAN.nome==='Ultra'&&r&&r['']?r:null};
const ridisegna=k=>{if(!S)return;if(k==='Boll')drawPaper();else drawSheet();requestAnimationFrame(fit)};
// se l'app si è chiusa a metà della lettura del retro, rimetto il fronte
['Boll','Fatt'].forEach(k=>{const F=SET['mod'+k+'Fronte'];if(F){pagSet(k,F);delete SET['mod'+k+'Fronte'];lsSet(LSS,SET)}});

document.head.insertAdjacentHTML('beforeend',`<style id="fxretro">
.tpl.pag2{margin-top:18px;box-shadow:0 -10px 0 -8px #b8c3d6}
.tpl .pagnum{position:absolute;right:6px;top:-16px;font:600 11px/1 system-ui,sans-serif;color:#7a8499}
.esporta .tpl.pag2{margin-top:0;box-shadow:none}.esporta .tpl .pagnum{display:none}
.ckb{position:absolute;z-index:3;padding:0!important;margin:0!important;border:0!important;min-width:0!important;min-height:0!important;box-sizing:border-box;box-shadow:none!important;line-height:0;font-size:0;background:transparent;cursor:pointer;border-radius:2px;outline:1.5px dashed rgba(7,119,252,.6);outline-offset:1px}
.ckb:hover,.ckb:focus-visible{background:rgba(7,119,252,.12)}
.ckb i{position:absolute;left:50%;top:50%;width:125%;height:max(2px,13%);background:#000;border-radius:1px;transform:translate(-50%,-50%) rotate(45deg)}
.ckb i+i{transform:translate(-50%,-50%) rotate(-45deg)}
.esporta .ckb{outline:0;background:none}
.retrobox{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:12px 0 0;padding:10px;border:1px solid var(--line);border-radius:10px}
.retrobox img{width:64px;height:auto;border:1px solid var(--line);border-radius:4px;background:#fff}
.retrobox>div{flex:1;min-width:160px}.retrobox .retrobtn{display:flex;gap:8px;flex:none}
</style>`);

/* --- caselle da sbarrare: quadratini vuoti e isolati sul modulo --- */
async function trovaCaselle(src){const im=new Image();im.src=src;await im.decode();
 const W=Math.min(1600,im.naturalWidth),sc=W/im.naturalWidth,H=Math.round(im.naturalHeight*sc);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(im,0,0,W,H);
 const px=x.getImageData(0,0,W,H).data,N=W*H,D=new Uint8Array(N);for(let i=0,j=0;j<N;i+=4,j++)D[j]=(px[i]*299+px[i+1]*587+px[i+2]*114)/1000<175?1:0;
 const seen=new Uint8Array(N),st=new Int32Array(N),out=[],mn=Math.max(7,W*0.0055),mx=W*0.032;
 for(let s0=0;s0<N;s0++){if(!D[s0]||seen[s0])continue;let sp=0,x0=W,x1=0,y0=H,y1=0;st[sp++]=s0;seen[s0]=1;
  while(sp){const p=st[--sp],py=(p/W)|0,pq=p-py*W;if(pq<x0)x0=pq;if(pq>x1)x1=pq;if(py<y0)y0=py;if(py>y1)y1=py;
   if(pq>0&&D[p-1]&&!seen[p-1]){seen[p-1]=1;st[sp++]=p-1}if(pq<W-1&&D[p+1]&&!seen[p+1]){seen[p+1]=1;st[sp++]=p+1}
   if(py>0&&D[p-W]&&!seen[p-W]){seen[p-W]=1;st[sp++]=p-W}if(py<H-1&&D[p+W]&&!seen[p+W]){seen[p+W]=1;st[sp++]=p+W}}
  const bw=x1-x0+1,bh=y1-y0+1;if(bw<mn||bh<mn||bw>mx||bh>mx||Math.abs(bw-bh)>0.25*Math.max(bw,bh))continue;
  const row=y=>{let c=0;for(let q=x0;q<=x1;q++)if(D[y*W+q])c++;return c/bw},col=q=>{let c=0;for(let y=y0;y<=y1;y++)if(D[y*W+q])c++;return c/bh};
  if(Math.max(row(y0),row(y0+1))<.75||Math.max(row(y1),row(y1-1))<.75||Math.max(col(x0),col(x0+1))<.75||Math.max(col(x1),col(x1-1))<.75)continue;
  let ins=0,tot=0;const ax=Math.ceil(bw*.25),ay=Math.ceil(bh*.25);for(let y=y0+ay;y<=y1-ay;y++)for(let q=x0+ax;q<=x1-ax;q++){tot++;if(D[y*W+q])ins++}
  if(!tot||ins/tot>.12)continue;
  out.push([+(x0/W*100).toFixed(3),+(y0/H*100).toFixed(3),+(bw/W*100).toFixed(3),+(bh/H*100).toFixed(3)]);if(out.length>=80)break}
 out.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);return out}
const ckCalc={};
function caselleDi(k,pag){const P=pag===2?retroDi(k):pagSnap(k);if(!P||!P[''])return[];const src=P[''],c=P.Ck;
 if(c&&c.src===src.length&&Array.isArray(c.b))return c.b;
 const id=k+pag+':'+src.length;if(!ckCalc[id]){ckCalc[id]=1;trovaCaselle(src).then(b=>{const v={src:src.length,b};
  if(pag===2){const R=retroDi(k);if(R&&R['']===src)R.Ck=v}else if(SET['mod'+k]===src)SET['mod'+k+'Ck']=v;
  lsSet(LSS,SET);if(b.length)ridisegna(k)}).catch(e=>console.log(e))}
 return[]}
const pagDi=(k,pag)=>pag===2?retroDi(k):null;
const ckU=(k,pag)=>{const R=pagDi(k,pag);return(R?R.CkU:SET['mod'+k+'CkU'])||[]},ckNo=(k,pag)=>{const R=pagDi(k,pag);return(R?R.CkNo:SET['mod'+k+'CkNo'])||[]};
function ckSalva(k,pag,u,no){const R=pagDi(k,pag);if(R){R.CkU=u;R.CkNo=no}else{SET['mod'+k+'CkU']=u;SET['mod'+k+'CkNo']=no}lsSet(LSS,SET)}
let CKED=null;
const txU=(k,pag)=>{const R=pagDi(k,pag);return(R?R.TxU:SET['mod'+k+'TxU'])||[]};
function txSalva(k,pag,u){const R=pagDi(k,pag);if(R)R.TxU=u;else SET['mod'+k+'TxU']=u;lsSet(LSS,SET)}
const txId=b=>'t'+b[0].toFixed(1)+'_'+b[1].toFixed(1);
/* righe di scrittura del modulo: ognuna diventa una casella in cui scrivere */
async function trovaRighe(src){const im=new Image();im.src=src;await im.decode();const g=geoModulo(im),W=g.W,H=g.H,out=[];
 const sopra=(x1,x2,y)=>{let best=null;g.E.forEach(e=>{const yb=e.t==='u'?e.y:(e.y1||e.y);if(yb>=y-2)return;const ex1=e.t==='u'?Math.min(...e.segs.map(q=>q.x1)):e.x1,ex2=e.t==='u'?Math.max(...e.segs.map(q=>q.x2)):e.x2;if(ex2<x1||ex1>x2)return;if(best===null||yb>best)best=yb});return best};
 g.E.filter(e=>e.t==='u').forEach(e=>e.segs.forEach(q=>{if(q.x2-q.x1<W*0.08)return;const up=sopra(q.x1,q.x2,e.y);let h=W*0.032;if(up!==null)h=Math.min(h,(e.y-up)*0.92);if(h<W*0.012)return;if(g.ink(q.x1+3,e.y-h,q.x2-3,e.y-4)>0.025)return;{let piena=0;for(let yy=Math.round(e.y)-3;yy<=e.y+3;yy++)piena=Math.max(piena,g.ink(q.x1+2,yy,q.x2-2,yy+1));if(piena<0.85)return}
  out.push([+(q.x1/W*100).toFixed(3),+((e.y-h)/H*100).toFixed(3),+((q.x2-q.x1)/W*100).toFixed(3),+(h/H*100).toFixed(3)])}));
 return out.slice(0,60)}
const lnCalc={};
function righeDi(k,pag){const P=pag===2?retroDi(k):pagSnap(k);if(!P||!P[''])return[];const src=P[''],c=P.Ln;
 if(c&&c.v===3&&c.src===src.length&&Array.isArray(c.b))return c.b;
 const id=k+pag+':'+src.length;if(!lnCalc[id]){lnCalc[id]=1;trovaRighe(src).then(b=>{const v={v:3,src:src.length,b};
  if(pag===2){const R=retroDi(k);if(R&&R['']===src)R.Ln=v}else if(SET['mod'+k]===src)SET['mod'+k+'Ln']=v;
  lsSet(LSS,SET);if(b.length)ridisegna(k)}).catch(e=>console.log(e))}
 return[]}
const lnNo=(k,pag)=>{const R=pagDi(k,pag);return(R?R.LnNo:SET['mod'+k+'LnNo'])||[]};
function disegnaTesti(k,el,T,pag){const tx=(S&&S.tx)||{},ref=T.querySelector('.ek'),ff=ref?getComputedStyle(ref).fontFamily:'Arial,Helvetica,sans-serif',fs=(el.offsetWidth*11/595.3).toFixed(2);
 {const tr=T.getBoundingClientRect(),occ=[...T.querySelectorAll('.tf,.ek')].map(x=>x.getBoundingClientRect()).filter(r=>r.width&&r.height).map(r=>[(r.left-tr.left)/tr.width*100,(r.top-tr.top)/tr.height*100,(r.right-tr.left)/tr.width*100,(r.bottom-tr.top)/tr.height*100]);
  const no=new Set(lnNo(k,pag));
  righeDi(k,pag).forEach((b,i)=>{if(no.has(i))return;const bx2=b[0]+b[2],by2=b[1]+b[3];
   if(occ.some(o=>{const w=Math.min(bx2,o[2])-Math.max(b[0],o[0]),h=Math.min(by2,o[3])-Math.max(b[1],o[1]);return w>0&&h>0&&w*h>0.25*b[2]*b[3]}))return;
   const key=k+pag+':l'+i;T.insertAdjacentHTML('beforeend',`<span class="txu txl" contenteditable="true" spellcheck="false" role="textbox" aria-label="Riga da scrivere${pag===2?' del retro':''}" data-tx="${key}" data-pag="${pag}" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;min-height:${b[3]}%;font-family:${ff.replace(/"/g,"'")};font-size:${fs}px">${esc(tx[key]||'')}</span>`)})}
 txU(k,pag).forEach(b=>{const key=k+pag+':'+txId(b);T.insertAdjacentHTML('beforeend',`<span class="txu" contenteditable="true" spellcheck="false" role="textbox" aria-label="Testo libero${pag===2?' del retro':''}" data-tx="${key}" data-pag="${pag}" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;min-height:${b[3]}%;font-family:${ff.replace(/"/g,"'")};font-size:${fs}px">${esc(tx[key]||'')}</span>`)})}
function disegnaCaselle(k,el,pag){const T=el.querySelector(`.tpl[data-pag="${pag}"]`)||(pag===1?el.querySelector('.tpl'):null);if(!T)return;disegnaTesti(k,el,T,pag);
 const ck=(S&&S.ck)||{},no=new Set(ckNo(k,pag)),L=[];caselleDi(k,pag).forEach((b,i)=>{if(!no.has(i))L.push([b,k+pag+':'+i])});
 ckU(k,pag).forEach(b=>L.push([b,k+pag+':u'+b[0].toFixed(1)+'_'+b[1].toFixed(1)]));
 L.forEach(([b,key],i)=>{const on=!!ck[key];
  T.insertAdjacentHTML('beforeend',`<button type="button" class="ckb${on?' on':''}" data-ck="${key}" data-pag="${pag}" aria-pressed="${on}" aria-label="Casella ${i+1}${pag===2?' del retro':''}: ${on?'sbarrata':'vuota'}" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%">${on?'<i></i><i></i>':''}</button>`)})}
document.addEventListener('click',e=>{if(CKED)return;const b=e.target.closest('.ckb');if(!b||!S)return;e.preventDefault();const k=b.dataset.ck;
 S.ck=S.ck||{};if(S.ck[k])delete S.ck[k];else S.ck[k]=1;S.modificato=Date.now();
 const doc=b.closest('#paper')?'Boll':'Fatt',sx=$(doc==='Boll'?'pWrap':'sWrap')?.scrollLeft,sy=window.scrollY;ridisegna(doc);
 const w=$(doc==='Boll'?'pWrap':'sWrap');if(w&&sx!=null)w.scrollLeft=sx;window.scrollTo(0,sy);
 const nb=document.querySelector(`.ckb[data-ck="${k}"]`);if(nb)nb.focus();if((S.num||'').trim())save(true)});

/* --- il retro come seconda pagina del documento --- */
drawTpl=(o=>function(k){const el=$(k==='Boll'?'paper':'sheet'),R=RB[k]?null:retroDi(k);
 if(!R){o(k);const t=el.querySelector('.tpl');if(t)t.dataset.pag='1';disegnaCaselle(k,el,1);return}
 const F=pagSnap(k),rOn=Array.isArray(R.Campi)&&R.Campi.length>0&&R.Vista!=='ric';let h2='';
 if(rOn){pagSet(k,R);try{o(k);h2=el.innerHTML}catch(e){console.log(e)}finally{pagSet(k,F)}}
 o(k);const t1=el.querySelector('.tpl');if(!t1)return;t1.dataset.pag='1';
 const tmp=document.createElement('div');tmp.innerHTML=h2||`<div class="tpl"><img class="tplimg" src="${R['']}" alt="Retro del modulo"></div>`;
 const t2=tmp.querySelector('.tpl');t2.classList.add('pag2');t2.dataset.pag='2';t2.insertAdjacentHTML('afterbegin','<span class="pagnum">Retro</span>');t1.after(t2);
 // in «Altri dati» resta solo quello che non è né sul fronte né sul retro
 const x1=el.querySelector('.tplx');if(x1&&rOn){const x2=tmp.querySelector('.tplx'),tieni=new Set([...(x2?x2.querySelectorAll('tr'):[])].map(r=>r.textContent));
  x1.querySelectorAll('tr').forEach(r=>{if(!tieni.has(r.textContent))r.remove()});if(R.Campi.some(f=>f.k==='firma_cliente'))x1.querySelectorAll(':scope>div').forEach(d=>d.remove());
  if(!x1.querySelector('tr')&&!x1.querySelector('img'))x1.remove()}
 disegnaCaselle(k,el,1);disegnaCaselle(k,el,2)})(drawTpl);

/* --- sul retro tengo solo i campi che hanno la loro scritta stampata e che non sono già sul fronte --- */
function campiRetro(C,front,P){if(!Array.isArray(C))return C;const fk=new Set((front||[]).map(f=>f.k==='tab'?'tab:'+f.tipo:f.k));
 const righe={};((P&&P.w)||[]).forEach(w=>{(righe[w[5]]=righe[w[5]]||[]).push(w[0])});const testi=Object.values(righe).map(r=>r.join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''));
 const scritta=k=>{const L=[...((OL&&OL[k])||[]),...((OLF&&OLF[k])||[])];if(k==='cap_luogo')L.push(...OL.cap,...OL.luogo);if(k==='luogo_data')L.push(...OL.luogo,...OL.data);if(k==='descrizione')L.push(...OL.lavoro);
  if(!L.length||!testi.length)return!testi.length;return L.some(l=>{const q=l.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return testi.some(t=>new RegExp('(^|[^a-z])'+q+'\\s*[:.]|^\\s*'+q+'\\s*$').test(t))})};
 return C.filter(f=>f.k==='tab'?!fk.has('tab:'+f.tipo):!fk.has(f.k)&&!(f.k==='destinatario'&&fk.has('cliente'))&&scritta(f.k))}
/* --- caricare il retro: lo leggo come un modello, poi rimetto il fronte --- */
async function caricaRetro(k,file,pn){if(RB[k])return;let pf;
 try{say('Apro il retro del foglio…');pf=await pdfInImmagine(file,pn)}catch(e){console.log(e);say('Non riesco ad aprire il PDF del retro. Controlla la connessione e riprova.');return}
 let src;try{const im=new Image();im.src=pf.src;await im.decode();const sc=Math.min(1,1600/im.width),cv=document.createElement('canvas');cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);
  const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);src=cv.toDataURL('image/jpeg',.85);pf.sc=sc}catch{say('Non riesco a leggere il retro.');return}
 const sync=typeof syBusy!=='undefined';if(sync){for(let t=0;syBusy&&t<60;t++)await new Promise(r=>setTimeout(r,250));syBusy=true}
 RB[k]=1;const F=pagSnap(k);let R=null;SET['mod'+k+'Fronte']=F;
 try{pagSet(k,{'':src,Parole:{font:pf.font,W:pf.W*pf.sc,src:src.length,w:pf.parole.map(p=>[p[0],+(p[1]*pf.sc).toFixed(1),+(p[2]*pf.sc).toFixed(1),+(p[3]*pf.sc).toFixed(1),+(p[4]*pf.sc).toFixed(1),p[5]])}});
  await ricostruisci(k);R=pagSnap(k);R.Campi=campiRetro(R.Campi,F.Campi,R.Parole)}
 catch(e){console.log(e)}
 finally{pagSet(k,F);delete SET['mod'+k+'Fronte'];RB[k]=0;if(R)SET['mod'+k+'Retro']=R;
  try{localStorage.setItem(LSS,JSON.stringify(SET))}catch{delete SET['mod'+k+'Retro'];R=null;say('Il retro è troppo pesante per essere salvato su questo dispositivo.')}
  lsSet(LSS,SET);if(sync){syBusy=false;try{syPlan(800)}catch{}}}
 if(R){const c=Array.isArray(R.Campi)&&R.Campi.length;say(c?'Retro aggiunto: è la seconda pagina e si compila con i dati del rapporto.':'Retro aggiunto come seconda pagina.')}
 if($('dlgMod').open&&modK===k)drawMod(k);ridisegna(k)}
drawMod=(o=>function(k){o(k);if(RB[k]||PLAN.nome!=='Ultra'||!SET['mod'+k])return;const b=$('modBody').querySelector('.modbtns');if(!b)return;const R=retroDi(k);
 b.insertAdjacentHTML('beforebegin',`<div class="retrobox">${R?`<img src="${R['']}" alt="Retro del modulo">`:''}<div><b>Retro del foglio</b><br><span class="mut">${R?(Array.isArray(R.Campi)&&R.Campi.length?'Seconda pagina, compilata con i dati del rapporto.':'Seconda pagina del documento.'):'Se il modulo ha anche il retro, caricalo in PDF: diventa la seconda pagina. Un PDF di due pagine viene diviso da solo.'}</span></div>
 <div class="retrobtn"><label class="btn" style="display:inline-flex;align-items:center;margin:0;color:var(--acc)">${R?'Cambia retro':'Carica il retro (PDF)'}<input type="file" id="retroIn" accept="application/pdf,.pdf" hidden></label>${R?'<button type="button" class="del" data-mx="delretro">Rimuovi retro</button>':''}</div></div>`);
 $('retroIn').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(!/pdf$/i.test(f.type)&&!/\.pdf$/i.test(f.name)){say('Il retro va caricato come file PDF, non come foto.');return}caricaRetro(k,f,1)}})(drawMod);
$('dlgMod').addEventListener('click',e=>{const b=e.target.closest('[data-mx]');if(!b)return;
 if(b.dataset.mx==='delretro'){delete SET['mod'+modK+'Retro'];lsSet(LSS,SET);say('Retro rimosso.');drawMod(modK);ridisegna(modK)}
 else if(b.dataset.mx==='del'){delete SET['mod'+modK+'Retro'];delete SET['mod'+modK+'Ck'];lsSet(LSS,SET)}});

/* --- PDF: una pagina A4 per ogni foglio del modulo --- */
snap=(o=>async function(k){const el=$(k==='Boll'?'paper':'sheet');el.classList.add('esporta');try{return await o(k)}finally{el.classList.remove('esporta')}})(snap);
dlPdf=(o=>async function(k){const el=$(k==='Boll'?'paper':'sheet'),t2=el.querySelector('.tpl.pag2');if(!t2)return o(k);
 el.classList.add('esporta');let cut;try{const r=el.getBoundingClientRect();cut=(t2.getBoundingClientRect().top-r.top)/r.height}finally{el.classList.remove('esporta')}
 const cv=await snap(k);await loadJs(LIBS.pdf);const{jsPDF}=window.jspdf,doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'}),m=k==='Boll'?8:0;
 const pezzi=[[0,Math.round(cv.height*cut)],[Math.round(cv.height*cut),cv.height]];
 pezzi.forEach(([a,z],i)=>{const c=document.createElement('canvas');c.width=cv.width;c.height=Math.max(1,z-a);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(cv,0,a,cv.width,z-a,0,0,cv.width,z-a);
  if(i)doc.addPage('a4','portrait');let w=210-2*m,h=w*c.height/c.width;if(h>297-2*m){h=297-2*m;w=h*c.width/c.height}doc.addImage(c.toDataURL('image/jpeg',.92),'JPEG',(210-w)/2,m,w,h)});
 return saveFile(nomeFile(k,'pdf'),doc.output('blob'))})(dlPdf);

/* --- aggiungere o togliere caselle a mano sul modello --- */
document.head.insertAdjacentHTML('beforeend',`<style id="fxcked">
.cked .tpl{cursor:crosshair}.cked .ckb{outline:2px solid #0777fc;background:rgba(7,119,252,.15)}.cked .ek{pointer-events:none}
#ckBar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:60;display:flex;gap:10px;align-items:center;max-width:calc(100% - 24px);padding:10px 12px 10px 16px;border-radius:14px;background:#0b1b33;color:#fff;font:14px/1.3 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35);flex-wrap:wrap;width:max-content}
#ckBar>span{flex:1 1 200px;min-width:0}#ckBar .tipo{flex:none}
#ckBar button{flex:none;border:0;border-radius:10px;padding:9px 16px;background:#0777fc;color:#fff;font-weight:700;cursor:pointer}
</style>`);
function ckEdit(k){CKED=k;const el=$(k==='Boll'?'paper':'sheet');el.classList.add('cked');
 if(!$('ckBar'))document.body.insertAdjacentHTML('beforeend','<div id="ckBar" role="status"><span>Tocca il foglio dove vuoi una casella da sbarrare. Tocca una casella per toglierla.</span><button type="button" id="ckFine">Fine</button></div>');
 $('ckFine').onclick=ckFine;el.scrollIntoView({block:'start',behavior:'smooth'})}
function ckFine(){if(!CKED)return;$(CKED==='Boll'?'paper':'sheet').classList.remove('cked');CKED=null;$('ckBar')?.remove();say('Caselle salvate.')}
['pointerdown','mousedown'].forEach(t=>document.addEventListener(t,e=>{if(CKED&&e.target.closest('#paper,#sheet'))e.preventDefault()},true));
document.addEventListener('click',e=>{if(!CKED)return;const el=$(CKED==='Boll'?'paper':'sheet');if(!el.contains(e.target))return;if(e.target.closest('.txu')||(CKT==='tx'&&!e.target.closest('.ckb')))return;e.preventDefault();e.stopPropagation();
 const k=CKED,b=e.target.closest('.ckb');
 if(b){const pag=+b.dataset.pag,key=b.dataset.ck,id=key.slice((k+pag+':').length);let u=ckU(k,pag).slice(),no=ckNo(k,pag).slice();
  if(id[0]==='u')u=u.filter(q=>'u'+q[0].toFixed(1)+'_'+q[1].toFixed(1)!==id);else no.push(+id);ckSalva(k,pag,u,no);if(S&&S.ck)delete S.ck[key]}
 else{const T=e.target.closest('.tpl');if(!T)return;const pag=+(T.dataset.pag||1),r=T.querySelector('.tplimg')?.getBoundingClientRect()||T.getBoundingClientRect();
  if(e.clientY>r.bottom)return;const sz=r.width*0.024,x=(e.clientX-r.left-sz/2)/r.width*100,y=(e.clientY-r.top-sz/2)/r.height*100;
  const u=ckU(k,pag).slice();u.push([+x.toFixed(3),+y.toFixed(3),+(sz/r.width*100).toFixed(3),+(sz/r.height*100).toFixed(3)]);ckSalva(k,pag,u,ckNo(k,pag))}
 ridisegna(k);requestAnimationFrame(()=>$(k==='Boll'?'paper':'sheet').classList.add('cked'))},true);

// pulsante visibile accanto a «Carica modello», solo quando il documento è sul modulo caricato
document.querySelectorAll('[data-mod]').forEach(b=>{const n=document.createElement('button');n.className='zb ckadd';n.dataset.ckadd=b.dataset.mod;n.hidden=true;
 n.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" style="vertical-align:-2px;margin-right:5px"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M12 8v8M8 12h8"/></svg>Aggiungi caselle';b.after(n)});
function ckBtn(){document.querySelectorAll('[data-ckadd]').forEach(n=>{const k=n.dataset.ckadd;n.hidden=!tplOn(k)})}
drawPaper=(o=>function(){const r=o.apply(this,arguments);ckBtn();return r})(drawPaper);drawSheet=(o=>function(){const r=o.apply(this,arguments);ckBtn();return r})(drawSheet);
document.addEventListener('click',e=>{const b=e.target.closest('[data-ckadd]');if(!b)return;const k=b.dataset.ckadd;if(CKED===k){ckFine();return}if(CKED)ckFine();ckEdit(k)});

/* --- caselle di testo libero --- */
document.head.insertAdjacentHTML('beforeend',`<style id="fxtxu">
.txu{position:absolute;z-index:3;display:block;box-sizing:border-box;padding:0 2px;color:#000;line-height:1.15;white-space:pre-wrap;word-break:break-word;outline:1.5px dashed rgba(7,119,252,.6);outline-offset:1px;background:rgba(255,255,255,.01);cursor:text}
.txl{display:flex;align-items:flex-end;outline:0;border-bottom:2px solid rgba(7,119,252,.35);white-space:nowrap;overflow:hidden}.txl:focus{border-bottom-color:#0777fc}
.txu:focus{outline:2px solid #0777fc;background:rgba(7,119,252,.06)}
.esporta .txu{outline:0;background:none}.esporta .txl{border-bottom-color:transparent}.cked .txu{pointer-events:auto;cursor:pointer;outline:2px solid #0777fc;background:rgba(7,119,252,.15)}
#ckBar .tipo{display:flex;gap:4px;background:rgba(255,255,255,.12);border-radius:10px;padding:3px}#ckBar .tipo button{background:transparent;padding:7px 12px}#ckBar .tipo button[aria-pressed="true"]{background:#fff;color:#0b1b33}
</style>`);
let CKT='ck';
document.addEventListener('input',e=>{const t=e.target.closest&&e.target.closest('.txu');if(!t||!S)return;S.tx=S.tx||{};const v=t.innerText.replace(/\n$/,'');if(v)S.tx[t.dataset.tx]=v;else delete S.tx[t.dataset.tx];S.modificato=Date.now()});
document.addEventListener('focusout',e=>{const t=e.target.closest&&e.target.closest('.txu');if(t&&S&&(S.num||'').trim())save(true)});
// barra: scelta tra casella da sbarrare e casella di testo
ckEdit=(o=>function(k){o(k);const bar=$('ckBar');if(!bar||bar.querySelector('.tipo'))return;CKT='ck';
 bar.querySelector('span').textContent='Tocca il foglio dove vuoi la casella. Tocca una casella per toglierla.';
 bar.insertAdjacentHTML('afterbegin','<div class="tipo" role="group" aria-label="Tipo di casella"><button type="button" data-ct="ck" aria-pressed="true">Da sbarrare</button><button type="button" data-ct="tx" aria-pressed="false">Da scrivere</button></div>');
 bar.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{CKT=b.dataset.ct;bar.querySelectorAll('[data-ct]').forEach(x=>x.setAttribute('aria-pressed',x===b))})})(ckEdit);
document.addEventListener('click',e=>{if(!CKED)return;const el=$(CKED==='Boll'?'paper':'sheet');if(!el.contains(e.target))return;const k=CKED,t=e.target.closest('.txu');
 if(t){e.preventDefault();e.stopImmediatePropagation();const pag=+t.dataset.pag,id=t.dataset.tx.slice((k+pag+':').length);if(id[0]==='l'){const R=pagDi(k,pag),no=lnNo(k,pag).concat(+id.slice(1));if(R)R.LnNo=no;else SET['mod'+k+'LnNo']=no;lsSet(LSS,SET)}else txSalva(k,pag,txU(k,pag).filter(b=>txId(b)!==id));if(S&&S.tx)delete S.tx[t.dataset.tx];
  ridisegna(k);requestAnimationFrame(()=>el.classList.add('cked'));return}
 if(CKT!=='tx'||e.target.closest('.ckb'))return;const T=e.target.closest('.tpl');if(!T)return;e.preventDefault();e.stopImmediatePropagation();
 const pag=+(T.dataset.pag||1),r=T.querySelector('.tplimg')?.getBoundingClientRect()||T.getBoundingClientRect();if(e.clientY>r.bottom)return;
 const w=Math.min(r.width*0.3,r.right-e.clientX),h=r.width*0.026,x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top-h/2)/r.height*100;
 const u=txU(k,pag).slice();u.push([+x.toFixed(3),+y.toFixed(3),+(w/r.width*100).toFixed(3),+(h/r.height*100).toFixed(3)]);txSalva(k,pag,u);
 ridisegna(k);requestAnimationFrame(()=>el.classList.add('cked'))},true);
