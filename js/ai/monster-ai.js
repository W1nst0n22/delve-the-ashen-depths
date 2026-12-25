// Monster behaviour each turn.
// ================= MONSTER AI =================
function dotStatus(a){const st=a.status;
  if(st.poison)dealDamage(a,st.poison.d,st.poison.byP?P:null,'poison');
  if(a.hp>0&&st.burn)dealDamage(a,st.burn.d,st.burn.byP?P:null,'fire');}
function decayStatus(a){const st=a.status;for(const k in st){st[k].t--;if(st[k].t<=0)delete st[k];}}
function tickStatus(a){
  const st=a.status;
  if(st.poison){if(a===P)G.causeHint='Succumbed to poison';dealDamage(a,st.poison.d,st.poison.byP?P:null,'poison');}
  if(a.hp<=0)return;
  if(st.burn){if(a===P)G.causeHint='Burned to death';dealDamage(a,st.burn.d,st.burn.byP?P:null,'fire');}
  if(a.hp<=0)return;
  for(const k in st){st[k].t--;if(st[k].t<=0){delete st[k];if(a===P&&k!=='ambush')msg(`You are no longer ${({poison:'poisoned',burn:'burning',slow:'slowed',haste:'hasted',stun:'stunned',root:'rooted',invis:'invisible',might:'mighty',rage:'raging',bless:'blessed',confuse:'confused',regen:'regenerating',resist:'resistant',warcry:'emboldened',bone:'shielded',ward:'shielded',frost:'armored in ice'})[k]||k}.`,'#999');}}
}
function stepToward(m,tx,ty){ // greedy for allies / fallback
  let best=null,bd=dist(m.x,m.y,tx,ty);
  for(const[dx,dy]of R.shuffle(DIRS8.slice())){const x=m.x+dx,y=m.y+dy;if(!freeAt(x,y))continue;const d=dist(x,y,tx,ty);if(d<bd){bd=d;best=[x,y];}}
  if(best){moveMon(m,best[0],best[1]);return true;}return false;}
function moveMon(m,x,y){if(tile(x,y)===T.DOOR){L.t[I(x,y)]=T.ODOOR;return;}m.x=x;m.y=y;}
function stepDmap(m,flee){
  const cur=L.dmap[I(m.x,m.y)];let best=null,bv=flee?cur:(cur<0?1e9:cur);
  for(const[dx,dy]of R.shuffle(DIRS8.slice())){const x=m.x+dx,y=m.y+dy;if(!inb(x,y)||!freeAt(x,y))continue;const v=L.dmap[I(x,y)];if(v<0)continue;
    if(flee?v>bv:v<bv){bv=v;best=[x,y];}}
  if(best){moveMon(m,best[0],best[1]);return true;}return false;}
function wander(m){const opts=DIRS8.map(([dx,dy])=>[m.x+dx,m.y+dy]).filter(([x,y])=>freeAt(x,y));if(opts.length){const[x,y]=R.pick(opts);moveMon(m,x,y);}}
function monRanged(m,target,spec){
  let path=projPath(m.x,m.y,target.x,target.y,spec.r+1);
  const end=path[path.length-1];const victim=end?actorAt(end[0],end[1]):null;
  let e=spec.e;if(e==='random')e=R.pick(['fire','cold','poison','stun','shock']);
  const col={fire:'#ff6a00',cold:'#66ccff',poison:'#66dd44',shock:'#ffff66',stun:'#cc99ff',root:'#dddddd'}[e]||'#ffffff';
  boltFX(path,'*',col);
  if(!victim||victim===m)return;
  const vs=stats(victim);const ch=clamp(m.acc-vs.eva*.7,10,95);
  const vis=L.vis[I(m.x,m.y)]||victim===P;
  if(R.int(1,100)>ch){if(vis)msg(`${The(m)}'s ${spec.n} misses ${nm(victim)}.`,'#888');return;}
  let d=R.int(spec.d[0],spec.d[1]);const elem=['fire','cold','poison','shock'].includes(e)?e:null;
  if(!elem)d=armorReduce(d,vs.armor);else d=armorReduce(d,Math.floor(vs.armor/2));
  const dealt=dealDamage(victim,d,m,elem);
  if(vis)msg(`${The(m)}'s ${spec.n} hits ${nm(victim)} (${dealt}).`,victim===P?'#ff7766':'#bbb');
  if(victim.hp>0){if(e==='fire'&&R.ch(.3))applyStatus(victim,'burn',3,2+Math.floor(G.depth/3));if(e==='cold')applyStatus(victim,'slow',3);if(e==='poison')applyStatus(victim,'poison',4,1+Math.floor(G.depth/3));
    if(e==='stun'){applyStatus(victim,'stun',2);if(victim===P&&P.status.stun)msg('You are frozen in place!','#c9f');}if(e==='root'){applyStatus(victim,'root',3);if(victim===P&&P.status.root)msg('You are caught in a web!','#ddd');}}
}
function monSummon(m){const sp=m.f.summon;let n=0;const cap=m.f.boss?16:8;if((m.summoned||0)>=cap)return;for(let i=0;i<sp.n;i++){const nb=DIRS8.map(([dx,dy])=>[m.x+dx,m.y+dy]).filter(([x,y])=>freeAt(x,y));if(!nb.length)break;const[x,y]=R.pick(nb);const s=spawnMon(sp.k,x,y);s.awake=true;s.summon=1;s.xp=Math.ceil(s.xp/2);m.summoned=(m.summoned||0)+1;n++;}
  if(n&&L.vis[I(m.x,m.y)])msg(`${The(m)} summons help!`,'#f9c');}
