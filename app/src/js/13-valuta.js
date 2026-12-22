/* ---------- valuta ---------- */
$('s_val').innerHTML=Object.entries(VALUTE).map(([k,v])=>`<option value="${k}">${v[2]}</option>`).join('');
$('s_val').onchange=e=>{SET.valuta=e.target.value;lsSet(LSS,SET);say('Valuta impostata: '+VALUTE[SET.valuta][2]+'.')};
{const _ds=drawSet;drawSet=function(){_ds();$('s_val').value=SET.valuta||'EUR'}}
