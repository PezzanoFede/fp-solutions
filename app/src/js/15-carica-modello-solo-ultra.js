/* ---------- carica modello (solo Ultra) ---------- */
const MODN={Boll:'del bollettino',Fatt:'della fattura'};
function applyMod(k){if(PLAN.nome!=='Ultra'||!SET['mod'+k])return;const img=`<img class="modimg" src="${SET['mod'+k]}" alt="Intestazione ${MODN[k]}">`;
 if(k==='Boll'){const h=$('paper').querySelector('.logo,.dnome');if(h)h.outerHTML=img}
 else{const p=$('sheet');p.querySelectorAll('.lg').forEach(e=>e.remove());const d=p.querySelector(':scope>.dnome');if(d)d.remove();p.insertAdjacentHTML('afterbegin',img)}}
{const _dp=drawPaper;drawPaper=function(){_dp();applyMod('Boll')};const _dh=drawSheet;drawSheet=function(){_dh();applyMod('Fatt')}}
function drawMod(k){const m=SET['mod'+k];$('modTit').textContent='Modello '+MODN[k];
 if(PLAN.nome!=='Ultra'){$('modBody').innerHTML=`<div class="lock"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg></div>
 <p style="margin:0 0 8px;font-size:18px;font-weight:700">Disponibile solo con il piano Ultra</p>
 <p class="mut" style="margin:0">Con Ultra carichi il tuo modulo di bollettino e di fattura: l'app lo ricostruisce e lo compila con i dati del rapporto. Il tuo piano attuale è <b>${esc(PLAN.nome)}</b>.</p>
 <div class="modbtns"><button type="button" data-mx="close">Chiudi</button><button type="button" class="pri" data-mx="up">Passa a Ultra</button></div>`;return}
 $('modBody').innerHTML=`<p class="mut" style="margin:0 0 6px">Carica il tuo modulo ${k==='Boll'?'di bollettino':'di fattura'} come <b>file PDF</b>, anche vuoto (da Word o Excel: File → Salva come → PDF). Le foto non vanno bene: dal PDF l'app legge le scritte esatte del modulo. Il bollettino e la fattura avranno l'aspetto del tuo modulo: l'app trova righe, colonne e caselle e le compila con i dati di «Compila».</p>
 ${m?(layOn(k)?`<div class="modok"><img src="${m}" alt="Modulo caricato"><div><b>Modulo ricostruito</b><br><span class="mut">${k==='Boll'?'Il bollettino':'La fattura'} viene compilat${k==='Boll'?'o':'a'} sul tuo modulo.</span></div></div>`:`<img class="modprev" src="${m}" alt="Modello attuale"><p class="mut" style="margin:4px 0 0;font-size:13px">Non ancora ricostruito: per ora è usato come intestazione.</p>`):'<p style="margin:10px 0"><b>Nessun modello caricato.</b></p>'}
 <div class="modbtns"><label class="btn" style="display:inline-flex;align-items:center;justify-content:center;margin:0;color:var(--acc);font-size:15px">${m?'Cambia modello (PDF)':'Scegli il file PDF'}<input type="file" id="modIn" accept="application/pdf,.pdf" hidden></label>${m&&layOn(k)?'<button type="button" class="pri" data-mx="edit">Correggi il modulo</button>':''}${m?'<button type="button" data-mx="rebuild">'+(layOn(k)?'Ricostruisci di nuovo':'Ricostruisci')+'</button><button type="button" class="del" data-mx="del">Rimuovi modello</button>':''}<button type="button" class="pri" data-mx="close">Fatto</button></div>`;
 $('modIn').onchange=async e=>{let f=e.target.files[0];e.target.value='';if(!f)return;
  if(!/pdf$/i.test(f.type)&&!/\.pdf$/i.test(f.name)){say('Il modello va caricato come file PDF, non come foto. Da Word o Excel: File → Salva come → PDF.');return}
  const f0=f;let pf;try{say('Apro il PDF…');pf=await pdfInImmagine(f)}catch(er){console.log(er);say('Non riesco ad aprire questo PDF. Controlla di essere connesso a internet e riprova, oppure salvalo di nuovo come PDF.');return}
  f=await (await fetch(pf.src)).blob();
  try{const u=URL.createObjectURL(f),im=new Image();im.src=u;await im.decode();const sc=Math.min(1,1600/im.width),cv=document.createElement('canvas');cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);
   const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);
   const old=SET['mod'+k];SET['mod'+k]=cv.toDataURL('image/jpeg',.85);SET['mod'+k+'Parole']={font:pf.font,W:pf.W*sc,src:SET['mod'+k].length,w:pf.parole.map(p=>[p[0],+(p[1]*sc).toFixed(1),+(p[2]*sc).toFixed(1),+(p[3]*sc).toFixed(1),+(p[4]*sc).toFixed(1),p[5]])};
   try{localStorage.setItem(LSS,JSON.stringify(SET))}catch{SET['mod'+k]=old;say('Immagine troppo grande per essere salvata: prova con una foto più piccola.');return}
   delete SET['mod'+k+'Lay'];delete SET['mod'+k+'Campi'];delete SET['mod'+k+'R'];delete SET['mod'+k+'Vista'];delete SET['mod'+k+'Ck'];delete SET['mod'+k+'Retro'];lsSet(LSS,SET);drawMod(k);ricostruisci(k).then(()=>{if(pf.pages>1)caricaRetro(k,f0,2)});if(k==='Boll')drawPaper();else drawSheet();requestAnimationFrame(fit)}
  catch{say('Non riesco a leggere questo PDF. Prova a salvarlo di nuovo come PDF.')}};
}
let modK='Boll';
document.addEventListener('click',e=>{const b=e.target.closest('[data-mod]');if(!b)return;modK=b.dataset.mod;drawMod(modK);$('dlgMod').showModal()});
$('modX').onclick=()=>$('dlgMod').close();
$('dlgMod').addEventListener('click',e=>{if(e.target.id==='dlgMod'){$('dlgMod').close();return}const b=e.target.closest('[data-mx]');if(!b)return;const a=b.dataset.mx;
 if(a==='close')$('dlgMod').close();
 else if(a==='up'){$('dlgMod').close();say('Per passare a Ultra contatta FedericoPezzanoInnovations: i tuoi rapporti restano gli stessi.')}
 else if(a==='del'){SET['mod'+modK]='';lsSet(LSS,SET);say('Modello rimosso.');drawMod(modK);if(modK==='Boll')drawPaper();else drawSheet();requestAnimationFrame(fit)}});
