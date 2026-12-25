// Floor generation: rooms, caves, features, monster placement.
// ================= MAP GENERATION =================
function carveRooms(){
  const rooms=[];const target=R.int(9,14);
  for(let tries=0;tries<400&&rooms.length<target;tries++){
    const w=R.int(4,11),h=R.int(3,7),x=R.int(1,L.w-w-2),y=R.int(1,L.h-h-2);
    if(rooms.some(r=>x<r.x+r.w+2&&x+w+2>r.x&&y<r.y+r.h+2&&y+h+2>r.y))continue;
    rooms.push({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1)});
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)L.t[I(i,j)]=T.FLOOR;
  }
  const corr=(a,b)=>{let x=a.cx,y=a.cy;const horizFirst=R.ch(.5);
    const stepX=()=>{while(x!==b.cx){x+=Math.sign(b.cx-x);if(L.t[I(x,y)]===T.WALL)L.t[I(x,y)]=T.FLOOR;}};
    const stepY=()=>{while(y!==b.cy){y+=Math.sign(b.cy-y);if(L.t[I(x,y)]===T.WALL)L.t[I(x,y)]=T.FLOOR;}};
    if(horizFirst){stepX();stepY();}else{stepY();stepX();}};
  const order=rooms.slice().sort((a,b)=>a.cx-b.cx);
  for(let i=1;i<order.length;i++)corr(order[i-1],order[i]);
  for(let i=0;i<3;i++)corr(R.pick(rooms),R.pick(rooms));
  // doors
  for(const r of rooms){
    for(let i=r.x-1;i<=r.x+r.w;i++)for(const j of [r.y-1,r.y+r.h])tryDoor(i,j);
    for(let j=r.y;j<r.y+r.h;j++)for(const i of [r.x-1,r.x+r.w])tryDoor(i,j);
  }
  return rooms;
}
function tryDoor(x,y){
  if(!inb(x,y)||L.t[I(x,y)]!==T.FLOOR)return;
  const wl=tile(x-1,y)===T.WALL,wr=tile(x+1,y)===T.WALL,wu=tile(x,y-1)===T.WALL,wd=tile(x,y+1)===T.WALL;
  if(((wl&&wr&&!wu&&!wd)||(wu&&wd&&!wl&&!wr))&&R.ch(.45))L.t[I(x,y)]=R.ch(.8)?T.DOOR:T.ODOOR;
}
function carveCaves(){
  for(let tries=0;tries<10;tries++){
    for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++)L.t[I(x,y)]=(x===0||y===0||x===L.w-1||y===L.h-1||R.ch(.47))?T.WALL:T.FLOOR;
    for(let it=0;it<5;it++){
      const n=new Uint8Array(L.t);
      for(let y=1;y<L.h-1;y++)for(let x=1;x<L.w-1;x++){let c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&L.t[I(x+dx,y+dy)]===T.WALL)c++;n[I(x,y)]=c>=5?T.WALL:(c<=2&&it<2&&R.ch(.3))?T.WALL:T.FLOOR;}
      L.t=n;
    }
    // keep largest region
    const reg=new Int32Array(L.w*L.h).fill(-1);let best=-1,bestN=0,id=0;
    for(let k=0;k<L.t.length;k++){if(L.t[k]!==T.FLOOR||reg[k]>=0)continue;let n=0;const q=[k];reg[k]=id;
      while(q.length){const c=q.pop();n++;const cx=c%L.w,cy=(c/L.w)|0;for(const[dx,dy]of DIRS8.slice(0,4)){const nk=I(cx+dx,cy+dy);if(L.t[nk]===T.FLOOR&&reg[nk]<0){reg[nk]=id;q.push(nk);}}}
      if(n>bestN){bestN=n;best=id;}id++;}
    for(let k=0;k<L.t.length;k++)if(L.t[k]===T.FLOOR&&reg[k]!==best)L.t[k]=T.WALL;
    if(bestN>L.w*L.h*.32)return;
  }
}
function floorCells(){const a=[];for(let y=1;y<L.h-1;y++)for(let x=1;x<L.w-1;x++)if(L.t[I(x,y)]===T.FLOOR)a.push([x,y]);return a;}
function bfs(sx,sy,passFn){const d=new Int32Array(L.w*L.h).fill(-1);const q=[I(sx,sy)];d[q[0]]=0;let h=0;
  while(h<q.length){const c=q[h++];const cx=c%L.w,cy=(c/L.w)|0;for(const[dx,dy]of DIRS8){const nx=cx+dx,ny=cy+dy;if(!inb(nx,ny))continue;const nk=I(nx,ny);if(d[nk]>=0||!passFn(nx,ny))continue;d[nk]=d[c]+1;q.push(nk);}}
  return d;}
