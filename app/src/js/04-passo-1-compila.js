/* ---------- passo 1: compila ---------- */
function rowCard(sec,[id,lab,,,named]){
 const R=S.rows[id];
 return `<div class="card"><div class="rh"><span style="flex:1"><input data-rf="${id}" data-f="lab" value="${esc(R.lab)}" placeholder="Nome voce" aria-label="Nome voce" style="font-weight:600"></span><span class="imp" id="ei_${id}"></span></div>
 ${named?`<label>Nome operaio</label><input data-rf="${id}" data-f="nome" value="${esc(R.nome)}" placeholder="Nome operaio">`:''}
 <div class="days">${GG.map((g,i)=>`<div>${g}<br><b class="wd" data-wd="${i}">${esc(ggm(i))}</b></div>`).join('')}${R.d.map((v,i)=>`<input inputmode="decimal" data-rd="${id}" data-i="${i}" value="${esc(v)}" aria-label="${esc(R.lab||'ore')} ${GG[i]}">`).join('')}</div>
 <div class="g3"><div><label>Unità</label><input data-rf="${id}" data-f="u" value="${esc(R.u)}"></div><div><label>Totale</label><input inputmode="decimal" data-rf="${id}" data-f="tot" id="et_${id}" value="${esc(R.tot)}"></div><div><label>a ${CS()}</label><input inputmode="decimal" data-rf="${id}" data-f="rate" value="${esc(R.rate)}" aria-label="Tariffa"></div></div>
 <label>Descrizione in fattura</label><input data-rf="${id}" data-f="fd" value="${esc(R.fd)}" placeholder="${esc(R.lab)}"></div>`;
}
function daysCard(){
 const W=settimana(S.data);
 const m=d=>d.getDate()+' '+MESI[d.getMonth()].slice(0,3);
 return `<div class="card"><div class="nav3" style="margin:0 0 8px"><button data-wk="-7" aria-label="Settimana precedente"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><b>Settimana ${m(W[0])} – ${m(W[5])} ${W[5].getFullYear()}</b><button data-wk="7" aria-label="Settimana successiva"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>
 <div class="rh" style="margin-bottom:6px"><button data-wk="0" style="min-height:36px;padding:4px 10px;font-size:13px">Questa settimana</button><span class="mut">Giorni del mese: vuoto = automatico</span></div><div class="days">${GG.map(g=>`<div>${g}</div>`).join('')}${S.dd.map((v,i)=>`<input inputmode="numeric" data-dd="${i}" value="${esc(v)}" placeholder="${W[i].getDate()}" aria-label="Giorno ${GG[i]}">`).join('')}</div></div>`;
}
const POP=["semp1", "semp2", "sponda", "gru", "mac3", "solare", "vuoto", "serp", "add", "nol5"];
const CUST=["mac3","nol5"];
const popLab=id=>S.rows[id].lab||(CUST.includes(id)?"Aggiungi una voce":"");
function popRow(sec,r){const id=r[0],R=S.rows[id],q=ore(id);
 return `<button type="button" class="popbtn${q?' has':''}" data-pop="${id}">${CUST.includes(id)&&!R.lab?`<span class="padd"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>`:""}<span class="pvl" id="pl_${id}">${esc(popLab(id))}</span><span class="pq" id="pq_${id}">${q?esc(String(q).replace('.',','))+' '+esc(R.u):''}</span><span class="imp" id="ei_${id}"></span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
 <dialog class="pop" id="dlg_${id}" aria-labelledby="ph_${id}"><div class="pophead"><b id="ph_${id}">${esc(R.lab||(CUST.includes(id)?"Nuova voce":r[1]))}</b><button type="button" data-close="${id}" aria-label="Chiudi"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
 <div class="popbody">${rowCard(sec,r).replace(/<span class="imp" id="ei_[^"]*"><\/span>/,'')}<button type="button" class="pri ok" data-close="${id}">Fatto</button></div></dialog>`}
function drawGroups(){$('groups').innerHTML=SEZ.map(sec=>`<h2>${sec.t}</h2>`+(sec.k==='mo'?daysCard():'')+sec.rows.map(r=>POP.includes(r[0])?popRow(sec,r):rowCard(sec,r)).join('')).join('')}
function popSum(){if(!S)return;POP.forEach(id=>{const b=document.querySelector(`[data-pop="${id}"]`);if(!b||!S.rows[id])return;const R=S.rows[id],q=ore(id);b.classList.toggle('has',!!q);$('pq_'+id).textContent=q?String(q).replace('.',',')+' '+R.u:'';$('pl_'+id).textContent=popLab(id);$('ph_'+id).textContent=R.lab||(CUST.includes(id)?'Nuova voce':'');const pa=b.querySelector('.padd');if(pa)pa.hidden=!!R.lab})}
document.addEventListener('click',e=>{const o=e.target.closest('[data-pop]');if(o){const d=$('dlg_'+o.dataset.pop);d.showModal();return}
 const c=e.target.closest('[data-close]');if(c){$('dlg_'+c.dataset.close).close();return}
 if(e.target.tagName==='DIALOG'&&e.target.classList.contains('pop'))e.target.close()});
