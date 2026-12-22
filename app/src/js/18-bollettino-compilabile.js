/* ---------- bollettino compilabile ---------- */
function ek(k,val,num,multi){return`<span class="hw ek${multi?' ml':''}" contenteditable="true" spellcheck="false" role="textbox" aria-label="${esc(k)}"${num?' inputmode="decimal"':''}${multi?' aria-multiline="true"':''} data-k="${esc(k)}">${esc(val==null?'':String(val))}</span>`}
const numEk=t=>{t=String(t).replace(/[^\d.,-]/g,'');if(/,\d{1,2}$/.test(t)||/\..*,/.test(t))t=t.replace(/\./g,'').replace(',','.');else t=t.replace(',','.');return t};
function dataEk(t){const m=/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})$/.exec(t.trim());if(!m)return null;let y=+m[3];if(y<100)y+=2000;const d=+m[1],mo=+m[2];if(mo<1||mo>12||d<1||d>31)return null;return y+'-'+pad(mo)+'-'+pad(d)}
let ekNuovo=-1;function setEk(k,t){if(!S)return false;t=String(t).replace(/\u00a0/g,' ');const tt=t.trim();let p;
 if(['cliente','luogo','cap','via'].includes(k))S[k]=tt;
 else if(k==='lavoro')S.lavoro=t.replace(/\n{3,}/g,'\n\n').trim();
 else if(k==='data'){const d=dataEk(tt);if(!d){say('Data non valida: scrivila come 31.12.2026.');return true}S.data=d}
 else if(k==='cap_luogo'){const m=/^(\d{4,5})\s+(.*)$/.exec(tt);if(m){S.cap=m[1];S.luogo=m[2]}else S.luogo=tt}
 else if(['ribMo','ribInv','ribMat','manNr'].includes(k))S[k]=numEk(tt);
 else if((p=/^n:(.+)$/.exec(k))&&S.rows[p[1]])S.rows[p[1]].nome=tt;
 else if((p=/^d:(.+):(\d)$/.exec(k))&&S.rows[p[1]]){const R=S.rows[p[1]];R.d[+p[2]]=numEk(tt);if(R.d.some(x=>n(x)))R.tot=''}
 else if(p=/^m:(new|\d+):([dupq])$/.exec(k)){let i=p[1]==='new'?-1:+p[1];if(i<0){if(!tt)return false;const e=S.mat.findIndex(m=>!(m.d||'').trim()&&!n(m.q));if(e>=0)i=e;else{S.mat.push({d:'',u:'pz',q:'',p:''});i=S.mat.length-1}}
  ekNuovo=i;const m=S.mat[i];if(!m)return false;m[p[2]]=(p[2]==='q'||p[2]==='p')?numEk(tt):tt}
 else return false;return true}
{let ekDirty=false;const P=$('paper');
 P.addEventListener('input',e=>{if(e.target.closest('.ek'))ekDirty=true});
 P.addEventListener('keydown',e=>{const el=e.target.closest('.ek');if(!el)return;
  if(e.key==='Enter'&&!el.classList.contains('ml')){e.preventDefault();const all=[...P.querySelectorAll('.ek')],i=all.indexOf(el);(all[i+1]||el).focus();if(!all[i+1])el.blur()}
  if(e.key==='Escape')el.blur()});
 P.addEventListener('paste',e=>{const el=e.target.closest('.ek');if(!el)return;e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData('text');document.execCommand('insertText',false,el.classList.contains('ml')?t:t.replace(/\s+/g,' '))});
 P.addEventListener('focusout',e=>{const el=e.target.closest('.ek');if(!el||!ekDirty)return;ekDirty=false;
  const next=e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.ek');let nk=next&&next.dataset.k;const stessa=next&&next.closest('tr')&&next.closest('tr')===el.closest('tr');
  ekNuovo=-1;if(!setEk(el.dataset.k,el.classList.contains('ml')?el.innerText:el.textContent))return;if(stessa&&/^m:new:/.test(nk||'')){const q=ekNuovo>=0?ekNuovo:(/^m:(\d+):/.exec(el.dataset.k)||[])[1];if(q!=null)nk=nk.replace('m:new:','m:'+q+':')}
  const sx=$('pWrap').scrollLeft,sy=window.scrollY;drawPaper();requestAnimationFrame(fit);$('pWrap').scrollLeft=sx;window.scrollTo(0,sy);
  if(nk){const t=[...P.querySelectorAll('.ek')].find(x=>x.dataset.k===nk);if(t){t.focus();const r=document.createRange();r.selectNodeContents(t);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)}}
  if((S.num||'').trim())save(true)})}
$('pWrap').insertAdjacentHTML('beforebegin','<p class="ekhint"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg>Tocca una casella del bollettino per scriverci: i dati vanno anche in «Compila».</p>');
