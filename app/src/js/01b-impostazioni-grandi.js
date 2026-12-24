/* ---------- modelli e immagini grandi: fuori da localStorage ---------- */
// localStorage tiene pochi MB (su iPhone circa la metà che sul PC): un modulo caricato, con il retro,
// lo riempie e da lì in poi niente si salva più. I valori grandi delle impostazioni vanno quindi in
// IndexedDB; in localStorage resta solo il loro elenco (__grandi).
const GR_MIN=30000;let bigOk=false,bigPrev=[],bigIdb=typeof indexedDB!=='undefined';const bigH={};
let bigFine;const BIGP=new Promise(r=>bigFine=r);
const hshG=s=>{let h=2166136261;for(let i=0;i<s.length;i+=3){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+'.'+s.length};
let _bdb=null;const bigDb=()=>_bdb||(_bdb=new Promise((ok,ko)=>{const q=indexedDB.open('fp_grandi',1);q.onupgradeneeded=()=>q.result.createObjectStore('v');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error);q.onblocked=()=>ko(new Error('bloccato'))}));
const bigTx=(mode,fn)=>bigDb().then(db=>new Promise((ok,ko)=>{const t=db.transaction('v',mode),st=t.objectStore('v'),r=fn(st);t.oncomplete=()=>ok(r);t.onerror=t.onabort=()=>ko(t.error)}));
let bigCoda=Promise.resolve();
const _lsSetItem=Storage.prototype.setItem;
Storage.prototype.setItem=function(k,v){
 if(this!==localStorage||k!==LSS||!bigIdb)return _lsSetItem.call(this,k,v);
 let o;try{o=JSON.parse(v)}catch{return _lsSetItem.call(this,k,v)}
 const big={},keep={};for(const a in o){if(a==='__grandi')continue;const s=JSON.stringify(o[a]);if(s!==undefined&&s.length>GR_MIN)big[a]=s;else keep[a]=o[a]}
 const nomi=Object.keys(big);keep.__grandi=bigOk?nomi:[...new Set([...nomi,...bigPrev])];
 const put=nomi.filter(a=>bigH[a]!==hshG(big[a])),via=bigOk?Object.keys(bigH).filter(a=>!(a in big)):[];
 if(put.length||via.length){put.forEach(a=>bigH[a]=hshG(big[a]));via.forEach(a=>delete bigH[a]);
  bigCoda=bigCoda.then(()=>bigTx('readwrite',st=>{put.forEach(a=>st.put(big[a],a));via.forEach(a=>st.delete(a))})).catch(e=>{console.log(e);put.forEach(a=>delete bigH[a]);
   try{_lsSetItem.call(localStorage,LSS,v)}catch{say('Non riesco a salvare il modello: lo spazio su questo dispositivo è finito.')}})}
 return _lsSetItem.call(this,k,JSON.stringify(keep))};
// all'avvio, dopo aver letto le impostazioni: rimetto i valori grandi
async function grandiAvvia(){const L=Array.isArray(SET.__grandi)?SET.__grandi:[];delete SET.__grandi;bigPrev=L;let vecchi=false;
 for(const a in SET){const s=JSON.stringify(SET[a]);if(s&&s.length>GR_MIN)vecchi=true}
 if(bigIdb){try{const vals=await bigTx('readonly',st=>L.map(a=>st.get(a)));
   L.forEach((a,i)=>{const s=vals[i]&&vals[i].result;if(typeof s==='string'&&!(a in SET&&JSON.stringify(SET[a]).length>GR_MIN)){try{SET[a]=JSON.parse(s);bigH[a]=hshG(s)}catch{}}})}
  catch(e){console.log(e);bigIdb=false}}
 bigOk=true;bigPrev=[];
 ['Boll','Fatt'].forEach(k=>{const F=SET['mod'+k+'Fronte'];if(F&&typeof pagSet==='function'){pagSet(k,F);delete SET['mod'+k+'Fronte'];vecchi=true}});
 if(vecchi)lsSet(LSS,SET);
 LOGO=SET.logo||'';bigFine();
 if(L.length){try{if(view==='Boll'&&S){drawPaper();requestAnimationFrame(fit)}else if(view==='Fatt'&&S){drawSheet();requestAnimationFrame(fit)}else if(view==='Set')drawSet()}catch(e){console.log(e)}}}
