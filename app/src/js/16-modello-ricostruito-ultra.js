/* ---------- modello ricostruito (Ultra) ---------- */
function hexT(h,a){const c=/^#([0-9a-f]{6})$/i.exec(h||'');if(!c)return'#eef2f8';const v=parseInt(c[1],16),f=x=>Math.round(x*a+255*(1-a));return`rgb(${f(v>>16&255)},${f(v>>8&255)},${f(v&255)})`}
function layOn(k){const L=SET['mod'+k+'Lay'];return PLAN.nome==='Ultra'&&!!(L&&Array.isArray(L.blocchi)&&L.blocchi.length)}
const GIORNI=['lun','mar','mer','gio','ven','sab'];
function layCompleta(k,L){
 const bl=JSON.parse(JSON.stringify(L.blocchi||[])),has=d=>JSON.stringify(bl).includes('"dato":"'+d+'"'),B=k==='Boll';
 const vuoto=(tipo,x)=>({tipo,titolo:'',campi:[],colonne:[],righe:[],righe_vuote:0,voci:[],testo:'',...x});
 if(B){
  if(!has('cliente')&&!has('destinatario'))bl.unshift(vuoto('campi',{campi:[{etichetta:'Cliente:',dato:'cliente',larghezza:8},{etichetta:'Data:',dato:'data',larghezza:4}]}));
  const ore=SEZ.flatMap(s=>s.rows.map(r=>r[0])).filter(id=>ore_(id)||S.rows[id].nome&&ore_(id));
  let t=bl.find(b=>b.tipo==='tabella_ore');
  const mancano=ore.filter(id=>!bl.some(b=>b.tipo==='tabella_ore'&&b.righe.some(r=>r.dato===id)));
  bl.filter(b=>b.tipo==='tabella_ore').forEach(tb=>tb.righe.forEach(r=>{if(r.dato!=='auto')return;const id=mancano.shift();if(id){r.dato=id;r.etichetta=''}else r.dato='nessuna'}));
  if(mancano.length){if(!t){t=vuoto('tabella_ore',{colonne:[{etichetta:'',dato:'voce'},...GG.map((g,i)=>({etichetta:g,dato:GIORNI[i]})),{etichetta:'Tot.',dato:'totale'},{etichetta:'a '+CS(),dato:'tariffa'},{etichetta:'Importo',dato:'importo'}]});const i=bl.findIndex(b=>b.tipo!=='campi');bl.splice(i<0?bl.length:i,0,t)}
   mancano.forEach(id=>t.righe.push({etichetta:S.rows[id].lab,dato:id}))}
  if(S.mat.some(m=>(m.d||'').trim())&&!bl.some(b=>b.tipo==='tabella_materiali'))bl.push(vuoto('tabella_materiali',{titolo:'Materiale',colonne:[{etichetta:'Descrizione',dato:'descrizione'},{etichetta:'Unità',dato:'unita'},{etichetta:'Quantità',dato:'quantita'},{etichetta:'Prezzo',dato:'prezzo'},{etichetta:'Importo',dato:'importo'}]}));
  if((S.lavoro||'').trim()&&!has('lavoro'))bl.push(vuoto('testo',{voci:[{etichetta:'Lavoro eseguito:',dato:'lavoro'}],righe_vuote:3}));
  if(!has('netto')&&!has('totale'))bl.push(vuoto('totali',{voci:[{etichetta:'Totale netto',dato:'netto'}]}));
  if(S.firma&&!has('firma_cliente'))bl.push(vuoto('firme',{voci:[{etichetta:'Firma del cliente',dato:'firma_cliente'}]}));
 }else{
  if(!has('destinatario')&&!has('cliente'))bl.unshift(vuoto('campi',{campi:[{etichetta:'',dato:'destinatario',larghezza:6}]}));
  if(!bl.some(b=>b.tipo==='tabella_righe'))bl.push(vuoto('tabella_righe',{colonne:[{etichetta:'Descrizione',dato:'descrizione'},{etichetta:'un',dato:'unita'},{etichetta:'Quantità',dato:'quantita'},{etichetta:'Prezzo',dato:'prezzo'},{etichetta:'Totale',dato:'importo'}]}));
  if(!has('totale'))bl.push(vuoto('totali',{voci:[{etichetta:'Totale netto',dato:'netto'},{etichetta:'IVA '+n(SET.iva)+'%',dato:'iva'},{etichetta:'Totale IVA inclusa',dato:'totale'}]}));
 }
 return bl}
function ore_(id){try{return ore(id)}catch{return 0}}
function drawLay(k){
 const L=SET['mod'+k+'Lay'],B=k==='Boll',el=$(B?'paper':'sheet'),T=totals(),d=pd(S.data),fd=pd(S.fData||today()),c=L.colore||'#1b3a7a',t1=hexT(c,.14),t2=hexT(c,.07);
 const v=x=>{x=String(x==null?'':x);return x?(B?`<span class="hw">${esc(x)}</span>`:esc(x)):''},M=x=>x?CS()+' '+chf(x):'';
 let mo=0,inv=0,mt=0;SEZ.forEach(s=>s.rows.forEach(([id])=>{const z=r2(ore_(id)*n(S.rows[id].rate));if(s.k==='mo')mo+=z;else inv+=z}));S.mat.forEach(x=>mt+=r2(n(x.q)*n(x.p)));
 const campo=x=>({num:S.num,data:B?pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear():pad(fd.getDate())+'.'+pad(fd.getMonth()+1)+'.'+fd.getFullYear(),cliente:S.cliente,via:S.via,cap:S.cap,luogo:S.luogo,cap_luogo:[S.cap,S.luogo].filter(Boolean).join(' '),
  mese_anno:MESI[d.getMonth()]+' '+d.getFullYear(),luogo_data:(S.fLuogo||SET.luogo||'')+', '+dataLunga(S.fData||today()),titolo:String(S.titolo||'').toUpperCase()||'RAPPORTO DI LAVORO N. '+S.num})[x]||'';
 const voce=x=>({totMo:M(mo),totInv:M(inv),totMat:M(mt),ribMo:n(S.ribMo)?n(S.ribMo)+' %':'',ribInv:n(S.ribInv)?n(S.ribInv)+' %':'',ribMat:n(S.ribMat)?n(S.ribMat)+' %':'',manNr:n(S.manNr)||'',netto:M(T.net),iva:M(T.iva),arrotondamento:T.arr?M(T.arr):'',totale:M(T.fin)})[x]||'';
 const used=GG.map((_,i)=>SEZ.some(s=>s.rows.some(([id])=>n(S.rows[id].d[i]))));
 const html=[];
 const hasNum=JSON.stringify(L.blocchi).includes('"dato":"num"');
 const logo=L.logoImg||'';
 html.push(`<div class="lh"><div>${logo?`<img src="${logo}" alt="${esc(L.ditta&&L.ditta.nome||SET.ditta)}">`:''}${!logo||!L.logo||!L.logo.presente?`<div class="dn" style="color:${c}">${esc((L.ditta&&L.ditta.nome)||SET.ditta)}</div>`:''}${L.ditta&&L.ditta.righe&&L.ditta.righe.length?`<div class="dr">${esc(L.ditta.righe.join('\n'))}</div>`:''}</div>${hasNum?'':`<div class="lnum">N° ${v(S.num)}</div>`}</div>`);
 if(L.titolo)html.push(`<h2 style="color:${c}">${esc(L.titolo)}</h2>`);
 for(const b of layCompleta(k,L)){
  if(b.titolo&&b.tipo!=='nota')html.push(`<h4 style="color:${c}">${esc(b.titolo)}</h4>`);
  if(b.tipo==='campi'){const tot=b.campi.reduce((a,x)=>a+x.larghezza,0)||12;
   html.push(`<div class="lc">${b.campi.map(x=>{const w=Math.max(1,Math.round(x.larghezza*12/Math.max(12,tot)));const ml=x.dato==='destinatario';
    if(x.dato==='vuoto'&&!x.etichetta)return`<div style="grid-column:span ${w}"></div>`;const EKB={cliente:'cliente',via:'via',cap:'cap',luogo:'luogo',cap_luogo:'cap_luogo',data:B?'data':'fData',luogo_data:'fLuogoData',titolo:'titolo'};const val=ml?`<b>${ek('cliente',S.cliente)}</b>\n${ek('via',S.via)}\n${ek('cap_luogo',[S.cap,S.luogo].filter(Boolean).join(' '))}`:(EKB[x.dato]?ek(EKB[x.dato],campo(x.dato),x.dato==='cap'):v(campo(x.dato)));
    return`<div class="lf${ml?' col':''}" style="grid-column:span ${w}">${x.etichetta?`<small>${esc(x.etichetta)}</small>`:''}<span class="lv${ml?' ml':''}">${val}</span></div>`}).join('')}</div>`)}
  else if(b.tipo==='tabella_ore'){
   const head=b.colonne.map(x=>{const gi=GIORNI.indexOf(x.dato);return`<th style="background:${t1}">${esc(x.etichetta)}${gi>=0&&(used[gi]||String(S.dd[gi]).trim())?`<br>${v(pad(ggm(gi)))}`:''}</th>`}).join('');
   const rows=b.righe.map(r=>{
    if(r.dato==='sezione')return`<tr class="sz"><td colspan="${b.colonne.length}" style="background:${t2}">${esc(r.etichetta)}</td></tr>`;
    const R=S.rows[r.dato],t=R?ore_(r.dato):0,named=R&&!b.colonne.some(x=>x.dato==='nome')&&R.nome;
    return`<tr>${b.colonne.map(x=>{const gi=GIORNI.indexOf(x.dato);
     if(x.dato==='voce')return`<td>${esc(r.etichetta||(R&&R.lab)||'')}${named?' '+v(R.nome):''}</td>`;
     if(!R)return'<td></td>';
     if(gi>=0)return`<td class="c">${B?ek('d:'+r.dato+':'+gi,n(R.d[gi])?R.d[gi]:'',1):n(R.d[gi])?v(R.d[gi]):''}</td>`;
     if(x.dato==='nome')return`<td>${B?ek('n:'+r.dato,R.nome):v(R.nome)}</td>`;if(x.dato==='unita')return`<td class="c">${esc(R.u||'')}</td>`;
     if(x.dato==='totale')return`<td class="c">${t?v(t):''}</td>`;if(x.dato==='tariffa')return`<td class="r">${t&&n(R.rate)?v(chf(n(R.rate))):''}</td>`;
     if(x.dato==='importo')return`<td class="r">${t&&n(R.rate)?v(chf(r2(t*n(R.rate)))):''}</td>`;return'<td></td>'}).join('')}</tr>`}).join('');
   html.push(`<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`)}
  else if(b.tipo==='tabella_materiali'||b.tipo==='tabella_righe'){
   const MR=b.tipo==='tabella_righe';
   const items=MR?T.L.map((l,i)=>({pos:i+1,src:l.src,d:l.d,u:l.u,q:l.q,p:l.p,s:l.s?Math.round(l.s*1000)/10+'%':'',sv:l.s,t:l.t})):S.mat.map((m,i)=>({m,i})).filter(({m})=>(m.d||'').trim()||n(m.q)).map(({m,i},j)=>({pos:j+1,_i:i,d:m.d,u:m.u,q:n(m.q),p:n(m.p),s:'',t:r2(n(m.q)*n(m.p))}));
   const nr=Math.max(items.length+(MR?1:0),Math.min(b.righe_vuote||0,MR?18:12));while(items.length<nr)items.push(null);
   const cell=(x,it)=>{if(MR){const F={descrizione:'d',voce:'d',unita:'u',quantita:'q',prezzo:'p',tariffa:'p',sconto:'s'}[x.dato];if(F){const cl=F==='d'||F==='u'?'':F==='s'?'c':'r';if(!it)return F==='s'?'<td></td>':`<td class="${cl}">${ek('f:new:'+F,'',F==='q'||F==='p')}</td>`;const val=F==='d'?it.d:F==='u'?it.u:F==='q'?chf(it.q):F==='p'?chf(it.p):(it.sv?Math.round(it.sv*1000)/10:'');return`<td class="${cl}">${fe(it,F,val,F!=='d'&&F!=='u')}${F==='s'&&it.sv?'%':''}</td>`}}const EF={descrizione:'d',voce:'d',unita:'u',quantita:'q',prezzo:'p',tariffa:'p'}[x.dato];if(B&&!MR&&EF){const val=!it?'':EF==='d'?it.d:EF==='u'?it.u:EF==='q'?(it.q||''):(it.p?chf(it.p):'');return`<td class="${EF==='d'?'':EF==='p'?'r':'c'}">${ek('m:'+(it?it._i:'new')+':'+EF,val,EF==='q'||EF==='p')}</td>`}if(!it)return`<td></td>`;const f=MR?(y=>esc(String(y))):v;
    switch(x.dato){case'posizione':return`<td class="c">${it.pos}</td>`;case'descrizione':case'voce':return`<td>${f(it.d)}</td>`;case'unita':return`<td class="c">${f(it.u)}</td>`;
     case'quantita':return`<td class="c">${it.q?f(MR?chf(it.q):it.q):''}</td>`;case'prezzo':case'tariffa':return`<td class="r">${it.p?f(chf(it.p)):''}</td>`;case'sconto':return`<td class="c">${f(it.s)}</td>`;
     case'importo':case'totale':return`<td class="r">${it.t?f(chf(it.t)):''}</td>`;default:return'<td></td>'}};
   html.push(`<table><thead><tr>${b.colonne.map(x=>`<th style="background:${t1}">${esc(x.etichetta)}</th>`).join('')}</tr></thead><tbody>${items.map(it=>`<tr>${b.colonne.map(x=>cell(x,it)).join('')}</tr>`).join('')}</tbody></table>`)}
  else if(b.tipo==='testo'){const x=b.voci[0]||{etichetta:'',dato:'vuoto'};const tx=x.dato==='lavoro'?S.lavoro:x.dato==='descrizione'?(S.descr||S.lavoro):'';
   html.push(`${x.etichetta?`<div style="font-size:12px;font-weight:700;margin-top:6px">${esc(x.etichetta)}</div>`:''}<div class="lt" style="min-height:${Math.max(2,b.righe_vuote||3)*24}px">${B&&x.dato==='lavoro'?ek('lavoro',tx,0,1):!B&&x.dato==='descrizione'?ek('descr',tx||'',0,1):B?v(tx):esc(tx||'')}</div>`)}
  else if(b.tipo==='totali'){html.push(`<div class="lto">${b.voci.filter(x=>x.dato!=='lavoro'&&x.dato!=='descrizione'&&x.dato!=='firma_cliente').map(x=>`<div class="${x.dato==='totale'||(x.dato==='netto'&&B)?'b':''}"><span>${esc(x.etichetta)}</span><span>${!B&&x.dato==='totale'?CS()+' '+ek('fTot',chf(T.fin),1):B&&['ribMo','ribInv','ribMat','manNr'].includes(x.dato)?ek(x.dato,n(S[x.dato])||'',1)+(x.dato!=='manNr'&&n(S[x.dato])?' %':''):v(voce(x.dato))}</span></div>`).join('')}</div>`)}
  else if(b.tipo==='firme'){html.push(`<div class="lfi">${b.voci.map(x=>`<div><small>${esc(x.etichetta)}</small><div class="bx">${x.dato==='firma_cliente'&&S.firma?`<img src="${S.firma}" alt="Firma del cliente">`:''}</div></div>`).join('')}</div>`)}
  else if(b.tipo==='nota'){html.push(`<div class="lno">${esc([b.titolo,b.testo].filter(Boolean).join('\n'))}</div>`)}
 }
 el.classList.add('laymode');el.innerHTML=`<div class="lay ${L.carattere||'sans'}">${html.join('')}</div>`}
{const _p=drawPaper;drawPaper=function(){if(layOn('Boll')){try{drawLay('Boll');return}catch(e){console.log(e)}}$('paper').classList.remove('laymode');_p()};
 const _f=drawSheet;drawSheet=function(){if(layOn('Fatt')){try{drawLay('Fatt');return}catch(e){console.log(e)}}$('sheet').classList.remove('laymode');_f()}}
const ERRM={piano:'Questa funzione è inclusa solo nel piano Ultra.',non_attivo:'La lettura dei modelli non è ancora attiva sul server.',chiave:'Il servizio di lettura non accetta la chiave salvata.',limite:'Hai raggiunto il numero massimo di modelli letti questo mese.',immagine:'L\'immagine non è valida o è troppo grande.',illeggibile:'Non riconosco un modulo in questa foto: prova con una foto dritta, intera e ben illuminata.',rifiuto:'Il servizio non ha potuto leggere questa immagine.',occupato:'Il servizio è occupato: riprova tra un minuto.',accesso:'Accesso scaduto: esci e rientra con il tuo codice.',servizio:'Il servizio di lettura non ha risposto. Riprova.',servizio_cf:'Il servizio di lettura di Cloudflare non ha risposto. Riprova.',rete:'Connessione assente: controlla internet e riprova.'};
async function ricostruisci(k){const img=SET['mod'+k];if(!img)return;
 $('modBody').innerHTML=`<div class="scanwait"><span class="scanimg"><img src="${img}" alt="Il tuo modulo"></span><b>Sto preparando il tuo modulo…</b><span class="mut">L'app trova righe, colonne e caselle e ci mette i campi da compilare. Di solito servono 20–60 secondi.</span></div>`;
 if(!$('dlgMod').open)$('dlgMod').showModal();
 const et={};SEZ.forEach(s=>s.rows.forEach(([id,lab])=>et[id]=(S&&S.rows[id]&&S.rows[id].lab)||lab));
 let j={};try{const r=await fetch('/api/modello',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({img:img.split(',')[1],tipo:'image/jpeg',doc:k,etichette:et})});j=await r.json().catch(()=>({}))}catch{j={errore:'rete'}}
 if(!j.ok&&await posaFoto(k,null)){say('Ho trovato righe e caselle del tuo modulo e ci ho messo i campi: controllali con «Sposta i campi».');drawMod(k);if(S){if(k==='Boll')drawPaper();else drawSheet();requestAnimationFrame(fit)}return}
 if(!j.ok){$('modBody').innerHTML=`<p style="margin:12px 0 4px;font-weight:700">Ricostruzione non riuscita</p><p class="mut" style="margin:0">${ERRM[j.errore]||ERRM.servizio} Intanto il modello viene usato come intestazione.</p><p class="mut" style="margin:6px 0 0;font-size:12px">Codice: ${esc(j.errore||'servizio')}</p><div class="modbtns"><button type="button" data-mx="close">Chiudi</button><button type="button" class="pri" data-mx="rebuild">Riprova</button></div>`;return}
 const L=j.layout;
 if(L.logo&&L.logo.presente){try{const im=new Image();im.src=img;await im.decode();const x=L.logo.x/100*im.width,y=L.logo.y/100*im.height,w=L.logo.w/100*im.width,h=L.logo.h/100*im.height;
  if(w>8&&h>8){const cv=document.createElement('canvas'),sc=Math.min(1,500/w);cv.width=Math.round(w*sc);cv.height=Math.round(h*sc);cv.getContext('2d').drawImage(im,x,y,w,h,0,0,cv.width,cv.height);L.logoImg=cv.toDataURL('image/png')}}catch{}}
 SET['mod'+k+'Lay']=L;try{localStorage.setItem(LSS,JSON.stringify(SET))}catch{delete L.logoImg;try{localStorage.setItem(LSS,JSON.stringify(SET))}catch{}}
 const sf=await posaFoto(k,L);say((k==='Boll'?'Bollettino':'Fattura')+(sf?': pronto sul tuo modulo, tocca le caselle per compilarlo.':': modulo ricostruito.'));drawMod(k);
 if(S){if(k==='Boll')drawPaper();else drawSheet();requestAnimationFrame(fit)}}
$('dlgMod').addEventListener('click',e=>{const b=e.target.closest('[data-mx]');if(!b)return;
 if(b.dataset.mx==='rebuild')ricostruisci(modK);
 else if(b.dataset.mx==='del'){delete SET['mod'+modK+'Lay'];lsSet(LSS,SET);if(S){if(modK==='Boll')drawPaper();else drawSheet()}}});
