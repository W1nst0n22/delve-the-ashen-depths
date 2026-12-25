// Monster, elite and boss definitions, including damage-type resistances.
// ================= MONSTERS =================
const MON={};
function M(key,name,ch,c,f0,f1,hp,d0,d1,acc,eva,arm,spd,xp,w,f={}){MON[key]={key,name,ch,c,f0,f1,hp,dmg:[d0,d1],acc,eva,arm,spd,xp,w,f};}
M('rat','giant rat','r','#b08a60',1,4,5,1,3,70,10,0,100,3,10,{pack:[2,4]});
M('bat','cave bat','b','#a08070',1,5,4,1,2,75,30,0,160,3,8,{erratic:1});
M('kobold','kobold','k','#c8843a',1,5,8,1,4,70,8,1,100,5,10);
M('jackal','jackal','d','#c8a860',1,4,6,1,3,72,15,0,130,4,7,{pack:[3,5]});
M('goblin','goblin','g','#66cc44',1,6,10,2,5,72,8,2,100,7,10,{pack:[1,3]});
M('slime','green slime','j','#44ee44',1,6,14,2,4,65,0,0,70,6,6,{split:1});
M('mold','yellow mold','F','#cccc44',1,8,12,1,3,80,0,0,100,4,4,{stationary:1,poison:.5});
M('centipede','giant centipede','c','#cc6644',2,6,9,1,4,72,12,1,110,7,6,{poison:.3});
M('garcher','goblin archer','g','#99ee66',2,7,8,1,3,70,10,1,100,8,6,{ranged:{d:[2,5],r:6,n:'arrow',ch:.6}});
M('kshaman','kobold shaman','k','#ee66ee',2,7,9,1,3,70,10,0,100,10,4,{ranged:{d:[2,6],r:6,n:'spark',e:'shock',ch:.5},healer:1});
M('spider','cave spider','s','#9a9a9a',2,7,10,2,4,75,15,1,120,8,6,{poison:.25});
M('bandit','bandit','p','#bb9977',2,7,15,3,6,74,10,2,100,10,5);
M('beetle','fire beetle','a','#ff8844',3,10,14,3,6,72,5,5,100,12,5,{explode:{d:[5,10],e:'fire'},res:{fire:100}});
M('thief','cutpurse','p','#aaaaff',3,9,14,2,5,78,22,1,120,12,3,{steal:1});
M('skeleton','skeleton','z','#eeeeee',3,9,16,3,6,72,8,3,100,12,7,{undead:1,res:{poison:100}});
M('zombie','zombie','Z','#88aa66',3,9,26,3,7,65,0,1,70,12,6,{undead:1,res:{poison:100}});
M('orc','orc','o','#55aa33',4,10,22,4,8,74,8,3,100,15,9,{pack:[1,3]});
M('oarcher','orc archer','o','#88cc55',4,11,16,2,5,72,10,2,100,15,5,{ranged:{d:[3,8],r:7,n:'arrow',ch:.6}});
M('imp','imp','i','#ff6633',4,11,12,2,4,78,25,1,130,16,5,{ranged:{d:[3,7],r:6,n:'firebolt',e:'fire',ch:.5},blink:.3,res:{fire:100}});
M('wolf','dire wolf','C','#aaaaaa',5,11,20,3,7,76,15,2,140,16,6,{pack:[2,4]});
M('gspider','giant spider','S','#aa66aa',5,12,28,4,8,76,15,3,110,22,5,{poison:.35,ranged:{d:[1,2],r:5,n:'web',e:'root',ch:.3}});
M('ghoul','ghoul','Z','#aa88cc',5,12,26,3,7,75,10,2,110,22,5,{paralyze:.2,undead:1,res:{poison:100}});
M('hobgob','hobgoblin','h','#dd9933',5,12,30,5,9,76,10,4,100,22,6,{pack:[1,2]});
M('cultist','cultist','p','#cc3333',5,13,20,3,6,74,12,2,100,22,4,{ranged:{d:[4,9],r:7,n:'shadow bolt',ch:.5},summon:{k:'imp',n:1,ch:.12,cd:12}});
M('harpy','harpy','H','#ddcc88',6,13,22,4,8,78,30,2,150,30,5,{erratic:1});
M('sarcher','skeleton archer','z','#ddddbb',6,14,20,3,6,76,10,3,100,30,4,{ranged:{d:[4,9],r:7,n:'arrow',ch:.6},undead:1,res:{poison:100}});
M('mimic','mimic','m','#ffcc44',6,15,45,7,14,80,5,6,100,50,3,{mimic:1});
M('ooze','acid ooze','j','#aadd22',7,14,35,5,9,70,0,2,80,40,3,{split:1,res:{poison:100}});
M('troll','troll','T','#66aa44',7,15,55,7,13,74,8,4,100,45,6,{regen:3});
M('ogre','ogre','O','#cc9966',7,15,60,9,16,66,5,4,90,50,6);
M('wraith','wraith','W','#9999ff',7,15,35,5,10,80,30,2,110,45,5,{drain:40,undead:1,res:{poison:100,cold:50}});
M('gargoyle','gargoyle','X','#99aaaa',7,15,40,6,11,76,10,12,110,45,4,{res:{poison:100}});
M('delf','dark elf','e','#bb77ff',7,15,30,4,8,82,30,3,110,40,5,{pack:[1,3],ranged:{d:[4,9],r:8,n:'poisoned bolt',e:'poison',ch:.5}});
M('felem','fire elemental','E','#ff5500',8,15,45,6,12,76,15,4,110,55,4,{burn:.5,res:{fire:100,poison:100}});
M('ielem','frost elemental','E','#66ccff',8,15,45,5,10,76,10,6,100,55,4,{freeze:.5,res:{cold:100,poison:100}});
M('basilisk','basilisk','R','#77cc77',8,15,50,6,12,74,8,6,90,60,3,{ranged:{d:[1,3],r:6,n:'petrifying gaze',e:'stun',ch:.3}});
M('minotaur','minotaur','M','#aa6633',9,15,80,10,18,76,10,6,100,80,4,{charge:1});
M('vampire','vampire','V','#dd2222',9,15,60,7,13,82,25,5,110,90,3,{drain:50,blink:.25,undead:1,summon:{k:'bat',n:2,ch:.15,cd:10},res:{poison:100}});
M('shadow','shadow','W','#777788',9,15,30,6,12,82,40,0,110,60,3,{invis:1,drain:30,undead:1,res:{poison:100,cold:100}});
M('scorpion','giant scorpion','x','#ddaa55',9,15,55,7,12,76,10,8,110,70,4,{poison:.45});
M('naga','naga','N','#44cc99',10,15,70,8,14,78,15,6,100,85,3,{poison:.3,ranged:{d:[5,10],r:6,n:'venom spit',e:'poison',ch:.4}});
M('gazer','gazer','e','#ff99ff',10,15,45,3,6,80,10,2,80,90,3,{ranged:{d:[7,13],r:7,n:'eye ray',e:'random',ch:.7}});
M('wyvern','wyvern','w','#66aa66',10,15,70,8,14,78,20,5,130,90,3,{poison:.35});
M('golem','iron golem','G','#bbbbaa',10,15,110,10,18,72,0,16,80,100,3,{res:{poison:100,fire:50,cold:50}});
M('dknight','death knight','K','#8888aa',11,15,90,11,19,82,10,13,100,120,3,{undead:1,res:{poison:100,cold:50}});
M('demon','pit fiend','&','#ff2222',11,15,85,10,18,80,15,8,110,120,3,{burn:.4,ranged:{d:[8,15],r:7,n:'hellfire',e:'fire',ch:.4},res:{fire:100}});
M('hydra','hydra','Y','#44aa44',12,15,120,6,10,76,5,6,100,150,2,{multi:3,regen:2});
M('dragon','young dragon','D','#44ff44',12,15,140,12,20,80,10,10,100,200,2,{breath:{d:[18,30],e:'fire'},res:{fire:100}});
M('goblinking','Grukk the Goblin King','G','#ffff44',0,0,150,6,12,80,12,5,100,350,0,{boss:1,summon:{k:'goblin',n:2,ch:.25,cd:6}});
M('lich','Malthus the Lich','L','#cc66ff',0,0,260,8,14,85,15,8,100,800,0,{boss:1,undead:1,ranged:{d:[10,18],r:8,n:'necrotic bolt',e:'cold',ch:.5},summon:{k:'skeleton',n:2,ch:.2,cd:7},blink:.15,res:{poison:100,cold:100}});
M('wyrm','Vorgath the Ashen Wyrm','D','#ff4400',0,0,460,14,24,88,10,14,100,3000,0,{boss:1,breath:{d:[22,36],e:'fire'},summon:{k:'felem',n:1,ch:.12,cd:10},res:{fire:100}});
M('skelly','skeletal warrior','z','#99ccff',0,0,20,3,6,78,8,3,100,0,0,{undead:1,res:{poison:100}});
M('shop','merchant','@','#ffdd66',0,0,999,20,40,99,99,99,100,0,0);
const BOSSES={5:'goblinking',10:'lich',15:'wyrm'};
// Damage types. Monster res: positive = resists that %, negative = weak (takes extra).
const DTYPE={dagger:'pierce',shortsword:'slash',club:'blunt',woodaxe:'slash',handaxe:'slash',mace:'blunt',rapier:'pierce',longsword:'slash',spear:'pierce',
  flail:'blunt',scimitar:'slash',battleaxe:'slash',warhammer:'blunt',greataxe:'slash',greatsword:'slash',katana:'slash',morningstar:'blunt',scythe:'slash',
  runeblade:'slash',staff:'blunt',runestaff:'blunt',archstaff:'blunt',shortbow:'pierce',longbow:'pierce',crossbow:'pierce',warbow:'pierce'};
