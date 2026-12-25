// Map and sidebar drawing (ASCII mode, camera).
// ================= RENDERING =================
const cv=$('cv'),ctx=cv.getContext('2d');let FS=15,panX=0,panY=0,panKey='';let CW=10,CH=18,VW=80,VH=40,DPR=1,camX=0,camY=0,offX=0,offY=0;
const FONT=()=>`600 ${FS}px 'IBM Plex Mono', ui-monospace, Menlo, Consolas, monospace`;
function resize(){const w=$('mapwrap');DPR=window.devicePixelRatio||1;cv.width=w.clientWidth*DPR;cv.height=w.clientHeight*DPR;cv.style.width=w.clientWidth+'px';cv.style.height=w.clientHeight+'px';
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.font=FONT();if(sprOn()){CW=CH=16*sprScale();}else{CW=Math.ceil(ctx.measureText('M').width);CH=Math.round(FS*1.2);}ctx.imageSmoothingEnabled=false;VW=Math.floor(w.clientWidth/CW);VH=Math.floor(w.clientHeight/CH);if(G&&L)drawMap();}
const dimCache={};
function dim(c,f=.42){const k=c+f;if(dimCache[k])return dimCache[k];let h=c.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);
  const r=Math.round(((n>>16)&255)*f),g=Math.round(((n>>8)&255)*f),b=Math.round((n&255)*f);return dimCache[k]=`rgb(${r},${g},${b})`;}
function tileGlyph(x,y){const t=L.t[I(x,y)];const th=theme(G.depth);let c;
  switch(t){case T.WALL:c=th.wall;break;case T.FLOOR:c=th.floor;break;case T.DOOR:case T.ODOOR:c=th.door;break;case T.STAIRS:c=L.sealed?'#a44':'#ffee88';break;
    case T.WATER:c='#2f7fd8';break;case T.LAVA:c=(G.turn+x+y)%3?'#ff5a1a':'#ff8a2a';break;case T.SHRINE:c=L.feat.get(I(x,y))?.used?'#556':'#bbddff';break;
    case T.FOUNT:c=L.feat.get(I(x,y))?.uses>0?'#66ccff':'#557';break;case T.CHEST:c='#ffcc44';break;case T.RUBBLE:c=th.floor;break;
    case T.CAMP:{const fu=L.feat.get(I(x,y))?.fuel||0;c=fu>=2?'#ffc23a':fu===1?'#d9622a':'#5e4436';break;}}
  let ch=TCH[t];if(t===T.WALL)ch='#';const tr=L.traps.get(I(x,y));if(tr&&!tr.hidden){ch='^';c={fire:'#f84',tele:'#c9f',dart:'#7d5',alarm:'#fc6',net:'#ddd',spike:'#f66'}[tr.kind];}
  return [ch,c];}
