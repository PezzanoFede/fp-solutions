
{
let LOGO='';
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=v=>{const x=parseFloat(String(v??'').replace(/[’']/g,'').replace(',','.'));return isFinite(x)?x:0};
const r2=x=>Math.round((x+Number.EPSILON)*100)/100;
const chf=x=>{const[a,b]=Math.abs(x).toFixed(2).split('.');return(x<0?'-':'')+a.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+','+b};
const pad=x=>String(x).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const pd=s=>{const[y,m,d]=(s||today()).split('-').map(Number);return new Date(y,m-1,d)};
const MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const GG=['Lun','Mar','Mer','Gio','Ven','Sab'];
const dataLunga=s=>{const d=pd(s);return d.getDate()+' '+MESI[d.getMonth()]+' '+d.getFullYear()};
const settimana=s=>{const d=pd(s),k=(d.getDay()+6)%7;return GG.map((_,i)=>{const x=new Date(d);x.setDate(d.getDate()-k+i);return x})};
const say=t=>{const m=$('msg');m.textContent=t;m.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>m.hidden=true,2600)};

const SET0={rSpec:0,rSemp:0,rKm:0,rSponda:0,rGru:0,rSolare:0,rVuoto:0,rSerp:0,rAdd:0,manPr:0,iva:22,luogo:'',start:1,ditta:'',logo:'',f1:'',f2:'',f3:'',valuta:'EUR',modBoll:'',modFatt:''};
let SET={...SET0};

const SEZ=[
 {k:'mo',t:"Mano d'opera",T:"MANO D' OPERA",rows:[['spec','Operaio specializzato','ore','rSpec',1],['semp1','Operaio semplice','ore','rSemp',1],['semp2','Operaio semplice','ore','rSemp',1],['km','Trasferta','Km','rKm',0]]},
 {k:'mac',t:'Macchinari',T:'MACCHINARI:',rows:[['sponda','Furgone con sponda idraulica','ore','rSponda',0],['gru','Furgone con gru','ore','rGru',0],['mac3','','ore','',0,1]]},
 {k:'nol',t:'Materiale a noleggio',T:'MATERIALE A NOLEGGIO:',rows:[['solare','pompa solare','ore','rSolare',0],['vuoto','pompa vuoto','ore','rVuoto',0],['serp','pompa x Serpentine','ore','rSerp',0],['add','addolcitore portatile','gg','rAdd',0],['nol5','','ore','',0,1]]}
];
const FD={"spec": "Manodopera operaio specializzato", "semp1": "Manodopera d'aiuto", "semp2": "Manodopera d'aiuto", "km": "Trasferta", "sponda": "Furgone con sponda idraulica", "gru": "Furgone con gru", "mac3": "", "solare": "Noleggio pompa solare", "vuoto": "Noleggio pompa vuoto", "serp": "Noleggio pompa x serpentine", "add": "Noleggio addolcitore portatile", "nol5": ""};
const FIELDS=['num','cliente','data','luogo','cap','via','ribMo','ribInv','ribMat','manNr','manPr','lavoro','titolo','descr','fLuogo','fData','fTot'];

