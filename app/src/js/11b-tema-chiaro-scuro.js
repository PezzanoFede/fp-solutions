/* ---------- tema chiaro / scuro ---------- */
const TEMI=[['auto','Automatico','Segue il telefono'],['light','Chiaro',''],['dark','Scuro','']];
const temaGet=()=>{try{const v=localStorage.getItem('fp_tema');return v==='light'||v==='dark'?v:'auto'}catch{return'auto'}};
function temaApplica(v){const r=document.documentElement;if(v==='light'||v==='dark')r.dataset.theme=v;else delete r.dataset.theme;
 const scuro=v==='dark'||(v!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.content=scuro?'#000000':'#f2f4f8')}
function temaSet(v){try{if(v==='auto')localStorage.removeItem('fp_tema');else localStorage.setItem('fp_tema',v)}catch{}temaApplica(v);document.querySelectorAll('.temasel button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tema===v))}
const ICT={auto:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',dark:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'};
const temaHtml=()=>{const v=temaGet();return`<div class="temasel" role="group" aria-label="Aspetto dell'app">${TEMI.map(([k,n])=>`<button type="button" data-tema="${k}" aria-pressed="${k===v}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICT[k]}</svg>${n}</button>`).join('')}</div>`};
document.head.insertAdjacentHTML('beforeend',`<style id="fxtema">
.temasel{display:flex;gap:4px;padding:4px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}
.temasel button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:6px 8px;border:0;border-radius:9px;background:transparent;color:var(--fg);font-weight:600}
.temasel button[aria-pressed="true"]{background:var(--acc);color:#fff}
.temasel .ic{flex:none;width:17px;height:17px;stroke-width:2.2}
</style>`);
document.addEventListener('click',e=>{const b=e.target.closest('.temasel [data-tema]');if(b)temaSet(b.dataset.tema)});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>temaApplica(temaGet()));
temaApplica(temaGet());
// in Impostazioni, prima della valuta
{const h=[...document.querySelectorAll('#vSet h2')].find(x=>x.textContent.trim()==='Valuta');if(h)h.insertAdjacentHTML('beforebegin',`<h2>Aspetto</h2><div class="card">${temaHtml()}<p class="mut" style="margin:8px 0 0">«Automatico» usa il tema chiaro o scuro del telefono. Bollettino e fattura restano sempre su sfondo bianco.</p></div>`)}
// nel menu con i tre trattini
drawMenu=(o=>async function(){const r=await o.apply(this,arguments);const m=$('mBody');if(m&&!m.querySelector('.temasel'))m.insertAdjacentHTML('beforeend',`<div class="card" style="margin-top:12px"><b style="display:block;margin-bottom:8px">Aspetto</b>${temaHtml()}</div>`);return r})(drawMenu);
