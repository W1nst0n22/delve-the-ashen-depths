// Weapon, armor, potion, scroll, wand, tome and trinket definitions.
// ================= ITEMS =================
const WEAPONS={
  dagger:['Dagger',2,4,10,10,1,{finesse:1}], shortsword:['Short Sword',3,6,5,5,1,{finesse:1}], club:['Club',2,6,0,0,1,{}],
  woodaxe:["Woodcutter's Axe",4,9,0,5,1,{twoH:1}], handaxe:['Hand Axe',3,7,0,5,2,{}], mace:['Mace',3,7,0,0,1,{}],
  rapier:['Rapier',3,7,10,10,2,{finesse:1}], longsword:['Long Sword',4,8,5,5,2,{}], spear:['Spear',5,10,5,0,3,{twoH:1}],
  flail:['Flail',5,10,-5,5,4,{}], scimitar:['Scimitar',4,10,5,10,5,{finesse:1}], battleaxe:['Battle Axe',6,12,0,5,5,{}],
  warhammer:['Warhammer',8,16,-10,5,6,{twoH:1}], greataxe:['Great Axe',9,18,-5,10,7,{twoH:1}], greatsword:['Greatsword',10,17,0,5,8,{twoH:1}],
  katana:['Katana',7,13,10,15,9,{finesse:1}], morningstar:['Morningstar',8,15,0,5,9,{}], scythe:['War Scythe',12,22,-5,15,11,{twoH:1}],
  runeblade:['Runeblade',10,18,10,10,12,{}],
  staff:['Quarterstaff',2,6,5,0,1,{twoH:1,spell:10}], runestaff:['Runed Staff',4,9,5,0,5,{twoH:1,spell:25}], archstaff:['Archmage Staff',6,12,5,0,10,{twoH:1,spell:45}],
  shortbow:['Short Bow',3,7,5,5,1,{twoH:1,ranged:7}], longbow:['Long Bow',5,11,5,5,5,{twoH:1,ranged:9}],
  crossbow:['Heavy Crossbow',8,15,10,10,8,{twoH:1,ranged:8}], warbow:['Elven Warbow',9,17,15,15,11,{twoH:1,ranged:10}]
};
const ARMORS={ // name, slot, armor, eva, lvl, mods
  robe:['Robe','body',1,0,1,{maxmp:5,spell:5}], leather:['Leather Armor','body',3,0,1,{}], studded:['Studded Leather','body',5,-2,2,{}],
  hide:['Hide Armor','body',6,-3,2,{}], chain:['Chain Mail','body',8,-5,3,{}], scale:['Scale Mail','body',10,-7,5,{}],
  plate:['Plate Armor','body',14,-12,7,{}], mithril:['Mithril Shirt','body',11,0,9,{}], dragonmail:['Dragonscale Mail','body',17,-4,12,{rFire:25}],
  magerobe:['Archmage Robe','body',4,0,8,{maxmp:15,spell:20}],
  cap:['Leather Cap','head',1,0,1,{}], helm:['Iron Helm','head',3,-1,2,{}], greathelm:['Great Helm','head',5,-3,6,{}], circlet:['Circlet','head',0,0,4,{maxmp:10,spell:10}], hood:['Shadow Hood','head',1,3,5,{}],
  gloves:['Gloves','hands',1,0,1,{}], gauntlets:['Gauntlets','hands',3,-2,4,{}], bracers:['Bracers','hands',2,0,3,{acc:5}],
  boots:['Boots','feet',1,0,1,{}], greaves:['Greaves','feet',3,-2,4,{}], slippers:['Soft Shoes','feet',0,4,3,{}],
  cloak:['Cloak','cloak',1,2,1,{}], scloak:['Shadow Cloak','cloak',1,6,6,{}],
  buckler:['Buckler','offhand',2,1,1,{}], kite:['Kite Shield','offhand',4,-2,2,{}], tower:['Tower Shield','offhand',7,-6,7,{}],
  orb:['Crystal Orb','offhand',0,0,3,{spell:15,maxmp:10}], tome:['Grimoire','offhand',0,0,6,{spell:10,mpregen:3}]
};
const JEWELS={ring:['Ring','ring'],amulet:['Amulet','amulet']};
// affixes: [prefix?, name, stat, min, max, allowed]
const AFFIX=[
  [1,'Keen','crit',3,8,'W'],[1,'Sharp','dmgPct',10,25,'W'],[1,'Accurate','acc',5,15,'WJ'],
  [1,'Flaming','onFire',2,4,'W'],[1,'Frozen','onCold',2,4,'W'],[1,'Venomous','onPoison',1,3,'W'],[1,'Shocking','onShock',2,5,'W'],
  [1,'Vampiric','lifesteal',3,7,'WJ'],[1,'Sturdy','armor',2,5,'AJ'],[1,'Spiked','thorns',2,5,'A'],[1,'Nimble','eva',3,8,'AJ'],
  [1,'Arcane','spell',8,18,'WAJ'],[1,'Healthy','maxhp',6,18,'AJ'],[1,'Mystic','maxmp',5,14,'AJ'],
  [0,'of the Ox','str',1,3,'WAJ'],[0,'of the Fox','dex',1,3,'WAJ'],[0,'of the Owl','int',1,3,'WAJ'],[0,'of the Bear','con',1,3,'WAJ'],
  [0,'of Haste','speed',5,12,'FJC'],[0,'of Regeneration','regen',2,4,'AJ'],[0,'of Sorcery','mpregen',2,4,'AJW'],
  [0,'of Fire Warding','rFire',15,35,'AJ'],[0,'of Frost Warding','rCold',15,35,'AJ'],[0,'of Antivenom','rPois',20,40,'AJ'],
  [0,'of Greed','gold',20,50,'AJ'],[0,'of Fortune','mf',15,35,'J'],[0,'of Sight','sight',1,2,'HJ'],[0,'of Learning','xp',5,12,'JH'],
  [0,'of Slaying','dmgPct',8,20,'WJ'],[0,'of the Leech','lifesteal',2,5,'W']
];
const UNIQUES=[
  {name:'Soulreaver',base:'longsword',lvl:4,mods:{lifesteal:15,dmgPct:25,str:2},lore:'It drinks the life of the slain.'},
  {name:'Vorpal Edge',base:'katana',lvl:8,mods:{crit:15,critMult:1.5,dex:2},lore:'Snicker-snack.'},
  {name:'Stormcaller',base:'warhammer',lvl:6,mods:{onShock:9,str:3,speed:5},lore:'Thunder follows every swing.'},
  {name:'Emberstring',base:'longbow',lvl:5,mods:{onFire:7,dex:3,acc:10},lore:'Arrows leave smoke trails.'},
  {name:'Fang of the Spider Queen',base:'dagger',lvl:2,mods:{onPoison:5,crit:10,dex:2},lore:'Still wet with venom.'},
  {name:'Worldbreaker',base:'greataxe',lvl:10,mods:{dmgPct:40,str:4,thorns:5},lore:'Forged to split mountains.'},
  {name:'Staff of Ages',base:'archstaff',lvl:10,mods:{spell:40,mpregen:5,int:4},lore:'Older than the Depths themselves.'},
  {name:'Thornmail',base:'chain',lvl:5,mods:{thorns:12,armor:5,con:2},lore:'Hurts to wear. Hurts more to hit.'},
  {name:'Boots of the Wind',base:'boots',lvl:4,mods:{speed:25,eva:8},lore:'Your feet barely touch stone.'},
  {name:'Crown of the Archmage',base:'circlet',lvl:7,mods:{int:4,spell:30,maxmp:25},lore:'Heavy with old secrets.'},
  {name:'Aegis of Dawn',base:'kite',lvl:6,mods:{armor:8,rFire:30,rCold:30,maxhp:20},lore:'Warm to the touch.'},
  {name:'Phoenix Band',base:'ring',lvl:6,mods:{revive:1,rFire:50},lore:'Rise once from death (consumed).'},
  {name:'Eye of the Deep',base:'amulet',lvl:3,mods:{sight:3,mf:50,xp:20},lore:'It blinks when you are not looking.'},
  {name:'Gravecloak',base:'cloak',lvl:5,mods:{eva:12,regen:5,rCold:30},lore:'Woven from burial shrouds.'},
  {name:'Heartseeker',base:'warbow',lvl:11,mods:{crit:20,critMult:1,acc:20},lore:'It never misses what it wants.'},
  {name:'Band of Titans',base:'ring',lvl:9,mods:{str:4,con:4,maxhp:30},lore:'Sized for a giant, yet it fits.'}
];
const POTIONS={heal:['Healing',30,1,40],xheal:['Extra Healing',12,4,90],mana:['Mana',18,1,40],haste:['Haste',8,2,60],invis:['Invisibility',6,2,60],
  might:['Giant Strength',8,2,60],regen:['Regeneration',8,1,50],resist:['Resistance',6,3,60],gain:['Potential',3,3,200],xp:['Experience',2,4,250],
  poison:['Poison',8,1,5],confuse:['Confusion',6,1,5],clair:['Clairvoyance',5,2,60]};
