// Touch controls: d-pad, action buttons, pinch zoom, pan.
// ================= TOUCH =================
const press=key=>routeKey({key,code:'',preventDefault(){}});
const HOVER0='Hold a finger on anything to inspect it.';
const PAD=[['y','↖'],['ArrowUp','↑'],['u','↗'],['ArrowLeft','←'],['.','·'],['ArrowRight','→'],['b','↙'],['ArrowDown','↓'],['n','↘']];
const PADNAME={y:'Up left',ArrowUp:'Up',u:'Up right',ArrowLeft:'Left','.':'Wait',ArrowRight:'Right',b:'Down left',ArrowDown:'Down',n:'Down right'};
$('dpad').innerHTML=PAD.map(([k,g])=>`<button data-k="${k}" tabindex="-1" aria-label="${PADNAME[k]}">${g}</button>`).join('');
const ACTS=[['o','Explore'],['>','Stairs'],['i','Gear'],['f','Fire'],['g','Grab'],['p','Use'],['r','Rest'],['c','Spells'],['v','Recast'],['look','Look'],['m','Almanac'],['?','Help']];
const TACTS=[['-','‹ Prev'],['Tab','Next ›'],['Escape','Cancel'],['Enter','Confirm']];
let dockMode='',lookArm=false,lastTouch=-1e9;
const fromTouch=()=>performance.now()-lastTouch<800; // browsers also send mouse events after a tap
function renderDock(){if(!TOUCH)return;
  const m=G.mode==='target'?'target':'play';const el=$('acts');
  if(m!==dockMode){if(dockMode==='target')$('hover').textContent=HOVER0;dockMode=m;el.className=m==='target'?'tg':'';
    el.innerHTML=(m==='target'?TACTS:ACTS).map(([k,n])=>`<button data-k="${k}" tabindex="-1"${k==='Enter'?' class="hot"':''}>${n}</button>`).join('');
    $('dpad').querySelector('[data-k="."]').textContent=m==='target'?'✓':'·';}
  if(m==='target')return;
  const t=L.t[I(P.x,P.y)],f=L.feat.get(I(P.x,P.y));const here=L.items.some(o=>o.x===P.x&&o.y===P.y);
  const set=(k,hot,dimb)=>{const b=el.querySelector(`[data-k="${k}"]`);b.classList.toggle('hot',!!hot);b.classList.toggle('dimb',!!dimb);};
  set('g',here,!here);const use=(t===T.SHRINE&&f&&!f.used)||(t===T.FOUNT&&f&&f.uses>0);set('p',use,!use);
  set('>',t===T.STAIRS&&!L.sealed);set('look',lookArm);
  set('f',false,!pstats().range&&!P.inv.some(o=>o.type==='thrown'));set('c',false,!P.spells.length);set('v',false,!G.lastSpell);}
function setTouch(){if(TOUCH)return;TOUCH=true;document.body.classList.add('touch');$('hover').textContent=HOVER0;
  FS=20;try{const z=+localStorage.getItem('delve_zoom');if(z>=11&&z<=36)FS=z;}catch(e){}
  resize();if(G&&L)render();}
function setZoom(v,save){FS=clamp(Math.round(v),11,36);resize();if(save)try{localStorage.setItem('delve_zoom',FS);}catch(e){}}
$('zoom').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b)zoomStep(+b.dataset.z);});
$('dock').addEventListener('mousedown',e=>e.preventDefault()); // keep focus off the buttons so a paired keyboard still works
$('dock').addEventListener('contextmenu',e=>e.preventDefault());
$('acts').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b||!G||!(G.mode==='play'||G.mode==='target'))return;
  if(b.dataset.k==='look'){lookArm=!lookArm;$('hover').textContent=lookArm?'Tap a tile to inspect it.':HOVER0;renderDock();return;}
  lookArm=false;press(b.dataset.k);});
// d-pad: hold to repeat; outside of aiming it obeys the same safety stop as auto-explore
let padT=0,padBtn=null;
function padStop(){clearTimeout(padT);if(padBtn)padBtn.classList.remove('dn2');padBtn=null;}
$('dpad').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k]');if(!b||!G)return;e.preventDefault();padStop();
  const mode=G.mode;if(mode!=='play'&&mode!=='target')return;
  try{b.setPointerCapture(e.pointerId);}catch(e2){}
  padBtn=b;b.classList.add('dn2');lookArm=false;const key=b.dataset.k,mid=key==='.';
  let hp=P.hp;if(mode==='play')for(const m of hostilesVisible())m.spotted=1;
  press(mid&&mode==='target'?'Enter':key);
  if(mid&&mode==='target')return;
  const again=()=>{if(!padBtn||G.over||G.mode!==mode)return padStop();
    if(mode==='play'){if(autoStop(hp)){render();return padStop();}hp=P.hp;}
    press(key);padT=setTimeout(again,120);};
  padT=setTimeout(again,320);});
