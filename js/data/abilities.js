// Class ability definitions (what each ability is; the code that runs them is in magic/abilities.js).
// ================= ABILITIES =================
const ABIL={
  cleave:{name:'Cleave',mp:0,cd:5,desc:'Hit every adjacent enemy for 130% damage.'},
  warcry:{name:'War Cry',mp:0,cd:18,desc:'Stun enemies within 3 tiles for 2 turns; +4 armor for 8 turns.'},
  secondwind:{name:'Second Wind',mp:0,cd:35,desc:'Recover 35% of max HP.'},
  ambush:{name:'Ambush',mp:0,cd:8,desc:'Next melee hit (within 6 turns) is a sure x3 critical.'},
  smoke:{name:'Smoke Bomb',mp:0,cd:20,desc:'Turn invisible for 7 turns. Enemies lose you.'},
  fan:{name:'Fan of Knives',mp:0,cd:6,desc:'Slash all enemies within 2 tiles (scales with DEX).'},
  missile:{name:'Magic Missile',mp:3,cd:0,t:{type:'bolt',range:8},desc:'Unerring arcane bolt, 4-8 dmg.'},
  fireball:{name:'Fireball',mp:8,cd:3,t:{type:'ball',range:7,radius:1},desc:'Explodes for 8-14 fire and ignites foes.'},
  frostnova:{name:'Frost Nova',mp:6,cd:6,desc:'Cold blast around you: 5-9 dmg, slows foes (radius 2).'},
  blink:{name:'Blink',mp:5,cd:8,t:{type:'point',range:7},desc:'Teleport to a visible spot.'},
  aimed:{name:'Aimed Shot',mp:0,cd:4,t:{type:'bolt',range:10},desc:'Sure-hit shot for 200% weapon damage.'},
  multishot:{name:'Multishot',mp:0,cd:6,desc:'Shoot up to 3 visible enemies for 90% damage each.'},
  snare:{name:'Snare Shot',mp:0,cd:10,t:{type:'bolt',range:8},desc:'Weapon damage and root the target 5 turns.'},
  heal:{name:'Heal',mp:7,cd:4,desc:'Restore 35% max HP and cure poison.'},
  smite:{name:'Smite',mp:4,cd:1,t:{type:'bolt',range:7},desc:'Holy bolt 7-12. Undead and demons are weak to holy.'},
  sanctuary:{name:'Sanctuary',mp:8,cd:20,desc:'+8 armor and +8 evasion for 12 turns.'},
  rage:{name:'Rage',mp:0,cd:25,desc:'+50% damage, +25 speed, -5 armor for 10 turns.'},
  leap:{name:'Leap',mp:0,cd:9,t:{type:'point',range:4},desc:'Leap to a spot and strike all adjacent foes.'},
  execute:{name:'Execute',mp:0,cd:6,t:{type:'bolt',range:1},desc:'Adjacent strike: 250% vs foes under 40% HP, else 120%.'},
  raise:{name:'Raise Dead',mp:10,cd:6,desc:'Raise a skeletal warrior ally (max 3). Scales with level.'},
  drain:{name:'Drain Life',mp:5,cd:1,t:{type:'bolt',range:7},desc:'Drain 5-10 life from a foe, healing you.'},
  bonearmor:{name:'Bone Armor',mp:8,cd:18,desc:'A bone shield absorbs 10 + INT x1.5 damage.'}
};
