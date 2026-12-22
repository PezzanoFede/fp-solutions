/* ---------- sposta i campi ---------- */
document.body.insertAdjacentHTML('beforeend','<dialog id="dlgPos" class="posdlg"></dialog>');
const PLAB={num:'N° rapporto',data:'Data',cliente:'Cliente',via:'Via',cap:'CAP',luogo:'Luogo',cap_luogo:'CAP e luogo',mese_anno:'Mese e anno',lavoro:'Lavoro eseguito',descrizione:'Descrizione',
 totMo:"Totale mano d'opera",totInv:'Totale macchinari e noleggi',totMat:'Totale materiali',ribMo:"Ribasso mano d'opera",ribInv:'Ribasso macchinari',ribMat:'Ribasso materiali',manNr:'Manutenzione termopompa (nr)',
 netto:'Totale netto',iva:'IVA',mese:'Mese',anno:'Anno',iva_lab:'Scritta «Iva %»',valuta:'Valuta (CHF / EUR)',pie1:'Piè di pagina, riga 1',pie2:'Piè di pagina, riga 2',pie3:'Piè di pagina, riga 3',arrotondamento:'Arrotondamento',totale:'Totale',firma_cliente:'Firma del cliente',destinatario:'Destinatario (cliente, via, CAP)',luogo_data:'Luogo e data',titolo:'Titolo',
 'tab:ore':'Griglia delle ore','tab:mat':'Tabella materiali','tab:righe':'Righe della fattura'};
const PKEYS={Boll:['cliente','data','via','cap_luogo','luogo','cap','num','mese_anno','mese','anno','tab:ore','tab:mat','lavoro','totMo','totInv','totMat','ribMo','ribInv','ribMat','manNr','netto','totale','firma_cliente'],
 Fatt:['destinatario','luogo_data','data','num','titolo','descrizione','tab:righe','netto','iva','iva_lab','valuta','arrotondamento','totale','pie1','pie2','pie3']};
const pkey=f=>f.k==='tab'?'tab:'+f.tipo:f.k;
let PK='Boll',PC=[],PS=-1,PZ=1;
function openPos(k){PK=k;PC=JSON.parse(JSON.stringify(SET['mod'+k+'Campi']||[]));PS=-1;PZ=1;drawPos();$('dlgPos').showModal()}
function newTab(tipo){const ore=tipo==='ore',cols=ore?OREK.slice():tipo==='mat'?['descrizione','unita','quantita','prezzo','importo']:['descrizione','quantita','prezzo','importo'];
 const wg=ore?[.28,.07,.07,.07,.07,.07,.07,.1,.1,.1]:tipo==='mat'?[.5,.1,.1,.15,.15]:[.55,.13,.16,.16];const xs=[0];wg.forEach(w=>xs.push(+(xs[xs.length-1]+w).toFixed(4)));xs[xs.length-1]=1;
 const nb=ore?7:6;return{k:'tab',tipo,x:5,y:30,w:90,h:26,xs,ys:Array.from({length:nb+1},(_,i)=>+(i/nb).toFixed(4)),head:ore,cols,rows:ore?Array(nb-1).fill('auto'):[]}}
