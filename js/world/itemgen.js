// Item creation and loot tables.
// ================= ITEM GENERATION =================
function rollRarity(ilvl,mf){const k=1+mf/100;const r=rng()*100;
  if(r<(.5+ilvl*.15)*k)return 4;if(r<(3+ilvl*.5)*k)return 3;if(r<(10+ilvl*1.2)*k)return 2;if(r<(32+ilvl)*k)return 1;return 0;}
function affixFor(cat,slot){const code=cat==='weapon'?'W':cat==='jewel'?'J':'A';const extra=slot==='feet'?'F':slot==='cloak'?'C':slot==='head'?'H':'';
  return AFFIX.filter(a=>a[5].includes(code)||(extra&&a[5].includes(extra)));}
function rollAffixes(it,n,ilvl){
  const pool=affixFor(it.type==='weapon'?'weapon':it.type==='jewel'?'jewel':'armor',it.slot);let pre=null,suf=null;const used=new Set();
  for(let i=0;i<n;i++){const cands=pool.filter(a=>!used.has(a[1]));if(!cands.length)break;const a=R.pick(cands);used.add(a[1]);
    const scale=1+ilvl/10;let v=Math.round((a[3]+rng()*(a[4]-a[3]))*(['str','dex','int','con','sight','onPoison'].includes(a[2])?1+ilvl/20:scale));
    if(a[2]==='sight')v=Math.min(v,3);
    it.mods[a[2]]=(it.mods[a[2]]||0)+v;if(a[0]&&!pre)pre=a[1];if(!a[0]&&!suf)suf=a[1];}
  return [pre,suf];
}
function mkWeapon(key,ilvl=1,rar=0){const b=WEAPONS[key];
  const it={uid:UID++,type:'weapon',slot:'weapon',base:key,bname:b[0],min:b[1],max:b[2],acc:b[3],crit:b[4],flags:Object.assign({},b[6]),dtype:DTYPE[key]||'blunt',ench:0,mods:{},rar,ilvl};
  if(b[6].spell)it.mods.spell=b[6].spell;return it;}
function mkArmor(key,ilvl=1,rar=0){const b=ARMORS[key];
  return {uid:UID++,type:'armor',slot:b[1],base:key,bname:b[0],armor:b[2],eva:b[3],ench:0,mods:Object.assign({},b[5]),rar,ilvl};}