function drawMap(){
  if(!L)return;const W=cv.width/DPR,H=cv.height/DPR;
  ctx.fillStyle='#050507';ctx.fillRect(0,0,W,H);ctx.font=FONT();ctx.textBaseline='middle';ctx.textAlign='center';
  const pk=G.depth+':'+G.turn+':'+P.x+':'+P.y;if(pk!==panKey){panKey=pk;panX=panY=0;} // dragging the map lasts until you act
  let fx=P.x+Math.round(panX),fy=P.y+Math.round(panY);
  // with touch the view stays put while aiming, so a second tap lands on the same tile
  if(G.mode==='target'&&(!TOUCH||Math.abs(G.tgt.x-fx)>=(VW>>1)||Math.abs(G.tgt.y-fy)>=(VH>>1))){fx=G.tgt.x;fy=G.tgt.y;}
  if(VW>=L.w){camX=0;offX=Math.floor((VW-L.w)/2)*CW;}else{camX=clamp(fx-(VW>>1),0,L.w-VW);offX=0;}
  if(VH>=L.h){camY=0;offY=Math.floor((VH-L.h)/2)*CH;}else{camY=clamp(fy-(VH>>1),0,L.h-VH);offY=0;}
  const s=pstats();
  // target highlight cells
  let hl=null;
  if(G.mode==='target'){const t=G.tgt;hl=new Set();const path=t.spec.type==='point'?[[t.x,t.y]]:lineCells(P.x,P.y,t.x,t.y).slice(0,t.spec.range);for(const[x,y]of path)hl.add(I(x,y));
    if(t.spec.radius){const r=t.spec.radius;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(inb(t.x+dx,t.y+dy))hl.add(I(t.x+dx,t.y+dy));}}
  const now=performance.now();
  const lit=[];for(const[k,f]of L.feat)if(f.kind==='camp'&&f.fuel>0&&L.vis[k])lit.push([k%L.w,(k/L.w)|0,Math.min(2,f.fuel)]);
  if(sprOn())return drawSpriteCells(s,hl,lit);
  for(let vy=0;vy<Math.min(VH,L.h);vy++)for(let vx=0;vx<Math.min(VW,L.w);vx++){
    const x=camX+vx,y=camY+vy;const k=I(x,y);if(!L.seen[k])continue;
    const px=offX+vx*CW,py=offY+vy*CH;const vis=L.vis[k];
    let [ch,c]=tileGlyph(x,y);let bg=null;
    if(vis)bg=L.t[k]===T.WALL?dim(c,.2):dim(c,.1);
    if(vis){const g=lit.find(([fx,fy,r])=>dist(fx,fy,x,y)<=r);if(g)bg=g[2]>=2?(L.t[k]===T.WALL?'#3a2210':'#24140a'):(L.t[k]===T.WALL?'#2e160c':'#1c0e07');}
    if(L.t[k]===T.LAVA&&vis)bg='#3a0d00';if(L.t[k]===T.WATER&&vis)bg='#0a1f3a';
    const its=L.items.filter(o=>o.x===x&&o.y===y&&(o.known||vis));
    if(its.length){const it=its[its.length-1].it;ch=itemGlyph(it);c=itemColor(it);}
    if(vis){
      const a=(P.x===x&&P.y===y)?P:monAt(x,y);
      if(a){
        if(a===P){ch='@';c=P.status.invis?'#88a':'#ffffff';bg='#1d2a40';}
        else if(a.disguised){ch='¤';c='#ffcc44';}
        else if(!a.f.invis||s.seeInv||dist(a.x,a.y,P.x,P.y)<=1){ch=a.ch;c=a.c;if(a.elite)bg='#3a2a00';if(a.f.boss)bg='#4a1500';if(a.faction==='ally')bg='#10283a';if(a.faction==='neutral')bg='#2a2a10';}
      }
    }else c=dim(c,.38);
    if(hl&&hl.has(k))bg=(G.tgt.x===x&&G.tgt.y===y)?'#6a4a10':'#2e2410';
    if(bg){ctx.fillStyle=bg;ctx.fillRect(px,py,CW,CH);}
    ctx.fillStyle=c;ctx.fillText(ch,px+CW/2,py+CH/2+1);
  }
  for(const f of FX){if(f.from&&f.from>now)continue;const vx=f.x-camX,vy=f.y-camY;if(vx<0||vy<0||vx>=VW||vy>=VH||!inb(f.x,f.y))continue;const px=offX+vx*CW,py=offY+vy*CH;
    if(f.ch){ctx.fillStyle='#050507';ctx.fillRect(px,py,CW,CH);ctx.fillStyle=f.c;ctx.fillText(f.ch,px+CW/2,py+CH/2+1);}else{ctx.fillStyle=f.c;ctx.globalAlpha=.35;ctx.fillRect(px,py,CW,CH);ctx.globalAlpha=1;}}
  if(G.mode==='target'){const t=G.tgt;const px=offX+(t.x-camX)*CW,py=offY+(t.y-camY)*CH;ctx.strokeStyle='#ffb347';ctx.lineWidth=1.5;ctx.strokeRect(px+.5,py+.5,CW-1,CH-1);}
  if(FX.length)kickFX();
}