const SCROLLS={tele:['Teleportation',12,1,40],map:['Magic Mapping',10,1,50],enchw:['Enchant Weapon',8,1,90],encha:['Enchant Armor',8,1,90],
  fire:['Immolation',6,2,60],fear:['Terror',6,2,60],summon:['Summoning',5,1,5],bless:['Blessing',6,1,50],ident:['Identify',8,1,40],thunder:['Thunder',5,4,100]};
const WANDS={fire:['Fire',1],frost:['Frost',1],light:['Lightning',3],slow:['Slowness',1],tele:['Teleport Other',3],drain:['Draining',5]};
const THROWN={dart:['Dart',2,4,1,[6,12]],knife:['Throwing Knife',3,6,2,[4,8]],javelin:['Javelin',6,11,5,[3,5]],bomb:['Bomb',10,18,3,[1,3]]};
const RAR=[{n:'Common',c:'#cfcfcf'},{n:'Magic',c:'#5b9cff'},{n:'Rare',c:'#ffe04a'},{n:'Epic',c:'#c26bff'},{n:'Legendary',c:'#ff8a1f'}];
const POTCOL=[['crimson','#e04040'],['azure','#3b9bff'],['emerald','#33cc66'],['amber','#ffb733'],['violet','#a066ff'],['murky','#888877'],['silver','#ccccdd'],['golden','#eedd44'],['inky','#5566aa'],['rose','#ff88aa'],['teal','#33cccc'],['smoky','#999999'],['orange','#ff9933'],['milky','#eeeeee']];
const SYL=['ZEL','GO','MER','FOO','BAR','XIX','KLAA','TU','NIX','ORB','VEX','QUA','LUM','DRA','SHA','POK','YEL','MIR','AZO','THU'];
const RN1=['Grim','Dread','Storm','Soul','Bone','Blood','Doom','Shadow','Ember','Frost','Rune','Wraith','Iron','Gloom','Star','Raven'];
const RN2=['Fang','Bite','Song','Ward','Mark','Edge','Shroud','Coil','Grasp','Veil','Heart','Thorn','Crest','Brand','Call','Spire'];
