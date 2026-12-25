// Attacks, damage, resistances, status effects, death.
// ================= COMBAT =================
function nm(a){return a===P?'you':a.f.boss?a.name:(a.faction==='ally'?'your ':'the ')+monName(a);}
function wakeNear(x,y,r){for(const m of L.mons)if(!m.awake&&!m.disguised&&dist(m.x,m.y,x,y)<=r&&R.ch(.5))m.awake=true;}
function armorReduce(d,a){a=Math.max(0,a);return Math.max(1,Math.round(d*(1-a/(a+25))));}
function applyStatus(a,k,t,d=0){
  if(a===P){const s=pstats();if(k==='poison'&&s.rPois>=100)return;if(k==='poison')t=Math.ceil(t*(1-s.rPois/100));if(k==='burn'&&s.rFire>=100)return;if(k==='slow'&&s.rCold>=100)return;}
  else{if(a.faction==='neutral')return;if(k==='poison'&&a.res.poison>=100)return;if(k==='burn'&&a.res.fire>=100)return;if(a.f.boss&&(k==='stun'||k==='root'))t=Math.ceil(t/2);}
  if(t<=0)return;const cur=a.status[k];a.status[k]={t:Math.max(t,cur?cur.t:0),d:Math.max(d,cur?cur.d:0),byP:a!==P&&!G.monTurn?1:(cur&&cur.byP)||0};
}
function resOf(t,type){if(t===P){const s=pstats();return type==='fire'?s.rFire:type==='cold'?s.rCold:type==='poison'?s.rPois:0;}return t.res[type]||0;}
function plural(n){if(/y$/.test(n)&&!/[aeiou]y$/.test(n))return n.slice(0,-1)+'ies';if(/fe$/.test(n))return n.slice(0,-2)+'ves';if(/f$/.test(n))return n.slice(0,-1)+'ves';if(/(s|x|ch|sh)$/.test(n))return n+'es';return n+'s';}
function learnRes(t,type,src){if(!t||t===P||!type||!src||!(src===P||src.faction==='ally'))return;const r=t.res[type]||0;if(!r)return;
  const lore=G.lore[t.key]||(G.lore[t.key]={});if(lore[type])return;lore[type]=1;
  const who=t.f.boss?t.name+' is':cap(plural(t.name))+' are';
  const line=`Discovered: ${who} ${r<0?'weak to':r>=100?'immune to':'resistant to'} ${type}.`;msg(line,r<0?'#7fe07f':'#e0a060');jot(line,r<0?'#7fe07f':'#e0a060');}
