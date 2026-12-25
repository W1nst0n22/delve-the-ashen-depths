// Using, equipping and dropping items.
// ================= ITEMS: USE =================
function fireOrThrow(){
  if(stunBlock())return;const s=pstats();
  if(s.range){startTarget({type:'bolt',range:s.range},(x,y)=>{const path=projPath(P.x,P.y,x,y,s.range+1);boltFX(path,'-','#ddd');const e=path[path.length-1];const m=e?monAt(e[0],e[1]):null;
    if(m&&m.faction==='enemy')meleeAttack(P,m,{ranged:1});else msg('Your arrow clatters away.','#888');endTurn();},'Fire');return;}
  const th=P.inv.find(o=>o.type==='thrown');if(!th){msg('You have no ranged weapon or throwables.','#888');return;}
  throwItem(th);
}
function throwItem(th){const def=THROWN[th.kind];
  startTarget(th.kind==='bomb'?{type:'ball',range:7,radius:1}:{type:'bolt',range:7},(x,y)=>{
    th.qty--;if(th.qty<=0)P.inv.splice(P.inv.indexOf(th),1);const s=pstats();
    const path=projPath(P.x,P.y,x,y,8);boltFX(path,th.kind==='bomb'?'o':'-','#ccc');const e=path[path.length-1]||[x,y];
    if(th.kind==='bomb'){msg('The bomb explodes!','#f84');for(const[dx,dy]of[[0,0],...DIRS8]){const a=actorAt(e[0]+dx,e[1]+dy);flash(e[0]+dx,e[1]+dy,'*','#f80',350);if(a&&a.hp>0){if(a===P)G.causeHint='Blown up by your own bomb';const dd=dealDamage(a,R.int(def[1],def[2])+G.depth*2,P,'fire');msg(`The blast hits ${nm(a)} (${dd}).`,'#f84');}}}
    else{const m=monAt(e[0],e[1]);if(m&&m.faction==='enemy'){const ch=clamp(s.acc-mstats(m).eva+10,10,97);if(R.int(1,100)<=ch){let d=R.int(def[1],def[2])+Math.floor((s.dex-10)/2)+Math.floor(G.depth/2);if(R.int(1,100)<=s.crit){d*=s.critMult;}d*=1-(m.res.pierce||0)/100;d=armorReduce(d*(1+s.dmgPct/100),mstats(m).armor);const tag=effTag(m,'pierce');const dd=dealDamage(m,d,P,null);msg(`Your ${def[0].toLowerCase()} hits ${nm(m)}${tag} (${dd}).`,'#ddd');learnRes(m,'pierce',P);}else msg(`Your ${def[0].toLowerCase()} misses.`,'#888');}
      if(R.ch(.6))dropAt(e[0],e[1],mkThrown(th.kind,1));}
    endTurn();},`Throw ${def[0]}`);
}
function useItem(it){
  if(!['weapon','armor','jewel'].includes(it.type)&&P.status.stun){closeOv();stunBlock();return false;}
  if(it.type==='potion'){consume(it);quaff(it.kind);endTurn();return true;}
  if(it.type==='scroll'){consume(it);readScroll(it.kind);endTurn();return true;}
  if(it.type==='tome'){readTome(it);endTurn();return true;}
  if(it.type==='wand'){if(it.charges<=0){msg('The wand is out of charges.','#888');return false;}closeOv();zapWand(it);return true;}
  if(it.type==='thrown'){closeOv();throwItem(it);return true;}
  if(['weapon','armor','jewel'].includes(it.type)){equip(it);return true;}
  return false;
}
function consume(it){const wasKnown=known(it);G.known[it.type+':'+it.kind]=true;it.qty--;if(it.qty<=0)P.inv.splice(P.inv.indexOf(it),1);if(!wasKnown){msg(`It was a ${itemName({...it,qty:1})}.`,'#bdf');jot(`Identified the ${itemName({...it,qty:1})}.`,'#bdf');}}
function quaff(k){const s=pstats();
  switch(k){
    case 'heal':healActor(P,s.maxhp*.4+10);delete P.status.poison;msg('You feel better.','#7f7');break;
    case 'xheal':P.hp=s.maxhp;for(const x of['poison','burn','slow','confuse','stun'])delete P.status[x];msg('You feel completely restored.','#7f7');break;
    case 'mana':P.mp=Math.min(s.maxmp,P.mp+Math.ceil(s.maxmp*.6)+5);msg('Magic surges through you.','#69f');break;
    case 'haste':applyStatus(P,'haste',15);msg('You feel quick!','#ff6');break;
    case 'invis':applyStatus(P,'invis',15);msg('You fade from sight.','#aaa');break;
    case 'might':applyStatus(P,'might',20);msg('You feel mighty!','#f84');break;
    case 'regen':applyStatus(P,'regen',20);msg('Your wounds begin to knit.','#7f7');break;
    case 'resist':applyStatus(P,'resist',30);msg('You feel protected from the elements.','#bdf');break;
    case 'gain':{const st=R.pick(['str','dex','int','con']);P.base[st]+=2;msg(`You feel your potential unlock: +2 ${st.toUpperCase()}!`,'#ffd84a');break;}
    case 'xp':gainXP(xpNeed(P.lvl)-P.xp);break;
    case 'poison':applyStatus(P,'poison',8,2+Math.floor(G.depth/2));msg('Ugh! That was poison.','#7d5');G.causeHint='Drank poison';break;
    case 'confuse':applyStatus(P,'confuse',8);msg('The room spins...','#c9f');break;
    case 'clair':L.seen.fill(1);msg('A vision of the whole floor fills your mind.','#bdf');break;
  }}
