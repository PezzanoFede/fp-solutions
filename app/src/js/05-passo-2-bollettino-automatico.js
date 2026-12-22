/* ---------- passo 2: bollettino automatico ---------- */
function drawPaper(){
 const W=settimana(S.data),d=pd(S.data),hw=v=>`<span class="hw">${esc(v)}</span>`;
 const used=GG.map((_,i)=>SEZ.some(s=>s.rows.some(([id])=>n(S.rows[id].d[i]))));
 let g='';
 SEZ.forEach(sec=>{
  let tot=0;
  g+=`<tr class="sec"><td class="w1">${sec.T}</td>${GG.map((_,i)=>`<td class="wd c">${(used[i]||String(S.dd[i]).trim())&&sec.k==='mo'?hw(pad(ggm(i))):''}</td>`).join('')}<td class="wu"></td><td class="wt"></td><td class="wr"></td><td class="wi"></td></tr>`;
  sec.rows.forEach(([id,,,,named])=>{
   const R=S.rows[id],t=ore(id),imp=r2(t*n(R.rate));
   g+=`<tr><td>${esc(R.lab)} ${named?ek('n:'+id,R.nome):''}</td>${R.d.map((v,i)=>`<td class="c">${ek('d:'+id+':'+i,n(v)?v:'',1)}</td>`).join('')}<td class="c">${esc(R.u)}</td><td class="c">${t?hw(t):''}</td><td class="c">${t&&n(R.rate)?hw(chf(n(R.rate))):''}</td><td class="rr">${imp?hw(chf(imp)):''}</td></tr>`;
  });
 });
 const mats=S.mat.map((m,i)=>({...m,_i:i})).filter(m=>(m.d||'').trim()||n(m.q));while(mats.length<8)mats.push(null);const mk=(x,f,v,nm)=>ek('m:'+(x?x._i:'new')+':'+f,v,nm);
 const m=mats.map((x,i)=>`<tr${i===mats.length-1?' class="end"':''}><td colspan="7" style="border-right:0">${mk(x,'d',x?x.d:'')}</td><td class="c" style="border-left:2px solid var(--ink)">${mk(x,'u',x?x.u:'')}</td><td class="c">${mk(x,'q',x&&n(x.q)?n(x.q):'',1)}</td><td class="c">${mk(x,'p',x&&n(x.p)?chf(n(x.p)):'',1)}</td><td class="rr">${x&&n(x.q)*n(x.p)?hw(chf(r2(n(x.q)*n(x.p)))):''}</td></tr>`).join('');
 let mo=0,inv=0,mt=0;SEZ.forEach(s=>s.rows.forEach(([id])=>{const v=r2(ore(id)*n(S.rows[id].rate));if(s.k==='mo')mo+=v;else inv+=v}));S.mat.forEach(x=>mt+=r2(n(x.q)*n(x.p)));
 const T=totals(),rib=(v,k)=>ek(k,n(v)?n(v):'',1)+(n(v)?' %':'');
 $('paper').innerHTML=`${LOGO?`<img class="logo" alt="${esc(SET.ditta)}" src="${LOGO}">`:`<div class="dnome">${esc(SET.ditta)}</div>`}<div class="pno">${esc(S.num)}</div>
 <div class="ph"><h3>RAPPORTO DI LAVORO</h3>
  <div class="s8">Cliente: ${ek('cliente',S.cliente)}</div><div class="s4">Data: ${ek('data',pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+String(d.getFullYear()).slice(2))}</div>
  <div class="s4">Luogo: ${ek('luogo',S.luogo)}</div><div class="s3">Cap: ${ek('cap',S.cap,1)}</div><div class="s5">Via: ${ek('via',S.via)}</div></div>
 <div class="scroll"><table class="f"><thead><tr><th class="w1" style="text-align:left">Mese ${hw(MESI[d.getMonth()].toUpperCase())} Anno ${hw(String(d.getFullYear()).slice(2))}</th>${GG.map(x=>`<th class="wd">${x}</th>`).join('')}<th class="wu">unità</th><th class="wt">totale<br>ore</th><th class="wr">a ${CS()}</th><th class="wi">importo</th></tr></thead>
 <tbody>${g}<tr class="sec"><td colspan="7" style="border-right:0">MATERIALE DI CONSUMO:</td><td style="border-left:2px solid var(--ink)"></td><td></td><td></td><td></td></tr>${m}</tbody></table></div>
 <div class="pt">
  <div><span>TOTALE MANO D'OPERA</span><span>${CS()} ${hw(chf(mo))}</span><span>RIBASSO</span><span>${rib(S.ribMo,'ribMo')}</span></div>
  <div><span>TOTALE INVENTARIO</span><span>${CS()} ${hw(chf(inv))}</span><span>RIBASSO</span><span>${rib(S.ribInv,'ribInv')}</span></div>
  <div><span>TOTALE MATERIALI</span><span>${CS()} ${hw(chf(mt))}</span><span>RIBASSO</span><span>${rib(S.ribMat,'ribMat')}</span></div>
  <div><span>MANUTENZIONE TERMOPOMPA</span><span>Nr ${ek('manNr',n(S.manNr)||'',1)}</span><span></span><span></span></div>
  <div class="big"><span>TOTALE IMPORTO NETTO BOLLETTINO IVA esclusa</span><span>${CS()} ${hw(chf(T.net))}</span></div>
 </div>
 <div class="pl"><small>Lavoro eseguito:</small><p>${ek('lavoro',S.lavoro,0,1)}</p></div>
 <div class="pf"><span>Per l'impresa:</span><span class="pfir">Per il committente:${S.firma?`<img src="${S.firma}" alt="Firma del cliente">`:''}</span></div>`;
 }
