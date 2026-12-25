// Short visual effects (flashes, projectiles).
// ================= FX =================
const FX=[];
function flash(x,y,ch,c,ms=180){FX.push({x,y,ch,c,until:performance.now()+ms});}
function boltFX(path,ch,c){path.forEach(([x,y],i)=>FX.push({x,y,ch,c,from:performance.now()+i*18,until:performance.now()+i*18+120}));}
let fxLoop=false;
function kickFX(){if(fxLoop)return;fxLoop=true;const step=()=>{const now=performance.now();for(let i=FX.length-1;i>=0;i--)if(FX[i].until<now)FX.splice(i,1);drawMap();if(FX.length)requestAnimationFrame(step);else fxLoop=false;};requestAnimationFrame(step);}