for(const ev of['pointerup','pointercancel','lostpointercapture'])$('dpad').addEventListener(ev,padStop);
window.addEventListener('blur',padStop);
// map: tap, hold to inspect, drag to pan, pinch to zoom
const cellAt=(cx,cy)=>{const r=cv.getBoundingClientRect();return[Math.floor((cx-r.left-offX)/CW)+camX,Math.floor((cy-r.top-offY)/CH)+camY];};
const inspect=(x,y)=>{$('hover').innerHTML=inb(x,y)&&L.seen[I(x,y)]?lookAt(x,y):'You have not seen that spot yet.';};
function tapMap(x,y){if(!inb(x,y))return;
  if(lookArm){lookArm=false;inspect(x,y);renderDock();return;}
  if(G.mode==='target'){const t=G.tgt;
    if(t.spec.type!=='point'&&!(x===t.x&&y===t.y)){const hs=hostilesVisible();if(!hs.some(m=>m.x===x&&m.y===y)){const n=hs.find(m=>dist(m.x,m.y,x,y)<=1);if(n){x=n.x;y=n.y;}}} // forgive near misses
    if(x===t.x&&y===t.y)confirmTarget();else{t.x=x;t.y=y;const i=t.list.findIndex(m=>m.x===x&&m.y===y);if(i>=0)t.idx=i;}
    render();return;}
  if(G.mode!=='play'||G.over)return;
  if(x===P.x&&y===P.y){if(L.t[I(x,y)]===T.STAIRS&&!L.items.some(o=>o.x===x&&o.y===y))descend();else interact();render();return;}
  if(dist(x,y,P.x,P.y)===1){tryMove(x-P.x,y-P.y);render();return;}
  if(!L.seen[I(x,y)])return;
  if(threats().length){const s=pathStep(x,y);if(s)tryMove(s[0],s[1]);else msg('No path there.','#888');render();return;}
  travelTo(x,y);}
const pts=new Map();let gest=null;
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;lastTouch=performance.now();setTouch();if(!G||!L)return;
  try{cv.setPointerCapture(e.pointerId);}catch(e2){}
  pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(gest)clearTimeout(gest.hold);
  if(pts.size===1){gest={x:e.clientX,y:e.clientY,kind:'tap',px:panX,py:panY};const g=gest;g.hold=setTimeout(()=>{if(gest===g&&g.kind==='tap'){g.kind='held';inspect(...cellAt(g.x,g.y));}},420);}
  else if(pts.size===2){const[a,b]=[...pts.values()];gest={kind:'pinch',d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,fs:FS};}});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!gest)return;pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(gest.kind==='pinch'){if(pts.size<2)return;const[a,b]=[...pts.values()];const v=clamp(Math.round(gest.fs*Math.hypot(a[0]-b[0],a[1]-b[1])/gest.d),11,36);if(v!==FS)setZoom(v);return;}
  const dx=e.clientX-gest.x,dy=e.clientY-gest.y;
  if(gest.kind==='tap'&&Math.hypot(dx,dy)>12){gest.kind='pan';clearTimeout(gest.hold);}
  if(gest.kind==='pan'){const lim=(v,p,view,size)=>view>=size?0:clamp(v,(view>>1)-p,size-view+(view>>1)-p); // stop at the map edge
    panX=lim(gest.px-dx/CW,P.x,VW,L.w);panY=lim(gest.py-dy/CH,P.y,VH,L.h);drawMap();}});
function ptEnd(e){if(!pts.delete(e.pointerId))return;lastTouch=performance.now();const g=gest;if(!g)return;clearTimeout(g.hold);
  if(g.kind==='pinch')setZoom(FS,true);
  if(pts.size===0){gest=null;if(e.type==='pointerup'&&g.kind==='tap')tapMap(...cellAt(e.clientX,e.clientY));}
  else gest={kind:'done'};}
cv.addEventListener('pointerup',ptEnd);cv.addEventListener('pointercancel',ptEnd);cv.addEventListener('contextmenu',e=>{if(TOUCH)e.preventDefault();});
// side panel: tap to use, hold to read
let sideHold=0,sideHeld=false,sx=0,sy=0;
$('side').addEventListener('pointerdown',e=>{sideHeld=false;clearTimeout(sideHold);if(e.pointerType==='mouse')return;const t=e.target.closest('[title]');if(!t)return;sx=e.clientX;sy=e.clientY;
  sideHold=setTimeout(()=>{sideHeld=true;$('hover').textContent=t.title;},420);});
$('side').addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)clearTimeout(sideHold);});
for(const ev of['pointerup','pointercancel'])$('side').addEventListener(ev,()=>clearTimeout(sideHold));
$('side').addEventListener('contextmenu',e=>{if(TOUCH)e.preventDefault();});
$('side').addEventListener('click',e=>{if(sideHeld){sideHeld=false;return;}if(!G||G.over||!(G.mode==='play'||G.mode==='target'))return;
  const ab=e.target.closest('[data-ab]'),sp=e.target.closest('[data-sp]'),fo=e.target.closest('[data-foe]');
  if(fo){const m=L.mons.find(m=>m.uid===+fo.dataset.foe);if(!m)return;if(G.mode==='target'){G.tgt.x=m.x;G.tgt.y=m.y;G.tgt.idx=G.tgt.list.indexOf(m);render();}else{inspect(m.x,m.y);flash(m.x,m.y,null,'#ffb347',500);kickFX();}return;}
  if(!ab&&!sp)return;G.mode='play';G.tgt=null;if(ab)useAbility(+ab.dataset.ab);else castSpell(sp.dataset.sp);render();});
document.addEventListener('gesturestart',e=>e.preventDefault()); // iPad Safari: no page zoom under the game
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')setTouch();},true);
if(window.ResizeObserver)new ResizeObserver(()=>resize()).observe($('mapwrap'));
$('side').addEventListener('click',e=>{const b=e.target.closest('[data-copyseed]');if(b&&G)copyText(G.seed,b);});
