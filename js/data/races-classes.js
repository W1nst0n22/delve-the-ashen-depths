// Race and class definitions.
// ================= DATA: RACES & CLASSES =================
const RACES={
  human:{name:'Human',str:0,dex:0,int:0,con:0,traits:{xp:15},extraPerk:1,desc:'Adaptable. +15% XP and one extra perk to choose from on every level up.'},
  elf:{name:'Elf',str:-1,dex:2,int:2,con:-2,traits:{sight:2,maxmp:10,rCold:25},desc:'Keen and arcane. +2 sight radius, +10 MP, resists cold.'},
  dwarf:{name:'Dwarf',str:1,dex:-1,int:0,con:3,traits:{rPois:100,armor:3,gold:30},desc:'Stout. Immune to poison, +3 armor, +30% gold found.'},
  orc:{name:'Orc',str:3,dex:0,int:-2,con:1,traits:{dmgPct:10,regen:4},desc:'Brutal. +10% damage and rapid natural healing.'},
  halfling:{name:'Halfling',str:-2,dex:3,int:0,con:-1,traits:{eva:8,mf:30,stealth:1},desc:'Lucky and quiet. +8 evasion, +30% magic find, monsters wake slower.'},
  gnome:{name:'Gnome',str:-2,dex:1,int:3,con:-1,traits:{spell:10},gnome:1,desc:'Tinkerer. Identifies potions and scrolls on pickup; wands get +3 charges.'},
  demonkin:{name:'Demonkin',str:1,dex:0,int:1,con:0,traits:{rFire:100,onFire:2},desc:'Infernal blood. Immune to fire, and every hit sears for bonus fire damage.'}
};
const CLASSES={
  warrior:{name:'Warrior',str:14,dex:10,int:7,con:14,hp:10,mp:0,abil:['cleave','warcry','secondwind'],spells:[],passive:{hpPct:10},
    gear:['longsword','kite','chain','helm'],items:[['potion','heal',2]],desc:'Heavily armored frontliner. +10% max HP.'},
  rogue:{name:'Rogue',str:10,dex:15,int:10,con:10,hp:2,mp:0,abil:['ambush','smoke','fan'],spells:[],passive:{crit:8,critMult:.5},
    gear:['rapier','leather','cloak'],items:[['thrown','knife',8],['potion','heal',1],['potion','invis',1]],desc:'Deadly criticals and tricks. +8% crit chance, crits hit harder.'},
  mage:{name:'Mage',str:7,dex:10,int:16,con:9,hp:0,mp:10,abil:['missile','fireball','frostnova','blink'],spells:['dart','frostshard'],passive:{mpregenPct:60},
    gear:['staff','robe'],items:[['potion','mana',2],['potion','heal',1]],desc:'Fragile master of spells. Faster mana, 15% lower spell failure.'},
  ranger:{name:'Ranger',str:10,dex:15,int:9,con:11,hp:4,mp:0,abil:['aimed','multishot','snare'],spells:['entangle'],passive:{acc:10,sight:1},
    gear:['shortbow','leather','boots'],items:[['potion','heal',2]],desc:'Archer. Fires a bow at range (F or the Fire button). +10 accuracy, +1 sight.'},
  cleric:{name:'Cleric',str:12,dex:9,int:13,con:13,hp:6,mp:8,abil:['heal','smite','sanctuary'],spells:['mend'],passive:{regen:3},
    gear:['mace','buckler','studded'],items:[['potion','heal',1],['potion','mana',1]],desc:'Holy warrior. Heals, smites undead, regenerates. Holy spells fail less.'},
  berserker:{name:'Berserker',str:16,dex:11,int:6,con:13,hp:8,mp:0,abil:['rage','leap','execute'],spells:[],passive:{bloodlust:1},
    gear:['woodaxe','hide'],items:[['potion','heal',2]],desc:'Two-handed fury. Heals on every kill.'},
  necromancer:{name:'Necromancer',str:8,dex:9,int:15,con:11,hp:2,mp:8,abil:['raise','drain','bonearmor'],spells:['hex'],passive:{spell:10},
    gear:['staff','robe'],items:[['potion','mana',2],['potion','heal',1]],desc:'Raises skeletal minions that follow you between floors. Shadow spells fail less.'}
};
