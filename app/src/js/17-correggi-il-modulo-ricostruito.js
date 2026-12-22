/* ---------- correggi il modulo ricostruito ---------- */
document.body.insertAdjacentHTML('beforeend','<dialog id="dlgLay" class="layed"></dialog>');
const TIPO_N={campi:'Riga di campi',tabella_ore:'Griglia delle ore',tabella_materiali:'Tabella materiali',tabella_righe:'Righe della fattura',testo:'Riquadro di testo',totali:'Totali',firme:'Firme',nota:'Testo fisso'};
const CAMPO_N={num:'N° rapporto',data:'Data',cliente:'Cliente',via:'Via',cap:'CAP',luogo:'Luogo',cap_luogo:'CAP e luogo',mese_anno:'Mese e anno',luogo_data:'Luogo e data',destinatario:'Indirizzo del cliente',titolo:'Titolo / oggetto',vuoto:'Nessun dato'};
const COL_N={voce:'Nome della voce',nome:'Nome operaio',lun:'Lunedì',mar:'Martedì',mer:'Mercoledì',gio:'Giovedì',ven:'Venerdì',sab:'Sabato',unita:'Unità',totale:'Totale ore',tariffa:'Tariffa',importo:'Importo',descrizione:'Descrizione',quantita:'Quantità',prezzo:'Prezzo',sconto:'Sconto',posizione:'N° riga',vuota:'Vuota'};
const VOCE_N={totMo:"Totale mano d'opera",totInv:'Totale inventario',totMat:'Totale materiali',ribMo:"Ribasso mano d'opera",ribInv:'Ribasso inventario',ribMat:'Ribasso materiali',manNr:'Manutenzioni (Nr)',netto:'Totale netto',iva:'IVA',mese:'Mese',anno:'Anno',iva_lab:'Scritta «Iva %»',valuta:'Valuta (CHF / EUR)',pie1:'Piè di pagina, riga 1',pie2:'Piè di pagina, riga 2',pie3:'Piè di pagina, riga 3',arrotondamento:'Arrotondamento',totale:'Totale IVA inclusa',lavoro:'Lavoro eseguito',descrizione:'Descrizione',firma_cliente:'Firma del cliente',vuoto:'Nessun dato'};
const rigaN=()=>{const o={sezione:'Titolo di sezione',auto:'Riga libera (voci usate)'};SEZ.forEach(s=>s.rows.forEach(([id,lab])=>o[id]=(S&&S.rows[id]&&S.rows[id].lab)||lab));o.nessuna='Riga vuota';return o};
let LE=null,LEK='Boll';
const LE_ARR={campi:'campi',tabella_ore:'colonne',tabella_materiali:'colonne',tabella_righe:'colonne',testo:'voci',totali:'voci',firme:'voci'};
const NUOVO={campi:{etichetta:'',dato:'vuoto',larghezza:6},colonne:{etichetta:'',dato:'vuota'},righe:{etichetta:'',dato:'auto'},voci:{etichetta:'',dato:'vuoto'}};
function openLayEd(k){LEK=k;LE=JSON.parse(JSON.stringify(SET['mod'+k+'Lay']));drawLayEd();$('dlgLay').showModal()}
function drawLayEd(){const D=$('dlgLay'),sc=D.querySelector('.lbody'),top=sc?sc.scrollTop:0;
 const sel=(names,v,attrs)=>`<select ${attrs}>${Object.entries(names).map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
 const items=(b,i,arr,names,lab)=>`<div class="lsub">${lab}</div>${(b[arr]||[]).map((x,j)=>`<div class="lrow"><input value="${esc(x.etichetta)}" placeholder="Etichetta" data-b="${i}" data-a="${arr}" data-i="${j}" data-f="etichetta">${sel(names,x.dato,`data-b="${i}" data-a="${arr}" data-i="${j}" data-f="dato"`)}<button type="button" class="x" data-op="rmi" data-b="${i}" data-a="${arr}" data-i="${j}" aria-label="Togli"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`).join('')}<button type="button" class="add" data-op="addi" data-b="${i}" data-a="${arr}">+ Aggiungi</button>`;
 const blocchi=LE.blocchi.map((b,i)=>{const t=b.tipo;let h='';
  if(t!=='campi'&&t!=='nota')h+=`<div class="lrow"><input value="${esc(b.titolo)}" placeholder="Titolo del blocco (facoltativo)" data-b="${i}" data-f="titolo"></div>`;
  if(t==='campi')h+=items(b,i,'campi',CAMPO_N,'Campi, da sinistra a destra');
  if(t.startsWith('tabella'))h+=items(b,i,'colonne',COL_N,'Colonne');
  if(t==='tabella_ore')h+=items(b,i,'righe',rigaN(),'Righe');
  if(t==='tabella_materiali'||t==='tabella_righe')h+=`<div class="lrow"><span style="flex:1;font-size:13px">Righe vuote da mostrare</span><input type="number" min="0" max="30" style="max-width:90px" value="${b.righe_vuote||0}" data-b="${i}" data-f="righe_vuote"></div>`;
  if(t==='testo'||t==='totali'||t==='firme')h+=items(b,i,'voci',VOCE_N,t==='testo'?'Contenuto':t==='firme'?'Firme':'Voci');
  if(t==='testo')h+=`<div class="lrow"><span style="flex:1;font-size:13px">Altezza (righe)</span><input type="number" min="1" max="20" style="max-width:90px" value="${b.righe_vuote||3}" data-b="${i}" data-f="righe_vuote"></div>`;
  if(t==='nota')h+=`<textarea data-b="${i}" data-f="testo" placeholder="Testo stampato">${esc(b.testo)}</textarea>`;
  return`<div class="lcard"><div class="lct"><b>${i+1}. ${TIPO_N[t]||t}</b><button type="button" data-op="up" data-b="${i}" aria-label="Sposta su">Su</button><button type="button" data-op="dn" data-b="${i}" aria-label="Sposta giù">Giù</button><button type="button" class="x" data-op="rmb" data-b="${i}">Elimina</button></div>${h}</div>`}).join('');
 D.innerHTML=`<div class="lh2"><b>Correggi il modulo</b><button type="button" data-op="close">Chiudi</button></div>
 <div class="lbody"><p class="lhint">Controlla quello che l'app ha letto dal tuo modulo: puoi cambiare le scritte, scegliere quale dato va in ogni casella, spostare o togliere i blocchi.</p>
 <div class="lcard"><div class="lct"><b>Intestazione</b></div><div class="lrow"><input value="${esc(LE.ditta&&LE.ditta.nome||'')}" placeholder="Nome della ditta" data-top="ditta"></div>
 <div class="lrow"><textarea data-top="righe" placeholder="Indirizzo e contatti (una riga ciascuno)" style="min-height:54px">${esc((LE.ditta&&LE.ditta.righe||[]).join('\n'))}</textarea></div>
 <div class="lrow"><input value="${esc(LE.titolo||'')}" placeholder="Titolo del modulo" data-top="titolo"><input type="color" value="${/^#[0-9a-f]{6}$/i.test(LE.colore||'')?LE.colore:'#1b3a7a'}" data-top="colore" style="flex:none;width:54px;height:40px;padding:2px" aria-label="Colore"></div>
 ${LE.logoImg?`<div class="lrow"><img src="${LE.logoImg}" alt="Logo letto dal modulo" style="max-height:44px;max-width:60%;background:#fff;border-radius:6px;padding:4px"><button type="button" class="x" data-op="nologo">Togli logo</button></div>`:''}</div>
 ${blocchi}
 <div class="lcard"><div class="lrow">${sel(TIPO_N,'campi','id="leNew"')}<button type="button" data-op="addb">+ Aggiungi blocco</button></div></div></div>
 <div class="lfoot"><button type="button" data-op="close">Annulla</button><button type="button" class="pri" data-op="save">Salva</button></div>`;
 D.querySelector('.lbody').scrollTop=top}
{const D=$('dlgLay');
 const put=e=>{const t=e.target;if(t.dataset.top){const v=t.value;if(t.dataset.top==='ditta')LE.ditta={...(LE.ditta||{}),nome:v};else if(t.dataset.top==='righe')LE.ditta={...(LE.ditta||{}),righe:v.split('\n').map(x=>x.trim()).filter(Boolean)};else LE[t.dataset.top]=v;return}
  if(t.dataset.b==null||!t.dataset.f)return;const b=LE.blocchi[+t.dataset.b];if(!b)return;const v=t.type==='number'?Math.max(0,Math.min(30,parseInt(t.value)||0)):t.value;
  if(t.dataset.a){const x=b[t.dataset.a][+t.dataset.i];if(x)x[t.dataset.f]=v}else b[t.dataset.f]=v};
 D.addEventListener('input',put);D.addEventListener('change',put);
 D.addEventListener('click',e=>{const o=e.target.closest('[data-op]');if(!o)return;const op=o.dataset.op,i=+o.dataset.b,B=LE.blocchi;
  if(op==='close'){D.close();return}
  if(op==='save'){SET['mod'+LEK+'Lay']=LE;try{localStorage.setItem(LSS,JSON.stringify(SET))}catch{say('Spazio pieno: impossibile salvare le modifiche.');return}D.close();say('Modulo aggiornato.');if(S){if(LEK==='Boll')drawPaper();else drawSheet();requestAnimationFrame(fit)}if($('dlgMod').open)drawMod(LEK);return}
  if(op==='up'&&i>0)[B[i-1],B[i]]=[B[i],B[i-1]];
  else if(op==='dn'&&i<B.length-1)[B[i+1],B[i]]=[B[i],B[i+1]];
  else if(op==='rmb')B.splice(i,1);
  else if(op==='rmi')B[i][o.dataset.a].splice(+o.dataset.i,1);
  else if(op==='addi'){const a=o.dataset.a;(B[i][a]=B[i][a]||[]).push({...NUOVO[a]})}
  else if(op==='nologo'){delete LE.logoImg;if(LE.logo)LE.logo.presente=false}
  else if(op==='addb'){const t=$('leNew').value,b={tipo:t,titolo:'',campi:[],colonne:[],righe:[],righe_vuote:t==='testo'?3:t.startsWith('tabella')&&t!=='tabella_ore'?5:0,voci:[],testo:''};
   if(t==='campi')b.campi=[{...NUOVO.campi}];if(t.startsWith('tabella'))b.colonne=t==='tabella_ore'?[{etichetta:'',dato:'voce'},...GG.map((g,j)=>({etichetta:g,dato:GIORNI[j]})),{etichetta:'Tot.',dato:'totale'}]:[{etichetta:'Descrizione',dato:'descrizione'},{etichetta:'Quantità',dato:'quantita'},{etichetta:'Prezzo',dato:'prezzo'},{etichetta:'Importo',dato:'importo'}];
   if(t==='tabella_ore')b.righe=Array.from({length:4},()=>({etichetta:'',dato:'auto'}));if(t==='testo')b.voci=[{etichetta:'Lavoro eseguito',dato:LEK==='Boll'?'lavoro':'descrizione'}];
   if(t==='totali')b.voci=[{etichetta:'Totale',dato:LEK==='Boll'?'netto':'totale'}];if(t==='firme')b.voci=[{etichetta:'Firma del cliente',dato:'firma_cliente'}];B.push(b)}
  drawLayEd()})}
$('dlgMod').addEventListener('click',e=>{const b=e.target.closest('[data-mx="edit"]');if(b){$('dlgMod').close();openLayEd(modK)}});
