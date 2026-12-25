// Level-up perk definitions.
// ================= PERKS =================
const PERKS={
  tough:{name:'Toughness',desc:'+20 max HP',mods:{maxhp:20}},
  brawn:{name:'Brawn',desc:'+2 STR',mods:{str:2}},
  agile:{name:'Agility',desc:'+2 DEX',mods:{dex:2}},
  brains:{name:'Insight',desc:'+2 INT',mods:{int:2}},
  vigor:{name:'Vigor',desc:'+2 CON',mods:{con:2}},
  precise:{name:'Precision',desc:'+10 accuracy, +5% crit',mods:{acc:10,crit:5}},
  evasive:{name:'Evasion',desc:'+8 evasion',mods:{eva:8}},
  hide:{name:'Thick Hide',desc:'+4 armor',mods:{armor:4}},
  vamp:{name:'Vampirism',desc:'+6% lifesteal on hits',mods:{lifesteal:6}},
  regen:{name:'Troll Blood',desc:'Much faster HP regeneration',mods:{regen:5}},
  flow:{name:'Arcane Flow',desc:'+15 max MP, faster MP regen',mods:{maxmp:15,mpregen:3}},
  greed:{name:'Treasure Hunter',desc:'+50% gold, +40% magic find',mods:{gold:50,mf:40}},
  eyes:{name:'Keen Eyes',desc:'+2 sight, see invisible, spot traps',mods:{sight:2,seeInv:1},once:1},
  swift:{name:'Fleet Foot',desc:'+12 speed',mods:{speed:12}},
  exec:{name:'Executioner',desc:'+60% damage vs foes under 30% HP',mods:{execute:1},once:1},
  thorns:{name:'Barbed Skin',desc:'Reflect 5 damage to melee attackers',mods:{thorns:5}},
  mastery:{name:'Spell Mastery',desc:'+25% spell power',mods:{spell:25}},
  brutal:{name:'Brutality',desc:'+15% damage',mods:{dmgPct:15}},
  deadly:{name:'Deadly Strikes',desc:'Critical hits deal +75% more',mods:{critMult:.75}},
  butcher:{name:'Bloodthirst',desc:'Heal 4 + level on every kill',mods:{bloodlust:1},once:1},
  warded:{name:'Warded',desc:'+25% fire, cold and poison resist',mods:{rFire:25,rCold:25,rPois:25}},
  quick:{name:'Quick Recovery',desc:'Ability cooldowns 25% shorter',mods:{cdr:25},once:1},
  scholar:{name:'Scholar',desc:'+20% XP',mods:{xp:20}}
};