const DCOL={slash:'#e8e8e8',pierce:'#d8d0a0',blunt:'#c8a880',fire:'#ff7a3a',cold:'#7fd0ff',shock:'#ffee55',poison:'#7fe07f',holy:'#fff3b0',arcane:'#d08cff'};
const VULN={
  rat:{slash:-30},bat:{pierce:-50},jackal:{slash:-30},kobold:{pierce:-25},goblin:{slash:-20},garcher:{slash:-20},kshaman:{pierce:-30},
  slime:{blunt:60,slash:-40,shock:-50,fire:-30},mold:{fire:-75,blunt:40,pierce:40},centipede:{blunt:-40},spider:{blunt:-40,fire:-40},
  bandit:{pierce:-20},beetle:{blunt:-50,slash:40,pierce:25,cold:-50},thief:{slash:-20},
  skeleton:{blunt:-60,pierce:60,slash:25},sarcher:{blunt:-60,pierce:60,slash:25},zombie:{slash:-40,fire:-50},ghoul:{fire:-40,slash:-20},
  orc:{pierce:-20},oarcher:{slash:-20},imp:{cold:-60,pierce:-30},wolf:{slash:-30,fire:-30},gspider:{blunt:-40,fire:-50},hobgob:{blunt:-25},
  cultist:{pierce:-30},harpy:{pierce:-60},mimic:{blunt:-40,fire:-50,pierce:30},ooze:{blunt:60,slash:-40,cold:-50,shock:-50},
  troll:{fire:-75,slash:-25},ogre:{pierce:-35},wraith:{slash:50,pierce:60,blunt:50,fire:-50,arcane:-50},gargoyle:{blunt:-60,slash:50,pierce:60,shock:-30},
  delf:{slash:-25},felem:{cold:-75,slash:40,pierce:60,blunt:20},ielem:{fire:-75,blunt:-40,pierce:50},basilisk:{pierce:-30,cold:-40},
  minotaur:{pierce:-35},vampire:{fire:-50,pierce:-40},shadow:{slash:60,pierce:60,blunt:60,arcane:-50},scorpion:{blunt:-50,slash:30,cold:-40},
  naga:{slash:-30,cold:-40},gazer:{pierce:-60,arcane:30},wyvern:{pierce:-40,cold:-50},golem:{shock:-60,blunt:-30,slash:50,pierce:70},
  dknight:{blunt:-40,pierce:40,slash:20},demon:{holy:-75,cold:-50},hydra:{fire:-60,slash:-30},dragon:{cold:-60,pierce:-20},
  goblinking:{pierce:-25},lich:{blunt:-40,fire:-40},wyrm:{cold:-50,pierce:-25}
};
const SCHOOL={fire:['Fire','#ff7a3a','fire'],frost:['Frost','#7fd0ff','cold'],storm:['Storm','#ffee55','shock'],holy:['Holy','#fff3b0','holy'],
  arcane:['Arcane','#d08cff','arcane'],nature:['Nature','#7fe07f','poison'],shadow:['Shadow','#b07aff',null]};
