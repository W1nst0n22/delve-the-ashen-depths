// Message log.
// ================= MESSAGES =================
let TOUCH=false;
const TOUCHTXT=[['(G to pick up)','(tap Grab)'],['Press > to descend.','Tap Stairs to descend.'],['Press > to travel to the stairs.','Tap Stairs to travel there.'],['Press P to pray.','Tap Use to pray.'],['Press P to drink.','Tap Use to drink.'],
  ['Press C to cast','Tap it in the spell list to cast'],['(Tab cycles, arrows move)','(tap a foe, or use Next)'],
  ['Press ? for help. I opens your gear, O auto-explores, G picks up, C casts spells.','Tap the map or use the pad to move. Hold a finger on anything to inspect it. Tap Help for more.']];
function msg(t,c='#d8d4c8'){if(TOUCH)for(const[a,b]of TOUCHTXT)t=t.replace(a,b);G.log.push({t,c,turn:G.turn});if(G.log.length>200)G.log.shift();}
