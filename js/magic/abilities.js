// Running class abilities.
// ================= ABILITIES =================
function stunBlock(){if(P.status.stun){msg('You are stunned and cannot act!','#c9f');endTurn();return true;}return false;}
function useAbility(i){
  const key=CLASSES[P.cls].abil[i];if(!key)return;if(stunBlock())return;const ab=ABIL[key];
  if(P.cd[key]>0){msg(`${ab.name} is recharging (${P.cd[key]}).`,'#888');return;}
  if(P.mp<ab.mp){msg(`Not enough mana for ${ab.name}.`,'#69f');return;}
  const finish=()=>{P.mp-=ab.mp;P.cd[key]=Math.round(ab.cd*(1-pstats().cdr/100));endTurn();};
  if(ab.t){startTarget(ab.t,(x,y)=>{if(doAbility(key,x,y)!==false)finish();},ab.name);return;}
  if(doAbility(key)!==false)finish();
}
function doAbility(key,tx,ty){
  const s=pstats();const tgt=tx!=null?actorAt(tx,ty):null;const foeAt=(x,y)=>{const m=monAt(x,y);return m&&m.faction==='enemy'?m:null;};
  const shoot=(mult,opt)=>{const path=projPath(P.x,P.y,tx,ty,(s.range||6)+1);boltFX(path,'*','#ddd');const e=path[path.length-1];const m=e?foeAt(e[0],e[1]):null;if(!m){msg('Your shot hits nothing.','#888');return null;}meleeAttack(P,m,Object.assign({ranged:1,mult},opt));return m;};
  switch(key){
    case 'cleave':{const fs=DIRS8.map(([dx,dy])=>foeAt(P.x+dx,P.y+dy)).filter(Boolean);if(!fs.length){msg('Nothing to cleave.','#888');return false;}for(const m of fs)meleeAttack(P,m,{mult:1.3});return;}
    case 'warcry':msg('You bellow a terrifying war cry!','#fc6');for(const m of L.mons)if(m.faction==='enemy'&&dist(m.x,m.y,P.x,P.y)<=3){applyStatus(m,'stun',2);m.awake=true;flash(m.x,m.y,'!','#fc6');}applyStatus(P,'warcry',8);return;
    case 'secondwind':healActor(P,s.maxhp*.35);msg('You catch your second wind.','#7f7');return;
    case 'ambush':applyStatus(P,'ambush',6);msg('You ready a lethal strike.','#fd6');return;
    case 'smoke':applyStatus(P,'invis',7);msg('You vanish in a puff of smoke.','#aaa');for(const[dx,dy]of DIRS8)flash(P.x+dx,P.y+dy,'░','#888',400);return;
    case 'fan':{const fs=L.mons.filter(m=>m.faction==='enemy'&&dist(m.x,m.y,P.x,P.y)<=2&&L.vis[I(m.x,m.y)]);if(!fs.length){msg('No enemies close enough.','#888');return false;}
      for(const m of fs){const d=Math.round((R.int(4,8)+Math.floor(s.dex/2))*(1+s.dmgPct/100));const dd=dealDamage(m,armorReduce(d,mstats(m).armor),P,null);msg(`A knife slices ${nm(m)} (${dd}).`,'#ddd');}return;}
    case 'missile':{if(!tgt||tgt===P){msg('No target there.','#888');return false;}boltFX(lineCells(P.x,P.y,tx,ty),'*','#c9f');spellDamage(tgt,4,8,'arcane','magic missile','#c9f');return;}
    case 'fireball':{const path=projPath(P.x,P.y,tx,ty,8);const e=path[path.length-1]||[tx,ty];boltFX(path,'*','#ff6a00');
      for(const[dx,dy]of[[0,0],...DIRS8]){const x=e[0]+dx,y=e[1]+dy;flash(x,y,'*','#ff6a00',350);const a=actorAt(x,y);if(a&&a.hp>0){if(a===P)G.causeHint='Caught in your own fireball';spellDamage(a,8,14,'fire','fireball','#f84');if(a.hp>0)applyStatus(a,'burn',3,Math.ceil(2*s.spellMult));}}return;}
    case 'frostnova':for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){if(!dx&&!dy)continue;const x=P.x+dx,y=P.y+dy;if(!inb(x,y))continue;flash(x,y,'*','#9df',300);const m=foeAt(x,y);if(m){spellDamage(m,5,9,'cold','frost','#9df');if(m.hp>0)applyStatus(m,'slow',4);}}return;
    case 'blink':if(!L.vis[I(tx,ty)]||!freeAt(tx,ty)){msg('You cannot blink there.','#888');return false;}flash(P.x,P.y,'*','#c9f');P.x=tx;P.y=ty;onEnter();return;
    case 'aimed':{if(s.range){shoot(2,{sure:1});return;}if(!tgt||tgt===P||dist(tx,ty,P.x,P.y)>1){msg('Aimed Shot needs a bow, or an adjacent target.','#888');return false;}meleeAttack(P,tgt,{mult:2,sure:1});return;}
    case 'multishot':{const fs=hostilesVisible().filter(m=>dist(m.x,m.y,P.x,P.y)<=(s.range||1)&&lineClear(P.x,P.y,m.x,m.y)).slice(0,3);if(!fs.length){msg('No targets in range.','#888');return false;}
      for(const m of fs){boltFX(lineCells(P.x,P.y,m.x,m.y),'*','#ddd');meleeAttack(P,m,{ranged:1,mult:.9});}return;}
    case 'snare':{let m;if(s.range)m=shoot(1);else if(tgt&&tgt!==P&&dist(tx,ty,P.x,P.y)<=1){m=tgt;meleeAttack(P,m);}else{msg('Need a bow, or an adjacent target.','#888');return false;}
      if(m&&m.hp>0){applyStatus(m,'root',5);msg(`${cap(nm(m))} is snared!`,'#ddd');}return;}
    case 'heal':healActor(P,s.maxhp*.35+s.int);delete P.status.poison;msg('Holy light mends your wounds.','#ffe');flash(P.x,P.y,'+','#ffe',400);return;
    case 'smite':{if(!tgt||tgt===P){msg('No target there.','#888');return false;}boltFX(lineCells(P.x,P.y,tx,ty),'*','#ffe');spellDamage(tgt,7,12,'holy','smite','#ffe');return;}
    case 'sanctuary':applyStatus(P,'bless',12);msg('A holy aura surrounds you.','#ffe');return;
    case 'rage':applyStatus(P,'rage',10);msg('You fly into a rage!','#f44');return;
    case 'leap':{if(!L.vis[I(tx,ty)]||!freeAt(tx,ty)){msg('You cannot leap there.','#888');return false;}P.x=tx;P.y=ty;flash(tx,ty,'@','#f84');msg('You leap into the fray!','#f84');onEnter();for(const[dx,dy]of DIRS8){const m=foeAt(P.x+dx,P.y+dy);if(m)meleeAttack(P,m,{mult:1.1});}return;}
    case 'execute':{if(!tgt||tgt===P||tgt.faction!=='enemy'||dist(tx,ty,P.x,P.y)>1){msg('Execute needs an adjacent enemy.','#888');return false;}meleeAttack(P,tgt,{mult:tgt.hp<tgt.maxhp*.4?2.5:1.2,acc:15});return;}
    case 'raise':{const al=L.mons.filter(m=>m.faction==='ally');if(al.length>=3){msg('You cannot control more minions.','#888');return false;}
      const nb=DIRS8.map(([dx,dy])=>[P.x+dx,P.y+dy]).filter(([x,y])=>freeAt(x,y));if(!nb.length){msg('No room to raise the dead.','#888');return false;}
      const[x,y]=R.pick(nb);const m=spawnMon('skelly',x,y);m.faction='ally';m.awake=true;const sm=s.spellMult;
      m.maxhp=m.hp=Math.round((18+P.lvl*7)*sm*.8);m.dmg=[Math.round((2+P.lvl)*sm*.7),Math.round((5+P.lvl*2)*sm*.7)];m.armor=3+P.lvl;m.acc=80+P.lvl*2;
      flash(x,y,'z','#9cf',400);msg('A skeletal warrior claws its way up from the floor.','#9cf');return;}
    case 'drain':{if(!tgt||tgt===P){msg('No target there.','#888');return false;}boltFX(lineCells(P.x,P.y,tx,ty),'*','#d4f');const dd=spellDamage(tgt,5,10,null,'life drain','#d4f');healActor(P,dd*.6);return;}
    case 'bonearmor':applyStatus(P,'bone',30);P.boneHp=Math.round(10+s.int*1.5*s.spellMult);msg(`Bones knit around you (absorbs ${P.boneHp}).`,'#ccc');return;
  }
}