function drawPos(){const D=$('dlgPos'),sc=D.querySelector('.pscroll'),st=sc?[sc.scrollLeft,sc.scrollTop]:[0,0],f=PC[PS];
 D.innerHTML=`<div class="ph2"><b>Sposta i campi</b><button type="button" data-px="close">Chiudi</button></div>
 <p class="phint">Trascina ogni riquadro blu sulla casella giusta del tuo modulo e allargalo dall'angolo. Le tabelle si spostano intere.</p>
 <div class="pscroll"><div class="pstage" style="width:${PZ*100}%"><img src="${SET['mod'+PK]}" alt="Il tuo modulo">${PC.map((b,i)=>`<div class="pbox${i===PS?' on':''}" data-pi="${i}" style="left:${b.x}%;top:${b.y}%;width:${b.w}%;height:${b.h}%">${b.k==='tab'?`<div class="pgrid">${b.xs.slice(1,-1).map(x=>`<i style="left:${x*100}%;top:0;bottom:0;width:1px"></i>`).join('')}${b.ys.slice(1,-1).map(y=>`<i style="top:${y*100}%;left:0;right:0;height:1px"></i>`).join('')}</div>`:''}<span>${esc(PLAB[pkey(b)]||b.k)}</span><i class="rz"></i></div>`).join('')}</div></div>
 <div class="ptool">${f?`<b>${esc(PLAB[pkey(f)]||f.k)}</b>${f.k==='tab'?`<button type="button" data-px="rm1" aria-label="Una riga in meno">Righe −</button><span class="num">${f.ys.length-1}</span><button type="button" data-px="rp1" aria-label="Una riga in più">Righe +</button>`:''}<button type="button" data-px="fm" aria-label="Testo più piccolo">A−</button><button type="button" data-px="fp" aria-label="Testo più grande">A+</button><button type="button" class="del" data-px="rm">Togli</button>`:`<b>${PC.length} campi sul modulo</b>`}<button type="button" data-px="zoom">${PZ>1?'Riduci':'Ingrandisci'}</button></div>
 ${f&&f.k==='tab'&&f.tipo==='ore'?`<div class="prows">${f.rows.map((r,i)=>`<label>Riga ${i+1}<select data-pr="${i}"><option value="auto"${r==='auto'?' selected':''}>Libera: la riempie l'app</option><option value="nessuna"${r==='nessuna'?' selected':''}>Non usare</option>${SEZ.flatMap(s=>s.rows).map(([id,lab])=>`<option value="${id}"${r===id?' selected':''}>${esc((S&&S.rows[id]&&S.rows[id].lab)||lab)}</option>`).join('')}</select></label>`).join('')}</div>`:''}<div class="pchips">${PKEYS[PK].map(key=>`<button type="button" class="${PC.some(b=>pkey(b)===key)?'ok':''}" data-pc="${key}">${esc(PLAB[key])}</button>`).join('')}</div>
 <div class="pfoot"><button type="button" data-px="auto">Rifai in automatico</button><button type="button" class="pri" data-px="save">Salva</button></div>`;
 const s2=D.querySelector('.pscroll');s2.scrollLeft=st[0];s2.scrollTop=st[1]}
$('dlgPos').addEventListener('change',e=>{const sl=e.target.closest('[data-pr]');if(!sl||!PC[PS])return;const rw=PC[PS].rows,i=+sl.dataset.pr;if(S.rows&&S.rows[sl.value]||/^[a-z]/.test(sl.value)&&!['auto','nessuna'].includes(sl.value))PC.forEach(t=>{if(t.k==='tab'&&t.tipo==='ore')t.rows.forEach((r,j)=>{if(r===sl.value&&!(t===PC[PS]&&j===i))t.rows[j]='auto'})});rw[i]=sl.value;drawPos()});
$('dlgPos').addEventListener('click',async e=>{const c=e.target.closest('[data-pc]'),D=$('dlgPos');
 if(c){const key=c.dataset.pc;let i=PC.findIndex(b=>pkey(b)===key);
  if(i<0){const sc=D.querySelector('.pscroll'),stg=D.querySelector('.pstage');let b;
   if(key.startsWith('tab:'))b=newTab(key.slice(4));else{const big=['lavoro','descrizione','destinatario'].includes(key),fi=key==='firma_cliente';b={k:key,x:30,y:0,w:big?50:fi?28:30,h:big?12:fi?7:3.6,ml:big&&key!=='destinatario'?1:0}}
   b.y=+Math.max(0,Math.min(100-b.h,(sc.scrollTop+sc.clientHeight/2)/stg.offsetHeight*100-b.h/2)).toFixed(2);PC.push(b);i=PC.length-1}
  PS=i;drawPos();const bx=D.querySelector('.pbox.on');if(bx)bx.scrollIntoView({block:'center',inline:'center',behavior:'smooth'});return}
 const b=e.target.closest('[data-px]');if(!b)return;const a=b.dataset.px,f=PC[PS];
 if(a==='close')D.close();
 else if(a==='zoom'){PZ=PZ>1?1:2.2;drawPos()}
 else if((a==='fm'||a==='fp')&&f){f.fs=+Math.min(3,Math.max(.4,(f.fs||1)*(a==='fp'?1.12:1/1.12))).toFixed(3);say('Grandezza del testo: '+Math.round(f.fs*100)+' %')}
 else if((a==='rm1'||a==='rp1')&&f&&f.k==='tab'){const nb=Math.max(f.head?2:1,Math.min(40,f.ys.length-1+(a==='rp1'?1:-1)));f.ys=Array.from({length:nb+1},(_,i)=>+(i/nb).toFixed(4));
  if(f.tipo==='ore'){const nd=nb-(f.head?1:0);while(f.rows.length<nd)f.rows.push('auto');f.rows.length=nd}drawPos()}
 else if(a==='rm'&&f){PC.splice(PS,1);PS=-1;drawPos()}
 else if(a==='auto'){const L=SET['mod'+PK+'Lay'];const ok=await posaFoto(PK,L);if(ok){PC=JSON.parse(JSON.stringify(SET['mod'+PK+'Campi']));PS=-1;drawPos();say('Campi rimessi in automatico.')}else say('Non trovo righe e caselle su questa immagine: posiziona i campi a mano.')}
 else if(a==='save'){SET['mod'+PK+'Campi']=PC;delete SET['mod'+PK+'Vista'];lsSet(LSS,SET);D.close();say(PC.length?'Posizioni salvate.':'Nessun campo sul modulo: viene usata la versione ricostruita.');
  if(S){if(PK==='Boll')drawPaper();else drawSheet();requestAnimationFrame(fit)}if($('dlgMod').open)drawMod(PK)}});
{let drag=null;const D=$('dlgPos');
 D.addEventListener('pointerdown',e=>{const bx=e.target.closest('.pbox');if(!bx)return;e.preventDefault();const i=+bx.dataset.pi,stg=D.querySelector('.pstage').getBoundingClientRect();
  if(PS!==i){PS=i;drawPos();const nb=D.querySelector(`.pbox[data-pi="${i}"]`);drag={i,bx:nb,rz:e.target.classList.contains('rz'),sx:e.clientX,sy:e.clientY,o:{...PC[i]},W:stg.width,H:stg.height,moved:0};return}
  drag={i,bx,rz:e.target.classList.contains('rz'),sx:e.clientX,sy:e.clientY,o:{...PC[i]},W:stg.width,H:stg.height,moved:0};try{bx.setPointerCapture(e.pointerId)}catch{}});
 D.addEventListener('pointermove',e=>{if(!drag)return;const p=PC[drag.i],dx=(e.clientX-drag.sx)/drag.W*100,dy=(e.clientY-drag.sy)/drag.H*100;if(Math.abs(dx)+Math.abs(dy)>.2)drag.moved=1;
  if(drag.rz){p.w=+Math.max(2,Math.min(100-p.x,drag.o.w+dx)).toFixed(2);p.h=+Math.max(1,Math.min(100-p.y,drag.o.h+dy)).toFixed(2)}
  else{p.x=+Math.max(0,Math.min(100-p.w,drag.o.x+dx)).toFixed(2);p.y=+Math.max(0,Math.min(100-p.h,drag.o.y+dy)).toFixed(2)}
  Object.assign(drag.bx.style,{left:p.x+'%',top:p.y+'%',width:p.w+'%',height:p.h+'%'})});
 const end=()=>{drag=null};D.addEventListener('pointerup',end);D.addEventListener('pointercancel',end)}
