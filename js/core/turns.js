// Energy-based turn loop.
// ================= TURN LOOP =================
function endTurn(cost=100){
  if(G.over)return;
  P.energy-=cost;computeFOV();computeDmap();
  const spd=pstats().speed;let guard=0;
  while(P.energy<100&&!G.over&&guard++<500){
    P.energy+=spd;
    for(const m of L.mons.slice()){if(m.hp<=0)continue;m.energy+=mstats(m).speed;
      while(m.energy>=100&&m.hp>0&&!G.over){m.energy-=100;monAct(m);}}
  }
  if(G.over){render();return;}
  playerTurnStart();
}
function playerTurnStart(){
  G.turn++;
  tickStatus(P);if(G.over){render();return;}
  const s=pstats();
  for(const k in P.cd)if(P.cd[k]>0)P.cd[k]--;
  P.racc=(P.racc||0)+s.maxhp/160+s.regen*.06;const h=Math.floor(P.racc);if(h>0){P.racc-=h;const cap=P.status.regen?s.maxhp:Math.floor(s.maxhp*HEAL_CAP);if(!P.status.poison&&P.hp<cap)P.hp=Math.min(cap,P.hp+h);}
  P.macc=(P.macc||0)+(s.maxmp/90+s.mpregen*.06)*(1+s.mpregenPct/100);const mm=Math.floor(P.macc);if(mm>0){P.macc-=mm;P.mp=Math.min(s.maxmp,P.mp+mm);}
  P.hp=Math.min(P.hp,s.maxhp);P.mp=Math.min(P.mp,s.maxmp);
  // trap detection
  for(const[dx,dy]of[[0,0],...DIRS8]){const x=P.x+dx,y=P.y+dy;if(!inb(x,y))continue;const tr=L.traps.get(I(x,y));if(tr&&tr.hidden&&R.ch(.08+(s.dex+s.int-20)/120+(s.seeInv?.3:0))){tr.hidden=false;msg(`You spot a ${trapName(tr.kind)}.`,'#fc6');}}
  computeFOV();
  for(const m of hostilesVisible())if(!G.bestiary[m.key]){G.bestiary[m.key]={kills:0};jot(`First sighting: ${m.f.boss?m.name:plural(m.name)}.`,m.c);}
  if(G.pendingPerks>0&&G.mode==='play')openPerks();
  render();
}
const trapName=k=>({spike:'spike trap',dart:'poison dart trap',fire:'fire trap',tele:'teleport trap',alarm:'alarm trap',net:'net trap'})[k];