function effTag(t,type){if(!type||t===P)return '';const r=t.res[type]||0;return r<0?' — weak!':r>=100?' — immune':r>0?' — resisted':'';}
function dealDamage(t,amt,src,elem){
  if(t.hp<=0||t.faction==='neutral')return 0;
  if(elem){amt*=1-resOf(t,elem)/100;learnRes(t,elem,src);}
  amt=Math.round(amt);if(amt<=0)return 0;
  if(t===P&&P.status.ward){const ab=Math.min(P.wardHp,amt);P.wardHp-=ab;amt-=ab;if(P.wardHp<=0){delete P.status.ward;msg('Your mana shield collapses.','#d08cff');}if(amt<=0)return 0;}
  if(t===P&&P.status.bone){const ab=Math.min(P.boneHp,amt);P.boneHp-=ab;amt-=ab;if(P.boneHp<=0){delete P.status.bone;msg('Your bone armor shatters.','#ccc');}if(amt<=0)return 0;}
  t.hp-=amt;
  flash(t.x,t.y,null,elem==='fire'?'#ff6a00':elem==='cold'?'#66ccff':elem==='poison'?'#66dd44':elem==='shock'?'#ffff66':'#ff3333');
  if(t!==P){t.awake=true;if(t.disguised)t.disguised=false;
    if(t.f.split&&t.hp>=4&&R.ch(.5)){const nb=DIRS8.map(([dx,dy])=>[t.x+dx,t.y+dy]).filter(([a,b])=>freeAt(a,b));
      if(nb.length){const[c,d]=R.pick(nb);const h=Math.floor(t.hp/2);t.hp-=h;const n=spawnMon(t.key,c,d);n.hp=h;n.maxhp=t.maxhp;n.awake=true;n.xp=Math.ceil(t.xp/2);t.xp=Math.ceil(t.xp/2);n.summon=t.summon;if(L.vis[I(t.x,t.y)])msg(`The ${t.name} splits!`,'#9e9');}}
    if(t.f.blink&&t.hp>0&&R.ch(t.f.blink))teleportActor(t,5);
  }
  if(t.hp<=0)kill(t,src);
  return amt;
}
function meleeAttack(a,d,opt={}){
  const as=stats(a),ds=stats(d);const ranged=!!opt.ranged;
  let ch=opt.sure?100:clamp(as.acc-ds.eva,10,97)+(opt.acc||0);
  const amb=a===P&&P.status.ambush&&!ranged;if(amb)ch=100;
  if(d.disguised){d.disguised=false;d.awake=true;msg(`The chest was a mimic!`,'#ffcc44');}
  wakeNear(d.x,d.y,5);
  const vis=L.vis[I(a.x,a.y)]||L.vis[I(d.x,d.y)];
  if(R.int(1,100)>ch){if(vis&&(a===P||d===P||a.faction==='ally'))msg(`${cap(nm(a))} miss${a===P?'':'es'} ${nm(d)}.`,'#888');return false;}
  let dmg=R.int(as.dmgMin,as.dmgMax);
  if(a===P&&as.range&&!ranged)dmg=Math.ceil(dmg*.5);
  dmg*=(opt.mult||1)*(1+as.dmgPct/100);
  if(a===P&&as.execute&&d.hp<d.maxhp*.3)dmg*=1.6;
  let crit=false;
  if(amb){crit=true;dmg*=3;delete P.status.ambush;}
  else if(R.int(1,100)<=as.crit){crit=true;dmg*=as.critMult;}
  const dt=d===P?null:(opt.dtype||(a===P?as.dtype:a.faction==='ally'?'slash':null));
  if(dt)dmg*=1-(d.res[dt]||0)/100;
  dmg=armorReduce(dmg,ds.armor);
  const verb=ranged?(opt.verb||'shoot'):'hit';
  const dealt=dealDamage(d,dmg,a,null);
  if(vis||a===P||d===P){const col=d===P?'#ff7766':a===P?(crit?'#ffdd55':'#e8e8e8'):'#bbb';
    msg(`${cap(nm(a))} ${a===P?verb:verb+(verb.endsWith('h')?'es':'s')} ${nm(d)}${crit?' — critical!':''}${effTag(d,dt)} (${dealt})`,col);}
  if(dt)learnRes(d,dt,a);
  if(d.hp>0||d===P)onHitEffects(a,d,as,ranged);
  if(as.lifesteal&&a.hp>0){const h=Math.ceil(dealt*as.lifesteal/100);healActor(a,h);}
  if(a!==P&&a.f.drain&&a.hp>0){healActor(a,Math.ceil(dealt*a.f.drain/100));}
  if(!ranged&&d.hp>0&&a.hp>0){const th=d===P?pstats().thorns:0;if(th>0){dealDamage(a,th,d,null);}}
  return true;
}
function onHitEffects(a,d,as,ranged){
  if(d.hp<=0)return;
  if(a===P){
    if(as.onFire){dealDamage(d,as.onFire,a,'fire');if(d.hp>0&&R.ch(.25))applyStatus(d,'burn',3,Math.ceil(as.onFire/2));}
    if(as.onCold&&d.hp>0){dealDamage(d,as.onCold,a,'cold');if(d.hp>0)applyStatus(d,'slow',3);}
    if(as.onPoison&&d.hp>0)applyStatus(d,'poison',5,as.onPoison);
    if(as.onShock&&d.hp>0&&R.ch(.35)){dealDamage(d,as.onShock,a,'shock');const o=L.mons.filter(m=>m!==d&&m.faction==='enemy'&&m.hp>0&&dist(m.x,m.y,d.x,d.y)<=3&&L.vis[I(m.x,m.y)]).slice(0,2);
      for(const m of o){boltFX(lineCells(d.x,d.y,m.x,m.y),'*','#ffff66');dealDamage(m,as.onShock,a,'shock');}}
  }else if(a.f){
    const f=a.f;
    if(f.poison&&R.ch(f.poison)){applyStatus(d,'poison',5,Math.max(1,Math.ceil(a.dmg[1]/4)));if(d===P&&P.status.poison)msg('You are poisoned!','#7d5');}
    if(f.burn&&R.ch(f.burn)){applyStatus(d,'burn',3,Math.max(2,Math.ceil(a.dmg[1]/4)));if(d===P&&P.status.burn)msg('You catch fire!','#f84');}
    if(f.freeze&&R.ch(f.freeze)){applyStatus(d,'slow',4);if(d===P&&P.status.slow)msg('You are chilled and slowed!','#6cf');}
    if(f.paralyze&&R.ch(f.paralyze)){applyStatus(d,'stun',2);if(d===P)msg('You are paralyzed!','#c8f');}
    if(f.steal&&d===P&&P.gold>0){const g=Math.min(P.gold,R.int(10,30)*G.depth);P.gold-=g;a.stolen=(a.stolen||0)+g;a.fleeing=true;msg(`The cutpurse steals ${g} gold!`,'#fd5');teleportActor(a,12);}
  }
}
function healActor(a,h){const mx=a===P?pstats().maxhp:a.maxhp;a.hp=Math.min(mx,a.hp+Math.round(h));}
function spellDamage(t,lo,hi,elem,name,col){const s=pstats();let d=Math.round(R.int(lo,hi)*s.spellMult);const tag=effTag(t,elem);const dealt=dealDamage(t,d,P,elem);
  if(L.vis[I(t.x,t.y)])msg(`The ${name} hits ${nm(t)}${tag} (${dealt}).`,col||'#9cf');return dealt;}
