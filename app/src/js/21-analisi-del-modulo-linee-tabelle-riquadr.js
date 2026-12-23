/* ---------- analisi del modulo: linee, tabelle, riquadri ---------- */
function geoModulo(im){
 const W=Math.min(1400,im.naturalWidth||im.width),sc=W/(im.naturalWidth||im.width),H=Math.round((im.naturalHeight||im.height)*sc);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(im,0,0,W,H);
 const px=x.getImageData(0,0,W,H).data,D=new Uint8Array(W*H),G=new Float32Array(W*H);for(let i=0,j=0;j<W*H;i+=4,j++)G[j]=(px[i]*299+px[i+1]*587+px[i+2]*114)/1000;
 // soglia locale: regge ombre e luce non uniforme
 const I=new Float64Array((W+1)*(H+1));for(let y=0;y<H;y++){let r=0;for(let x2=0;x2<W;x2++){r+=G[y*W+x2];I[(y+1)*(W+1)+x2+1]=I[y*(W+1)+x2+1]+r}}
 const R=Math.max(8,Math.round(W/60));for(let y=0;y<H;y++){const ya=Math.max(0,y-R),yb=Math.min(H,y+R+1);for(let x2=0;x2<W;x2++){const xa=Math.max(0,x2-R),xb=Math.min(W,x2+R+1);
  const m=(I[yb*(W+1)+xb]-I[ya*(W+1)+xb]-I[yb*(W+1)+xa]+I[ya*(W+1)+xa])/((yb-ya)*(xb-xa));const l=G[y*W+x2];D[y*W+x2]=(l<m*0.8&&l<215)||l<70?1:0}}
 const runs=(N,M,at,minL)=>{const out=[];for(let a=0;a<N;a++){let b=0;while(b<M){if(!at(a,b)){b++;continue}const s=b;let gap=0;while(b<M&&gap<=3){if(at(a,b))gap=0;else gap++;b++}const e=b-gap;if(e-s>=minL)out.push([a,s,e])}}return out};
 const merge=(rs,maxT)=>{const segs=[],act=[];for(const[a,s,e]of rs){let g=null;for(let i=act.length-1;i>=0;i--){const q=act[i];if(q.a1<a-2){act.splice(i,1);continue}if(q.la===a){if(s<=q.le+8&&e>=q.ls-8){g=q;break}continue}const ov=Math.min(q.le,e)-Math.max(q.ls,s);if(ov>=0.6*Math.min(q.le-q.ls,e-s)){g=q;break}}
   if(g){if(g.la===a){g.ls=Math.min(g.ls,s);g.le=Math.max(g.le,e)}else{g.ls=s;g.le=e}g.a1=a;g.la=a;g.s=Math.min(g.s,s);g.e=Math.max(g.e,e)}else{const q={a0:a,a1:a,la:a,ls:s,le:e,s,e};segs.push(q);act.push(q)}}return segs.filter(q=>q.a1-q.a0+1<=maxT+(q.e-q.s)*0.035)};
 const hs=merge(runs(H,W,(y,x)=>D[y*W+x]||(y>0&&D[(y-1)*W+x])||(y<H-1&&D[(y+1)*W+x]),W*0.04),Math.max(9,H*0.012)).map(q=>({y:(q.a0+q.a1)/2,x1:q.s,x2:q.e}));
 const vs=merge(runs(W,H,(x,y)=>D[y*W+x]||(x>0&&D[y*W+x-1])||(x<W-1&&D[y*W+x+1]),H*0.02),Math.max(9,W*0.01)).map(q=>({x:(q.a0+q.a1)/2,y1:q.s,y2:q.e}));
 hs.sort((a,b)=>a.y-b.y);
 // tabelle: righe orizzontali con gli stessi estremi e linee verticali dentro
 const used=new Set(),tabs=[];
 for(let i=0;i<hs.length;i++){if(used.has(i))continue;const g=[i];
  for(let j=i+1;j<hs.length;j++){if(used.has(j))continue;const l=hs[g[g.length-1]],h=hs[j];if(h.y-l.y>H*0.12)break;
   if(Math.abs(h.x1-hs[i].x1)<W*0.015&&Math.abs(h.x2-hs[i].x2)<W*0.015&&h.y-l.y>H*0.006)g.push(j)}
  if(g.length<3)continue;{const X1=hs[i].x1,X2=hs[i].x2,cn=(a,b)=>vs.some(v=>v.x>X1-6&&v.x<X2+6&&v.y1<=a+6&&v.y2>=b-6);let k=1;while(k<g.length&&cn(hs[g[k-1]].y,hs[g[k]].y))k++;g.length=k}
  if(g.length<3)continue;const y0=hs[g[0]].y,y1=hs[g[g.length-1]].y,x1=hs[i].x1,x2=hs[i].x2;
  const inV=vs.filter(v=>v.x>x1-6&&v.x<x2+6&&Math.min(v.y2,y1)-Math.max(v.y1,y0)>0.3*(v.y2-v.y1));if(inV.length<2)continue;
  const cl=[];for(const v of inV.sort((a,b)=>a.x-b.x)){const c=cl.find(c=>Math.abs(c.x-v.x)<W*0.006);const cov=Math.min(v.y2,y1)-Math.max(v.y1,y0);if(c){c.cov+=cov}else cl.push({x:v.x,cov})}
  let xs=cl.filter(c=>c.cov>=0.2*(y1-y0)).map(c=>c.x);xs.push(x1,x2);xs.sort((a,b)=>a-b);xs=xs.filter((v,k)=>!k||v-xs[k-1]>W*0.012);
  // le righe: tutte le orizzontali larghe almeno metà tabella dentro l'area
  let ys=hs.filter(h=>h.y>=y0-2&&h.y<=y1+2&&h.x1<x1+(x2-x1)*0.5&&h.x2>x1+(x2-x1)*0.5).map(h=>h.y);ys.sort((a,b)=>a-b);ys=ys.filter((v,k)=>!k||v-ys[k-1]>H*0.006);
  hs.forEach((h,k)=>{if(h.y>=y0-2&&h.y<=y1+2&&h.x1>=x1-W*0.02&&h.x2<=x2+W*0.02)used.add(k)});
  tabs.push({t:'t',y:y0,y1,x1,x2,xs,ys})}
 // riquadri: due orizzontali uguali chiuse da due verticali
 const boxes=[];
 for(let i=0;i<hs.length;i++){if(used.has(i))continue;const a=hs[i];
  for(let j=i+1;j<hs.length;j++){if(used.has(j))continue;const b=hs[j];if(b.y-a.y<H*0.025)continue;if(Math.abs(a.x1-b.x1)>W*0.015||Math.abs(a.x2-b.x2)>W*0.015)continue;
   const side=xx=>vs.some(v=>Math.abs(v.x-xx)<W*0.012&&v.y1<=a.y+H*0.01&&v.y2>=b.y-H*0.01);
   if(side(a.x1)&&side(a.x2)){boxes.push({t:'b',y:a.y,y1:b.y,x1:Math.max(a.x1,b.x1),x2:Math.min(a.x2,b.x2)});used.add(i);used.add(j)}break}}
 // linee di scrittura: le orizzontali rimaste, raggruppate per altezza
 const dk=(y,x1,x2)=>{y=Math.round(y);if(y<0||y>=H)return 0;let c=0,t=0;for(let x=Math.round(x1);x<x2;x+=2){t++;c+=D[y*W+x]}return t?c/t:0};
 const lines=[];hs.forEach((h,k)=>{if(used.has(k)||h.x2-h.x1>W*0.9)return;if(dk(h.y-5,h.x1,h.x2)>0.3&&dk(h.y+5,h.x1,h.x2)>0.3)return;
  {let a2=0;for(let yy=4;yy<=13;yy+=3)a2+=dk(h.y-yy,h.x1,h.x2);if(a2/4>0.1)return}
  if([...boxes,...tabs].some(b=>h.x1>=b.x1-W*0.01&&h.x2<=b.x2+W*0.01&&(Math.abs(h.y-b.y)<H*0.012||Math.abs(h.y-b.y1)<H*0.012)))return;const g=lines.find(g=>Math.abs(g.y-h.y)<H*0.008);if(g)g.segs.push(h);else lines.push({t:'u',y:h.y,segs:[h]})});
 lines.forEach(g=>g.segs.sort((a,b)=>a.x1-b.x1));
 const E=[...tabs,...boxes,...lines].sort((a,b)=>a.y-b.y);
 const ink=(x1,y1,x2,y2)=>{let c=0,t=0;for(let y=Math.round(y1);y<y2;y+=2)for(let x=Math.round(x1);x<x2;x+=2){t++;c+=D[y*W+x]}return t?c/t:0};
 return{W,H,E,hs,vs,ink}}

