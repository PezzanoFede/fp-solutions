/* ---------- menu account ---------- */
const PREZZI={Free:'Gratis',Pro:'25 € al mese',Ultra:'35 € al mese'};
const FEAT={Free:['Fino a 10 bollettini e fatture al mese','Un modello già pronto','Export Excel e backup'],Pro:['Fino a 50 bollettini e fatture al mese','Scelta tra più modelli già pronti','Export Excel e backup'],Ultra:['Bollettini e fatture illimitati','Documenti personalizzati come li vuoi tu','Export Excel e backup']};
let ACC=null;
async function drawMenu(){
 if(!ACC){try{const r=await fetch('/api/account',{cache:'no-store'});if(r.ok)ACC=await r.json()}catch{}}
 const u=meseUsati(),L=PLAN.limite,rest=L?Math.max(0,L-u):0,pc=L?Math.min(100,Math.round(u/L*100)):0;
 const d=new Date(),nx=new Date(d.getFullYear(),d.getMonth()+1,1);
 const lb=lsGet('fp_ultimo_backup'),tot=Object.keys(arc).length;
 const R=r=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
 $('mBody').innerHTML=`
 <div class="card acc"><div class="av">${LOGO?`<img src="${LOGO}" alt="">`:'<img src="/icon-192.png" alt="" style="background:none">'}</div><div><b>${esc(SET.ditta||'La tua ditta')}</b><span class="mut">${ACC&&ACC.codice?'Codice d\'accesso: '+esc(ACC.codice):'Accesso con codice personale'}</span></div></div>
 <h3>Abbonamento</h3>
 <div class="card"><div class="rh"><span style="font-size:20px;font-weight:800">Piano ${esc(PLAN.nome)}</span><span class="imp">${esc(PREZZI[PLAN.nome]||'')}</span></div><ul class="feat">${(FEAT[PLAN.nome]||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 <h3>Bollettini e fatture di ${MESI[d.getMonth()]}</h3>
 <div class="card">${L?`<div class="big">${rest}</div><span class="mut">${rest===1?'documento ancora disponibile':'documenti ancora disponibili'}</span><div class="mbar"><i style="width:${pc}%" class="${rest?'':'full'}"></i></div><span class="mut">Usati ${u} di ${L} · si azzera il 1° ${MESI[nx.getMonth()].toLowerCase()}</span>`:`<div class="big">Illimitati</div><span class="mut">Questo mese ne hai fatti ${u}</span>`}</div>
 <h3>Dati</h3>
 <div class="card"><div class="rh"><span>Rapporti salvati</span><b>${tot}</b></div><div class="rh"><span>Ultimo backup</span><b>${lb?new Date(lb).toLocaleDateString('it-IT'):'mai'}</b></div></div>
 <button class="dbtn" data-m="sync">Sincronizza ora ${R()}</button>
 <button class="dbtn" data-m="set">Dati della ditta e tariffe ${R()}</button>
 <button class="dbtn" data-m="bak">Fai il backup ora ${R()}</button>
 <button class="dbtn out" data-m="delall">Elimina tutti i rapporti ${R()}</button>
 <button class="dbtn" data-m="piano">${PLAN.nome==='Ultra'?'Cambia piano':'Passa a un piano superiore'} ${R()}</button>
 <button class="dbtn out" data-m="esci">Esci da questo dispositivo ${R()}</button>
 <p class="mut" id="mSync" style="margin-top:16px"></p>`;
}
$('tMenu').onclick=()=>{drawMenu().then(syUi);$('menu').showModal()};
$('mClose').onclick=()=>$('menu').close();
$('menu').addEventListener('click',e=>{if(e.target.id==='menu'){$('menu').close();return}
 const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;
 if(m==='sync'){syGo().then(()=>{syUi();say(SY.stato==='ok'?'Rapporti sincronizzati.':$('mSync').textContent)})}
 else if(m==='set'){$('menu').close();$('tSet').click()}
 else if(m==='bak'){$('menu').close();$('bExp').click()}
 else if(m==='delall'){$('menu').close();delAll()}
 else if(m==='piano'){say('Per cambiare piano contatta FedericoPezzanoInnovations: il tuo codice e i tuoi rapporti restano gli stessi.')}
 else if(m==='esci'){if(confirm('Vuoi uscire? I rapporti restano nel tuo cloud: li ritrovi rientrando con il codice d\'accesso, anche su un altro dispositivo.')){if(S)save(true);syEsci()}}
});

