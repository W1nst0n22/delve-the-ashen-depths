// Derived player stats (damage, armor, accuracy, regen...).
// ================= PLAYER STATS =================
function pstats(eq){
  const p=P;eq=eq||p.equip;const r=RACES[p.race],c=CLASSES[p.cls];
  const s={str:p.base.str+r.str,dex:p.base.dex+r.dex,int:p.base.int+r.int,con:p.base.con+r.con,maxhp:0,maxmp:0,armor:0,eva:0,acc:0,crit:5,critMult:0,speed:100,
    lifesteal:0,thorns:0,regen:0,mpregen:0,spell:0,sight:7,rFire:0,rCold:0,rPois:0,gold:0,mf:0,xp:0,dmgPct:0,onFire:0,onCold:0,onPoison:0,onShock:0,revive:0,
    hpPct:0,stealth:0,seeInv:0,mpregenPct:0,bloodlust:0,execute:0,cdr:0};
  const add=m=>{for(const k in m)s[k]=(s[k]||0)+m[k];};
  add(r.traits);add(c.passive);for(const k of p.perks)add(PERKS[k].mods);add(p.bonus);
  for(const sl in eq){const it=eq[sl];if(!it)continue;add(it.mods);if(it.type==='armor'){s.armor+=it.armor+it.ench;s.eva+=it.eva;}}
  const st=p.status;
  if(st.haste)s.speed+=50;if(st.slow)s.speed-=40;if(st.might)s.dmgPct+=40;if(st.rage){s.dmgPct+=50;s.speed+=25;s.armor-=5;}
  if(st.bless){s.armor+=8;s.eva+=8;}if(st.warcry)s.armor+=4;if(st.frost){s.armor+=6;s.rCold+=50;}if(st.resist){s.rFire+=50;s.rCold+=50;s.rPois+=50;}if(st.regen)s.regen+=15;
  s.maxhp+=Math.floor((10+s.con*2+(p.lvl-1)*(4+Math.floor(s.con/4))+c.hp)*(1+s.hpPct/100));
  s.maxmp+=Math.floor(s.int*1.2)+(p.lvl-1)*2+c.mp;
  s.eva+=5+Math.floor((s.dex-10)*1.5);s.acc+=80+(s.dex-10);s.crit+=Math.floor(Math.max(0,s.dex-10)/3);
  const w=eq.weapon||{min:1,max:3,acc:0,crit:0,ench:0,flags:{finesse:1},dtype:'blunt'};
  const stat=w.flags.ranged?s.dex:w.flags.finesse?Math.max(s.dex,s.str):s.str;
  const bonus=Math.floor((stat-10)/2);
  s.dmgMin=Math.max(1,w.min+w.ench+bonus);s.dmgMax=Math.max(s.dmgMin,w.max+w.ench+bonus);
  s.acc+=w.acc+w.ench*2;s.crit+=w.crit;s.critMult+=2;s.range=w.flags.ranged||0;s.dtype=w.dtype||'blunt';
  s.spellMult=Math.max(.5,1+(s.int-10)*.06+s.spell/100+(p.lvl-1)*.08);
  s.sight=clamp(s.sight,3,14);s.speed=Math.max(30,s.speed);s.rFire=Math.min(s.rFire,100);s.rCold=Math.min(s.rCold,100);s.rPois=Math.min(s.rPois,100);
  return s;
}
function mstats(m){
  const s={acc:m.acc,eva:m.eva,armor:m.armor,dmgMin:m.dmg[0],dmgMax:m.dmg[1],crit:5,critMult:1.5,speed:m.spd,dmgPct:0,lifesteal:0,thorns:0,
    rFire:m.res.fire||0,rCold:m.res.cold||0,rPois:m.res.poison||0};
  const st=m.status;if(st.slow)s.speed=Math.round(s.speed*.6);if(st.haste)s.speed+=50;if(st.stun)s.eva=0;if(st.rage){s.dmgPct+=50;}if(st.curse){s.dmgPct-=40;s.armor-=5;}
  return s;
}
const stats=a=>a===P?pstats():mstats(a);
const xpNeed=l=>Math.floor(20*Math.pow(l,1.7));