/* raddrizza la foto: trova l'angolo in cui le righe sono più nette */
async function raddrizza(src){const im=new Image();im.src=src;await im.decode();const w0=im.naturalWidth,h0=im.naturalHeight,sw=Math.min(600,w0)/w0,W=Math.round(w0*sw),H=Math.round(h0*sw);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.drawImage(im,0,0,W,H);const d=x.getImageData(0,0,W,H).data,pts=[];
 let sum=0;for(let i=0;i<W*H;i++)sum+=d[i*4+1];const thr=sum/(W*H)*0.7;
 for(let y=0;y<H;y++)for(let x2=0;x2<W;x2++)if(d[(y*W+x2)*4+1]<thr)pts.push(x2-W/2,y-H/2);
 if(pts.length<200)return null;let best=0,bv=-1;
 for(let a=-4;a<=4.001;a+=0.2){const t=a*Math.PI/180,c=Math.cos(t),sn=Math.sin(t),pr=new Float32Array(H*2+4);for(let i=0;i<pts.length;i+=2){const yy=Math.round(-pts[i]*sn+pts[i+1]*c+H);if(yy>=0&&yy<pr.length)pr[yy]++}
  let v=0;for(let i=0;i<pr.length;i++)v+=pr[i]*pr[i];if(v>bv){bv=v;best=a}}
 for(let a=best-0.2;a<=best+0.2001;a+=0.05){const t=a*Math.PI/180,c=Math.cos(t),sn=Math.sin(t),pr=new Float32Array(H*2+4);for(let i=0;i<pts.length;i+=2){const yy=Math.round(-pts[i]*sn+pts[i+1]*c+H);if(yy>=0&&yy<pr.length)pr[yy]++}
  let v=0;for(let i=0;i<pr.length;i++)v+=pr[i]*pr[i];if(v>bv){bv=v;best=a}}
 if(Math.abs(best)<0.15)return null;
 const o=document.createElement('canvas');o.width=w0;o.height=h0;const ox=o.getContext('2d');ox.fillStyle='#fff';ox.fillRect(0,0,w0,h0);ox.translate(w0/2,h0/2);ox.rotate(-best*Math.PI/180);ox.drawImage(im,-w0/2,-h0/2);
 return{src:o.toDataURL('image/jpeg',.88),gradi:+best.toFixed(2)}}
