/* ---------- fattura compilabile ---------- */
const secOf=id=>{for(const s of SEZ)if(s.rows.some(r=>r[0]===id))return s.k;return'mo'};
function fe(l,f,val,num){const s=l.src||'',ok=f==='p'||(f==='d'&&s!=='man')||(f==='u'&&s[0]==='m'&&s!=='man')||(f==='q'&&(s[0]==='m'))||(f==='s'&&s!=='man');return ok&&s?ek('f:'+s+':'+f,val,num):esc(String(val==null?'':val))}
function setEkF(k,tt){const p=/^f:(new|man|m\d+|r[^:]+):([dupqs])$/.exec(k);if(!p)return false;const src=p[1],f=p[2];
 if(src==='new'||/^m\d+$/.test(src)){let i=src==='new'?-1:+src.slice(1);if(i<0){if(!tt||f==='s')return false;S.mat.push({d:'',u:'pz',q:'',p:''});i=S.mat.length-1;ekNuovo=i}
  const m=S.mat[i];if(!m)return false;if(f==='s'){S.ribMat=numEk(tt);return true}m[f]=(f==='q'||f==='p')?numEk(tt):tt;if(f==='d'&&!tt.trim()&&!n(m.q))S.mat.splice(i,1);return true}
 if(src==='man'){if(f==='q')S.manNr=numEk(tt);else if(f==='p')S.manPr=numEk(tt);return true}
 const ids=src.slice(1).split('+').filter(id=>S.rows[id]);if(!ids.length)return false;
 if(f==='d')ids.forEach(id=>S.rows[id].fd=tt.trim()||S.rows[id].lab);
 else if(f==='p')ids.forEach(id=>S.rows[id].rate=numEk(tt));
 else if(f==='s'){const c=secOf(ids[0]);if(c==='mo')S.ribMo=numEk(tt);else S.ribInv=numEk(tt)}
 return true}
const MESIx=MESI.map(m=>m.toLowerCase());
function dataEkL(t){const m=/^(\d{1,2})\s+([a-zà]+)\s+(\d{4})$/i.exec(t.trim());if(m){const mo=MESIx.indexOf(m[2].toLowerCase());if(mo>=0)return m[3]+'-'+pad(mo+1)+'-'+pad(+m[1])}return dataEk(t)}
{const _s=setEk;setEk=function(k,t){if(!S)return false;const tt=String(t).replace(/\u00a0/g,' ').trim();
 if(k==='titolo'){S.titolo=tt.toUpperCase()===('RAPPORTO DI LAVORO N. '+S.num).toUpperCase()?'':tt;return true}
 if(k==='descr'){const v=String(t).trim();S.descr=v===(S.lavoro||'').trim()?'':v;return true}
 if(k==='fLuogo'){S.fLuogo=tt;return true}
 if(k==='fData'){const d=dataEkL(tt);if(!d){say('Data non valida: scrivila come 31.12.2026 o 31 dicembre 2026.');return true}S.fData=d;return true}
 if(k==='fLuogoData'){const i=tt.lastIndexOf(',');if(i<0){S.fLuogo=tt;return true}S.fLuogo=tt.slice(0,i).trim();const d=dataEkL(tt.slice(i+1));if(d)S.fData=d;return true}
 if(k==='fTot'){const v=numEk(tt);S.fTot=v&&Math.abs(n(v)-totals({...S,fTot:''}).fin)>=0.005?v:'';return true}
 if(/^f:/.test(k))return setEkF(k,tt);
 return _s(k,t)}}
function syncF(){['titolo','descr','fLuogo','fTot'].forEach(id=>{const e=$(id);if(e&&document.activeElement!==e)e.value=S[id]||''});const e=$('fData');if(e)e.value=S.fData||''}
{let dirty=false;const P=$('sheet');
 P.addEventListener('input',e=>{if(e.target.closest('.ek'))dirty=true});
 P.addEventListener('keydown',e=>{const el=e.target.closest('.ek');if(!el)return;
  if(e.key==='Enter'&&!el.classList.contains('ml')){e.preventDefault();const all=[...P.querySelectorAll('.ek')],i=all.indexOf(el);(all[i+1]||el).focus();if(!all[i+1])el.blur()}
  if(e.key==='Escape')el.blur()});
 P.addEventListener('paste',e=>{const el=e.target.closest('.ek');if(!el)return;e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData('text');document.execCommand('insertText',false,el.classList.contains('ml')?t:t.replace(/\s+/g,' '))});
 P.addEventListener('focusout',e=>{const el=e.target.closest('.ek');if(!el||!dirty)return;dirty=false;
  const next=e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.ek');let nk=next&&next.dataset.k;const stessa=next&&next.closest('tr')&&next.closest('tr')===el.closest('tr');
  ekNuovo=-1;if(!setEk(el.dataset.k,el.classList.contains('ml')?el.innerText:el.textContent))return;
  if(stessa&&/^f:new:/.test(nk||'')){const q=ekNuovo>=0?ekNuovo:(/^f:m(\d+):/.exec(el.dataset.k)||[])[1];if(q!=null)nk=nk.replace('f:new:','f:m'+q+':')}
  const sx=$('fWrap').scrollLeft,sy=window.scrollY;drawSheet();syncF();requestAnimationFrame(fit);$('fWrap').scrollLeft=sx;window.scrollTo(0,sy);
  if(nk){const t=[...P.querySelectorAll('.ek')].find(x=>x.dataset.k===nk);if(t){t.focus();const r=document.createRange();r.selectNodeContents(t);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)}}
  if((S.num||'').trim())save(true)})}
$('fWrap').insertAdjacentHTML('beforebegin','<p class="ekhint"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg>Tocca una casella della fattura per scriverci. Le ore si cambiano nel bollettino.</p>');
