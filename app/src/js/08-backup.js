/* ---------- backup ---------- */
$('bExp').onclick=async()=>{if(await saveFile('Backup rapporti '+today()+'.json',new Blob([JSON.stringify({rapporti:arc,impostazioni:SET},null,1)],{type:'application/json'}))){lsSet('fp_ultimo_backup',Date.now());say('Backup esportato.')}};
$('goBak').onclick=()=>$('bExp').click();
$('bImp').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const j=JSON.parse(await f.text());const R_=j.rapporti||(Array.isArray(j)?Object.fromEntries(j.map(x=>[x.num||x.numero,x])):{});
  let k=0;for(const id in R_){const x=R_[id];if(!x||!(x.num||x.numero))continue;const doc={...x,num:String(x.num||x.numero)};arc[doc.num]=doc;if(db){try{await db.doc('rapporti/'+doc.num.replace(/\//g,'-')).set(doc)}catch{}}k++}
  if(j.impostazioni){SET={...SET0,...j.impostazioni};LOGO=SET.logo||'';lsSet(LSS,SET);if(db){try{await db.doc('impostazioni/base').set(SET)}catch{}}drawSet()}
  lsSet(LS,arc);say(k+' rapporti importati.');
 }catch{say('File di backup non valido.')}
};


