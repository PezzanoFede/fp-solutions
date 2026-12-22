/* ---------- scarica PDF / Excel / foto ---------- */
const LIBS={h2c:'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',pdf:'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'};
const _lj={};const loadJs=u=>_lj[u]||(_lj[u]=new Promise((ok,ko)=>{const t=document.createElement('script');t.src=u;t.onload=ok;t.onerror=()=>{delete _lj[u];t.remove();ko(new Error('lib'))};document.head.appendChild(t)}));
const nomeFile=(k,ext)=>((k==='Boll'?'Bollettino ':'Fattura ')+S.num+' '+(S.cliente||'')).replace(/[^\p{L}\p{N} ._-]/gu,'').trim().replace(/\s+/g,' ')+'.'+ext;
async function snap(k){await loadJs(LIBS.h2c);const id=k==='Boll'?'paper':'sheet';if(document.fonts&&document.fonts.ready)await document.fonts.ready;
 return html2canvas($(id),{scale:2,backgroundColor:k==='Boll'?'#f6f5ec':'#ffffff',useCORS:true,logging:false,
  onclone:d=>{const c=d.getElementById(id);c.style.zoom=1;c.style.boxShadow='none';c.style.borderRadius='0';c.style.margin='0';
   let p=c.parentElement;while(p){p.style.overflow='visible';p=p.parentElement}c.querySelectorAll('.scroll').forEach(x=>x.style.overflow='visible');c.querySelectorAll('.ek').forEach(x=>{x.style.borderBottom='0';x.style.background='none';x.style.boxShadow='none'});c.querySelectorAll('u').forEach(x=>{x.style.textDecoration='none';x.style.borderBottom='1px solid currentColor'})}})}
async function dlJpg(k){const cv=await snap(k);const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));return saveFile(nomeFile(k,'jpg'),b)}
async function dlPdf(k){const cv=await snap(k);await loadJs(LIBS.pdf);const{jsPDF}=window.jspdf;
 const land=cv.width>cv.height,doc=new jsPDF({orientation:land?'landscape':'portrait',unit:'mm',format:'a4'});
 const PW=land?297:210,PH=land?210:297,m=k==='Boll'?8:0;let w=PW-2*m,h=w*cv.height/cv.width;if(h>PH-2*m){h=PH-2*m;w=h*cv.width/cv.height}
 doc.addImage(cv.toDataURL('image/jpeg',.92),'JPEG',(PW-w)/2,m,w,h);
 return saveFile(nomeFile(k,'pdf'),doc.output('blob'))}