function mkJewel(key,ilvl=1,rar=1){const b=JEWELS[key];return {uid:UID++,type:'jewel',slot:b[1],base:key,bname:b[0],ench:0,mods:{},rar,ilvl};}
function mkPotion(kind,qty=1){return {uid:UID++,type:'potion',kind,qty};}
function mkScroll(kind,qty=1){return {uid:UID++,type:'scroll',kind,qty};}
function mkWand(kind){return {uid:UID++,type:'wand',kind,charges:R.int(3,6)};}
function mkThrown(kind,qty){return {uid:UID++,type:'thrown',kind,qty};}
function mkTome(kind){return {uid:UID++,type:'tome',kind};}
function genEquip(ilvl,mf,forceCat){
  const cat=forceCat||R.wpick(['weapon','armor','jewel'],c=>({weapon:16,armor:22,jewel:7})[c]);
  let rar=rollRarity(ilvl,mf);if(cat==='jewel'&&rar===0)rar=1;
  if(rar===4){const avail=UNIQUES.filter(u=>u.lvl<=ilvl+2&&!G.uniques.has(u.name));
    if(avail.length){const u=R.pick(avail);G.uniques.add(u.name);
      const it=WEAPONS[u.base]?mkWeapon(u.base,ilvl,4):ARMORS[u.base]?mkArmor(u.base,ilvl,4):mkJewel(u.base,ilvl,4);
      for(const k in u.mods)it.mods[k]=(it.mods[k]||0)+u.mods[k];it.ench=Math.floor(ilvl/3);it.uname=u.name;it.lore=u.lore;return it;}
    rar=3;}
  let it;
  const pickBase=(tab,lvlIdx)=>{const keys=Object.keys(tab).filter(k=>tab[k][lvlIdx]<=ilvl+1);return R.wpick(keys,k=>tab[k][lvlIdx]>=ilvl-4?3:1);};
  if(cat==='weapon')it=mkWeapon(pickBase(WEAPONS,5),ilvl,rar);
  else if(cat==='armor')it=mkArmor(pickBase(ARMORS,4),ilvl,rar);
  else it=mkJewel(R.ch(.6)?'ring':'amulet',ilvl,rar);
  if(it.type!=='jewel')it.ench=Math.floor(rng()*(ilvl/3+1));
  const n=[0,1,R.int(2,3),R.int(3,4)][rar];
  const [pre,suf]=rollAffixes(it,n,ilvl);
  if(rar>=2)it.rname=`${R.pick(RN1)} ${R.pick(RN2)}`;else{it.pre=pre;it.suf=suf;}
  return it;
}
function genItem(ilvl,opt={}){
  const mf=(opt.mf||0)+(P&&!G.genning?pstats().mf:0);
  const cat=R.wpick(['potion','scroll','equip','wand','thrown','tome'],c=>({potion:26,scroll:15,equip:45,wand:6,thrown:7,tome:7})[c]);
  if(cat==='tome'){const mx=1+Math.floor(ilvl/3);const k=R.wpick(Object.keys(SPELLS).filter(k=>SPELLS[k].lvl<=mx),k=>1+(SPELLS[k].lvl>=mx-1?2:0));return mkTome(k);}
  if(cat==='equip')return genEquip(ilvl,mf);
  if(cat==='potion'){const k=R.wpick(Object.keys(POTIONS).filter(k=>POTIONS[k][2]<=ilvl+1),k=>POTIONS[k][1]);return mkPotion(k);}
  if(cat==='scroll'){const k=R.wpick(Object.keys(SCROLLS).filter(k=>SCROLLS[k][2]<=ilvl+1),k=>SCROLLS[k][1]);return mkScroll(k);}
  if(cat==='wand'){const k=R.pick(Object.keys(WANDS).filter(k=>WANDS[k][1]<=ilvl+1));return mkWand(k);}
  const k=R.pick(Object.keys(THROWN).filter(k=>THROWN[k][3]<=ilvl+1));const q=THROWN[k][4];return mkThrown(k,R.int(q[0],q[1]));
}
const MODNAMES={str:'STR',dex:'DEX',int:'INT',con:'CON',maxhp:'max HP',maxmp:'max MP',armor:'armor',eva:'evasion',acc:'accuracy',crit:'% crit chance',critMult:'x crit damage',
  dmgPct:'% damage',speed:'speed',lifesteal:'% lifesteal',thorns:'thorns damage',regen:'HP regen',mpregen:'MP regen',spell:'% spell power',sight:'sight',
  rFire:'% fire resist',rCold:'% cold resist',rPois:'% poison resist',gold:'% gold find',mf:'% magic find',xp:'% XP',onFire:'fire damage on hit',
  onCold:'cold damage on hit (slows)',onPoison:'poison on hit',onShock:'lightning on hit (chains)',revive:'revive on death'};
function known(it){return G.known[it.type+':'+it.kind];}
function itemName(it,full=true){
  switch(it.type){
    case 'gold':return `${it.qty} gold`;
    case 'potion':{const n=known(it)?`potion of ${POTIONS[it.kind][0]}`:`${G.potLabel[it.kind][0]} potion`;return it.qty>1?`${it.qty} ${n.replace('potion','potions')}`:n;}
    case 'scroll':{const n=known(it)?`scroll of ${SCROLLS[it.kind][0]}`:`scroll labeled "${G.scrLabel[it.kind]}"`;return it.qty>1?`${it.qty} ${n.replace('scroll','scrolls')}`:n;}
    case 'wand':return `wand of ${WANDS[it.kind][0]} (${it.charges})`;
    case 'thrown':return `${it.qty} ${it.qty>1?plural(THROWN[it.kind][0]):THROWN[it.kind][0]}`;
    case 'tome':return `tome of ${SPELLS[it.kind].name}`;
  }
  const en=it.ench?`+${it.ench} `:'';
  if(it.uname)return full?`${it.uname} (${en}${it.bname})`:it.uname;
  if(it.rname)return full?`${it.rname} (${en}${it.bname})`:it.rname;
  return `${en}${it.pre?it.pre+' ':''}${it.bname}${it.suf?' '+it.suf:''}`;
}
function itemColor(it){
  if(it.type==='gold')return '#ffd84a';if(it.type==='potion')return known(it)?'#ff7799':G.potLabel[it.kind][1];
  if(it.type==='scroll')return '#e8e0c0';if(it.type==='wand')return '#66e0ff';if(it.type==='tome')return SCHOOL[SPELLS[it.kind].school][1];if(it.type==='thrown')return '#c0c0c0';return RAR[it.rar].c;}
