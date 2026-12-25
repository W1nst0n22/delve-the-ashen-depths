// Player actions: move, attack, pick up, stairs, auto-explore, travel, rest, campfires.
// ================= PLAYER ACTIONS =================
function threats(){return hostilesVisible().filter(m=>!m.f.stationary||dist(m.x,m.y,P.x,P.y)<=1);}
function hostilesVisible(){const s=pstats();return L.mons.filter(m=>m.faction==='enemy'&&m.hp>0&&!m.disguised&&L.vis[I(m.x,m.y)]&&(!m.f.invis||s.seeInv||dist(m.x,m.y,P.x,P.y)<=1));}
function tryMove(dx,dy){
  if(P.status.stun){msg('You are stunned!','#c9f');endTurn();return true;}
  if(P.status.confuse&&R.ch(.5)){[dx,dy]=R.pick(DIRS8);}
  const nx=P.x+dx,ny=P.y+dy;if(!inb(nx,ny))return false;
  const m=monAt(nx,ny);
  if(m){
    if(m.faction==='ally'){if(P.status.root){msg('You are stuck!','#ddd');endTurn();return true;}m.x=P.x;m.y=P.y;P.x=nx;P.y=ny;onEnter();endTurn();return true;}
    if(m.faction==='neutral'){openShop(m);return true;}
    meleeAttack(P,m);endTurn();return true;
  }
  const t=tile(nx,ny);
  if(t===T.WALL)return false;
  if(P.status.root){msg('You struggle against your bonds.','#ddd');endTurn();return true;}
  if(t===T.DOOR){L.t[I(nx,ny)]=T.ODOOR;endTurn();return true;}
  if(t===T.CHEST){openChest(nx,ny);endTurn();return true;}
  if(t===T.CAMP){campRest(nx,ny);return true;}
  P.x=nx;P.y=ny;onEnter();endTurn();return true;
}
function onEnter(){
  const k=I(P.x,P.y),t=L.t[k];
  // gold is picked up automatically; everything else is manual (G / ,)
  for(const o of L.items.filter(o=>o.x===P.x&&o.y===P.y&&o.it.type==='gold'))pickup(o);
  const here=L.items.filter(o=>o.x===P.x&&o.y===P.y);
  if(here.length){const fresh=here.some(o=>!o.stood);for(const o of here)o.stood=1;
    msg(here.length===1?`You see here: ${itemName(here[0].it)}. (G to pick up)`:`You see ${here.length} items here. (G to pick up)`,fresh?'#e0d6a8':'#9a937a');}
  const tr=L.traps.get(k);if(tr){if(!tr.hidden&&R.ch(.75))msg(`You carefully step over the ${trapName(tr.kind)}.`,'#fc6');else triggerTrap(tr,k);}
  if(t===T.LAVA){G.causeHint='Burned in lava';const d=dealDamage(P,R.int(6,12)+G.depth,null,'fire');if(d)msg(`The lava burns you (${d})!`,'#f60');}
  if(t===T.STAIRS)msg(L.sealed?'The stairs are sealed by dark magic. Defeat the guardian.':'Stairs down. Press > to descend.','#fd6');
  if(t===T.SHRINE){const f=L.feat.get(k);msg(f.used?'A spent shrine.':`A ${shrineName(f.kind)}. Press P to pray.`,'#bdf');}
  if(t===T.FOUNT){const f=L.feat.get(k);msg(f.uses>0?'A bubbling fountain. Press P to drink.':'A dry fountain.','#6cf');}
}
const shrineName=k=>({str:'shrine of Strength',dex:'shrine of Grace',int:'shrine of Wisdom',con:'shrine of Vigor',fortune:'shrine of Fortune',heal:'shrine of Mending',dark:'dark altar'})[k];
function pickup(o){
  const it=o.it;
  if(it.type==='gold'){const g=Math.round(it.qty*(1+pstats().gold/100));P.gold+=g;msg(`You pick up ${g} gold.`,'#ffd84a');L.items.splice(L.items.indexOf(o),1);return;}
  if(RACES[P.race].gnome){if(it.type==='potion'||it.type==='scroll')G.known[it.type+':'+it.kind]=true;if(it.type==='wand'&&!it.gnomed){it.charges+=3;it.gnomed=1;}}
  if(addToInv(it)){L.items.splice(L.items.indexOf(o),1);msg(`You pick up ${itemName(it)}.`,itemColor(it));if(it.rar>=3)jot(`Found ${itemName(it)}.`,itemColor(it));}
  else msg(`Your pack is full. (${itemName(it)} left here)`,'#f96');
}
function pickupCmd(){const here=L.items.filter(o=>o.x===P.x&&o.y===P.y);
  if(!here.length){msg('There is nothing here to pick up.','#888');return;}
  if(here.length===1){pickup(here[0]);render();return;}
  G.mode='pickup';G.pk={idx:0};renderPickup();}