async function bollXls(){
 if(!window.ExcelJS){say('La libreria Excel non si è caricata. Ricarica la pagina.');return false}
 const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('Bollettino',{views:[{showGridLines:false}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:1,margins:{left:0.4,right:0.4,top:0.4,bottom:0.4,header:0.2,footer:0.2}}});
 ws.columns=[{width:34},{width:7},{width:7},{width:7},{width:7},{width:7},{width:7},{width:8},{width:9},{width:10},{width:13}];
 const NF='#,##0.00',th={style:'thin'},BOX={top:th,bottom:th,left:th,right:th},GR={type:'pattern',pattern:'solid',fgColor:{argb:'FFE9EDF5'}};
 const put=(a,v,o={})=>{const c=ws.getCell(a);c.value=v;if(o.b)c.font={bold:true,size:o.sz||11};if(o.nf)c.numFmt=o.nf;if(o.al)c.alignment=o.al;if(o.box)c.border=BOX;if(o.fill)c.fill=GR;return c};
 const d=pd(S.data),L='ABCDEFGHIJK'.split('');
 const IM=(PLAN.nome==='Ultra'&&SET.modBoll&&!layOn('Boll')&&!tplOn('Boll'))||LOGO;let r=1;
 if(IM){try{const im=new Image();im.src=IM;await im.decode();let w=IM===LOGO?320:640,h=Math.round(w*im.height/im.width);if(h>80){h=80;w=Math.round(h*im.width/im.height)}ws.addImage(wb.addImage({base64:IM,extension:IM.startsWith('data:image/jpeg')?'jpeg':'png'}),{tl:{col:0.1,row:0.2},ext:{width:w,height:h}});r=6}catch{put('A1',SET.ditta||'',{b:1,sz:16});r=3}}else{put('A1',SET.ditta||'',{b:1,sz:16});r=3}
 put('K1','N° '+S.num,{b:1,sz:14,al:{horizontal:'right'}});
 put('A'+r,'RAPPORTO DI LAVORO',{b:1,sz:14});r++;
 put('A'+r,'Cliente: '+(S.cliente||''));put('H'+r,'Data: '+pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear());r++;
 put('A'+r,'Luogo: '+[S.cap,S.luogo].filter(Boolean).join(' '));put('E'+r,'Via: '+(S.via||''));r+=2;
 const hd=['Mese '+MESI[d.getMonth()].toUpperCase()+' '+d.getFullYear(),...GG.map((g,i)=>g+' '+ggm(i)),'Unità','Tot. ore','a '+CS(),'Importo'];
 hd.forEach((t,i)=>put(L[i]+r,t,{b:1,box:1,fill:1,al:{horizontal:i?'center':'left',vertical:'middle',wrapText:true}}));ws.getRow(r).height=30;r++;
 let mo=0,inv=0,mt=0;
 SEZ.forEach(sec=>{put('A'+r,sec.T.replace(/:$/,''),{b:1,box:1,fill:1});L.slice(1).forEach(c=>put(c+r,null,{box:1,fill:1}));r++;
  sec.rows.forEach(([id,,,,named])=>{const R=S.rows[id],t=ore(id),imp=r2(t*n(R.rate));if(sec.k==='mo')mo+=imp;else inv+=imp;
   put('A'+r,(R.lab||'')+(named&&R.nome?' – '+R.nome:''),{box:1});R.d.forEach((v,i)=>put(L[i+1]+r,n(v)||null,{box:1,al:{horizontal:'center'}}));
   put('H'+r,R.u||'',{box:1,al:{horizontal:'center'}});put('I'+r,t||null,{box:1,al:{horizontal:'center'}});put('J'+r,t&&n(R.rate)?n(R.rate):null,{box:1,nf:NF});put('K'+r,imp||null,{box:1,nf:NF});r++})});
 put('A'+r,'MATERIALE DI CONSUMO',{b:1,box:1,fill:1});L.slice(1).forEach(c=>put(c+r,null,{box:1,fill:1}));r++;
 S.mat.filter(m=>(m.d||'').trim()||n(m.q)).forEach(m=>{const imp=r2(n(m.q)*n(m.p));mt+=imp;ws.mergeCells(`A${r}:G${r}`);put('A'+r,m.d||'',{box:1});put('H'+r,m.u||'',{box:1,al:{horizontal:'center'}});put('I'+r,n(m.q)||null,{box:1,al:{horizontal:'center'}});put('J'+r,n(m.p)||null,{box:1,nf:NF});put('K'+r,imp||null,{box:1,nf:NF});r++});
 r++;const man=r2(n(S.manNr)*n(S.manPr));
 const tot=[['Totale mano d\'opera',mo,S.ribMo],['Totale inventario',inv,S.ribInv],['Totale materiali',mt,S.ribMat]];if(man)tot.push(['Manutenzione termopompa ('+n(S.manNr)+')',man,'']);
 tot.forEach(([l,v,rb])=>{ws.mergeCells(`A${r}:H${r}`);put('A'+r,l);put('I'+r,n(rb)?'Ribasso '+n(rb)+' %':'');put('K'+r,v,{nf:NF});r++});
 const T=totals();ws.mergeCells(`A${r}:J${r}`);put('A'+r,'TOTALE IMPORTO NETTO BOLLETTINO IVA esclusa ('+CC()+')',{b:1,box:1,fill:1});put('K'+r,T.net,{b:1,box:1,fill:1,nf:NF});r+=2;
 if((S.lavoro||'').trim()){put('A'+r,'Lavoro eseguito:',{b:1});r++;ws.mergeCells(`A${r}:K${r+3}`);put('A'+r,S.lavoro,{al:{wrapText:true,vertical:'top'}});r+=5}
 put('A'+r,'Per l\'impresa:');put('G'+r,'Per il committente:');
 if(S.firma){try{const im=new Image();im.src=S.firma;await im.decode();const h=60,w=Math.round(h*im.width/im.height);ws.addImage(wb.addImage({base64:S.firma,extension:'png'}),{tl:{col:7.6,row:r-1},ext:{width:Math.min(w,260),height:h}})}catch{}}
 ws.getRow(r).height=50;ws.pageSetup.printArea='A1:K'+(r+1);
 wb.eachSheet(w=>w.eachRow({includeEmpty:true},r=>r.eachCell({includeEmpty:true},c=>{c.font={...(c.font||{}),name:xlsFont('Boll'),size:11,color:{argb:'FF000000'}}})));const buf=await wb.xlsx.writeBuffer();
 return saveFile(nomeFile('Boll','xlsx'),new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}
let dlK='Boll';
document.addEventListener('click',e=>{const b=e.target.closest('[data-dl]');if(!b)return;dlK=b.dataset.dl;$('dlTit').textContent=dlK==='Boll'?'Scarica il bollettino':'Scarica la fattura';$('dlStato').textContent='';$('dlgDl').showModal()});
$('dlX').onclick=()=>$('dlgDl').close();
$('dlgDl').addEventListener('click',async e=>{if(e.target.id==='dlgDl'){$('dlgDl').close();return}const b=e.target.closest('[data-fmt]');if(!b)return;
 const f=b.dataset.fmt,bt=[...document.querySelectorAll('.dlopt')];bt.forEach(x=>x.disabled=true);$('dlStato').textContent='Preparo il file…';
 try{let ok;if(f==='xls'){if(dlK==='Fatt'){await makeXls();ok=null}else ok=await bollXls()}else if(f==='pdf')ok=await dlPdf(dlK);else ok=await dlJpg(dlK);
  if(ok)say('File scaricato.');$('dlgDl').close()}
 catch(err){$('dlStato').textContent='Non riesco a creare il file: controlla la connessione internet e riprova.'}
 finally{bt.forEach(x=>x.disabled=false)}});
