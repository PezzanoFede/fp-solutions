/* ---------- firma ---------- */
function firmaInit(){const c=$('firma');if(!c||!S)return;const r=c.getBoundingClientRect();if(!r.width)return;const d=devicePixelRatio||1;
 c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.lineWidth=2.6;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#1b2a6b';
 if(S.firma){const im=new Image();im.onload=()=>x.drawImage(im,0,0,r.width,r.height);im.src=S.firma}
 $('firmaStato').textContent=S.firma?'Firmato':'Non ancora firmato';$('firmaDel').hidden=!S.firma}
{let draw=false,lx=0,ly=0;const c=$('firma');
 const pt=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 c.addEventListener('pointerdown',e=>{if(!S)return;e.preventDefault();c.setPointerCapture(e.pointerId);draw=true;[lx,ly]=pt(e);const x=c.getContext('2d');x.beginPath();x.arc(lx,ly,1.2,0,7);x.fillStyle='#1b2a6b';x.fill()});
 c.addEventListener('pointermove',e=>{if(!draw)return;e.preventDefault();const[x2,y2]=pt(e),x=c.getContext('2d');x.beginPath();x.moveTo(lx,ly);x.lineTo(x2,y2);x.stroke();lx=x2;ly=y2});
 const end=()=>{if(!draw)return;draw=false;S.firma=c.toDataURL('image/png');$('firmaStato').textContent='Firmato';$('firmaDel').hidden=false};
 c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
 $('firmaDel').onclick=()=>{if(!S)return;S.firma='';c.getContext('2d').clearRect(0,0,c.width,c.height);firmaInit()};
}
{const _oe=openEdit;openEdit=function(){_oe();document.querySelectorAll('.curS').forEach(e=>e.textContent=CS());requestAnimationFrame(firmaInit)}}
