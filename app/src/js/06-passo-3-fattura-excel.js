/* ---------- passo 3: fattura excel ---------- */
async function watermark(){
 const im=new Image();im.src=LOGO;await im.decode();
 const W=560,H=Math.round(W*im.height/im.width),a=-56*Math.PI/180,cw=Math.ceil(Math.abs(W*Math.cos(a))+Math.abs(H*Math.sin(a))),ch=Math.ceil(Math.abs(W*Math.sin(a))+Math.abs(H*Math.cos(a)));
 const c=document.createElement('canvas');c.width=cw*2;c.height=ch*2;const x=c.getContext('2d');x.scale(2,2);x.translate(cw/2,ch/2);x.rotate(a);x.globalAlpha=.12;x.drawImage(im,-W/2,-H/2,W,H);
 return{url:c.toDataURL('image/png'),w:cw,h:ch};
}
function xlsFont(k){const id=SET['mod'+k]&&(typeof PLAN==='undefined'||PLAN.nome==='Ultra')?fontIdDi(k):'';return!id?'Arial':id.startsWith('sys:')?id.slice(4):XLSF[id]||'Arial'}
async function makeXls(){
 if(!window.ExcelJS){say('La libreria Excel non si è caricata. Ricarica la pagina.');return}
 const T=totals();if(!T.L.length){say('Il rapporto non ha righe da fatturare.');return}
 const wb=new ExcelJS.Workbook();
 const XL=(PLAN.nome==='Ultra'&&SET.modFatt&&!layOn('Fatt')&&!tplOn('Fatt'))||LOGO,XE=XL&&XL.startsWith('data:image/jpeg')?'jpeg':'png',XM=XL!==LOGO;
 const ws=wb.addWorksheet('Fattura',{views:[{showGridLines:false}],pageSetup:{paperSize:9,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:1,margins:{left:0.5,right:0.4,top:0.5,bottom:0.5,header:0.2,footer:0.2}}});
 ws.columns=[{width:4},{width:44},{width:6},{width:10},{width:11},{width:9},{width:14}];
 if(XL){try{const im=new Image();im.src=XL;await im.decode();let w=XM?640:330,h=Math.round(w*im.height/im.width);if(h>(XM?110:90)){h=XM?110:90;w=Math.round(h*im.width/im.height)}ws.addImage(wb.addImage({base64:XL,extension:XE}),{tl:{col:0.2,row:0.6},ext:{width:w,height:h}})}catch{}
  try{const w=await watermark();ws.addImage(wb.addImage({base64:w.url,extension:'png'}),{tl:{col:0.6,row:14},ext:{width:w.w,height:w.h}})}catch{}}
 else{const c=ws.getCell('B2');c.value=SET.ditta||'';c.font={name:'Calibri',size:16,bold:true}}
 const cell=(a,v,st={})=>{const c=ws.getCell(a);c.value=v;c.font={name:'Calibri',size:11,...(st.font||{})};if(st.al)c.alignment=st.al;if(st.fmt)c.numFmt=st.fmt;return c};
 const up=s=>String(s||'').toUpperCase(),A={name:'Arial'};
 cell('E6','Egregio Sigg.',{font:{underline:true}});
 cell('E7',up(S.cliente),{font:{bold:true}});
 cell('E8',S.via||'');
 cell('E9',[S.cap,up(S.luogo)].filter(Boolean).join(' '),{font:{bold:true}});
 cell('E11',(S.fLuogo||SET.luogo)+', '+dataLunga(S.fData||today()));
 const H=13;[['B','Descrizione articolo','center'],['C','un','center'],['D','quantità','center'],['E','p Netto','center'],['F','Sconto','center'],['G','Totale netto','right']].forEach(([c,t,a])=>cell(c+H,t,{font:{bold:c==='B'},al:{horizontal:a}}));
 'ABCDEFG'.split('').forEach(c=>ws.getCell(c+H).border={bottom:{style:'thin'}});
 let r=15;cell('B'+r,up(S.titolo)||('RAPPORTO DI LAVORO N. '+S.num),{font:{bold:true}});r+=2;
 const descr=(S.descr||S.lavoro||'').trim();
 if(descr){ws.mergeCells(`B${r}:G${r}`);cell('B'+r,descr,{font:{...A,bold:true,size:12},al:{wrapText:true,vertical:'top'}});ws.getRow(r).height=Math.max(18,Math.ceil(descr.length/80)*16);r+=2}
 const first=r;
 T.L.forEach((l,i)=>{
  const al={vertical:'middle'};
  cell('A'+r,i+1,{font:{size:9},al:{...al,horizontal:'center'}});
  cell('B'+r,l.d,{font:A,al:{...al,wrapText:true}});
  cell('C'+r,l.u,{font:A,al:{...al,horizontal:'center'}});
  cell('D'+r,l.q,{font:A,fmt:'0.00',al:{...al,horizontal:'center'}});
  cell('E'+r,l.p,{font:A,fmt:'0.00',al:{...al,horizontal:'center'}});
  if(l.s)cell('F'+r,l.s,{font:A,fmt:'0.0%',al:{...al,horizontal:'center'}});
  cell('G'+r,{formula:`ROUND(D${r}*E${r}*(1-F${r}),2)`,result:l.t},{font:A,fmt:'#,##0.00',al:{...al,horizontal:'right'}});
  ws.getRow(r).height=l.d.length>48?34:24;r++;
 });
 const last=r-1;r++;
 'ABCDEFG'.split('').forEach(c=>ws.getCell(c+r).border={top:{style:'medium'}});
 const R_=al=>({fmt:'#,##0.00',al:{horizontal:'right'},...al});
 const tr=r;cell('B'+r,'TOTALE IMPIANTO');cell('C'+r,CC());cell('G'+r,{formula:`SUM(G${first}:G${last})`,result:T.net},R_());ws.getRow(r).height=24;r+=2;
 const ir=r;cell('B'+r,'Iva '+String(n(SET.iva)).replace('.',',')+'%');cell('C'+r,CC());cell('G'+r,{formula:`ROUND(G${tr}*${n(SET.iva)/100},2)`,result:T.iva},R_());r+=2;
 const ar=r;cell('B'+r,'Arrotondamento');cell('C'+r,CC());
 cell('G'+r,n(S.fTot)>0?{formula:`${n(S.fTot)}-(G${tr}+G${ir})`,result:T.arr}:{formula:'0',result:0},R_());r+=2;
 cell('B'+r,'TOTALE COMPLESSIVO IVA INCLUSA',{font:{bold:true}});cell('C'+r,CC(),{font:{bold:true}});
 cell('G'+r,{formula:`G${tr}+G${ir}+G${ar}`,result:T.fin},R_({font:{bold:true}}));
 ['B','C','D','E','F','G'].forEach((c,i,a)=>ws.getCell(c+r).border={top:{style:'thin'},bottom:{style:'thin'},left:i===0?{style:'thin'}:undefined,right:i===a.length-1?{style:'thin'}:undefined});
 ws.getRow(r).height=24;
 r=Math.max(r+6,50);
 [SET.f1,SET.f2,SET.f3].forEach((t,i)=>{ws.mergeCells(`A${r}:G${r}`);cell('A'+r,t,{font:{italic:true,size:i?10:9,color:{argb:i===2?'FF2C3A8C':'FF333333'}},al:{horizontal:'center'}});r++});
 ws.pageSetup.printArea='A1:G'+(r-1);
 wb.eachSheet(w=>w.eachRow({includeEmpty:true},r=>r.eachCell({includeEmpty:true},c=>{c.font={...(c.font||{}),name:xlsFont('Fatt'),size:11,color:{argb:'FF000000'}}})));const buf=await wb.xlsx.writeBuffer();
 const nome=('Fattura '+S.num+' '+(S.cliente||'')).replace(/[^\p{L}\p{N} ._-]/gu,'').trim().replace(/\s+/g,' ')+'.xlsx';
 if(await saveFile(nome,new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})))say('Fattura «'+nome+'» scaricata.');
}
async function saveFile(nome,blob){
 const dl=window.claude?.use?await window.claude.use('downloads').catch(()=>null):null;
 if(dl){try{await dl.save({filename:nome,data:blob});return true}
  catch(err){say(err?.code==='declined'?'Download annullato.':err?.code==='host_unavailable'?'Questa app non può salvare file: apri la pagina nel browser o sul computer.':'Download non riuscito ('+(err?.code||err)+').');return false}}
 if(window.claude){say('Il download non è disponibile in questa vista.');return false}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return true;
}


