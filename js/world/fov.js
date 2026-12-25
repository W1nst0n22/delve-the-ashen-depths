// Field of view and lighting.
// ================= FOV =================
function computeFOV(){
  L.vis.fill(0);const r=pstats().sight;const px=P.x,py=P.y;
  const mark=(x,y)=>{const k=I(x,y);L.vis[k]=1;L.seen[k]=1;};
  mark(px,py);
  const cast=(tx,ty)=>{let x0=px,y0=py;const dx=Math.abs(tx-x0),dy=Math.abs(ty-y0),sx=x0<tx?1:-1,sy=y0<ty?1:-1;let err=dx-dy;
    while(true){if(x0===tx&&y0===ty)break;const e2=2*err;if(e2>-dy){err-=dy;x0+=sx;}if(e2<dx){err+=dx;y0+=sy;}
      if(!inb(x0,y0))break;if((x0-px)**2+(y0-py)**2>r*r+r)break;mark(x0,y0);if(OPAQUE[L.t[I(x0,y0)]])break;}};
  for(let i=-r;i<=r;i++){cast(px+i,py-r);cast(px+i,py+r);cast(px-r,py+i);cast(px+r,py+i);}
  for(const o of L.items)if(L.vis[I(o.x,o.y)])o.known=1;
}
function lineCells(x0,y0,x1,y1){const out=[];const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let err=dx-dy;let x=x0,y=y0;
  while(!(x===x1&&y===y1)){const e2=2*err;if(e2>-dy){err-=dy;x+=sx;}if(e2<dx){err+=dx;y+=sy;}out.push([x,y]);}return out;}
function lineClear(x0,y0,x1,y1,stopAtActor){for(const[x,y]of lineCells(x0,y0,x1,y1)){if(x===x1&&y===y1)return true;if(OPAQUE[tile(x,y)]||tile(x,y)===T.WALL||tile(x,y)===T.CHEST)return false;if(stopAtActor&&actorAt(x,y))return false;}return true;}
// projectile path: returns final cell (stops at first actor or wall)
function projPath(x0,y0,x1,y1,range){const path=[];let cells=lineCells(x0,y0,x1,y1);
  if(cells.length){ // extend line beyond target up to range
    const dx=x1-x0,dy=y1-y0;let k=2;while(cells.length<range&&k<20){const ex=x0+dx*k,ey=y0+dy*k;const more=lineCells(x0,y0,ex,ey);cells=more;k++;}}
  for(const[x,y]of cells){if(path.length>=range)break;if(!inb(x,y)||OPAQUE[tile(x,y)]||tile(x,y)===T.WALL||tile(x,y)===T.CHEST)break;path.push([x,y]);if(actorAt(x,y))break;}
  return path;}
