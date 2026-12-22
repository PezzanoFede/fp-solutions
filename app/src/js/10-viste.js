/* ---------- viste ---------- */
let view='List';
function show(v){view=v;['List','Edit','Boll','Fatt','Set'].forEach(k=>$('v'+k).hidden=k!==v);$('tList').setAttribute('aria-current',v!=='Set');$('tSet').setAttribute('aria-current',v==='Set');if(v==='List')drawList();if(v==='Set')drawSet();if(v==='Boll'||v==='Fatt'){big.p=big.f=false;requestAnimationFrame(fit)}scrollTo(0,0)}