document.addEventListener('close',e=>{if(e.target.classList&&e.target.classList.contains('pop'))popSum()},true);
function drawMats(){
 $('mats').innerHTML=S.mat.map((m,i)=>`<div class="card"><input data-m="${i}" data-f="d" value="${esc(m.d)}" placeholder="Descrizione materiale" aria-label="Descrizione materiale">
 <div class="g3"><div><label>Unità</label><input data-m="${i}" data-f="u" value="${esc(m.u)}"></div><div><label>Quantità</label><input inputmode="decimal" data-m="${i}" data-f="q" value="${esc(m.q)}"></div><div><label>a ${CS()}</label><input inputmode="decimal" data-m="${i}" data-f="p" value="${esc(m.p)}"></div></div>
 <div class="rh" style="margin-top:6px"><button class="del" data-del="${i}">Elimina</button><span class="imp" id="mi_${i}"></span></div></div>`).join('');
}
function calc(){
 if(!S)return;
 SEZ.forEach(s=>s.rows.forEach(([id])=>{const t=ore(id),a=$('ei_'+id),b=$('et_'+id);if(a)a.textContent=t?CS()+' '+chf(r2(t*n(S.rows[id].rate))):'';if(b)b.placeholder=somma(id)?String(somma(id)):'auto'}));document.querySelectorAll('[data-wd]').forEach(e=>e.textContent=ggm(+e.dataset.wd));
 S.mat.forEach((m,i)=>{const e=$('mi_'+i);if(e)e.textContent=n(m.q)*n(m.p)?CS()+' '+chf(r2(n(m.q)*n(m.p))):''});
 const T=totals();
 $('eTot').innerHTML=`Totale netto: <b>${CS()} ${chf(T.net)}</b><br>IVA ${String(n(SET.iva)).replace('.',',')}%: ${chf(T.iva)} · Arrotondamento: ${chf(T.arr)}<br>Totale IVA inclusa: <b>${CS()} ${chf(T.fin)}</b>`;
 $('eTitle').textContent='Rapporto N° '+(S.num||'');
}
function numHint(){const nb=Object.values(arc).filter(r=>(r.uid||'n'+r.num)!==S.uid).length;$('numHint').textContent='· automatico ('+nb+' esistenti)'}
function openEdit(){numHint();FIELDS.forEach(f=>$(f).value=S[f]??'');drawGroups();drawMats();calc();show('Edit')}
document.addEventListener('input',e=>{
 if(!S)return;const el=e.target,ds=el.dataset;
 if(FIELDS.includes(el.id)){S[el.id]=el.value;if(el.id==='num')S._t=1;if(el.id==='data')drawGroups()}
 else if(ds.dd)S.dd[+ds.dd]=el.value;
 else if(ds.rd)S.rows[ds.rd].d[+ds.i]=el.value;
 else if(ds.rf)S.rows[ds.rf][ds.f]=el.value;
 else if(ds.m)S.mat[+ds.m][ds.f]=el.value;
 else return;
 calc();
});
$('mats').onclick=e=>{const b=e.target.closest('[data-del]');if(!b)return;S.mat.splice(+b.dataset.del,1);if(!S.mat.length)S.mat.push({d:'',u:'pz',q:'',p:''});drawMats();calc()};
$('addMat').onclick=()=>{S.mat.push({d:'',u:'pz',q:'',p:''});drawMats();calc();$('mats').lastElementChild.querySelector('input').focus()};
async function save(quiet){
 const cur=S;if(!cur)return false;
 let id=(cur.num||'').trim();if(!id){say('Inserisci il numero del rapporto.');return false}
 const busy=async k=>{const o=arc[k];if(o&&(o.uid||'n'+o.num)!==cur.uid)return true;if(db){try{const s=await db.doc('rapporti/'+k.replace(/\//g,'-')).get();if(s.exists){const x=s.data();arc[k]=x;return (x.uid||'n'+x.num)!==cur.uid}}catch{}}return false};
 if(await busy(id)){const old=id;while(await busy(id))id=String((parseInt(id)||0)+1).padStart(4,'0');cur.num=id;if($('num'))$('num').value=id;$('eTitle')&&($('eTitle').textContent='Rapporto N° '+id);say('Il N° '+old+' era già usato da un altro rapporto: questo diventa N° '+id+'.');quiet=true}
 const doc=JSON.parse(JSON.stringify({...cur,salvato:Date.now()}));arc[id]=doc;lsSet(LS,arc);if(view==='List')drawList();
 if(db){try{await db.doc('rapporti/'+id.replace(/\//g,'-')).set(doc)}catch{say('Salvato solo su questo dispositivo.');return true}}
 if(!quiet)say('Rapporto '+id+' salvato.');return true;
}
$('bSave').onclick=()=>save();
$('bDel').onclick=async()=>{const k=(S.num||'').trim();const own=arc[k]&&(arc[k].uid||'n'+arc[k].num)===S.uid;
 if(!own){if(await ask('Questo rapporto non è ancora salvato. Scartarlo?')){S=null;show('List')}return}
 if(await delRap(k)){S=null;show('List')}};
$('groups').addEventListener('click',e=>{const b=e.target.closest('[data-wk]');if(!b)return;const k=+b.dataset.wk;
 let d;if(k===0)d=new Date();else{d=pd(S.data);d.setDate(d.getDate()+k)}
 S.data=ymd(d);S.dd=['','','','','',''];$('data').value=S.data;drawGroups();calc();
 say('Settimana dal '+settimana(S.data)[0].getDate()+' '+MESI[settimana(S.data)[0].getMonth()]+'. Data rapporto: '+fmtD(S.data)+'.')});
document.querySelector('.dstep').onclick=e=>{const b=e.target.closest('[data-step]');if(!b)return;const k=+b.dataset.step;
 let d;if(k===0)d=new Date();else{d=pd(S.data);d.setDate(d.getDate()+k)}
 S.data=ymd(d);$('data').value=S.data;drawGroups();calc()};
$('bBack').onclick=()=>{S=null;show('List')};
$('bGo').onclick=async()=>{if(!(S.cliente||'').trim()){say('Inserisci il nome del cliente.');$('cliente').focus();return}if(await save(true)){drawPaper();show('Boll')}};

