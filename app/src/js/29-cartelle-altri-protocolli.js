/* ---------- cartelle (altri protocolli) ---------- */
var cartAtt=null;
const cartelle=()=>Array.isArray(SET.cartelle)?SET.cartelle.filter(c=>c&&c.id&&c.nome):[];
const cartCur=()=>{if(cartAtt===null){try{cartAtt=localStorage.getItem('fp_cartella')||''}catch{cartAtt=''}}return cartelle().some(c=>c.id===cartAtt)?cartAtt:''};
function inCart(r){return (r&&r.cartella&&cartelle().some(c=>c.id===r.cartella)?r.cartella:'')===cartCur()}
const cartNome=id=>id?(cartelle().find(c=>c.id===id)||{}).nome||'Rapporti di lavoro':'Rapporti di lavoro';
function setCart(id){cartAtt=id;try{localStorage.setItem('fp_cartella',id)}catch{}drawList()}
const IC_PEN='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:15px;height:15px"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>';
function drawCart(){let el=$('cartRow');if(!el){const h=document.querySelector('#vList h1');if(!h)return;h.insertAdjacentHTML('afterend','<div id="cartRow" class="crow" role="tablist" aria-label="Cartelle"></div>');el=$('cartRow')}
 const cur=cartCur(),cnt={};Object.values(arc).forEach(r=>{const c=r&&r.cartella&&cartelle().some(x=>x.id===r.cartella)?r.cartella:'';cnt[c]=(cnt[c]||0)+1});
 const chip=(id,nm)=>`<button type="button" class="cchip${cur===id?' on':''}" role="tab" aria-selected="${cur===id}" data-cart="${esc(id)}">${esc(nm)} <span class="cn">${cnt[id]||0}</span></button>`;
 el.innerHTML=chip('','Rapporti di lavoro')+cartelle().map(c=>chip(c.id,c.nome)).join('')+(cur?`<button type="button" class="cchip ed" data-cartx="mod" aria-label="Rinomina o elimina la cartella ${esc(cartNome(cur))}">${IC_PEN} Modifica</button>`:'')+'<button type="button" class="cchip add" data-cartx="new">+ Nuova cartella</button>';
 const h=document.querySelector('#vList h1');if(h)h.textContent=cartNome(cur);
 const b=$('bNew');if(b)b.textContent=cur?'+ Nuovo in «'+cartNome(cur)+'»':'+ Nuovo rapporto'}
drawList=(o=>function(){const r=o.apply(this,arguments);drawCart();return r})(drawList);
document.body.insertAdjacentHTML('beforeend',`<dialog id="dlgCart" class="pop" aria-labelledby="cartTit"><div class="pophead"><b id="cartTit">Nuova cartella</b><button type="button" data-cx="close" aria-label="Chiudi"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="popbody"><p class="mut" id="cartTxt" style="margin:0 0 8px">Crea una cartella per tenere separati altri protocolli, per esempio «Protocolli di collaudo» o «Manutenzioni».</p><label for="cartNm">Nome della cartella</label><input id="cartNm" maxlength="40" placeholder="Es. Protocolli di collaudo"><div class="modbtns" style="margin-top:14px"><button type="button" class="del" data-cx="del" hidden>Elimina cartella</button><button type="button" data-cx="close">Annulla</button><button type="button" class="pri" data-cx="ok">Salva</button></div></div></dialog>`);
let cartMod=null;
function apriCart(id){cartMod=id;const D=$('dlgCart');$('cartTit').textContent=id?'Modifica cartella':'Nuova cartella';$('cartTxt').hidden=!!id;$('cartNm').value=id?cartNome(id):'';D.querySelector('[data-cx="del"]').hidden=!id;D.showModal();setTimeout(()=>$('cartNm').focus(),50)}
$('dlgCart').addEventListener('click',async e=>{const D=$('dlgCart');if(e.target===D){D.close();return}const b=e.target.closest('[data-cx]');if(!b)return;const a=b.dataset.cx;
 if(a==='close'){D.close();return}
 if(a==='ok'){const nm=$('cartNm').value.trim().replace(/\s+/g,' ');if(!nm){say('Scrivi il nome della cartella.');return}if(/^rapporti di lavoro$/i.test(nm)||cartelle().some(c=>c.id!==cartMod&&c.nome.toLowerCase()===nm.toLowerCase())){say('Esiste già una cartella con questo nome.');return}
  const L=cartelle();if(cartMod){const c=L.find(c=>c.id===cartMod);if(c)c.nome=nm}else{const id='c'+Date.now().toString(36);L.push({id,nome:nm});cartAtt=id;try{localStorage.setItem('fp_cartella',id)}catch{}}
  SET.cartelle=L;lsSet(LSS,SET);D.close();drawList();say(cartMod?'Cartella rinominata.':'Cartella «'+nm+'» creata.');return}
 if(a==='del'){const id=cartMod,nm=cartNome(id),rs=Object.values(arc).filter(r=>r&&r.cartella===id);D.close();
  if(!await ask(`Eliminare la cartella «${nm}»?${rs.length?` I suoi ${rs.length} rapporti non vengono cancellati: tornano in «Rapporti di lavoro».`:''}`))return;
  rs.forEach(r=>{delete r.cartella;r.modificato=Date.now()});lsSet(LS,arc);SET.cartelle=cartelle().filter(c=>c.id!==id);lsSet(LSS,SET);setCart('');say('Cartella eliminata.')}});
$('cartNm').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('dlgCart').querySelector('[data-cx="ok"]').click()}});
document.addEventListener('click',e=>{const c=e.target.closest('#cartRow [data-cart]');if(c){setCart(c.dataset.cart);return}const x=e.target.closest('#cartRow [data-cartx]');if(x){if(x.dataset.cartx==='new')apriCart(null);else apriCart(cartCur())}});
{const o=$('bNew').onclick;$('bNew').onclick=e=>{o&&o(e);if(S&&view==='Edit'){const c=cartCur();if(c)S.cartella=c;else delete S.cartella;drawCartSel()}}}
// in «Compila»: scelta della cartella del rapporto
function drawCartSel(){let w=$('cartSelW');if(!cartelle().length){if(w)w.hidden=true;return}
 if(!w){const t=document.querySelector('#vEdit .rh');if(!t)return;t.insertAdjacentHTML('afterend','<div id="cartSelW" style="margin:0 0 10px"><label for="cartSel">Cartella</label><select id="cartSel"></select></div>');w=$('cartSelW');
  $('cartSel').onchange=()=>{if(!S)return;const v=$('cartSel').value;if(v)S.cartella=v;else delete S.cartella;S.modificato=Date.now();try{save(true)}catch{}}}
 w.hidden=false;const cur=S&&S.cartella&&cartelle().some(c=>c.id===S.cartella)?S.cartella:'';$('cartSel').innerHTML=[['','Rapporti di lavoro'],...cartelle().map(c=>[c.id,c.nome])].map(([id,nm])=>`<option value="${esc(id)}"${id===cur?' selected':''}>${esc(nm)}</option>`).join('')}
show=(o=>function(v){const r=o.apply(this,arguments);if(v==='Edit')drawCartSel();return r})(show);
