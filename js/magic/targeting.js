// Targeting mode for spells, wands and throwing.
// ================= TARGETING =================
function startTarget(spec,cb,label){
  const hs=hostilesVisible().sort((a,b)=>dist(a.x,a.y,P.x,P.y)-dist(b.x,b.y,P.x,P.y));
  const first=hs.find(m=>dist(m.x,m.y,P.x,P.y)<=spec.range);
  G.tgt={spec,cb,label,list:hs,idx:first?hs.indexOf(first):-1,x:first?first.x:P.x,y:first?first.y:P.y};
  if(spec.type==='point'&&!first){G.tgt.x=P.x;G.tgt.y=P.y;}
  G.mode='target';render();
}
function targetKey(e){
  const t=G.tgt;const k=e.key;
  if(k==='Escape'){G.mode='play';G.tgt=null;msg('Cancelled.','#888');render();return;}
  if(k==='Tab'||k==='+'||k==='-'){e.preventDefault();if(t.list.length){t.idx=(t.idx+(k==='-'?-1:1)+t.list.length)%t.list.length;t.x=t.list[t.idx].x;t.y=t.list[t.idx].y;}render();return;}
  if(k==='Enter'||k==='f'||k==='F'||k===' '||k==='t'||/^[1-4]$/.test(k)){confirmTarget();return;}
  const d=keyDir(e);if(d){t.x=clamp(t.x+d[0],0,L.w-1);t.y=clamp(t.y+d[1],0,L.h-1);render();}
}
function confirmTarget(){const t=G.tgt;
  if(dist(t.x,t.y,P.x,P.y)>t.spec.range){msg('Out of range.','#f96');return;}
  if(t.x===P.x&&t.y===P.y&&t.spec.type!=='point'){msg('Pick a target (Tab cycles, arrows move).','#888');return;}
  if(!L.vis[I(t.x,t.y)]){msg("You can't see that spot.",'#f96');return;}
  let x=t.x,y=t.y;
  if(t.spec.type==='bolt'){ // bolts stop at the first creature or wall in the way
    const path=projPath(P.x,P.y,t.x,t.y,t.spec.range);const e=path[path.length-1];
    if(!e){msg('Something is in the way.','#f96');return;}x=e[0];y=e[1];}
  else if(t.spec.type==='ball'&&!lineClear(P.x,P.y,t.x,t.y)){msg('No clear line to that spot.','#f96');return;}
  G.mode='play';G.tgt=null;t.cb(x,y);render();}
