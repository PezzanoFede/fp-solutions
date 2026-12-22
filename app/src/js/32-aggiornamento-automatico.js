/* ---------- aggiornamento automatico ---------- */
async function checkVer(){if(!window.FP_VER||FP_VER.startsWith('__'))return;
 try{const r=await fetch('/versione.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();
  if(j.v&&j.v!==FP_VER){if(view==='List'&&!S&&!document.querySelector('dialog[open]')&&sessionStorage.getItem('fp_rel')!==j.v){sessionStorage.setItem('fp_rel',j.v);location.reload()}else $('upd').hidden=false}}catch{}}
$('updGo').onclick=async()=>{if(S)await save(true);location.reload()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVer()});
setInterval(checkVer,5*60*1000);setTimeout(checkVer,1500);
