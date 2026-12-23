/* ---------- modello da file PDF ---------- */
let pdfLib=null;
async function caricaPDF(){if(window.pdfjsLib)return window.pdfjsLib;if(!pdfLib)pdfLib=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';ok(window.pdfjsLib)};s.onerror=()=>{pdfLib=null;ko(new Error('pdf'))};document.head.appendChild(s)});return pdfLib}
// prima pagina del PDF: immagine larga 1600 px + parole stampate con la loro posizione
async function pdfInImmagine(file,pn){const L=await caricaPDF();const doc=await L.getDocument({data:await file.arrayBuffer()}).promise;const pg=await doc.getPage(Math.min(pn||1,doc.numPages));
 const v0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:1600/v0.width}),cv=document.createElement('canvas');cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);
 const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);await pg.render({canvasContext:x,viewport:vp,background:'#fff'}).promise;
 const tc=await pg.getTextContent(),ws=[],fc={};
 for(const it of tc.items){if(it.fontName&&(it.str||'').trim())fc[it.fontName]=(fc[it.fontName]||0)+it.str.trim().length;const str=it.str||'';if(!str.trim())continue;const t=L.Util.transform(vp.transform,it.transform),fh=Math.hypot(t[2],t[3])||Math.hypot(t[0],t[1]),wd=(it.width||0)*vp.scale,x0=t[4],yb=t[5];
  const parts=str.split(/(\s+)/);let pos=0;const tot=str.length||1;
  for(const p of parts){if(p.trim()){const a=x0+wd*pos/tot,b=x0+wd*(pos+p.length)/tot;ws.push({t:p,x0:a,x1:b,y0:yb-fh*0.78,y1:yb+fh*0.12,yb,h:fh})}pos+=p.length}}
 ws.sort((a,b)=>a.yb-b.yb||a.x0-b.x0);let li=0,last=null;for(const w of ws){if(!last||Math.abs(w.yb-last.yb)>Math.max(2,Math.min(w.h,last.h)*0.45))li++;w.li=li;last=w}
 let font='';const fns=Object.keys(fc).sort((a,b)=>fc[b]-fc[a]);for(const fn of fns){let nm='';try{const o=pg.commonObjs.get(fn);nm=o&&(o.name||o.loadedName)||''}catch{}if(!nm)nm=(tc.styles&&tc.styles[fn]&&tc.styles[fn].fontFamily)||'';const id=fontDaNome(nm);if(id){font=id;break}}
 return{font,pages:doc.numPages,src:cv.toDataURL('image/jpeg',.88),W:cv.width,H:cv.height,parole:ws.map(w=>[w.t,+w.x0.toFixed(1),+w.y0.toFixed(1),+w.x1.toFixed(1),+w.y1.toFixed(1),w.li])}}
// le parole del PDF al posto della lettura delle scritte
function paroleSalvate(k,g){const P=SET['mod'+k+'Parole'];if(!P||!Array.isArray(P.w)||!P.w.length||P.src!==String(SET['mod'+k]||'').length)return null;const f=g.W/P.W;
 return P.w.map(([t,x0,y0,x1,y1,li])=>({t,n:nTxt(t),li,x0:x0*f,y0:y0*f,x1:x1*f,y1:y1*f,c:99})).filter(w=>w.n)}
