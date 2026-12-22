/* ---------- elimina tutti ---------- */
async function delAll(){const k=Object.keys(arc).length;if(!k){say('Non ci sono rapporti da eliminare.');return}
 if(!await ask(`Eliminare tutti i ${k===1?'rapporti (1 rapporto)':k+' rapporti'} salvati? Vengono eliminati anche dal tuo cloud, quindi da tutti i tuoi dispositivi. Non si può annullare: se vuoi tenerli, fai prima un backup.`))return;
 arc={};lsSet(LS,arc);S=null;show('List');say('Tutti i rapporti sono stati eliminati.')}
$('bDelAll').onclick=delAll;

