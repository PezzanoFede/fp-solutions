/* ---------- archivio ---------- */
let db=null,arc={};const LS='fp_rapporti',LSS='fp_impostazioni';
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const nextNum=()=>{const used=new Set(Object.keys(arc));let k=Math.max(1,parseInt(SET.start)||1)+used.size,s;while(used.has(s=String(k).padStart(4,'0')))k++;return s};

const VALUTE={EUR:['€','EUR','Euro (€)'],CHF:['Fr.','CHF','Franco svizzero (Fr.)'],USD:['$','USD','Dollaro USA ($)'],GBP:['£','GBP','Sterlina (£)']};
const CS=()=>(VALUTE[SET.valuta]||VALUTE.EUR)[0],CC=()=>(VALUTE[SET.valuta]||VALUTE.EUR)[1];
const RINOM=[['Macchinari','sponda','rSponda'],['Macchinari','gru','rGru'],['Materiale a noleggio','solare','rSolare'],['Materiale a noleggio','vuoto','rVuoto'],['Materiale a noleggio','serp','rSerp'],['Materiale a noleggio','add','rAdd']];
const nomeVoce=id=>String((SET.nomi||{})[id]||'').trim();
const nomeBase=id=>{for(const x of SEZ)for(const r of x.rows)if(r[0]===id)return r[1];return id};
function blank(){
 const rows={};SEZ.forEach(s=>s.rows.forEach(([id,lab,u,rk])=>rows[id]={nome:'',lab:nomeVoce(id)||lab,u,fd:nomeVoce(id)?(s.k==='nol'?'Noleggio '+nomeVoce(id):nomeVoce(id)):FD[id],tot:'',d:['','','','','',''],rate:rk?SET[rk]:0}));
 const t=today();
 return{creato:Date.now(),uid:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),dd:['','','','','',''],num:nextNum(),cliente:'',data:t,luogo:'',cap:'',via:'',rows,mat:[{d:'',u:'pz',q:'',p:''}],ribMo:'',ribInv:'',ribMat:'',manNr:'',manPr:SET.manPr||'',lavoro:'',titolo:'',descr:'',fLuogo:SET.luogo,fData:t,fTot:''};
}
function fix(s){const b=blank();s={...b,...s};SEZ.forEach(x=>x.rows.forEach(([id])=>{s.rows[id]={...b.rows[id],...(s.rows[id]||{})};for(const k of['lab','u','fd'])if(!s.rows[id][k])s.rows[id][k]=b.rows[id][k];while(s.rows[id].d.length<6)s.rows[id].d.push('')}));if(!s.mat?.length)s.mat=b.mat;if(!Array.isArray(s.dd)||s.dd.length!==6)s.dd=b.dd;if(!s.uid)s.uid='n'+s.num;return s}
let S=null;

