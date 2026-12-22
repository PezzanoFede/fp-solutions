/* ---------- calcoli ---------- */
const somma=id=>S.rows[id].d.reduce((a,b)=>a+n(b),0);
const ore=id=>String(S.rows[id].tot??'').trim()!==''?n(S.rows[id].tot):somma(id);
const ggm=i=>(S.dd&&String(S.dd[i]).trim())||String(settimana(S.data)[i].getDate());
function lines(R=S){
 const sv=S;S=R;const L=[],rM=n(R.ribMo)/100,rI=n(R.ribInv)/100,rT=n(R.ribMat)/100;
 R.mat.forEach((m,mi)=>{if((m.d||'').trim()||n(m.q))L.push({d:(m.d||'').trim(),u:m.u,q:n(m.q),p:n(m.p),s:rT,src:'m'+mi})});
 SEZ.forEach(sec=>sec.rows.forEach(([id])=>{
  const x=R.rows[id],q=ore(id);if(!q)return;
  const l={d:(x.fd||x.lab||'Voce').trim(),u:x.u,q,p:n(x.rate),s:sec.k==='mo'?rM:rI};
  const same=L.find(o=>o.d===l.d&&o.u===l.u&&o.p===l.p&&o.s===l.s&&o.m);
  if(same){same.q=r2(same.q+q);same.src+='+'+id}else L.push({...l,m:1,src:'r'+id});
 }));
 if(n(R.manNr))L.push({d:'Manutenzione termopompa',u:'nr',q:n(R.manNr),p:n(R.manPr),s:0,src:'man'});
 L.forEach(l=>l.t=r2(l.q*l.p*(1-l.s)));S=sv;return L;
}
function totals(R=S){
 const L=lines(R),net=r2(L.reduce((a,l)=>a+l.t,0)),iva=r2(net*n(SET.iva)/100),lordo=r2(net+iva);
 const fin=n(R.fTot)>0?n(R.fTot):lordo;return{L,net,iva,arr:r2(fin-lordo),fin};
}