function renderPickup(){const here=L.items.filter(o=>o.x===P.x&&o.y===P.y);
  if(!here.length){closeOv();return;}G.pk.idx=clamp(G.pk.idx,0,here.length-1);
  showOv(`<h2>Pick up <span class="mute" style="font-size:13px">pack ${P.inv.length}/26</span></h2>
  <div class="mute" style="margin-bottom:8px"><span class="kh">Letter or Enter takes one item · Shift+A takes everything · Esc closes.</span><span class="th">Tap an item to take it.</span> Picking up is free.</div>
  ${here.map((o,i)=>`<div class="row ${G.pk.idx===i?'cur':''}" data-i="${i}"><span class="k">${String.fromCharCode(97+i)}</span> ${itemIcon(o.it)} <span style="color:${itemColor(o.it)}">${esc(itemName(o.it))}</span></div>`).join('')}
  <div class="actions"><button id="pkall">Take all<span class="kh"> (A)</span></button><button id="pkx">Close<span class="kh"> (Esc)</span></button></div>`);
  ov.querySelectorAll('.row[data-i]').forEach(el=>el.onclick=()=>pkTake(+el.dataset.i));
  $('pkall').onclick=()=>{for(const o of L.items.filter(o=>o.x===P.x&&o.y===P.y))pickup(o);afterPk();};$('pkx').onclick=closeOv;}
function pkTake(i){const here=L.items.filter(o=>o.x===P.x&&o.y===P.y);if(here[i])pickup(here[i]);afterPk();}
function afterPk(){renderSide();renderLog();if(!L.items.some(o=>o.x===P.x&&o.y===P.y))closeOv();else renderPickup();}
function pickupKey(e){const k=e.key;
  if(k==='Escape'||k==='g'||k===','){closeOv();return;}
  if(k==='A'){for(const o of L.items.filter(o=>o.x===P.x&&o.y===P.y))pickup(o);afterPk();return;}
  if(k==='ArrowDown'){G.pk.idx++;renderPickup();return;}if(k==='ArrowUp'){G.pk.idx=Math.max(0,G.pk.idx-1);renderPickup();return;}
  if(k==='Enter'){pkTake(G.pk.idx);return;}
  if(/^[a-z]$/.test(k)){pkTake(k.charCodeAt(0)-97);}}
