/* ---------- dati nel carattere del modulo ---------- */
const stringi=el=>{el.querySelectorAll('.tf>.v,.tf>.ek').forEach(v=>{if(v.closest('.ml'))return;v.style.removeProperty('font-size');if(!v.clientWidth||v.scrollWidth<=v.clientWidth+1)return;let fs=parseFloat(getComputedStyle(v).fontSize),i=0;const m=fs*0.7;while(v.scrollWidth>v.clientWidth+1&&fs>m&&i++<10){fs*=0.94;v.style.setProperty('font-size',fs.toFixed(2)+'px','important')}})};
const fontMod=(k,el)=>{if(!el)return;el.classList.remove('fdv');const fid=el.classList.contains('tplmode')?fontIdDi(k):'',fc=fid&&famCss(fid);el.classList.toggle('fmod',!!fc);if(fc)el.style.setProperty('--fmod',fc);else el.style.removeProperty('--fmod');if(el.classList.contains('tplmode'))requestAnimationFrame(()=>stringi(el))};
drawPaper=(o=>function(){const r=o.apply(this,arguments);fontMod('Boll',document.getElementById('paper'));return r})(drawPaper);
drawSheet=(o=>function(){const r=o.apply(this,arguments);fontMod('Fatt',document.getElementById('sheet'));return r})(drawSheet);
if(typeof posaFoto==='function')posaFoto=(o=>async function(k){const r=await o.apply(this,arguments);if(r){delete SET['mod'+k+'Font'];lsSet(LSS,SET)}return r})(posaFoto);
document.addEventListener('focusout',e=>{const el=e.target.closest&&e.target.closest('#paper.tplmode,#sheet.tplmode');if(el)setTimeout(()=>stringi(el),60)});
