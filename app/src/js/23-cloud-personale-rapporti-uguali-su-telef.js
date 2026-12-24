/* ---------- cloud personale: rapporti uguali su telefono e PC ---------- */
const SYK='fp_sync_v1';const SY=Object.assign({conto:'',dal:0,h:{},dirty:{},pend:{},ult:0,stato:''},lsGet(SYK)||{});
const syRaw=Storage.prototype.setItem;
const sySave=()=>{try{syRaw.call(localStorage,SYK,JSON.stringify(SY))}catch{}};
function hsh(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+'.'+s.length}
function syVoci(){const o={};for(const[k,r]of Object.entries(arc))if(r&&typeof r==='object')o['r:'+k]=JSON.stringify(r);for(const[k,v]of Object.entries(SET))if(v!==undefined)o['s:'+k]=JSON.stringify(v);return o}
function syDiff(cur){cur=cur||syVoci();const now=Date.now();
 for(const[k,v]of Object.entries(cur)){const h=hsh(v);if(SY.h[k]===h){delete SY.dirty[k];continue}const d=SY.dirty[k];if(!d||d.h!==h)SY.dirty[k]={t:now,h}}
 for(const k of Object.keys(SY.h))if(!(k in cur)){const d=SY.dirty[k];if(!d||d.h!=='x')SY.dirty[k]={t:now,h:'x'}}
 for(const k of Object.keys(SY.dirty))if(!(k in cur)&&!(k in SY.h))delete SY.dirty[k];return cur}
const syScrivi=()=>{try{syRaw.call(localStorage,LS,JSON.stringify(arc))}catch{}try{syRaw.call(localStorage,LSS,JSON.stringify(SET))}catch{}};
const syAperto=k=>S&&view!=='List'&&k==='r:'+String(S.num||'').trim();
function syApplica(v){const k=v.chiave,id=k.slice(2);
 if(k[0]==='r'){if(v.valore==null)delete arc[id];else{try{arc[id]=JSON.parse(v.valore)}catch{return}}}
 else{if(v.valore==null)delete SET[id];else{try{SET[id]=JSON.parse(v.valore)}catch{return}}}
 if(v.valore==null)delete SY.h[k];else SY.h[k]=hsh(v.valore);delete SY.dirty[k];delete SY.pend[k]}
let syBusy=false,syTimer=0,syOk=true;
function syPlan(ms){clearTimeout(syTimer);syTimer=setTimeout(syGo,ms==null?1500:ms)}
async function syPull(){
 const r=await fetch('/api/sync?dal='+(SY.conto?SY.dal:0),{cache:'no-store'});const j=await r.json().catch(()=>({}));
 if(!r.ok||!j.ok){SY.stato=j.errore==='non_attivo'?'non_attivo':j.errore==='accesso'?'accesso':'errore';return false}
 if(SY.conto&&SY.conto!==j.conto){arc={};SET={...SET0};SY.h={};SY.dirty={};SY.pend={};SY.dal=0;SY.conto='';syScrivi();return syPull()}
 const first=!SY.conto;let ch=0;
 if(first){// primo collegamento di questo dispositivo: il cloud vince, i rapporti locali con lo stesso numero ma diversi vengono rinumerati
  const sposta=[];
  for(const v of j.voci){const k=v.chiave,id=k.slice(2);
   if(k[0]==='r'&&v.valore!=null&&arc[id]){let rv={};try{rv=JSON.parse(v.valore)}catch{}const loc=arc[id];
    if(JSON.stringify(loc)!==v.valore&&(loc.uid||'')!==(rv.uid||''))sposta.push(loc)}
   syApplica(v);ch=1}
  for(const loc of sposta){const nn=nextNum();loc.num=nn;arc[nn]=loc}
  if(sposta.length)say(sposta.length===1?'Un rapporto di questo dispositivo aveva lo stesso numero di uno nel cloud: ora ha il N° '+sposta[0].num+'.':sposta.length+' rapporti di questo dispositivo sono stati rinumerati per non sovrapporsi a quelli nel cloud.');
 }else{
  for(const v of j.voci){const k=v.chiave,d=SY.dirty[k];if(d&&d.t>v.t)continue;
   if(syAperto(k)){SY.pend[k]=v;continue}
   if(d&&d.h===(v.valore==null?'x':hsh(v.valore))){syApplica(v);continue}
   syApplica(v);ch=1}}
 for(const[k,v]of Object.entries(SY.pend)){if(syAperto(k))continue;const d=SY.dirty[k];if(!(d&&d.t>v.t)){syApplica(v);ch=1}else delete SY.pend[k]}
 SY.conto=j.conto;SY.dal=Math.max(0,j.ora-5000);SY.ult=Date.now();SY.stato='ok';
 if(ch){syScrivi();LOGO=SET.logo||'';try{if(view==='List')drawList();else if(view==='Set'&&!document.activeElement.closest('#vSet'))drawSet();else if((view==='Boll'||view==='Fatt')&&S&&!document.activeElement.closest('.ek')){if(view==='Boll')drawPaper();else drawSheet();requestAnimationFrame(fit)}}catch(e){console.log(e)}}
 return true}