function breath(m,target){const b=m.f.breath;const path=projPath(m.x,m.y,target.x,target.y,7);boltFX(path,'≈','#ff6a00');
  const end=path[path.length-1]||[target.x,target.y];msg(`${The(m)} breathes fire!`,'#ff6a00');
  for(const[dx,dy]of[[0,0],...DIRS8]){const x=end[0]+dx,y=end[1]+dy;flash(x,y,'*','#ff6a00',300);const a=actorAt(x,y);if(a&&a!==m&&a.hp>0){const d=dealDamage(a,R.int(b.d[0],b.d[1]),m,b.e);if(a===P)msg(`The flames engulf you (${d}).`,'#ff7766');if(a.hp>0)applyStatus(a,'burn',3,3+Math.floor(G.depth/3));}}}
function monAct(m){
  G.monTurn=true;
  try{monActInner(m);}finally{G.monTurn=false;}
  if(m.hp>0)decayStatus(m); // durations count down after the monster's turn, so a 1-turn stun costs it a turn
}
function monActInner(m){
  dotStatus(m);if(m.hp<=0)return;
  if(m.f.regen&&m.hp<m.maxhp)m.hp=Math.min(m.maxhp,m.hp+m.f.regen);
  if(m.cdS>0)m.cdS--;if(m.cdB>0)m.cdB--;
  if(m.faction==='neutral')return;
  if(m.status.stun)return;
  if(m.faction==='ally')return allyAct(m);
  const seen=L.vis[I(m.x,m.y)]&&dist(m.x,m.y,P.x,P.y)<=9;
  const pInvis=P.status.invis;
  if(m.disguised){if(dist(m.x,m.y,P.x,P.y)<=1){m.disguised=false;m.awake=true;msg('The chest was a mimic!','#ffcc44');}return;}
  if(!m.awake){if(seen&&!pInvis){const st=pstats().stealth;if(m.f.boss||R.ch(st?.15:.35)){m.awake=true;if(m.f.boss)msg(`${m.name} notices you!`,'#ff8a1f');}}return;}
  const d=dist(m.x,m.y,P.x,P.y);
  // choose target: adjacent ally if player not adjacent
  let target=P;
  if(d>1){const al=L.mons.find(a=>a.faction==='ally'&&dist(a.x,a.y,m.x,m.y)<=1);if(al)target=al;}
  const td=dist(m.x,m.y,target.x,target.y);
  const canSee=seen&&(!pInvis||d<=1);
  if(m.status.fear||(m.fleeing&&m.stolen)){stepDmap(m,true);return;}
  if(m.f.summon&&m.cdS<=0&&canSee&&R.ch(m.f.summon.ch)){monSummon(m);m.cdS=m.f.summon.cd;return;}
  if(m.f.healer&&R.ch(.35)){const w=L.mons.find(o=>o!==m&&o.faction==='enemy'&&o.hp<o.maxhp*.6&&dist(o.x,o.y,m.x,m.y)<=5);
    if(w){w.hp=Math.min(w.maxhp,w.hp+5+G.depth*2);if(L.vis[I(m.x,m.y)])msg(`${The(m)} heals the ${monName(w)}.`,'#e6e');return;}}
  if(m.f.breath&&m.cdB<=0&&canSee&&d<=6&&d>=2&&lineClear(m.x,m.y,P.x,P.y)&&R.ch(.4)){breath(m,P);m.cdB=5;return;}
  if(td<=1){const n=m.f.multi||1;for(let i=0;i<n&&target.hp>0&&!G.over;i++)meleeAttack(m,target);return;}
  if(m.f.ranged&&canSee&&d<=m.f.ranged.r&&lineClear(m.x,m.y,P.x,P.y,true)&&R.ch(m.f.ranged.ch)){monRanged(m,P,m.f.ranged);return;}
  if(m.status.root)return;
  if(m.f.stationary)return;
  if(m.f.charge&&canSee&&d>=3&&d<=6&&R.ch(.4)){stepDmap(m);stepDmap(m);if(dist(m.x,m.y,P.x,P.y)<=1){msg(`${The(m)} charges!`,'#fa6');meleeAttack(m,P,{mult:1.5});}return;}
  if(m.f.erratic&&R.ch(.4)){wander(m);return;}
  if(pInvis&&d>1){if(R.ch(.5))wander(m);return;}
  const dv=L.dmap[I(m.x,m.y)];
  if(dv<0||dv>25){wander(m);return;}
  if(!stepDmap(m))if(R.ch(.3))wander(m);
}
function allyAct(m){
  const foes=L.mons.filter(o=>o.faction==='enemy'&&o.hp>0&&!o.disguised&&dist(o.x,o.y,m.x,m.y)<=7&&L.vis[I(o.x,o.y)]);
  foes.sort((a,b)=>dist(a.x,a.y,m.x,m.y)-dist(b.x,b.y,m.x,m.y));
  const f=foes[0];
  if(f){if(dist(f.x,f.y,m.x,m.y)<=1){meleeAttack(m,f);return;}if(stepToward(m,f.x,f.y))return;}
  if(dist(m.x,m.y,P.x,P.y)>2)if(!stepDmap(m))stepToward(m,P.x,P.y);
}