function blob(cx,cy,tileType,size){let x=cx,y=cy;for(let i=0;i<size;i++){if(inb(x,y)&&L.t[I(x,y)]===T.FLOOR)L.t[I(x,y)]=tileType;const[dx,dy]=R.pick(DIRS8);x=clamp(x+dx,1,L.w-2);y=clamp(y+dy,1,L.h-2);}}

function genLevel(depth){ // each floor has its own RNG stream from the seed, so layouts don't depend on what you did earlier
  const saved=rs;rs=seedFrom(G.seed+'#floor'+depth);G.genning=true;const px=P?P.x:0,py=P?P.y:0;if(P){P.x=-99;P.y=-99;}
  try{genLevelInner(depth);}finally{G.genning=false;rs=saved;if(P){P.x=px;P.y=py;}}
}
function genLevelInner(depth){
  L=newLevel(80,40);L.depth=depth;
  const caves=depth>2&&R.ch(depth>=10?.45:.35)&&depth!==15;
  let rooms=[];
  if(caves)carveCaves();else rooms=carveRooms();
  L.kind=caves?'caverns':'halls';
  // start + stairs
  let start;
  if(rooms.length){const r=rooms[0];start=[r.cx,r.cy];}else start=R.pick(floorCells());
  // water/lava decor
  const fl0=floorCells();
  const nWater=caves?R.int(1,4):R.int(0,2);
  for(let i=0;i<nWater;i++){const c=R.pick(fl0);blob(c[0],c[1],T.WATER,R.int(6,22));}
  if(depth>=9){const nl=R.int(1,3);for(let i=0;i<nl;i++){const c=R.pick(fl0);if(dist(c[0],c[1],start[0],start[1])>6)blob(c[0],c[1],T.LAVA,R.int(5,14));}}
  for(let i=0;i<40;i++){const c=R.pick(fl0);if(L.t[I(c[0],c[1])]===T.FLOOR)L.t[I(c[0],c[1])]=T.RUBBLE;}
  L.t[I(start[0],start[1])]=T.FLOOR;
  // ensure lava did not cut the level: recompute reachable without lava
  let dm=bfs(start[0],start[1],(x,y)=>walk(x,y)&&tile(x,y)!==T.LAVA);
  for(let k=0;k<L.t.length;k++)if(L.t[k]===T.LAVA){/*fine*/}
  // any unreachable floor becomes reachable by converting lava? simpler: convert unreachable lava neighbours
  for(let k=0;k<L.t.length;k++){if(WALKABLE[L.t[k]]&&L.t[k]!==T.LAVA&&dm[k]<0){ // bridge: turn all lava to rubble
      for(let j=0;j<L.t.length;j++)if(L.t[j]===T.LAVA)L.t[j]=T.RUBBLE;dm=bfs(start[0],start[1],(x,y)=>walk(x,y));break;}}
  // stairs far away
  const cells=[];for(let k=0;k<L.t.length;k++)if(dm[k]>0&&(L.t[k]===T.FLOOR||L.t[k]===T.RUBBLE))cells.push(k);
  cells.sort((a,b)=>dm[b]-dm[a]);
  const sk=cells[R.int(0,Math.max(0,Math.floor(cells.length*.1)))];
  L.stairs=[sk%L.w,(sk/L.w)|0];
  if(depth<MAXD)L.t[sk]=T.STAIRS;
  L.start=start;
  const reach=k=>dm[k]>=0;
  const openSpot=(x,y)=>DIRS8.every(([dx,dy])=>{const t=tile(x+dx,y+dy);return WALKABLE[t]&&t!==T.LAVA&&t!==T.STAIRS;});
  const freeCell=(minD=0,open=false)=>{for(let i=0;i<300;i++){const k=R.pick(cells);const x=k%L.w,y=(k/L.w)|0;
    if((!open||openSpot(x,y))&&(L.t[k]===T.FLOOR||L.t[k]===T.RUBBLE)&&dist(x,y,start[0],start[1])>=minD&&!L.items.some(it=>it.x===x&&it.y===y)&&!monAt(x,y)&&!L.feat.has(k)&&!L.traps.has(k)&&!(x===L.stairs[0]&&y===L.stairs[1]))return[x,y];}return null;};
  L.freeCell=freeCell;
  // features
  if(R.ch(.45)){const c=freeCell(4);if(c){L.t[I(c[0],c[1])]=T.SHRINE;L.feat.set(I(c[0],c[1]),{kind:R.pick(['str','dex','int','con','fortune','heal','dark','dark']),used:0});}}
  if(R.ch(.4)){const c=freeCell(4);if(c){L.t[I(c[0],c[1])]=T.FOUNT;L.feat.set(I(c[0],c[1]),{kind:'fount',uses:R.int(1,3)});}}
  const nChest=R.int(1,2)+(R.ch(.3)?1:0);
  for(let i=0;i<nChest;i++){const c=freeCell(5,true);if(c){L.t[I(c[0],c[1])]=T.CHEST;}}
  // traps
  const nTrap=1+Math.floor(depth/2)+R.int(0,2);
  for(let i=0;i<nTrap;i++){const c=freeCell(4);if(c)L.traps.set(I(c[0],c[1]),{kind:R.pick(['spike','spike','dart','fire','tele','alarm','net']),hidden:true});}
  // items
  const nItems=5+R.int(0,3)+Math.floor(depth/4);
  for(let i=0;i<nItems;i++){const c=freeCell(2);if(c)L.items.push({x:c[0],y:c[1],it:genItem(depth)});}
  const nGold=R.int(3,6);
  for(let i=0;i<nGold;i++){const c=freeCell(2);if(c)L.items.push({x:c[0],y:c[1],it:{type:'gold',qty:R.int(4,12)*(depth+1)}});}
  // treasure room
  if(rooms.length>3&&R.ch(.3)){const r=rooms[R.int(1,rooms.length-2)];for(let i=0;i<R.int(2,4);i++){const x=R.int(r.x,r.x+r.w-1),y=R.int(r.y,r.y+r.h-1);if(L.t[I(x,y)]===T.FLOOR)L.items.push({x,y,it:genItem(depth+2,{mf:80})});}
    for(let i=0;i<2;i++){const x=R.int(r.x,r.x+r.w-1),y=R.int(r.y,r.y+r.h-1);if(L.t[I(x,y)]===T.FLOOR&&!monAt(x,y)){const m=spawnMon(pickMonKey(depth+1),x,y);if(m&&R.ch(.5))makeElite(m);}}}
  // monsters
  const nMon=6+Math.floor(depth*1.3)+R.int(0,3);
  for(let i=0;i<nMon;i++){const c=freeCell(7);if(!c)continue;const key=pickMonKey(R.ch(.08)?depth+2:depth);const def=MON[key];
    const n=def.f.pack?R.int(def.f.pack[0],def.f.pack[1]):1;const elite=R.ch(.04+depth*.018);
    for(let j=0;j<n;j++){let x=c[0],y=c[1];if(j>0){const nb=DIRS8.map(([dx,dy])=>[c[0]+dx,c[1]+dy]).filter(([a,b])=>freeAt(a,b));if(!nb.length)break;[x,y]=R.pick(nb);}
      const m=spawnMon(key,x,y);if(m){m.awake=R.ch(.25);if(elite&&j===0)makeElite(m);}}}
  // mimics disguised as chests
  for(const m of L.mons)if(m.f.mimic){if(!openSpot(m.x,m.y)){const c=freeCell(5,true);if(c){m.x=c[0];m.y=c[1];}}m.disguised=true;m.awake=false;}
  // merchant
  if(depth>=2&&!BOSSES[depth]&&R.ch(.35)){const c=freeCell(3,true);if(c){const m=spawnMon('shop',c[0],c[1]);m.faction='neutral';m.stock=[];for(let i=0;i<6;i++)m.stock.push(genItem(depth+1,{mf:60,noGold:1}));m.stock.push(mkPotion('heal'));}}
  // boss
  if(BOSSES[depth]){const near=DIRS8.map(([dx,dy])=>[L.stairs[0]+dx*2,L.stairs[1]+dy*2]).find(([a,b])=>freeAt(a,b))||freeCell(10)||L.stairs;
    const b=spawnMon(BOSSES[depth],near[0],near[1]);b.awake=false;L.boss=b;L.sealed=depth<MAXD;}
  // campfires: always on floor 1 and near the start of boss floors, usually one elsewhere, sometimes two deep down
  const placeCamp=(near)=>{let c=null;
    if(near){for(let i=0;i<400&&!c;i++){const k=R.pick(cells);const x=k%L.w,y=(k/L.w)|0;const d=dist(x,y,start[0],start[1]);if(d>=3&&d<=12&&openSpot(x,y)&&(L.t[k]===T.FLOOR||L.t[k]===T.RUBBLE)&&!L.items.some(o=>o.x===x&&o.y===y)&&!monAt(x,y)&&!L.feat.has(k)&&!L.traps.has(k))c=[x,y];}}
    if(!c)c=freeCell(near?3:6,true);
    if(c){L.t[I(c[0],c[1])]=T.CAMP;L.feat.set(I(c[0],c[1]),{kind:'camp',fuel:CAMP_FUEL});}};
  if(depth===1||BOSSES[depth])placeCamp(true);
  else{if(R.ch(.75))placeCamp(false);if(depth>=8&&R.ch(.3))placeCamp(false);}
  L.t[I(start[0],start[1])]=T.FLOOR;
}
function pickMonKey(d){d=Math.min(d,MAXD);const c=Object.values(MON).filter(m=>m.w>0&&m.f0<=d&&m.f1>=d);return R.wpick(c,m=>m.w).key;}
function spawnMon(key,x,y){
  const d=MON[key];if(!d)return null;
  const m={key,name:d.name,ch:d.ch,c:d.c,x,y,hp:d.hp,maxhp:d.hp,dmg:d.dmg.slice(),acc:d.acc,eva:d.eva,armor:d.arm,spd:d.spd,xp:d.xp,
    f:Object.assign({},d.f),res:Object.assign({},d.f.res||{},VULN[key]||{},d.f.undead&&key!=='skelly'?{holy:-100}:{}),status:{},energy:R.int(0,99),awake:false,faction:'enemy',cdS:0,cdB:0,elite:null,uid:UID++};
  // mild depth scaling when out of natural range
  if(key==='rat'&&G&&G.seed&&seedFrom(G.seed+'|'+G.depth+'|'+x+','+y)%250===0){m.platino=1;m.name='Platino';m.ch='P';m.c='#9fe0c0';}
  L.mons.push(m);return m;
}
function makeElite(m){const e=R.pick(ELITE);m.elite=e[0];e[1](m);m.maxhp=m.hp=Math.round(m.hp*1.8);m.xp=Math.round(m.xp*2.5);m.dmg=m.dmg.map(v=>Math.ceil(v*1.15));}
function monName(m){return m.elite?`${m.elite} ${m.name}`:m.name;}
function The(m){return m.f.boss?m.name:'The '+monName(m);}