function itemGlyph(it){return {gold:'$',potion:'!',scroll:'?',wand:'/',thrown:'(',tome:'§',weapon:')',jewel:it.slot==='ring'?'=':'"'}[it.type]||'[';}
function itemValue(it){
  switch(it.type){case 'potion':return POTIONS[it.kind][3];case 'scroll':return SCROLLS[it.kind][3];case 'wand':return 50+it.charges*12;case 'thrown':return 4*it.qty;case 'gold':return it.qty;case 'tome':return 40+SPELLS[it.kind].lvl*60;}
  return Math.round((12+it.ilvl*8)*[1,2.5,5,10,20][it.rar]+it.ench*25);
}
const MODS={str:['Strength','n'],dex:['Dexterity','n'],int:['Intelligence','n'],con:['Constitution','n'],maxhp:['Max HP','n'],maxmp:['Max MP','n'],
  armor:['Armor','n'],eva:['Evasion','n'],acc:['Accuracy','n'],crit:['Crit chance','p'],critMult:['Crit damage','x'],dmgPct:['Damage','p'],speed:['Speed','n'],
  lifesteal:['Lifesteal','p'],thorns:['Thorns','n'],regen:['HP regen','n'],mpregen:['MP regen','n'],spell:['Spell power','p'],sight:['Sight','n'],
  rFire:['Fire resist','p'],rCold:['Cold resist','p'],rPois:['Poison resist','p'],gold:['Gold find','p'],mf:['Magic find','p'],xp:['XP gain','p'],
  onFire:['Fire on hit','n'],onCold:['Cold on hit','n'],onPoison:['Poison on hit','n'],onShock:['Shock on hit','n'],revive:['Revive','once']};