function addToInv(it){
  if(['potion','scroll','thrown'].includes(it.type)){const s=P.inv.find(o=>o.type===it.type&&o.kind===it.kind);if(s){s.qty+=it.qty;return true;}}
  if(P.inv.length>=26)return false;P.inv.push(it);return true;
}
function triggerTrap(tr,k){
  tr.hidden=false;const nmT=trapName(tr.kind);
  switch(tr.kind){
    case 'spike':{G.causeHint='Impaled on a spike trap';const d=dealDamage(P,R.int(3,7)+G.depth*2,null,null);msg(`A spike trap stabs you (${d})!`,'#f66');break;}
    case 'dart':msg('A poison dart hits you!','#7d5');applyStatus(P,'poison',6,1+Math.floor(G.depth/2));break;
    case 'fire':{G.causeHint='Burned by a fire trap';const d=dealDamage(P,R.int(5,10)+G.depth*2,null,'fire');msg(`Flames erupt around you (${d})!`,'#f84');break;}
    case 'tele':msg('A teleport trap whisks you away!','#c9f');teleportActor(P,99);onEnter();break;
    case 'alarm':msg('An alarm shrieks! Everything wakes up.','#fc6');for(const m of L.mons)if(!m.disguised&&m.faction==='enemy')m.awake=true;break;
    case 'net':msg('A net falls on you!','#ddd');applyStatus(P,'root',4);L.traps.delete(k);break;
  }
}
function openChest(x,y){
  L.t[I(x,y)]=T.FLOOR;msg('You open the chest.','#ffcc44');const s=pstats();
  if(G.depth>=4&&R.ch(.1)){msg('Poison gas billows out!','#7d5');applyStatus(P,'poison',6,2+Math.floor(G.depth/2));}
  const n=R.int(1,3);for(let i=0;i<n;i++)dropAt(x,y,R.ch(.6)?genEquip(G.depth+1,s.mf+50):genItem(G.depth+1,{mf:50}));
  dropAt(x,y,{type:'gold',qty:R.int(10,25)*(G.depth+1)});
}
function interact(){
  if(stunBlock())return;
  const k=I(P.x,P.y),t=L.t[k],f=L.feat.get(k);
  if(t===T.SHRINE&&f){
    if(f.used){msg('The shrine is silent.','#888');return;}
    f.used=1;const s={str:'str',dex:'dex',int:'int',con:'con'}[f.kind];
    if(s){P.base[s]+=2;msg(`Power flows into you. +2 ${s.toUpperCase()}!`,'#bdf');}
    else if(f.kind==='fortune'){dropAt(P.x,P.y,genEquip(G.depth+2,pstats().mf+120));P.gold+=R.int(20,40)*G.depth;msg('Gold and treasure spill from the shrine!','#ffd84a');}
    else if(f.kind==='heal'){const st=pstats();P.hp=st.maxhp;P.mp=st.maxmp;P.status={};msg('You are fully restored.','#7f7');}
    else{const r=rng();if(r<.4){msg('The altar grants you a gift of power.','#c9f');G.pendingPerks++;}
      else if(r<.7){msg('The altar spits out an artifact.','#c9f');dropAt(P.x,P.y,genEquip(G.depth+3,pstats().mf+200));}
      else{msg('Dark shapes claw out of the altar!','#f66');for(let i=0;i<3;i++){const nb=DIRS8.map(([dx,dy])=>[P.x+dx,P.y+dy]).filter(([x,y])=>freeAt(x,y));if(!nb.length)break;const[x,y]=R.pick(nb);const m=spawnMon(pickMonKey(G.depth+1),x,y);m.awake=true;if(i===0)makeElite(m);}}}
    endTurn();return;
  }
  if(t===T.FOUNT&&f){
    if(f.uses<=0){msg('The fountain is dry.','#888');return;}
    f.uses--;const r=rng();const st=pstats();
    if(r<.35){P.hp=st.maxhp;P.mp=st.maxmp;msg('Cool water restores you.','#6cf');}
    else if(r<.5){msg('You feel more experienced.','#ffd84a');gainXP(Math.round(xpNeed(P.lvl)*.4));}
    else if(r<.65){msg('The water is foul!','#7d5');applyStatus(P,'poison',6,2+G.depth);}
    else if(r<.78){msg('Something stirs in the water!','#f66');for(let i=0;i<2;i++){const nb=DIRS8.map(([dx,dy])=>[P.x+dx,P.y+dy]).filter(([x,y])=>freeAt(x,y));if(!nb.length)break;const[x,y]=R.pick(nb);spawnMon(pickMonKey(G.depth),x,y).awake=true;}}
    else if(r<.9){msg('Your mind clears. You recognize your potions and scrolls.','#bdf');identifyAll();}
    else{msg('You see a vision of this floor.','#bdf');L.seen.fill(1);}
    if(f.uses<=0)msg('The fountain runs dry.','#888');
    endTurn();return;
  }
  if(L.items.some(o=>o.x===P.x&&o.y===P.y)){pickupCmd();return;}
  msg('Nothing to use here.','#888');
}
function identifyAll(){for(const it of P.inv)if(it.type==='potion'||it.type==='scroll')G.known[it.type+':'+it.kind]=true;}
function descend(){
  if(L.t[I(P.x,P.y)]!==T.STAIRS){
    if(L.seen[I(L.stairs[0],L.stairs[1])]&&G.depth<MAXD){travelTo(L.stairs[0],L.stairs[1]);return;}
    msg('There are no stairs here.','#888');return;}
  if(L.sealed){msg('The stairs are sealed. Slay the guardian of this floor.','#f96');return;}
  const allies=L.mons.filter(m=>m.faction==='ally');
  G.depth++;G.maxDepth=Math.max(G.maxDepth,G.depth);
  genLevel(G.depth);P.x=L.start[0];P.y=L.start[1];
  for(const a of allies){const nb=DIRS8.map(([dx,dy])=>[P.x+dx,P.y+dy]).filter(([x,y])=>freeAt(x,y));if(!nb.length)break;[a.x,a.y]=R.pick(nb);L.mons.push(a);}
  const th=theme(G.depth);
  msg(`You descend to floor ${G.depth}: ${th.n}${L.kind==='caverns'?' (caverns)':''}.`,'#ffd84a');jot(`Descended to floor ${G.depth}: ${th.n}.`,'#ffd84a');
  if(BOSSES[G.depth])msg(`You feel a terrible presence. ${MON[BOSSES[G.depth]].name} rules this floor.`,'#ff8a1f');
  computeFOV();computeDmap();P.energy=100;render();
}
function camps(lit){const a=[];for(const[k,f]of L.feat)if(f.kind==='camp'&&(!lit||f.fuel>0))a.push([k%L.w,(k/L.w)|0,f]);return a;}
function rest(){ // R: rest at an adjacent campfire, or walk to the nearest one you've seen
  const adj=camps(true).find(([x,y])=>dist(x,y,P.x,P.y)<=1);
  if(adj){campRest(adj[0],adj[1]);return;}
  const known=camps(true).filter(([x,y])=>L.seen[I(x,y)]).sort((a,b)=>dist(a[0],a[1],P.x,P.y)-dist(b[0],b[1],P.x,P.y));
  if(!known.length){msg(`You can only rest at a campfire, and you haven't found a lit one on this floor. Away from a fire, wounds close only to ${HEAL_CAP*100}% of your max HP.`,'#f96');render();return;}
  if(!autoStart())return;
  msg('You head for the campfire.','#ffb347');travelTo(known[0][0],known[0][1]);}
