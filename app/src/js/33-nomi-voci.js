/* ---------- nomi voci ---------- */
function drawNomi(){let g='';$('nomiForm').innerHTML=RINOM.map(([grp,id])=>{const h=grp!==g?`<h3 style="margin:14px 0 2px;font-size:15px;color:var(--acc)">${grp}</h3>`:'';g=grp;return h+`<label for="n_${id}">${esc(nomeBase(id).replace(/^./,c=>c.toUpperCase()))}</label><input id="n_${id}" value="${esc(nomeVoce(id))}" placeholder="${esc(nomeBase(id))}">`}).join('');
 RINOM.forEach(([,id,rk])=>{const i=$('s_'+rk);if(i&&i.parentElement){const t=[...i.parentElement.childNodes].find(x=>x.nodeType===3);const nm=nomeVoce(id)||nomeBase(id);if(t)t.textContent=nm.replace(/^./,c=>c.toUpperCase())+(id==='add'?' / giorno':' / ora')}})}
{const _dn=drawSet;drawSet=function(){_dn();drawNomi()}}
$('bSet').addEventListener('click',()=>{SET.nomi={...(SET.nomi||{})};RINOM.forEach(([,id])=>{const i=$('n_'+id);if(i)SET.nomi[id]=i.value.trim()});lsSet(LSS,SET);drawNomi()});
$('tList').onclick=()=>{if(S)save(true);S=null;show('List')};
$('tSet').onclick=()=>{if(S)save(true);show('Set')};

