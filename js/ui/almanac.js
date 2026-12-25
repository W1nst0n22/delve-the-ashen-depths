// The Delver's Almanac.
// ----- The Delver's Almanac -----
function jot(t,c){if(!G.journal)G.journal=[];G.journal.push({t,c:c||'#ccc',d:G.depth,turn:G.turn});}
const ALM_TABS=[['beasts','Bestiary'],['combat','Combat'],['magic','Magic & items'],['journal','Journal']];
function almTopics(){const s=pstats();const b=v=>sgn(Math.floor((v-10)/2));const armPct=a=>Math.round(100*Math.max(0,a)/(Math.max(0,a)+25));
  let pen=0;for(const sl in P.equip){const it=P.equip[sl];if(it&&it.type==='armor'&&it.eva<0)pen+=-it.eva*1.5;}
  const w=P.equip.weapon;const wUses=!w?'Bare fists count as finesse.':w.flags.ranged?`Your ${esc(w.bname)} is a ranged weapon, so it uses DEX.`:w.flags.finesse?`Your ${esc(w.bname)} is a finesse weapon, so it uses ${s.dex>=s.str?'DEX':'STR'} (your higher stat).`:`Your ${esc(w.bname)} uses STR.`;
  return {
  combat:[
    ['dtypes','Damage types',`<p>Each weapon deals one physical type. <b style="color:${DCOL.slash}">Slash</b>: swords, axes, scythes. <b style="color:${DCOL.pierce}">Pierce</b>: daggers, rapiers, spears, bows and thrown weapons. <b style="color:${DCOL.blunt}">Blunt</b>: clubs, maces, flails, hammers and staves.</p><p>Spells, wands and on-hit bonuses add elements: <b style="color:${DCOL.fire}">fire</b>, <b style="color:${DCOL.cold}">cold</b>, <b style="color:${DCOL.shock}">shock</b>, <b style="color:${DCOL.poison}">poison</b>, <b style="color:${DCOL.holy}">holy</b> and <b style="color:${DCOL.arcane}">arcane</b>. Shadow magic has no type and is never resisted.</p>`],
    ['weak','Weaknesses and resistances',`<p>A monster weak to a type takes extra damage from it (up to double). One that resists takes less, and 100% resistance means immune. This is applied before armor.</p><p>You learn how a creature reacts to a type the first time you hit it with that type, and the Bestiary records it. All undead are weak to holy. A Scroll of Identify reveals the weaknesses of everything in sight.</p>`],
    ['scaling','Which stat a weapon uses',`<p>Weapons add a stat bonus of (stat − 10) ÷ 2, rounded down, to both minimum and maximum damage.</p><p>Most weapons use <b>STR</b>. <b>Finesse</b> weapons (dagger, rapier, short sword, scimitar, katana) use <b>DEX or STR, whichever is higher</b>. Bows, crossbows and thrown weapons always use <b>DEX</b>.</p><p class="now">Now: STR ${s.str} gives ${b(s.str)}, DEX ${s.dex} gives ${b(s.dex)}. ${wUses}</p>`],
    ['hands','One- and two-handed',`<p>Two-handed weapons need both hands. Equipping one moves your off-hand item to your pack, and equipping an off-hand item puts a two-handed weapon away. Bows are two-handed and only do half damage in melee.</p>`],
    ['hit','Hitting and dodging',`<p>Hit chance = your accuracy − the target's evasion, kept between 10% and 97%. Accuracy is 80 + (DEX − 10) + weapon + 2 per enchantment. Evasion is 5 + (DEX − 10) × 1.5, plus or minus armor. Stunned targets can't dodge.</p><p class="now">Now: accuracy ${s.acc}, evasion ${s.eva}.</p>`],
    ['crit','Critical hits',`<p>Crit chance is 5% + (DEX − 10) ÷ 3 + weapon + bonuses. A crit multiplies damage (×2 base; Rogues and some gear add more).</p><p class="now">Now: ${s.crit}% for ×${Math.round(s.critMult*100)/100}.</p>`],
    ['armor','Armor',`<p>Armor reduces each hit by armor ÷ (armor + 25): 10 armor blocks 29%, 25 blocks 50%, 50 blocks 67%. Every hit still does at least 1. Heavier pieces also lower evasion and raise spell failure.</p><p class="now">Now: ${s.armor} armor blocks ${armPct(s.armor)}%.</p>`],
    ['resist','Your resistances',`<p>Fire, cold and poison resistance cut that damage by the percentage, up to immunity at 100%.</p><p class="now">Now: fire ${s.rFire}%, cold ${s.rCold}%, poison ${s.rPois}%.</p>`],
    ['healing','Healing and campfires',`<p>Away from a campfire, your wounds slowly close, but only up to ${HEAL_CAP*100}% of your max HP (the faint line on your HP bar). Potions, healing spells and abilities, lifesteal, shrines of Mending and Regeneration effects heal past it.</p><p>Campfires (Ψ) are found on most floors: always on floor 1 and near the start of boss floors. Walk into one or press R beside it to rest until fully healed with full mana, which also cures poison, burning, slowness and confusion. Each fire lasts ${CAMP_FUEL} rests: a bright fire has 2 left, low red embers 1, and dark ashes none. An enemy coming into view interrupts you.</p><p class="now">Now: natural healing stops at ${Math.floor(s.maxhp*HEAL_CAP)} HP.</p>`],
    ['ench','Enchantment',`<p>A +N weapon adds N to minimum and maximum damage and 2N accuracy. +N armor adds N armor. Each Scroll of Enchant adds +1.</p>`]],
  magic:[
    ['spellpower','Spell power',`<p>Spell damage, healing and shields are multiplied by spell power: 100% + (INT − 10) × 6% + bonuses from gear and perks + 8% per level after the first.</p><p class="now">Now: ${Math.round(s.spellMult*100)}%.</p>`],
    ['spellfail','Spell failure',`<p>Failure = circle × 12 − (INT − 10) × 3 − (level − 1) × 2 − spell power bonus ÷ 5 + armor penalty, kept between 2% and 95%. Mages get −15. Clerics get −15 on holy spells and necromancers −15 on shadow spells. A fizzle still costs half the mana.</p><p>Armor penalty: 1.5 for every point of evasion your armor takes away.</p><p class="now">Now: your armor adds ${Math.round(pen)}%.</p>`],
    ['ident','Unidentified potions and scrolls',`<p>Potions and scrolls look different every run. Using one identifies that kind for the rest of the run. Gnomes identify them on pickup. Scrolls of Identify and some fountains reveal everything you carry.</p>`],
    ['tomes','Spell tomes',`<p>Reading a tome (§) teaches its spell to any class. Higher circles turn up deeper in the Depths. Reading a tome you already know gives XP instead.</p>`]]};}