function campRest(x,y){
  const f=L.feat.get(I(x,y));
  if(!f||f.fuel<=0){msg('Only cold ashes remain.','#888');render();return;}
  if(!autoStart())return;
  if(stunBlock())return;
  const ail=()=>['poison','burn','slow','confuse'].some(k=>P.status[k]);
  let s=pstats();if(P.hp>=s.maxhp&&P.mp>=s.maxmp&&!ail()){msg('You are already fully rested.','#999');render();return;}
  f.fuel--;let n=0,done=false;
  for(const k of['poison','burn','slow','confuse'])delete P.status[k];
  while(n<80&&!G.over){endTurn();n++;s=pstats();
    P.hp=Math.min(s.maxhp,P.hp+Math.max(1,Math.ceil(s.maxhp*.07)));P.mp=Math.min(s.maxmp,P.mp+Math.max(1,Math.ceil(s.maxmp*.1)));
    if(P.hp>=s.maxhp&&P.mp>=s.maxmp){done=true;break;}
    if(G.mode!=='play')break;
    if(autoStop()){msg('Your rest by the fire is interrupted!','#f96');break;}}
  if(G.over)return;
  msg(`You rest by the fire for ${n} turns${done?' and wake fully restored':''}. ${f.fuel>0?`The fire burns low; it can warm you ${f.fuel} more time${f.fuel>1?'s':''}.`:'The fire burns out to cold ashes.'}`,'#ffb347');
  render();}
const knownTrap=(x,y)=>{const tr=L.traps.get(I(x,y));return !!(tr&&!tr.hidden);};
function pathStep(tx,ty,allowTraps){const d=bfs(tx,ty,(x,y)=>(walk(x,y)||(tile(x,y)===T.CHEST||tile(x,y)===T.CAMP)&&x===tx&&y===ty)&&tile(x,y)!==T.LAVA&&(L.seen[I(x,y)]||(x===tx&&y===ty))&&(allowTraps||!knownTrap(x,y)||(x===tx&&y===ty)));
  let best=null,bv=d[I(P.x,P.y)];if(bv<0)return allowTraps?null:pathStep(tx,ty,true);for(const[dx,dy]of DIRS8){const x=P.x+dx,y=P.y+dy;if(!inb(x,y))continue;const v=d[I(x,y)];if(v>=0&&v<bv){const m=monAt(x,y);if(m&&m.faction!=='ally'&&!(x===tx&&y===ty))continue;bv=v;best=[dx,dy];}}return best;}