const sgn=v=>(v>=0?'+':'')+v;
function fmtMod(k,v){const m=MODS[k]||[k,'n'];if(m[1]==='once')return 'Once, on death';if(m[1]==='x')return sgn(Math.round(v*100))+'%';return sgn(v)+(m[1]==='p'?'%':'');}
const almLink=(t,links)=>links?`<a class="al" data-topic="${t}" title="Look it up in the Delver's Almanac">?</a>`:'';
// Item details: consistent "label: value" rows. links=true adds Almanac links.
function itemDetails(it,links=true){
  const out=[];const row=(l,v,t)=>out.push(`<div class="sr"><span>${l}</span><b>${v}</b>${t?almLink(t,links):'<span></span>'}</div>`);
  const head=t=>out.push(`<div class="sh">${t}</div>`);const note=t=>out.push(`<div class="sn">${t}</div>`);
  if(it.type==='weapon'){
    const s=pstats();row('Damage',`${it.min+it.ench}-${it.max+it.ench}`);
    row('Damage type',`<span style="color:${DCOL[it.dtype]}">${cap(it.dtype)}</span>`,'dtypes');
    let sc;if(it.flags.ranged)sc='<span class="on">DEX</span>';
      else if(it.flags.finesse){const dexOn=s.dex>=s.str;sc=`<span class="${dexOn?'on':'offs'}">DEX</span> / <span class="${dexOn?'offs':'on'}">STR</span>`;}
      else sc='<span class="on">STR</span>';
    row('Scales with',sc,'scaling');
    row('Accuracy',sgn(it.acc+it.ench*2),'hit');row('Crit chance',`+${it.crit}%`,'crit');
    row('Hands',it.flags.twoH?'Two-handed':'One-handed','hands');
    if(it.flags.ranged)row('Range',`${it.flags.ranged} tiles<span class="kh"> (F to fire)</span>`);
    if(it.ench)row('Enchantment',sgn(it.ench),'ench');}
  if(it.type==='armor'){row('Slot',cap(SLOTS.find(x=>x[0]===it.slot)[1]));row('Armor',it.armor+it.ench,'armor');if(it.eva)row('Evasion',sgn(it.eva),'armor');if(it.ench)row('Enchantment',sgn(it.ench),'ench');}
  if(it.type==='jewel')row('Slot',it.slot==='ring'?'Ring (either ring slot)':'Amulet');
  if(it.mods){const ks=Object.keys(it.mods).filter(k=>it.mods[k]);if(ks.length){head('Bonuses');for(const k of ks)row(MODS[k]?MODS[k][0]:k,fmtMod(k,it.mods[k]),k.startsWith('r')&&k.length>3&&k!=='regen'?'resist':k==='spell'?'spellpower':null);}}
  if(it.type==='potion'){row('Type','Potion');row('Effect',known(it)?potionDesc(it.kind):'Unknown. Drink to identify.',known(it)?null:'ident');if(it.qty>1)row('Quantity',it.qty);}
  if(it.type==='scroll'){row('Type','Scroll');row('Effect',known(it)?scrollDesc(it.kind):'Unknown. Read to identify.',known(it)?null:'ident');if(it.qty>1)row('Quantity',it.qty);}
  if(it.type==='wand'){row('Type','Wand (targeted)');row('Effect',wandDesc(it.kind));row('Charges',it.charges);}
  if(it.type==='thrown'){const d=THROWN[it.kind];row('Type','Throwing weapon (F)');
    if(it.kind==='bomb'){row('Damage',`${d[1]}-${d[2]} + floor bonus`);row('Damage type',`<span style="color:${DCOL.fire}">Fire</span>, 3x3 blast`,'dtypes');}
    else{row('Damage',`${d[1]}-${d[2]}`);row('Damage type',`<span style="color:${DCOL.pierce}">Pierce</span>`,'dtypes');row('Scales with','<span class="on">DEX</span>','scaling');}
    row('Quantity',it.qty);}
  if(it.type==='tome'){const sp=SPELLS[it.kind];const sc=SCHOOL[sp.school];row('Type','Spell tome');
    row('School',`<span style="color:${sc[1]}">${sc[0]}</span>`,'dtypes');row('Circle',sp.lvl);row('Mana cost',sp.mp);
    row('Fail chance',`${spellFail(it.kind)}%`,'spellfail');row('Effect',sp.desc,'spellpower');row('Known',P.spells.includes(it.kind)?'Yes (reading grants XP)':'No');}
  if(it.lore)note(`<i>"${esc(it.lore)}"</i>`);
  return out.join('');
}
const potionDesc=k=>({heal:'Restores 40% HP, cures poison.',xheal:'Fully restores HP, cures ailments.',mana:'Restores 60% MP.',haste:'Haste for 15 turns.',invis:'Invisibility for 15 turns.',might:'+40% damage for 20 turns.',regen:'Rapid healing for 20 turns.',resist:'+50% all resistances for 30 turns.',gain:'Permanently raises a random stat by 2.',xp:'Gain a level.',poison:'Poisons you!',confuse:'Confuses you.',clair:'Reveals the floor map.'})[k];
const scrollDesc=k=>({tele:'Teleports you somewhere random.',map:'Reveals the floor map and traps.',enchw:'+1 enchantment to your weapon.',encha:'+1 enchantment to a random armor piece.',fire:'Fire bursts around you (radius 2).',fear:'Nearby enemies flee in terror.',summon:'Summons monsters. Bad!',bless:'+8 armor and evasion for 30 turns.',ident:'Identifies all carried potions and scrolls.',thunder:'Lightning strikes every visible enemy.'})[k];
const wandDesc=k=>({fire:'Bolt of fire, 10-18 + burn.',frost:'Bolt of frost, 8-14 + slow.',light:'Lightning bolt that chains to 3 foes, 10-16.',slow:'Slows target for 10 turns.',tele:'Teleports a monster away.',drain:'Drains 12-20 life from a foe.'})[k];