const TW={Boll:960,Fatt:794};
function tplOn(k){const C=SET['mod'+k+'Campi'];return PLAN.nome==='Ultra'&&!!SET['mod'+k]&&Array.isArray(C)&&C.length>0&&SET['mod'+k+'Vista']!=='ric'}
const OREK=['voce',...GIORNI,'totale','tariffa','importo'];
function defL(k){const V=(tipo,x)=>({tipo,titolo:'',campi:[],colonne:[],righe:[],righe_vuote:0,voci:[],testo:'',...x});
 if(k==='Fatt')return{blocchi:[V('campi',{campi:[{etichetta:'',dato:'destinatario',larghezza:6}]}),V('campi',{campi:[{etichetta:'',dato:'luogo_data',larghezza:6}]}),
  V('tabella_righe',{colonne:['descrizione','quantita','prezzo','importo'].map(d=>({etichetta:d,dato:d})),righe_vuote:0}),V('totali',{voci:['netto','iva','totale'].map(d=>({etichetta:d,dato:d}))})]};
 return{blocchi:[V('campi',{campi:[{etichetta:'',dato:'cliente',larghezza:8},{etichetta:'',dato:'data',larghezza:4}]}),V('campi',{campi:[{etichetta:'',dato:'via',larghezza:8}]}),V('campi',{campi:[{etichetta:'',dato:'cap_luogo',larghezza:8}]}),
  V('tabella_ore',{colonne:OREK.map(d=>({etichetta:d,dato:d})),righe:[]}),V('testo',{voci:[{etichetta:'',dato:'lavoro'}],righe_vuote:4}),V('totali',{voci:[{etichetta:'',dato:'netto'}]}),V('firme',{voci:[{etichetta:'',dato:'firma_cliente'}]})]}}
function colsOre(lc,nc){const ds=lc.map(c=>c.dato);if(ds.length===nc)return ds;if(nc<7){const o=ds.slice(0,nc);while(o.length<nc)o.push('vuota');return o}
 const f=ds.findIndex(d=>GIORNI.includes(d)),l=ds.length-1-[...ds].reverse().findIndex(d=>GIORNI.includes(d));
 let pre=f>=0?ds.slice(0,f):['voce'],post=f>=0?ds.slice(l+1):['totale','tariffa','importo'];if(!pre.length)pre=['voce'];if(f<0&&!post.length)post=['totale','tariffa','importo'];
 const rest=nc-6,pn=Math.min(pre.length,Math.max(1,rest-post.length));pre=pre.slice(0,pn);post=post.slice(0,rest-pn);while(post.length<rest-pn)post.push('vuota');return[...pre,...GIORNI,...post]}