// Safe mode (like CDDA): every automatic action stops the moment an enemy comes into view.
function autoStart(){if(threats().length){const m=threats()[0];msg(`Not while ${m.f.boss?m.name:'a '+monName(m)} is in view.`,'#f96');render();return false;}
  for(const m of hostilesVisible())m.spotted=1;return true;}
function autoStop(hp){ // call after each automatic step; true = stop now
  const hs=hostilesVisible();const fresh=hs.filter(m=>!m.spotted);for(const m of hs)m.spotted=1;
  if(fresh.length){const m=fresh[0];const dir=(()=>{const dx=Math.sign(m.x-P.x),dy=Math.sign(m.y-P.y);return ({'0,-1':'north','0,1':'south','1,0':'east','-1,0':'west','1,-1':'northeast','-1,-1':'northwest','1,1':'southeast','-1,1':'southwest'})[dx+','+dy]||'';})();
    msg(`${fresh.length>1?`You spot ${fresh.length} enemies`:`You spot ${m.f.boss?m.name:(/^[aeiou]/i.test(monName(m))?'an ':'a ')+monName(m)}`}${dir?' to the '+dir:''}! Stopping.`,'#ff7766');flash(m.x,m.y,null,'#ff3333',500);return true;}
  if(threats().length)return true;
  if(hp!=null&&P.hp<hp){msg('You are hurt! Stopping.','#ff7766');return true;}
  return G.over||G.mode!=='play';}
function travelTo(tx,ty){if(!autoStart())return;let n=0;while(n++<200&&!G.over&&G.mode==='play'){if(P.x===tx&&P.y===ty)break;const s=pathStep(tx,ty);if(!s)break;const hp=P.hp;if(!tryMove(s[0],s[1]))break;if(autoStop(hp))break;}render();}
function autoExplore(){
  let n=0;
  if(!autoStart())return;
  while(n++<400&&!G.over&&G.mode==='play'){
    // target: visible items first, else frontier
    let d=bfs(P.x,P.y,(x,y)=>walk(x,y)&&tile(x,y)!==T.LAVA&&L.seen[I(x,y)]&&!knownTrap(x,y));
    const dT=bfs(P.x,P.y,(x,y)=>walk(x,y)&&tile(x,y)!==T.LAVA&&L.seen[I(x,y)]);
    const scan=d=>{let best=-1,bv=1e9;
    for(let k=0;k<d.length;k++){if(d[k]<=0)continue;const x=k%L.w,y=(k/L.w)|0;
      const item=L.items.some(o=>o.x===x&&o.y===y&&o.known&&(!o.stood||o.it.type==='gold'));
      let frontier=false;if(!item)for(const[dx,dy]of DIRS8){const nx=x+dx,ny=y+dy;if(inb(nx,ny)&&!L.seen[I(nx,ny)]){frontier=true;break;}}
      if(item||frontier){const v=d[k]-(item?3:0);if(v<bv){bv=v;best=k;}}}
    return best;};
    let best=scan(d);if(best<0)best=scan(dT);
    if(best<0){msg(L.seen[I(L.stairs[0],L.stairs[1])]&&G.depth<MAXD?'Explored. Press > to travel to the stairs.':'Nothing left to explore.','#999');break;}
    const tx=best%L.w,ty=(best/L.w)|0;
    const s=pathStep(tx,ty);if(!s)break;const hp=P.hp;
    const fresh=L.items.some(o=>o.x===P.x+s[0]&&o.y===P.y+s[1]&&!o.stood&&o.it.type!=='gold');
    if(!tryMove(s[0],s[1]))break;
    if(autoStop(hp))break;
    if(fresh)break; // stop on new items so you can choose what to take
  }
  render();
}
