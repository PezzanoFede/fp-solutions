/* ---------- elenco ---------- */
let mese=null; // 'YYYY-MM' oppure null = tutti
const fmtD=s=>{if(!s)return'';const d=pd(s);return pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear()};
function drawList(){
 drawPlan();
 const q=$('cerca').value.toLowerCase();
 const nb=Object.values(arc).filter(inCart).length;$('count').textContent=nb?`${nb} bollettin${nb===1?'o':'i'} salvat${nb===1?'o':'i'} · il prossimo sarà il N° ${nextNum()}`:`Il primo bollettino sarà il N° ${nextNum()}`;
 $('mLab').textContent=mese?MESI[+mese.slice(5)-1].replace(/^./,c=>c.toUpperCase())+' '+mese.slice(0,4):'Tutti i mesi';
 const L=Object.entries(arc).map(([k,r])=>r.num?r:{...r,num:k}).filter(r=>inCart(r)&&(!q||(r.num+' '+r.cliente+' '+r.luogo).toLowerCase().includes(q))&&(!mese||String(r.data||'').startsWith(mese)))
  .sort((a,b)=>String(b.data||'').localeCompare(String(a.data||''))||String(b.num).localeCompare(String(a.num)));
 $('list').innerHTML=L.length?L.map(r=>`<div class="card item" data-open="${esc(r.num)}" role="button" tabindex="0"><div style="flex:1"><b>N° ${esc(r.num)}</b> · ${esc(r.cliente)||'(senza cliente)'}<div class="mut">${esc(fmtD(r.data))} · ${esc(r.luogo)}</div></div><div class="imp">${CS()} ${chf(totals(fix(r)).fin)}</div><button class="del" data-rm="${esc(r.num)}" aria-label="Elimina rapporto ${esc(r.num)}">Elimina</button></div>`).join(''):`<p class="mut">${mese||q?'Nessun rapporto in questo periodo.':(cartCur()?'Questa cartella è vuota. Crea il primo con il pulsante qui sotto.':Object.keys(arc).length?'Nessun rapporto in questa cartella.':'Nessun rapporto salvato. Crea il primo con «+ Nuovo rapporto».')}</p>`;
}
const curM=()=>mese||today().slice(0,7);
const shiftM=(m,k)=>{let[y,mm]=m.split('-').map(Number);mm+=k;while(mm<1){mm+=12;y--}while(mm>12){mm-=12;y++}return y+'-'+pad(mm)};
$('mPrev').onclick=()=>{mese=mese?shiftM(mese,-1):today().slice(0,7);drawList()};
$('mNext').onclick=()=>{mese=shiftM(curM(),1);drawList()};
$('mAll').onclick=()=>{mese=null;drawList()};
function ask(txt){return new Promise(ok=>{$('dlgT').textContent=txt;$('dlg').hidden=false;$('dlgNo').focus();const end=v=>{$('dlg').hidden=true;ok(v)};$('dlgYes').onclick=()=>end(true);$('dlgNo').onclick=()=>end(false)})}
async function delRap(num){
 const r=arc[num];if(!r)return false;
 if(!await ask(`Eliminare il rapporto N° ${num}${r.cliente?' di '+r.cliente:''}? Non si può annullare.`))return false;
 delete arc[num];lsSet(LS,arc);
 if(db){try{await db.doc('rapporti/'+String(num).replace(/\//g,'-')).delete()}catch{say('Eliminato da questo dispositivo, ma non dall\'archivio condiviso.');drawList();return true}}
 say('Rapporto N° '+num+' eliminato.');drawList();return true;
}
$('cerca').oninput=drawList;
$('list').onclick=e=>{const d=e.target.closest('[data-rm]');if(d){e.stopPropagation();delRap(d.dataset.rm);return}const c=e.target.closest('[data-open]');if(c){S=fix(structuredClone(arc[c.dataset.open]));openEdit()}};
$('list').onkeydown=e=>{if(e.key==='Enter'&&!e.target.closest('button'))$('list').onclick(e)};
const PLAN=window.FP_PLAN||{nome:'Ultra',limite:0};
const meseUsati=()=>{const m=today().slice(0,7);return Object.values(arc).filter(r=>(r.creato?ymd(new Date(r.creato)):String(r.data||'')).startsWith(m)).length};
function drawPlan(){const u=meseUsati(),L=PLAN.limite;
 $('plan').innerHTML=`<b>Piano ${esc(PLAN.nome)}</b> · ${L?u+' di '+L+' documenti questo mese':u+' documenti questo mese, senza limiti'}${L?`<div class="pbar"><i style="width:${Math.min(100,u/L*100)}%"></i></div>`:''}`;
 $('setup').hidden=!!String(SET.ditta||'').trim();
 const lb=lsGet('fp_ultimo_backup'),cr=Object.values(arc).map(r=>r.creato||r.salvato||Date.now()),first=cr.length?Math.min(...cr):0;
 $('bak').hidden=!(cr.length&&(lb?Date.now()-lb>14*864e5:Date.now()-first>7*864e5));}
$('goSet').onclick=()=>show('Set');
$('bNew').onclick=()=>{if(PLAN.limite&&meseUsati()>=PLAN.limite){say('Hai usato i '+PLAN.limite+' documenti del mese del piano '+PLAN.nome+'. Per continuare passa a un piano superiore: contatta FedericoPezzanoInnovations.');return}S=blank();openEdit()};