function openAlmanac(topic,back){const T=almTopics();let tab='combat';if(topic){if(T.magic.some(t=>t[0]===topic))tab='magic';}else tab='beasts';
  G.alm={tab,topic,back:back||null};G.mode='almanac';renderAlmanac();}
function renderAlmanac(){const a=G.alm;const T=almTopics();let body='';
  if(a.tab==='beasts'){const ks=Object.keys(G.bestiary||{});
    body=ks.length?ks.map(k=>{const d=MON[k];const lo=G.lore[k]||{};const fake={key:k,res:Object.assign({},d.f.res||{},VULN[k]||{},d.f.undead?{holy:-100}:{})};
      const total=Object.keys(fake.res).filter(x=>fake.res[x]).length;const found=Object.keys(lo).length;
      return `<div class="beast"><span style="color:${d.c}">${d.ch}</span><span><b style="color:${d.f.boss?'#ff8a1f':'#eee'}">${cap(d.name)}</b> <span class="mute">· floors ${d.f0||'?'}-${d.f1||'?'} · slain ${G.bestiary[k].kills}</span><br><span style="font-size:13px">${loreText(fake)}</span></span><span class="mute" style="font-size:12px">${found}/${total} traits</span></div>`;}).join('')
      :'<div class="mute">No creatures recorded yet. Everything you see is added here.</div>';
    body=`<div class="mute" style="margin-bottom:6px">Every creature you've seen, with the weaknesses and resistances you've discovered by hitting it.</div>`+body;}
  else if(a.tab==='journal'){const j=(G.journal||[]).slice().reverse();body=j.length?j.map(e=>`<div class="sr" style="grid-template-columns:5.5em minmax(0,1fr)"><span>Floor ${e.d}</span><span style="color:${e.c}">${esc(e.t)}</span></div>`).join(''):'<div class="mute">Nothing written yet.</div>';}
  else body=T[a.tab].map(([id,t,h])=>`<div class="topic ${a.topic===id?'hl':''}" id="alm-${id}"><h4>${t}</h4>${h}</div>`).join('');
  showOv(`<h2>The Delver's Almanac</h2><div class="tabs">${ALM_TABS.map(([k,n],i)=>`<button data-tab="${k}" style="${a.tab===k?'border-color:var(--acc);color:#fff':''}"><span class="k">${i+1}</span> ${n}</button>`).join('')}<span class="mute kh" style="align-self:center">Esc ${a.back?'back':'close'}</span></div><div class="scrl" style="flex:1">${body}</div>`,'fixed');
  ov.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{a.tab=b.dataset.tab;a.topic=null;renderAlmanac();});
  if(a.topic){const el=$('alm-'+a.topic);if(el)el.scrollIntoView({block:'center'});}}
function closeAlmanac(){const back=G.alm&&G.alm.back;if(back==='inv'){G.mode='inv';renderInv();}else closeOv();}
function almKey(e){const k=e.key;const a=G.alm;
  if(k==='Escape'||k==='m'){closeAlmanac();return;}
  if(/^[1-4]$/.test(k)){a.tab=ALM_TABS[+k-1][0];a.topic=null;renderAlmanac();return;}
  if(k==='Tab'){e.preventDefault();const i=ALM_TABS.findIndex(t=>t[0]===a.tab);a.tab=ALM_TABS[(i+1)%4][0];a.topic=null;renderAlmanac();return;}
  if(k==='ArrowDown'||k==='ArrowUp'){const bx=ov.querySelector('.scrl');if(bx)bx.scrollBy(0,k==='ArrowDown'?80:-80);}}
