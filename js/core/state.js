// Global game state (G = run, L = current floor).
// ================= GAME STATE =================
let G=null, L=null, P=null;
let UID=1;
const DIRS8=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];

function newLevel(w,h){return {w,h,t:new Uint8Array(w*h),seen:new Uint8Array(w*h),vis:new Uint8Array(w*h),items:[],mons:[],traps:new Map(),feat:new Map(),dmap:null};}
const inb=(x,y)=>x>=0&&y>=0&&x<L.w&&y<L.h;
const I=(x,y)=>y*L.w+x;
const tile=(x,y)=>inb(x,y)?L.t[I(x,y)]:T.WALL;
const walk=(x,y)=>WALKABLE[tile(x,y)]===1;
const dist=(a,b,c,d)=>Math.max(Math.abs(a-c),Math.abs(b-d));
function monAt(x,y){for(const m of L.mons)if(m.x===x&&m.y===y&&m.hp>0)return m;return null;}
function actorAt(x,y){if(P.x===x&&P.y===y)return P;return monAt(x,y);}
function freeAt(x,y){return walk(x,y)&&!actorAt(x,y)&&tile(x,y)!==T.LAVA;}