const MAPM={voce:'descrizione',nome:'descrizione',unita:'unita',totale:'quantita',tariffa:'prezzo',importo:'importo'};
function autoPos(k,L,g){
 const W=g.W,H=g.H,E=g.E.map(e=>({...e})),out=[],P=(x,y,w,h)=>({x:+(x/W*100).toFixed(2),y:+(y/H*100).toFixed(2),w:+(Math.max(4,w)/W*100).toFixed(2),h:+(Math.max(4,h)/H*100).toFixed(2)});
 const segs=[];E.forEach(e=>{if(e.t==='u')e.segs.forEach(s=>{if(s.x2-s.x1>=W*0.075)segs.push({y:e.y,x1:s.x1,x2:s.x2})})});segs.sort((a,b)=>a.y-b.y||a.x1-b.x1);
 const above=(y,x1,x2)=>{let b=-1;for(const h of g.hs)if(h.y<y-4&&h.x2>x1+8&&h.x1<x2-8&&h.y>b)b=h.y;return b};
 const lineBox=(s,mul=1)=>{const top=above(s.y,s.x1,s.x2),gap=top<0?W*0.05:s.y-top,hh=Math.max(W*0.016,Math.min(W*0.036*mul,gap*0.86));return P(s.x1+2,s.y-hh-1,s.x2-s.x1-4,hh)};
 let yb=0,yc=0;const tol=H*0.004;
 const nSeg=(tipo)=>{const ok=s=>!s.used&&s.y>=yc-tol,w=s=>s.x2-s.x1;let s=tipo==='l'?segs.find(x=>ok(x)&&w(x)>=W*0.25):tipo==='c'?segs.find(x=>ok(x)&&w(x)<W*0.35):null;if(!s)s=segs.find(ok);if(s){s.used=1;yc=s.y}return s};
 const CORTI=['num','data','cap','mese_anno'];
 const nBox=()=>{const e=E.find(e=>!e.used&&e.t==='b'&&e.y>=yc-tol);if(e){e.used=1;yc=e.y}return e};
 const nTab=()=>{const e=E.find(e=>!e.used&&e.t==='t'&&e.y>=yc-tol);if(e){e.used=1;yc=e.y1;yb=e.y1-tol}return e};
 const inner=(e,top)=>P(e.x1+4,e.y+(e.y1-e.y)*(top||0)+3,e.x2-e.x1-8,(e.y1-e.y)*(1-(top||0))-6);
 const tabF=(tipo,e,b0,b1,cols,rows,head)=>{const ys=e.ys.slice(b0,b1+1),y0=ys[0],y1=ys[ys.length-1],w=e.x2-e.x1;
  return{k:'tab',tipo,...P(e.x1,y0,w,y1-y0),xs:e.xs.map(x=>+((x-e.x1)/w).toFixed(4)),ys:ys.map(y=>+((y-y0)/(y1-y0)).toFixed(4)),head:!!head,cols,rows}};
 const openTab=(tipo,b)=>{ // tabella senza linee verticali: tra due linee lunghe
  const lg=segs.filter(s=>!s.used&&s.y>=yc-tol&&s.x2-s.x1>W*0.5);if(!lg.length)return null;const a=lg[0];let z=lg.find(s=>s.y-a.y>H*0.08);
  const y1=z?z.y:Math.min(H*0.96,a.y+H*0.35);segs.forEach(s=>{if(s.y>=a.y-tol&&s.y<=y1+tol)s.used=1});yc=y1;yb=y1-tol;
  let ds=(b.colonne||[]).map(c=>c.dato).filter(d=>d!=='vuota');if(!ds.length)ds=tipo==='righe'?['descrizione','quantita','prezzo','importo']:['descrizione','unita','quantita','prezzo','importo'];
  const WG={unita:.08,quantita:.1,prezzo:.13,sconto:.08,importo:.14,totale:.14,posizione:.06,tariffa:.13};let fx=0;ds.forEach(d=>{if(WG[d])fx+=WG[d]});const fl=ds.filter(d=>!WG[d]).length||1,rw=Math.max(.2,1-fx)/fl;
  const xs=[0];ds.forEach(d=>xs.push(xs[xs.length-1]+(WG[d]||rw)));const sc=xs[xs.length-1];
  const hgt=y1-a.y-4,nr=b.righe_vuote>=2?Math.min(25,b.righe_vuote):Math.max(3,Math.min(25,Math.round(hgt/(W*0.032))));
  return{k:'tab',tipo,...P(a.x1,a.y+3,a.x2-a.x1,hgt),xs:xs.map(x=>+(x/sc).toFixed(4)),ys:Array.from({length:nr+1},(_,i)=>+(i/nr).toFixed(4)),head:false,cols:ds,rows:[]}};
 const nSlot=()=>{const c=[];const e=E.find(e=>!e.used&&e.t==='b'&&e.y>=yc-tol);if(e)c.push([e.y,()=>{e.used=1;yc=e.y;return inner(e)}]);
  const s=segs.find(s=>!s.used&&s.y>=yc-tol);if(s)c.push([s.y-H*0.02,()=>{s.used=1;yc=s.y;return lineBox(s)}]);
  const t=E.find(e=>e.t==='t'&&!e.main&&e.x2-e.x1<W*0.55&&e.y1>=yc-tol&&(e.bu||0)<e.ys.length-1);
  if(t){const bi=t.bu||0;c.push([t.ys[bi],()=>{t.bu=bi+1;t.used=1;yc=t.ys[bi];const xa=t.xs.length>2?t.xs[t.xs.length-2]:t.x1;return P(xa+3,t.ys[bi]+2,t.x2-xa-6,t.ys[bi+1]-t.ys[bi]-4)}])}
  c.sort((a,b)=>a[0]-b[0]);return c.length?c[0][1]():null};
 const bl=(L&&L.blocchi)||[];
 for(let bi=0;bi<bl.length;bi++){const b=bl[bi];yc=yb;
  if(b.tipo==='campi'){for(const c of b.campi||[]){if(!c.dato||c.dato==='vuoto')continue;
    if(c.dato==='destinatario'){const e=nBox();if(e){out.push({k:'destinatario',...inner(e,(e.y1-e.y)>W*0.07?.22:0)});continue}
     const s1=nSeg();if(s1){const s3=[s1,nSeg(),nSeg()].filter(Boolean),last=s3[s3.length-1],r=lineBox(s1);out.push({k:'destinatario',...r,h:+((last.y-s1.y)/H*100+r.h).toFixed(2)})}continue}
    const s=nSeg(CORTI.includes(c.dato)?'c':'l');if(s)out.push({k:c.dato,...lineBox(s)})}}
  else if(b.tipo==='tabella_ore'){const e=nTab();if(!e)continue;e.main=1;const nb=e.ys.length-1,head=nb>=2,cols=colsOre(b.colonne||[],e.xs.length-1);
   const righe=(b.righe||[]).map(r=>r.dato),dati=nb-(head?1:0),nx=bl[bi+1];
   const der=nx&&nx.tipo==='tabella_materiali'&&!(nx.righe_vuote>0)&&righe.length&&dati>righe.length+1;
   const nOre=der?righe.length:dati,rows=[];for(let i=0;i<nOre;i++){const d=righe[i];rows.push(d&&d!=='nessuna'?d:'auto')}
   const tf=tabF('ore',e,0,(head?1:0)+nOre,cols,rows,head),vc=cols.indexOf('voce');if(vc>=0&&g.ink){const x1=e.xs[vc]+5,x2=e.xs[vc+1]-5;tf.ink=rows.map((_,i)=>{const r=i+(head?1:0);return g.ink(x1,e.ys[r]+5,x2,e.ys[r+1]-5)>0.015?1:0})}
   out.push(tf);
   if(der){out.push(tabF('mat',e,(head?1:0)+nOre+1,nb,cols.map(c=>MAPM[c]||'vuota'),[],false));bi++}}
  else if(b.tipo==='tabella_materiali'||b.tipo==='tabella_righe'){const tipo=b.tipo==='tabella_righe'?'righe':'mat',e=nTab();
   if(e){e.main=1;const nb=e.ys.length-1,head=nb>=2&&(b.colonne||[]).some(c=>c.etichetta);const n=e.xs.length-1;let ds=(b.colonne||[]).map(c=>c.dato);if(ds.length!==n){ds=ds.slice(0,n);while(ds.length<n)ds.push('vuota')}
    out.push(tabF(tipo,e,0,nb,ds,[],head))}else{const o=openTab(tipo,b);if(o)out.push(o)}}
  else if(b.tipo==='testo'){const d=(b.voci&&b.voci[0]&&b.voci[0].dato)||(k==='Fatt'?'descrizione':'lavoro');if(d==='vuoto')continue;const e=nBox();
   if(e){out.push({k:d,...inner(e,(e.y1-e.y)>W*0.08?.18:0),ml:1});continue}
   const ls=segs.filter(s=>!s.used&&s.y>=yc-tol&&s.x2-s.x1>W*0.35).slice(0,Math.max(2,Math.min(8,b.righe_vuote||4)));
   if(ls.length){ls.forEach(s=>s.used=1);const a=ls[0],z=ls[ls.length-1],r=lineBox(a);out.push({k:d,...r,h:+((z.y-a.y)/H*100+r.h).toFixed(2),ml:1});yc=z.y}}
  else if(b.tipo==='totali'){for(const v of b.voci||[]){if(!v.dato||v.dato==='vuoto')continue;const r=nSlot();if(r)out.push({k:v.dato,...r,al:['lavoro','descrizione'].includes(v.dato)?'':'r'})}}
  else if(b.tipo==='firme'){for(const v of b.voci||[]){const s=nSeg();if(!s)break;if(v.dato==='firma_cliente')out.push({k:'firma_cliente',...lineBox(s,2.2)})}}}
 const dup=new Set();const res=out.filter(f=>{if(f.k==='tab')return true;if(dup.has(f.k))return false;dup.add(f.k);return true});
 return res.length>=3||res.some(f=>f.k==='tab')?res:null}
