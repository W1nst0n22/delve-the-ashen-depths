// Distance map used for monster pathing.
// ================= DISTANCE MAP =================
function computeDmap(){L.dmap=bfs(P.x,P.y,(x,y)=>walk(x,y)&&tile(x,y)!==T.LAVA);}
