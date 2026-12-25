// Map tile types (walls, floors, doors, campfires, traps...).
// ================= TILES =================
const T={WALL:0,FLOOR:1,DOOR:2,ODOOR:3,STAIRS:4,WATER:5,LAVA:6,SHRINE:7,FOUNT:8,CHEST:9,RUBBLE:10,CAMP:11};
const TCH=['#','.','+',"'",'>','~','~','_','{','¤',',','Ψ'];
const WALKABLE=[0,1,1,1,1,1,1,1,1,0,1,0];
const OPAQUE=[1,0,1,0,0,0,0,0,0,0,0,0];
const CAMP_FUEL=2,HEAL_CAP=.5; // rests per campfire; natural healing stops at this share of max HP
const THEMES=[
  {n:'Upper Caves',wall:'#9a7f5c',floor:'#8a7a62',door:'#c8954e'},
  {n:'Forgotten Crypts',wall:'#8a91a3',floor:'#767c8c',door:'#aab0c0'},
  {n:'Molten Halls',wall:'#a8563f',floor:'#94625a',door:'#d0823e'},
  {n:"The Wyrm's Throne",wall:'#8a64b8',floor:'#7a6a98',door:'#b08ae0'}
];
const theme=d=>d>=15?THEMES[3]:d>=10?THEMES[2]:d>=5?THEMES[1]:THEMES[0];