function readScroll(k){const s=pstats();
  switch(k){
    case 'tele':teleportActor(P,99);onEnter();msg('You are teleported!','#c9f');break;
    case 'map':L.seen.fill(1);for(const tr of L.traps.values())tr.hidden=false;msg('The floor plan is revealed to you.','#bdf');break;
    case 'enchw':{const w=P.equip.weapon;if(w){w.ench++;msg(`Your ${itemName(w,false)} glows blue.`,'#69f');}else msg('Your hands tingle.','#888');break;}
    case 'encha':{const ar=Object.values(P.equip).filter(i=>i&&i.type==='armor');if(ar.length){const a=R.pick(ar);a.ench++;msg(`Your ${itemName(a,false)} glows silver.`,'#ccd');}else msg('Your skin tingles.','#888');break;}
    case 'fire':msg('Fire bursts out around you!','#f84');for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){if(!dx&&!dy)continue;flash(P.x+dx,P.y+dy,'*','#f60',350);const m=monAt(P.x+dx,P.y+dy);if(m&&m.faction==='enemy'){const d=dealDamage(m,R.int(10,18)+G.depth*2,P,'fire');msg(`The flames burn ${nm(m)} (${d}).`,'#f84');}}break;
    case 'fear':msg('A wave of terror rolls outward!','#c9f');for(const m of L.mons)if(m.faction==='enemy'&&dist(m.x,m.y,P.x,P.y)<=8&&!m.f.boss)applyStatus(m,'fear',10);break;
    case 'summon':msg('The scroll calls forth monsters!','#f66');for(let i=0;i<3;i++){const nb=DIRS8.map(([dx,dy])=>[P.x+dx,P.y+dy]).filter(([x,y])=>freeAt(x,y));if(!nb.length)break;const[x,y]=R.pick(nb);spawnMon(pickMonKey(G.depth),x,y).awake=true;}break;
    case 'bless':applyStatus(P,'bless',30);msg('You feel blessed.','#ffe');break;
    case 'ident':identifyAll();msg('You understand your belongings.','#bdf');for(const m of hostilesVisible()){const lo=G.lore[m.key]||(G.lore[m.key]={});for(const k in m.res)if(m.res[k])lo[k]=1;}if(hostilesVisible().length)msg('You also see through the weaknesses of every foe in sight.','#7fe07f');break;
    case 'thunder':{const hs=hostilesVisible();msg('Thunder cracks across the room!','#ff6');for(const m of hs){flash(m.x,m.y,'↯','#ff6',400);const d=dealDamage(m,R.int(12,20)+G.depth*2,P,'shock');msg(`Lightning strikes ${nm(m)} (${d}).`,'#ff6');}break;}
  }}