function kill(t,src){
  if(t===P){
    if(G.victory){P.hp=1;return;}
    const s=pstats();
    if(s.revive){for(const sl in P.equip){const it=P.equip[sl];if(it&&it.mods.revive){delete it.mods.revive;it.lore=(it.lore||'')+' Its fire is spent.';break;}}
      P.hp=Math.floor(s.maxhp*.6);msg('The Phoenix Band blazes — you rise from death!','#ff8a1f');flash(P.x,P.y,'@','#ff8a1f',600);return;}
    P.hp=0;G.over=true;G.cause=src&&src!==P?`Slain by ${src.faction==='ally'?'your own minion':src.f.boss?src.name:(/^[aeiou]/i.test(monName(src))?'an ':'a ')+monName(src)}`:(G.causeHint||'Died');msg('You die...','#f44');endGame(false);return;}
  t.hp=0;L.mons=L.mons.filter(m=>m!==t);
  if(L.vis[I(t.x,t.y)])msg(t.faction==='ally'?`Your ${t.name} crumbles.`:`${cap(nm(t))} dies.`,t.faction==='ally'?'#9cf':'#ccc');
  if(t.faction!=='enemy')return;
  if(src===P||(src&&src.faction==='ally')){const b=G.bestiary[t.key]||(G.bestiary[t.key]={kills:0});b.kills++;if(t.f.boss)jot(`Slew ${t.name}.`,'#ff8a1f');}
  if(src===P||(src&&src.faction==='ally')){G.kills++;gainXP(t.xp);const s=pstats();if(s.bloodlust)healActor(P,4+P.lvl);}
  if(t.f.explode){const e=t.f.explode;const credit=(src===P||(src&&src.faction==='ally'))?P:t;for(const[dx,dy]of DIRS8){const x=t.x+dx,y=t.y+dy;flash(x,y,'*','#f80',300);const a=actorAt(x,y);if(a&&a.hp>0){if(a===P)G.causeHint=`Caught in a ${t.name}'s explosion`;const dd=dealDamage(a,R.int(e.d[0],e.d[1]),a===P?t:credit,e.e);if(a===P)msg(`The ${t.name} explodes! (${dd})`,'#f84');}}}
  if(t.stolen)dropAt(t.x,t.y,{type:'gold',qty:t.stolen});
  // loot
  const s=pstats();
  if(t.f.boss){for(let i=0;i<3;i++)dropAt(t.x,t.y,genEquip(G.depth+3,s.mf+150));dropAt(t.x,t.y,{type:'gold',qty:R.int(100,200)*G.depth});
    if(t.key==='wyrm'){G.victory=true;G.over=true;msg('Vorgath the Ashen Wyrm falls! The Depths are free!','#ff8a1f');setTimeout(()=>endGame(true),600);}
    else{L.sealed=false;msg(`${t.name} is dead. The way down is open.`,'#ffd84a');}}
  else if(t.summon){/* summoned creatures carry nothing */}
  else if(t.elite){dropAt(t.x,t.y,genEquip(G.depth+1,s.mf+100));}
  else if(R.ch(.18))dropAt(t.x,t.y,genItem(G.depth));
  if(!t.f.boss&&!t.summon&&R.ch(.2))dropAt(t.x,t.y,{type:'gold',qty:R.int(2,8)*(G.depth+1)});
}
function dropAt(x,y,it){let px=x,py=y;const ok=(a,b)=>walk(a,b)&&tile(a,b)!==T.LAVA;
  if(!ok(x,y)||L.items.some(o=>o.x===x&&o.y===y)){let c=null;
    for(let r=1;r<=4&&!c;r++)for(let dy=-r;dy<=r&&!c;dy++)for(let dx=-r;dx<=r&&!c;dx++){const a=x+dx,b=y+dy;if(ok(a,b)&&!L.items.some(o=>o.x===a&&o.y===b))c=[a,b];}
    if(!c&&ok(x,y))c=[x,y];
    if(!c)for(let r=1;r<=4&&!c;r++)for(const[dx,dy]of DIRS8){if(ok(x+dx*r,y+dy*r)){c=[x+dx*r,y+dy*r];break;}}
    if(c)[px,py]=c;}
  L.items.push({x:px,y:py,it});}
function gainXP(n){const s=pstats();n=Math.round(n*(1+s.xp/100));P.xp+=n;
  while(P.xp>=xpNeed(P.lvl)){P.xp-=xpNeed(P.lvl);const before=pstats();P.lvl++;const after=pstats();P.hp+=after.maxhp-before.maxhp;P.mp+=after.maxmp-before.maxmp;
    P.hp=Math.min(after.maxhp,P.hp+Math.floor(after.maxhp*.25));G.pendingPerks++;msg(`Welcome to level ${P.lvl}!`,'#ffd84a');jot(`Reached level ${P.lvl}.`,'#ffd84a');flash(P.x,P.y,'@','#ffd84a',500);}}
function teleportActor(a,maxR){for(let i=0;i<200;i++){const x=R.int(1,L.w-2),y=R.int(1,L.h-2);if(freeAt(x,y)&&(maxR>=99||dist(x,y,a.x,a.y)<=maxR)&&dist(x,y,a.x,a.y)>=2){a.x=x;a.y=y;return true;}}return false;}
