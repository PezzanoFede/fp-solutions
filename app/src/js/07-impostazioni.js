/* ---------- impostazioni ---------- */
const SF=[['h','Dati della ditta'],['ditta','Nome della ditta'],['h','Tariffe'],['rSpec','Operaio specializzato / ora'],['rSemp','Operaio semplice (aiuto) / ora'],['rKm','Trasferta / Km'],['rSponda','Furgone con sponda / ora'],['rGru','Furgone con gru / ora'],['rSolare','Pompa solare / ora'],['rVuoto','Pompa vuoto / ora'],['rSerp','Pompa x serpentine / ora'],['rAdd','Addolcitore portatile / giorno'],['manPr','Manutenzione termopompa / nr'],
 ['h','Numerazione bollettini'],['start','Primo numero (es. 11 se i primi 10 sono su carta)'],['h','Fattura'],['iva','IVA %'],['luogo','Luogo della fattura'],['f1','Piè di pagina, riga 1 (indirizzo)'],['f2','Piè di pagina, riga 2 (telefono e P. IVA)'],['f3','Piè di pagina, riga 3 (email)']];
function drawLogo(){$('logoPrev').hidden=!LOGO;if(LOGO)$('logoPrev').src=LOGO;$('logoDel').hidden=!LOGO}
$('logoIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const u=URL.createObjectURL(f),im=new Image();im.src=u;await im.decode();const k=Math.min(1,1200/im.width,400/im.height),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  LOGO=SET.logo=c.toDataURL('image/png');lsSet(LSS,SET);drawLogo();say('Logo salvato.')}catch{say('Immagine non valida: usa un file PNG o JPG.')}};
$('logoDel').onclick=()=>{LOGO=SET.logo='';lsSet(LSS,SET);drawLogo();say('Logo rimosso.')};
function drawSet(){drawLogo();$('setForm').innerHTML=SF.map(([k,l])=>k==='h'?`<h3>${l}</h3>`:`<label>${l}<input id="s_${k}" ${typeof SET0[k]==='number'?'inputmode="decimal"':''} value="${esc(SET[k])}"></label>`).join('')}
$('bSet').onclick=async()=>{SF.forEach(([k])=>{if(k!=='h'){const v=$('s_'+k).value;SET[k]=typeof SET0[k]==='number'?n(v):v}});lsSet(LSS,SET);if(db){try{await db.doc('impostazioni/base').set(SET)}catch{}}say('Impostazioni salvate.')};