async function syPush(keep){
 const cur=syDiff(),ks=Object.keys(SY.dirty);if(!ks.length)return true;
 const lotti=[[]];let sz=0;
 for(const k of ks){const val=k in cur?cur[k]:null,id=k.slice(2),d=SY.dirty[k];
  const v={chiave:k,t:d.t,valore:val,uid:k[0]==='r'&&arc[id]?(arc[id].uid||'n'+arc[id].num):null,_h:d.h};const n=(val||'').length+200;
  if(sz+n>3500000&&lotti[lotti.length-1].length){lotti.push([]);sz=0}lotti[lotti.length-1].push(v);sz+=n}
 let rifai=false;
 for(const L of lotti){const r=await fetch('/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:!!keep&&sz<60000,body:JSON.stringify({voci:L.map(({_h,...x})=>x)})});
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok){SY.stato=j.errore==='non_attivo'?'non_attivo':'errore';return false}
  const by=Object.fromEntries(L.map(v=>[v.chiave,v]));
  for(const k of j.salvate||[]){const v=by[k];if(v.valore==null)delete SY.h[k];else SY.h[k]=v._h;if(SY.dirty[k]&&SY.dirty[k].h===v._h)delete SY.dirty[k]}
  for(const k of j.occupati||[]){const id=k.slice(2),loc=arc[id];if(!loc)continue;const nn=nextNum();loc.num=nn;arc[nn]=loc;delete arc[id];delete SY.dirty[k];if(S&&String(S.num).trim()===id){S.num=nn;try{$('num').value=nn}catch{}}
   say('Il N° '+id+' esiste già su un altro dispositivo: questo rapporto ora è il N° '+nn+'.');rifai=true}
  for(const k of j.vecchie||[]){delete SY.dirty[k];rifai=true}}
 if(rifai){SY.dal=0;syScrivi();syPlan(300)}
 SY.ult=Date.now();SY.stato='ok';return true}
async function syGo(){if(!bigOk){await BIGP}if(syBusy){syPlan(2000);return}if(!navigator.onLine){SY.stato='offline';syUi();return}syBusy=true;
 try{if(SY.conto)syDiff();if(await syPull())await syPush()}catch(e){SY.stato='errore'}finally{syBusy=false;sySave();syUi()}}
function syUi(){const t=SY.stato==='ok'?'Sincronizzato con il tuo cloud'+(SY.ult?' alle '+new Date(SY.ult).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}):''):SY.stato==='offline'?'Offline: le modifiche vanno nel cloud appena torni in rete.':SY.stato==='non_attivo'?'Il cloud non è ancora attivo: per ora i rapporti restano su questo dispositivo.':SY.stato==='accesso'?'Accesso scaduto: esci e rientra con il tuo codice.':SY.stato==='errore'?'Il cloud non ha risposto: riprovo tra poco.':'Collegamento al cloud…';
 const w=$('where');if(w)w.textContent=t+(SY.stato==='ok'?' · Trovi gli stessi rapporti su ogni dispositivo in cui entri con il tuo codice.':'');const m=$('mSync');if(m)m.textContent=t;
 const n=Object.keys(SY.dirty).length,b=$('syDot');if(b){b.className='sydot '+(SY.stato==='ok'&&!n?'ok':SY.stato==='ok'||SY.stato===''?'go':'ko');b.title=t}}
Storage.prototype.setItem=function(k,v){syRaw.call(this,k,v);if(this===localStorage&&(k===LS||k===LSS))syPlan()};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syGo();else if(bigOk){try{syDiff();sySave();if(Object.keys(SY.dirty).length)syPush(true).then(sySave)}catch{}}});
addEventListener('online',()=>syGo());addEventListener('offline',()=>{SY.stato='offline';syUi()});
setInterval(()=>{if(document.visibilityState==='visible')syGo()},45000);
{const n=$('tMenu');if(n)n.insertAdjacentHTML('beforebegin','<span id="syDot" class="sydot" aria-hidden="true"></span>')}
async function syEsci(){await BIGP;say('Salvo i rapporti nel cloud…');let ok=false;try{ok=await Promise.race([(async()=>{if(SY.conto)syDiff();if(!(await syPull()))return false;return syPush()})(),new Promise(r=>setTimeout(()=>r(false),8000))])}catch{}
 sySave();if(ok&&!Object.keys(SY.dirty).length){[LS,LSS,SYK,'fp_scanlette_v1','fp_impara_v1','fp_ultimo_backup'].forEach(k=>{try{localStorage.removeItem(k)}catch{}});location.href='/esci';return}
 if(confirm('Non riesco a salvare nel cloud (forse sei offline). Vuoi uscire lo stesso? Le modifiche non salvate restano su questo dispositivo.'))location.href='/esci'}
setTimeout(syGo,400);