const SPELLS={
  dart:{name:'Arcane Dart',school:'arcane',lvl:1,mp:3,t:{type:'bolt',range:8},desc:'Arcane bolt, 4-7 damage.'},
  firebolt:{name:'Firebolt',school:'fire',lvl:1,mp:4,t:{type:'bolt',range:7},desc:'6-10 fire; may set the target ablaze.'},
  frostshard:{name:'Frost Shard',school:'frost',lvl:1,mp:4,t:{type:'bolt',range:7},desc:'5-9 cold and slows for 3 turns.'},
  spark:{name:'Spark',school:'storm',lvl:1,mp:3,t:{type:'bolt',range:6},desc:'4-10 lightning.'},
  mend:{name:'Mend',school:'holy',lvl:1,mp:5,desc:'Heal 20% of max HP.'},
  hex:{name:'Hex',school:'shadow',lvl:1,mp:4,t:{type:'bolt',range:7},desc:'Target deals 40% less damage and loses 5 armor for 10 turns.'},
  phase:{name:'Phase Door',school:'arcane',lvl:2,mp:5,desc:'Teleport to a random spot within 8 tiles.'},
  holylight:{name:'Holy Light',school:'holy',lvl:2,mp:6,t:{type:'bolt',range:7},desc:'8-13 holy. Undead and demons take far more.'},
  entangle:{name:'Entangle',school:'nature',lvl:2,mp:5,t:{type:'bolt',range:7},desc:'Roots the target in place for 5 turns.'},
  frostarmor:{name:'Frost Armor',school:'frost',lvl:2,mp:7,desc:'+6 armor and +50% cold resist for 20 turns.'},
  flamewave:{name:'Flame Wave',school:'fire',lvl:3,mp:10,desc:'8-13 fire to every enemy within 2 tiles, sets them burning.'},
  chain:{name:'Chain Lightning',school:'storm',lvl:3,mp:10,t:{type:'bolt',range:8},desc:'8-14 lightning that jumps to up to 3 more foes.'},
  venom:{name:'Venom Cloud',school:'nature',lvl:3,mp:9,t:{type:'ball',range:7,radius:1},desc:'Poison burst: 3-6 now plus heavy poison over 6 turns.'},
  terror:{name:'Terror',school:'shadow',lvl:3,mp:9,desc:'Enemies within 6 flee for 8 turns (bosses resist).'},
  ward:{name:'Mana Shield',school:'arcane',lvl:3,mp:10,desc:'A shield absorbs (10 + INT) x spell power damage for 30 turns.'},
  regrowth:{name:'Regrowth',school:'nature',lvl:3,mp:8,desc:'Rapid regeneration for 20 turns; cures poison.'},
  thunder:{name:'Thunderclap',school:'storm',lvl:4,mp:14,desc:'10-16 lightning to enemies within 2, stuns them 1 turn.'},
  siphon:{name:'Soul Siphon',school:'shadow',lvl:4,mp:10,t:{type:'bolt',range:7},desc:'10-16 damage; you heal for all of it.'},
  haste:{name:'Haste',school:'arcane',lvl:4,mp:12,desc:'You are hasted for 12 turns.'},
  purify:{name:'Purify',school:'holy',lvl:4,mp:10,desc:'Cures every ailment and heals 25% of max HP.'},
  blizzard:{name:'Blizzard',school:'frost',lvl:5,mp:18,desc:'12-18 cold to every visible enemy within 6, slows them.'},
  meteor:{name:'Meteor',school:'fire',lvl:5,mp:20,t:{type:'ball',range:8,radius:2},desc:'18-28 fire in a wide blast. It can hit you too.'},
  wrath:{name:'Divine Wrath',school:'holy',lvl:5,mp:18,desc:'12-20 holy to every visible enemy.'}
};
const MAXD=15;
const ELITE=[
  ['Mighty',m=>{m.dmg=m.dmg.map(v=>Math.ceil(v*1.4));}],
  ['Armored',m=>{m.armor+=6+G.depth;}],
  ['Swift',m=>{m.spd=Math.round(m.spd*1.4);}],
  ['Vampiric',m=>{m.f.drain=(m.f.drain||0)+35;}],
  ['Venomous',m=>{m.f.poison=.5;}],
  ['Blazing',m=>{m.f.burn=.45;m.res.fire=100;}],
  ['Regenerating',m=>{m.f.regen=(m.f.regen||0)+2+Math.floor(G.depth/3);}],
  ['Phasing',m=>{m.f.blink=.35;}],
  ['Frenzied',m=>{m.acc+=15;m.f.multi=Math.max(2,(m.f.multi||1)+1);}]
];