function zapWand(w){
  startTarget({type:'bolt',range:8},(x,y)=>{
    w.charges--;const path=projPath(P.x,P.y,x,y,9);const e=path[path.length-1];const m=e?monAt(e[0],e[1]):null;const d=G.depth;
    const col={fire:'#ff6a00',frost:'#66ccff',light:'#ffff66',slow:'#aaaaff',tele:'#cc99ff',drain:'#dd44ff'}[w.kind];boltFX(path,'*',col);
    if(!m){msg('The bolt hits nothing.','#888');endTurn();return;}
    switch(w.kind){
      case 'fire':{const dd=dealDamage(m,R.int(10,18)+d*2,P,'fire');msg(`The fire bolt scorches ${nm(m)} (${dd}).`,'#f84');if(m.hp>0)applyStatus(m,'burn',4,2+Math.floor(d/2));break;}
      case 'frost':{const dd=dealDamage(m,R.int(8,14)+d*2,P,'cold');msg(`The frost bolt freezes ${nm(m)} (${dd}).`,'#6cf');if(m.hp>0)applyStatus(m,'slow',6);break;}
      case 'light':{let cur=m;const hit=new Set();for(let i=0;i<3&&cur;i++){hit.add(cur);const dd=dealDamage(cur,R.int(10,16)+d*2,P,'shock');msg(`Lightning arcs into ${nm(cur)} (${dd}).`,'#ff6');
        const nx=L.mons.find(o=>!hit.has(o)&&o.faction==='enemy'&&o.hp>0&&dist(o.x,o.y,cur.x,cur.y)<=3);if(nx)boltFX(lineCells(cur.x,cur.y,nx.x,nx.y),'*','#ff6');cur=nx;}break;}
      case 'slow':applyStatus(m,'slow',10);msg(`${cap(nm(m))} slows down.`,'#aaf');break;
      case 'tele':if(m.f.boss){msg(`${cap(nm(m))} resists!`,'#888');break;}teleportActor(m,99);msg(`${cap(nm(m))} vanishes!`,'#c9f');break;
      case 'drain':{const dd=dealDamage(m,R.int(12,20)+d*2,P,null);healActor(P,dd*.5);msg(`You drain ${nm(m)} (${dd}).`,'#d4f');break;}
    }
    endTurn();},`Zap wand of ${WANDS[w.kind][0]}`);
}
function equipSlotFor(it){
  if(it.slot==='ring')return !P.equip.ring1?'ring1':!P.equip.ring2?'ring2':'ring1';return it.slot;}
function gearCost(){if(hostilesVisible().length){endTurn();if(G.mode==='inv'&&!G.over)renderInv();}}
function equip(it,slotOverride){
  const slot=slotOverride||equipSlotFor(it);
  const old=P.equip[slot];P.inv.splice(P.inv.indexOf(it),1);
  if(old)P.inv.push(old);
  P.equip[slot]=it;
  const stow=o=>{if(P.inv.length<26){P.inv.push(o);return 'stow';}L.items.push({x:P.x,y:P.y,it:o,stood:1});return 'drop';};
  if(slot==='weapon'&&it.flags.twoH&&P.equip.offhand){const w=stow(P.equip.offhand);msg(w==='stow'?'You stow your off-hand item (two-handed weapon).':'Your pack is full, so you set your off-hand item down here.','#999');P.equip.offhand=null;}
  if(slot==='offhand'&&P.equip.weapon&&P.equip.weapon.flags.twoH){const w=stow(P.equip.weapon);msg(w==='stow'?'You stow your two-handed weapon.':'Your pack is full, so you set your two-handed weapon down here.','#999');P.equip.weapon=null;}
  msg(`You equip ${itemName(it)}.`,itemColor(it));clampVitals();gearCost();
}
function unequip(slot){const it=P.equip[slot];if(!it)return;if(P.inv.length>=26){msg('Your pack is full.','#f96');return;}P.equip[slot]=null;P.inv.push(it);msg(`You remove ${itemName(it)}.`,'#999');clampVitals();gearCost();}
function clampVitals(){const s=pstats();P.hp=Math.min(P.hp,s.maxhp);P.mp=Math.min(P.mp,s.maxmp);}
function hypothetical(it,slot){const eq=Object.assign({},P.equip);slot=slot||equipSlotFor(it);eq[slot]=it;
  if(slot==='weapon'&&it.flags.twoH)eq.offhand=null;if(slot==='offhand'&&eq.weapon&&eq.weapon.flags.twoH)eq.weapon=null;return pstats(eq);}