/* finestra del modello: comandi del foglio */
{const _dm=drawMod;drawMod=function(k){_dm(k);if(PLAN.nome!=='Ultra'||!SET['mod'+k])return;const C=SET['mod'+k+'Campi'],bt=$('modBody').querySelector('.modbtns');if(!bt)return;
 const pv=$('modBody').querySelector('.modprev');if(pv&&tplOn(k)){const nx=pv.nextElementSibling;if(nx&&nx.tagName==='P')nx.remove();pv.outerHTML=`<div class="modok"><img src="${SET['mod'+k]}" alt="Modulo caricato"><div></div></div>`}
 const ok=$('modBody').querySelector('.modok div');
 if(Array.isArray(C)&&C.length){if(tplOn(k)&&ok)ok.innerHTML=`<b>Compilato sul tuo foglio</b><br><span class="mut">${k==='Boll'?'Il bollettino':'La fattura'} ha l'aspetto del tuo modulo: tocca le caselle per scriverci.</span>`;
  bt.insertAdjacentHTML('afterbegin',`<button type="button" class="pri" data-mx="pos">Sposta i campi</button>${layOn(k)?`<button type="button" data-mx="vista">${tplOn(k)?'Usa la versione ricostruita':'Usa il mio foglio'}</button>`:''}`)}
 else bt.insertAdjacentHTML('afterbegin','<button type="button" data-mx="pos">Metti i campi sul foglio</button>')}}
$('dlgMod').addEventListener('click',async e=>{const b=e.target.closest('[data-mx]');if(!b)return;const a=b.dataset.mx;
 if(a==='pos'){$('dlgMod').close();if(!(SET['mod'+modK+'Campi']||[]).length)await posaFoto(modK,SET['mod'+modK+'Lay']);openPos(modK)}
 else if(a==='vista'){if(tplOn(modK))SET['mod'+modK+'Vista']='ric';else delete SET['mod'+modK+'Vista'];lsSet(LSS,SET);drawMod(modK);if(S){if(modK==='Boll')drawPaper();else drawSheet();requestAnimationFrame(fit)}}
 else if(a==='del'){delete SET['mod'+modK+'Campi'];delete SET['mod'+modK+'R'];delete SET['mod'+modK+'Vista'];lsSet(LSS,SET)}});