function drawSheet(){
 const T=totals(),up=s=>esc(String(s||'').toUpperCase());
 const descr=(S.descr||S.lavoro||'').trim();
 $('fWarn').innerHTML=T.L.some(l=>!l.p)?'<div class="warn">Alcune righe hanno prezzo 0.00: torna a «Modifica» e inserisci il prezzo.</div>':'';
 $('sheet').innerHTML=`${LOGO?`<img class="wm" src="${LOGO}" alt=""><img class="lg" src="${LOGO}" alt="${esc(SET.ditta)}">`:`<div class="dnome" style="font:700 28px Arial,sans-serif;margin-left:12px">${esc(SET.ditta)}</div>`}
 <div class="to"><u>Egregio Sigg.</u><b>${ek('cliente',S.cliente)}</b><br>${ek('via',S.via)}<br><b>${ek('cap_luogo',[S.cap,S.luogo].filter(Boolean).join(' '))}</b></div>
 <div class="dt">${ek('fLuogo',S.fLuogo||SET.luogo)}, ${ek('fData',dataLunga(S.fData||today()))}</div>
 <table><thead><tr><th class="n"></th><th>Descrizione articolo</th><th class="u">un</th><th class="q">quantità</th><th class="p">p Netto</th><th class="s">Sconto</th><th class="t" style="text-align:right">Totale netto</th></tr></thead><tbody>
 <tr><td></td><td colspan="6" class="tt">${ek('titolo',String(S.titolo||'').toUpperCase()||'RAPPORTO DI LAVORO N. '+S.num)}</td></tr>
 <tr><td></td><td colspan="6" class="st">${ek('descr',descr,0,1)}</td></tr>
 ${T.L.map((l,i)=>`<tr class="ln"><td class="n">${i+1}</td><td>${fe(l,'d',l.d)}</td><td class="u">${fe(l,'u',l.u)}</td><td class="q">${fe(l,'q',chf(l.q),1)}</td><td class="p">${fe(l,'p',chf(l.p),1)}</td><td class="s">${fe(l,'s',l.s?Math.round(l.s*1000)/10:'',1)}${l.s?'%':''}</td><td class="t">${chf(l.t)}</td></tr>`).join('')}<tr class="ln nuova"><td class="n">${T.L.length+1}</td><td>${ek('f:new:d','')}</td><td class="u">${ek('f:new:u','')}</td><td class="q">${ek('f:new:q','',1)}</td><td class="p">${ek('f:new:p','',1)}</td><td class="s"></td><td class="t"></td></tr>
 <tr><td colspan="7" style="height:26px"></td></tr>
 <tr class="tot first"><td></td><td>TOTALE IMPIANTO</td><td colspan="2" class="u">${CC()}</td><td colspan="2"></td><td class="t">${chf(T.net)}</td></tr>
 <tr class="tot"><td></td><td>Iva ${String(n(SET.iva)).replace('.',',')}%</td><td colspan="2" class="u">${CC()}</td><td colspan="2"></td><td class="t">${chf(T.iva)}</td></tr>
 <tr class="tot"><td></td><td>Arrotondamento</td><td colspan="2" class="u">${CC()}</td><td colspan="2"></td><td class="t">${chf(T.arr)}</td></tr>
 <tr><td colspan="7" style="height:16px"></td></tr>
 <tr class="box"><td style="border:0"></td><td style="border-left:1.5px solid #222">TOTALE COMPLESSIVO IVA INCLUSA</td><td colspan="2" class="u">${CC()}</td><td colspan="2"></td><td class="t">${ek('fTot',chf(T.fin),1)}</td></tr>
 </tbody></table>
 <div class="ft">${esc(SET.f1)}
${esc(SET.f2)}
<span class="m">${esc(SET.f3)}</span></div>`;
}
$('bEdit').onclick=openEdit;
$('bFatt').onclick=()=>{drawSheet();show('Fatt')};
$('bBoll').onclick=()=>{drawPaper();show('Boll')};

