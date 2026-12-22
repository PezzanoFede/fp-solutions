/* ---------- adatta allo schermo ---------- */
const big={p:false,f:false};
function fit(){
 [['pWrap','paper','p','pZoom',960],['fWrap','sheet','f','fZoom',794]].forEach(([w,e,k,b,W])=>{
  const wr=$(w),el=$(e);if(!wr||wr.offsetParent===null)return;
  const s=Math.min(1,(wr.clientWidth-2)/W);
  el.style.zoom=big[k]?1:s;$(b).hidden=s>=1;$(b).textContent=big[k]?'Adatta allo schermo':'Ingrandisci';
 });
 $('pHint').textContent=$('pZoom').hidden?'':(big.p?'Scorri di lato per vedere tutto.':'Tocca «Ingrandisci» per leggere meglio.');
}
$('pZoom').onclick=()=>{big.p=!big.p;fit()};$('fZoom').onclick=()=>{big.f=!big.f;fit()};
addEventListener('resize',fit);