async function posaFoto(k,L){try{const im=new Image();im.src=SET['mod'+k];await im.decode();const g=geoModulo(im),C=autoPos(k,L&&L.blocchi&&L.blocchi.length?L:defL(k),g);
  if(!C)return false;SET['mod'+k+'Campi']=C;SET['mod'+k+'R']=+(im.height/im.width).toFixed(4);delete SET['mod'+k+'Vista'];lsSet(LSS,SET);return true}catch(e){console.log(e);return false}}
/* disegno sul foglio */
function drawTpl(k){
 const B=k==='Boll',el=$(B?'paper':'sheet'),PW=TW[k],C=SET['mod'+k+'Campi'],R=SET['mod'+k+'R']||1.414,T=totals(),M0=x=>x?CS()+' '+chf(x):'',M=M0;
 const d=pd(S.data),fd=pd(S.fData||today()),txt=x=>`<span class="v${B?' hw':''}">${esc(x==null?'':String(x))}</span>`;
 let mo=0,inv=0,mt=0;SEZ.forEach(s=>s.rows.forEach(([id])=>{const z=r2(ore_(id)*n(S.rows[id].rate));if(s.k==='mo')mo+=z;else inv+=z}));S.mat.forEach(x=>mt+=r2(n(x.q)*n(x.p)));
 const fsz=(hp,m)=>Math.max(9,Math.min(B?26:20,hp*(B?.78:.62)))*(m||1);
 const has=key=>C.some(f=>f.k===key),hasT=t=>C.some(f=>f.k==='tab'&&f.tipo===t);
 // righe della griglia: quelle scritte sul modulo e quelle libere
 const ore=C.filter(f=>f.k==='tab'&&f.tipo==='ore'),expl=new Set(ore.flatMap(f=>f.rows.filter(r=>S.rows[r])));
 const pool=SEZ.flatMap(s=>s.rows.map(r=>r[0])).filter(id=>!expl.has(id)&&(ore_(id)||(S.rows[id].nome||'').trim()));
 const usedG=GG.map((_,i)=>SEZ.some(s=>s.rows.some(([id])=>n(S.rows[id].d[i]))));
 const matI=S.mat.map((m,i)=>[m,i]).filter(([m])=>(m.d||'').trim()||n(m.q));let matP=0,matNew=false;
 const LN=T.L;let lnP=0,lnNew=false;
 const val=(key,f0)=>{const M=f0&&f0.nc?(x=>x?chf(x):''):M0;
  if(key==='destinatario')return null;
  if(key==='mese')return txt(MESI[d.getMonth()].toUpperCase());if(key==='anno')return txt(String(d.getFullYear()).slice(2));
  if(key==='iva_lab')return txt('Iva '+String(+n(SET.iva).toFixed(2)).replace('.',',')+'%');if(key==='valuta')return txt(CC());
  if(/^pie[123]$/.test(key))return txt(SET['f'+key.slice(3)]||'');
  const E2={cliente:'cliente',via:'via',cap:'cap',luogo:'luogo',cap_luogo:'cap_luogo'};
  if(E2[key])return ek(E2[key],key==='cap_luogo'?[S.cap,S.luogo].filter(Boolean).join(' '):S[key],key==='cap');
  if(key==='data')return B?ek('data',pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear()):ek('fData',pad(fd.getDate())+'.'+pad(fd.getMonth()+1)+'.'+fd.getFullYear());
  if(key==='luogo_data')return ek('fLuogoData',(S.fLuogo||SET.luogo||'')+', '+dataLunga(S.fData||today()));
  if(key==='num')return txt(S.num);if(key==='mese_anno')return txt(MESI[d.getMonth()]+' '+d.getFullYear());
  if(key==='titolo')return ek('titolo',String(S.titolo||'').toUpperCase()||'RAPPORTO DI LAVORO N. '+S.num);
  if(key==='lavoro')return B?ek('lavoro',S.lavoro,0,1):ek('descr',(S.descr||S.lavoro||'').trim(),0,1);
  if(key==='descrizione')return B?ek('lavoro',S.lavoro,0,1):ek('descr',(S.descr||S.lavoro||'').trim(),0,1);
  if(['ribMo','ribInv','ribMat','manNr'].includes(key))return ek(key,n(S[key])?S[key]:'',1);
  if(key==='totMo')return txt(M(mo));if(key==='totInv')return txt(M(inv));if(key==='totMat')return txt(M(mt));
  if(key==='netto')return txt(M(T.net));if(key==='iva')return txt(M(T.iva));if(key==='arrotondamento')return txt(T.arr?M(T.arr):'');
  if(key==='totale')return B?txt(M(T.fin)):(f0&&f0.nc?'':`<span class="cur">${esc(CS())}</span>`)+ek('fTot',chf(T.fin),1);
  if(key==='firma_cliente')return S.firma?`<img src="${S.firma}" alt="Firma del cliente">`:'';
  return txt('')};
 const cells=[],lh1=C.filter(f=>f.k!=='tab'&&!f.ml&&!['destinatario','firma_cliente','lavoro','descrizione'].includes(f.k)).map(f=>f.h/100*R*PW).sort((a,b)=>a-b),mh=lh1.length?lh1[lh1.length>>1]:0;
 for(const f of C){let hp=f.h/100*R*PW;if(mh&&f.k!=='tab'&&!f.ml&&!['destinatario','firma_cliente'].includes(f.k))hp=Math.min(Math.max(hp,mh*.85),mh*1.15);
  if(f.k!=='tab'){const ml=f.ml||['lavoro','descrizione'].includes(f.k);
   if(f.k==='destinatario'){const lh=hp/3;cells.push(`<div class="tf dest" style="left:${f.x}%;top:${f.y}%;width:${f.w}%;height:${f.h}%;font-size:${(Math.min(B?22:17,Math.max(12,lh*.72))*(f.fs||1)).toFixed(1)}px">${ek('cliente',S.cliente)}${ek('via',S.via)}${ek('cap_luogo',[S.cap,S.luogo].filter(Boolean).join(' '))}</div>`);continue}
   const al=f.al||(['netto','iva','totale','arrotondamento','totMo','totInv','totMat'].includes(f.k)?'r':['ribMo','ribInv','ribMat','manNr','num'].includes(f.k)?'c':'');
   cells.push(`<div class="tf ${al}${ml?' ml':''}" style="left:${f.x}%;top:${f.y}%;width:${f.w}%;height:${f.h}%;font-size:${(f.lh?f.lh/1.08*PW/1654*(f.fs||1):fsz(ml?Math.min(hp,PW*.035):hp,f.fs)).toFixed(1)}px${f.lh?';line-height:'+(f.lh*PW/1654).toFixed(2)+'px':''}${f.b?';font-weight:700':''}${f.it?';font-style:italic':''}">${val(f.k,f)}</div>`);continue}
  // tabella
  const X=f.xs;let Y=f.ys,nb=Y.length-1,rows=[];
  // più voci che righe stampate: divido lo spazio della tabella in righe più strette
  if(f.tipo==='mat'||f.tipo==='righe'){const h0=f.head?1:0,body=nb-h0,serve=(f.tipo==='mat'?matI.length:LN.length)+1;
   if(serve>body&&body>0){const y0=Y[h0],y1=Y[nb],minH=13/hp,fit=Math.max(body,Math.min(serve,Math.floor((y1-y0)/minH)));
    if(fit>body){Y=Y.slice(0,h0+1);for(let i=1;i<=fit;i++)Y.push(y0+(y1-y0)*i/fit);nb=Y.length-1}}}
  if(f.tipo==='ore'){rows=f.rows.map((r,i)=>r==='giorni'?{g:1}:r==='auto'?{id:pool.shift(),auto:!(f.ink&&f.ink[i])}:S.rows[r]?{id:r,auto:!!(f.ink&&f.ink[i]===0&&S.rows[r].lab)}:{})}
  for(let r=0;r<nb;r++){const bh=(Y[r+1]-Y[r])*hp,top=f.y+Y[r]*f.h,ht=(Y[r+1]-Y[r])*f.h,fs=fsz(bh,f.fs);
   const cell=(c,html,al)=>{cells.push(`<div class="tf ${al||''}" style="left:${(f.x+X[c]*f.w).toFixed(2)}%;top:${top.toFixed(2)}%;width:${((X[c+1]-X[c])*f.w).toFixed(2)}%;height:${ht.toFixed(2)}%;font-size:${fs.toFixed(1)}px">${html}</div>`)};
   if(f.head&&r===0){if(f.tipo==='ore'&&!f.rows.includes('giorni'))f.cols.forEach((c,ci)=>{const gi=GIORNI.indexOf(c);if(gi>=0&&(usedG[gi]||String(S.dd[gi]).trim()))cells.push(`<div class="tf" style="left:${(f.x+X[ci]*f.w).toFixed(2)}%;top:${top.toFixed(2)}%;width:${((X[ci+1]-X[ci])*f.w).toFixed(2)}%;height:${ht.toFixed(2)}%;font-size:${(fs*.8).toFixed(1)}px"><span class="gd${B?' hw':''}">${pad(ggm(gi))}</span></div>`)});continue}
   const ri=r-(f.head?1:0);
   if(f.tipo==='ore'&&(rows[ri]||{}).g){f.cols.forEach((c,ci)=>{const gi=GIORNI.indexOf(c);if(gi>=0&&(usedG[gi]||String(S.dd[gi]).trim()))cell(ci,txt(pad(ggm(gi))),'c')});continue}
   if(f.tipo==='ore'){const o=rows[ri]||{},Rw=o.id&&S.rows[o.id];if(!Rw)continue;const t=ore_(o.id);
    f.cols.forEach((c,ci)=>{const gi=GIORNI.indexOf(c);
     if(c==='voce'){if(o.auto)cell(ci,txt(Rw.lab+(Rw.nome&&!f.cols.includes('nome')?' '+Rw.nome:'')));else if(!f.cols.includes('nome'))cell(ci,ek('n:'+o.id,Rw.nome),'r')}
     else if(gi>=0)cell(ci,ek('d:'+o.id+':'+gi,n(Rw.d[gi])?Rw.d[gi]:'',1),'c');
     else if(c==='nome')cell(ci,ek('n:'+o.id,Rw.nome));
     else if(c==='totale')cell(ci,txt(t||''),'c');else if(c==='unita')cell(ci,txt(Rw.u||''),'c');
     else if(c==='tariffa')cell(ci,txt(t&&n(Rw.rate)?chf(n(Rw.rate)):''),'r');
     else if(c==='importo')cell(ci,txt(t&&n(Rw.rate)?chf(r2(t*n(Rw.rate))):''),'r')})}
   else if(f.tipo==='mat'){const it=matI[matP];let key;if(it){matP++;key=it[1]}else if(!matNew){matNew=true;key='new'}else continue;const m=it?it[0]:{d:'',u:'',q:'',p:''};
    f.cols.forEach((c,ci)=>{if(c==='descrizione')cell(ci,ek('m:'+key+':d',m.d));else if(c==='unita')cell(ci,ek('m:'+key+':u',it?m.u:''),'c');
     else if(c==='quantita')cell(ci,ek('m:'+key+':q',n(m.q)?m.q:'',1),'c');else if(c==='prezzo')cell(ci,ek('m:'+key+':p',n(m.p)?m.p:'',1),'r');
     else if(c==='importo'&&it&&n(m.q)*n(m.p))cell(ci,txt(chf(r2(n(m.q)*n(m.p)))),'r')})}
   else{const l=LN[lnP];if(l){lnP++;
     f.cols.forEach((c,ci)=>{if(c==='descrizione')cell(ci,fe(l,'d',l.d));else if(c==='unita')cell(ci,fe(l,'u',l.u),'c');else if(c==='quantita')cell(ci,fe(l,'q',chf(l.q),1),'r');
      else if(c==='prezzo'||c==='tariffa')cell(ci,fe(l,'p',chf(l.p),1),'r');else if(c==='sconto')cell(ci,fe(l,'s',l.s?Math.round(l.s*1000)/10+' %':'',1),'c');
      else if(c==='importo'||c==='totale')cell(ci,l.src?ek('f:'+l.src+':t',chf(l.t),1):txt(chf(l.t)),'r');else if(c==='posizione')cell(ci,txt(lnP),'c')})}
    else if(!lnNew){lnNew=true;f.cols.forEach((c,ci)=>{if(c==='descrizione')cell(ci,ek('f:new:d',''));else if(c==='quantita')cell(ci,ek('f:new:q','',1),'r');else if(c==='prezzo'||c==='tariffa')cell(ci,ek('f:new:p','',1),'r');else if(c==='unita')cell(ci,ek('f:new:u',''),'c');else if(c==='importo'||c==='totale')cell(ci,ek('f:new:t','',1),'r')})}}}}
 // quello che il modulo non prevede
 const ex=[];
 if(B)pool.forEach(id=>{const Rw=S.rows[id],t=ore_(id);if(!t&&!(Rw.nome||'').trim())return;ex.push([esc(Rw.lab+(Rw.nome?' · '+Rw.nome:'')),t?esc(t+' '+(Rw.u||'')):'',t&&n(Rw.rate)?M(r2(t*n(Rw.rate))):''])});
 if(B&&matP<matI.length&&(hasT('mat')||matI.length))matI.slice(matP).forEach(([m])=>ex.push([esc(m.d),esc((n(m.q)||'')+' '+(m.u||'')),n(m.q)*n(m.p)?M(r2(n(m.q)*n(m.p))):'']));
 if(!B&&lnP<LN.length)LN.slice(lnP).forEach(l=>ex.push([esc(l.d),esc(chf(l.q)+' '+(l.u||'')),M(l.t)]));
 if(!has('cliente')&&!has('destinatario')&&S.cliente)ex.unshift(['Cliente',esc([S.cliente,S.via,[S.cap,S.luogo].filter(Boolean).join(' ')].filter(Boolean).join(', ')),'']);
 if(B&&!has('lavoro')&&!has('descrizione')&&(S.lavoro||'').trim())ex.push(['Lavoro eseguito',esc(S.lavoro),'']);
 if(!has('netto')&&!has('totale'))ex.push([B?'Totale netto':'Totale IVA inclusa','',`<b style="display:inline;color:#222;font-size:14px;text-transform:none">${B?M(T.net):M(T.fin)}</b>`]);
 const fx=B&&S.firma&&!has('firma_cliente')?`<div style="margin-top:8px">Firma del cliente<br><img src="${S.firma}" alt="Firma del cliente"></div>`:'';
 el.classList.remove('laymode');el.classList.add('tplmode');
 el.innerHTML=`<div class="tpl"><img class="tplimg" src="${SET['mod'+k]}" alt="">${cells.join('')}</div>${ex.length||fx?`<div class="tplx"><b>Altri dati del rapporto</b><table>${ex.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td class="r">${r[2]}</td></tr>`).join('')}</table>${fx}</div>`:''}`}
{const _p=drawPaper;drawPaper=function(){if(tplOn('Boll')){try{drawTpl('Boll');return}catch(e){console.log(e)}}$('paper').classList.remove('tplmode');_p()};
 const _f=drawSheet;drawSheet=function(){if(tplOn('Fatt')){try{drawTpl('Fatt');return}catch(e){console.log(e)}}$('sheet').classList.remove('tplmode');_f()}}
{const _x=setEkF;setEkF=function(k,tt){const p=/^f:(new|man|m\d+|r[^:]+):t$/.exec(k);if(!p)return _x(k,tt);const v=n(numEk(tt)),src=p[1];
 if(src==='new'){if(!v)return false;S.mat.push({d:'',u:'pz',q:'1',p:String(v)});ekNuovo=S.mat.length-1;return true}
 const l=lines().find(x=>x.src===src);if(!l)return false;const q=l.q||1,f=(1-(l.s||0))||1,pr=r2(v/q/f);
 if(/^m\d+$/.test(src)){const m=S.mat[+src.slice(1)];if(!m)return false;if(!n(m.q))m.q='1';m.p=String(pr);return true}
 if(src==='man'){S.manPr=String(pr);return true}
 src.slice(1).split('+').forEach(id=>{if(S.rows[id])S.rows[id].rate=String(pr)});return true}}
