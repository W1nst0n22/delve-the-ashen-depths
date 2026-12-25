// Shared code for pop-up screens.
// ================= OVERLAYS =================
const ov=$('ov');
function showOv(html,cls='',keep=false){
  const prev=keep?[...ov.querySelectorAll('.scrl')].map(e=>e.scrollTop):null;const bx0=keep&&ov.querySelector('.box');const bt=bx0?bx0.scrollTop:0;
  const x=G&&['inv','shop','almanac','spells','pickup','help'].includes(G.mode)?'<button class="xbtn" data-x aria-label="Close">✕</button>':'';
  ov.innerHTML=`<div class="box ${cls}">${x}${html}</div>`;ov.classList.add('show');
  if(x)ov.querySelector('[data-x]').onclick=()=>{if(G.mode==='almanac')closeAlmanac();else closeOv();};if(bt)ov.querySelector('.box').scrollTop=bt;
  if(prev){const now=[...ov.querySelectorAll('.scrl')];if(now.length===prev.length)now.forEach((e,i)=>e.scrollTop=prev[i]);}}
function closeOv(){ov.classList.remove('show');ov.innerHTML='';if(G&&!G.over)G.mode='play';render();}
