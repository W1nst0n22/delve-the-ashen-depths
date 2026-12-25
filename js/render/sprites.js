// DawnLike sprite drawing, autotiled walls, graphics toggle and zoom.
// ================= SPRITES (DawnLike) =================
const DL=window.DL_ATLAS;const ATL=new Image();let atlOK=false;ATL.onload=()=>{atlOK=true;resize();};ATL.src=DL.src;
const GFX=(()=>{try{return Object.assign({mode:'sprites'},JSON.parse(localStorage.getItem('delve_gfx')||'{}'));}catch(e){return {mode:'sprites'};}})();
function saveGfx(){try{localStorage.setItem('delve_gfx',JSON.stringify({mode:GFX.mode}));}catch(e){}}
const sprOn=()=>GFX.mode==='sprites'&&atlOK;
const sprScale=()=>clamp(Math.round(FS/10),1,4); // sprites draw at whole multiples of 16px; the map zoom (FS) picks which
let animFrame=0;
setInterval(()=>{animFrame^=1;if(G&&L&&sprOn()&&!document.hidden&&(G.mode==='play'||G.mode==='target'))drawMap();},480);
function toggleGfx(){GFX.mode=GFX.mode==='sprites'?'ascii':'sprites';saveGfx();resize();if(G&&L&&G.mode!=='title'){msg(`Graphics: ${GFX.mode==='sprites'?'DawnLike sprites':'ASCII'}.`,'#8ab4ff');render();}}
function zoomStep(dir){setZoom(FS+dir*(sprOn()?10:2),true);}
function spr(n,px,py,alpha){const i=DL.index[n];if(i==null)return false;const sx=(i%DL.cols)*16+(animFrame?DL.cols*16:0),sy=Math.floor(i/DL.cols)*16;
  if(alpha!=null)ctx.globalAlpha=alpha;ctx.drawImage(ATL,sx,sy,16,16,px,py,CW,CH);if(alpha!=null)ctx.globalAlpha=1;return true;}
function sprIcon(n){const i=DL.index[n];if(i==null)return '';return `<span class="sp" style="background-image:url(${DL.src});background-position:-${(i%DL.cols)*16}px -${Math.floor(i/DL.cols)*16}px"></span>`;}
const themeKey=d=>d>=15?'throne':d>=10?'molten':d>=5?'crypt':'caves';
function itemSprite(it){switch(it.type){case 'gold':return 'i_gold';case 'potion':return 'pot_'+G.potLabel[it.kind][0];case 'scroll':return 'i_scroll';
  case 'wand':return 'wand_'+it.kind;case 'thrown':return 'th_'+it.kind;case 'tome':return 'tome_'+SPELLS[it.kind].school;case 'jewel':return it.slot==='ring'?'i_ring':'i_amulet';}return 'i_'+it.base;}
function monSprite(m){if(m.disguised)return 'chest';if(m.platino)return 'm_platino';return 'm_'+m.key;}
const playerSprite=()=>`p_${P.race}_${P.cls}`;
function itemIcon(it){return sprOn()?sprIcon(itemSprite(it)):`<span style="color:${itemColor(it)}">${itemGlyph(it)}</span>`;}
const isWallish=(x,y)=>{const t=tile(x,y);return t===T.WALL||t===T.DOOR||t===T.ODOOR;};
function edgeWall(x,y){if(tile(x,y)!==T.WALL)return isWallish(x,y);for(const[dx,dy]of DIRS8){const nx=x+dx,ny=y+dy;if(inb(nx,ny)&&!isWallish(nx,ny))return true;}return false;}
const WALLKEY={0:'o',1:'v',4:'v',5:'v',2:'h',8:'h',10:'h',6:'tl',12:'tr',3:'bl',9:'br',14:'td',11:'tu',7:'tri',13:'tle',15:'x'};
function wallPiece(x,y){const n=edgeWall(x,y-1),e=edgeWall(x+1,y),s=edgeWall(x,y+1),w=edgeWall(x-1,y);return WALLKEY[(n?1:0)|(e?2:0)|(s?4:0)|(w?8:0)];}
// draws the map cells with sprites; camera, highlights and campfire light come from drawMap
function drawSpriteCells(s,hl,lit){
  ctx.imageSmoothingEnabled=false;const th=themeKey(G.depth);
  const itemAt=new Map();for(const o of L.items)itemAt.set(I(o.x,o.y),o);
  const bars=[];
  for(let vy=0;vy<Math.min(VH+1,L.h-camY);vy++)for(let vx=0;vx<Math.min(VW+1,L.w-camX);vx++){
    const x=camX+vx,y=camY+vy;const k=I(x,y);if(!L.seen[k])continue;
    const px=offX+vx*CW,py=offY+vy*CH;const vis=L.vis[k];const t=L.t[k];
    if(t===T.WALL){if(!edgeWall(x,y))continue;spr(`w_${th}_${wallPiece(x,y)}`,px,py);}
    else{
      spr(t===T.WATER?'water':t===T.LAVA?'lava':'f_'+th,px,py);
      const f=L.feat.get(k);
      const ov={[T.DOOR]:'door',[T.ODOOR]:'door_open',[T.STAIRS]:'stairs',[T.CHEST]:'chest',[T.RUBBLE]:'rubble',
        [T.SHRINE]:'shrine',[T.FOUNT]:f&&f.uses>0?'fountain':'fountain_dry',[T.CAMP]:f&&f.fuel>=2?'fire':f&&f.fuel===1?'fire_low':'ashes'}[t];
      if(ov)spr(ov,px,py,(t===T.SHRINE&&f&&f.used)?.45:null);
      if(t===T.STAIRS&&L.sealed){ctx.fillStyle='rgba(200,30,30,.35)';ctx.fillRect(px,py,CW,CH);}
      const tr=L.traps.get(k);if(tr&&!tr.hidden)spr('trap_'+tr.kind,px,py);
      const o=itemAt.get(k);if(o&&(o.known||vis))spr(itemSprite(o.it),px,py);
    }
    if(vis){
      const g=lit.find(([fx2,fy2,r])=>dist(fx2,fy2,x,y)<=r);if(g){ctx.fillStyle=g[2]>=2?'rgba(255,150,50,.16)':'rgba(255,90,30,.10)';ctx.fillRect(px,py,CW,CH);}
      const a=(P.x===x&&P.y===y)?P:monAt(x,y);
      if(a){
        if(a===P){ctx.fillStyle='rgba(90,140,255,.18)';ctx.fillRect(px,py+CH*.8,CW,CH*.2);spr(playerSprite(),px,py,P.status.invis?.45:null);}
        else if(a.disguised)spr('chest',px,py);
        else if(!a.f.invis||s.seeInv||dist(a.x,a.y,P.x,P.y)<=1){
          const ring=a.f.boss?'rgba(255,80,20,.45)':a.elite?'rgba(255,210,60,.4)':a.faction==='ally'?'rgba(80,160,255,.4)':a.faction==='neutral'?'rgba(255,230,120,.3)':null;
          if(ring){ctx.fillStyle=ring;ctx.beginPath();ctx.ellipse(px+CW/2,py+CH*.88,CW*.42,CH*.13,0,0,Math.PI*2);ctx.fill();}
          spr(monSprite(a),px,py,a.f.invis?.6:null);
          if(a.hp<a.maxhp&&a.faction!=='neutral')bars.push([px,py,a.hp/a.maxhp,a.faction==='ally']);
          if(!a.awake&&a.faction==='enemy'){ctx.fillStyle='#9ab';ctx.font=`600 ${Math.max(9,CH*.32|0)}px ui-monospace, monospace`;ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText('z',px+CW*.72,py);}
        }
      }
    }else{ctx.fillStyle='rgba(4,4,10,.62)';ctx.fillRect(px,py,CW,CH);}
    if(hl&&hl.has(k)){ctx.fillStyle=(G.tgt.x===x&&G.tgt.y===y)?'rgba(255,180,70,.38)':'rgba(255,180,70,.16)';ctx.fillRect(px,py,CW,CH);}
  }
  for(const[px,py,f,ally]of bars){const bh=Math.max(2,CH/12|0);ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(px+2,py,CW-4,bh);ctx.fillStyle=ally?'#4ab0ff':f>.5?'#6c4':f>.25?'#ec4':'#e44';ctx.fillRect(px+2,py,(CW-4)*clamp(f,0,1),bh);}
  const now=performance.now();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`700 ${Math.round(CH*.75)}px 'IBM Plex Mono', ui-monospace, monospace`;
  for(const f of FX){if(f.from&&f.from>now)continue;const vx=f.x-camX,vy=f.y-camY;if(vx<0||vy<0||vx>VW||vy>VH||!inb(f.x,f.y))continue;const px=offX+vx*CW,py=offY+vy*CH;
    if(f.ch){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(px,py,CW,CH);ctx.fillStyle=f.c;ctx.fillText(f.ch,px+CW/2,py+CH/2+1);}else{ctx.fillStyle=f.c;ctx.globalAlpha=.4;ctx.fillRect(px,py,CW,CH);ctx.globalAlpha=1;}}
  if(G.mode==='target'){const t=G.tgt;const px=offX+(t.x-camX)*CW,py=offY+(t.y-camY)*CH;ctx.strokeStyle='#ffb347';ctx.lineWidth=2;ctx.strokeRect(px+1,py+1,CW-2,CH-2);}
  if(FX.length)kickFX();
}
function bar(v,max,col,label){const p=max>0?clamp(v/max,0,1)*100:0;return `<div class="bar"><i style="width:${p}%;background:${col}"></i><span>${label}</span></div>`;}
const STNAME={poison:['Poisoned','#7d5'],burn:['Burning','#f84'],slow:['Slowed','#6cf'],haste:['Hasted','#ff6'],stun:['Stunned','#c9f'],root:['Rooted','#ddd'],invis:['Invisible','#aab'],might:['Mighty','#f84'],rage:['Raging','#f44'],bless:['Blessed','#ffe'],confuse:['Confused','#c9f'],regen:['Regenerating','#7f7'],resist:['Resistant','#bdf'],warcry:['Emboldened','#fc6'],bone:['Bone Armor','#ccc'],ward:['Mana Shield','#d08cff'],frost:['Frost Armor','#7fd0ff'],curse:['Hexed','#b07aff'],ambush:['Ambush ready','#fd6'],fear:['Afraid','#c9f']};
function renderSide(){
  const s=pstats();const c=CLASSES[P.cls],r=RACES[P.race];
  const ab=c.abil.map((k,i)=>{const a=ABIL[k];const cd=P.cd[k]||0;const ok=!cd&&P.mp>=a.mp;return `<div class="ab ${ok?'':'off'}" data-ab="${i}" title="${esc(a.name+': '+a.desc)}"><span><span class="k">${i+1}</span> ${a.name}</span><span>${a.mp?a.mp+'mp ':''}${cd?'⧗'+cd:''}</span></div>`;}).join('');
  const sts=Object.keys(P.status).map(k=>{const n=STNAME[k]||[k,'#ccc'];return `<span class="tag" style="color:${n[1]}">${n[0]} ${P.status[k].t}</span>`;}).join('');
  const foes=hostilesVisible().sort((a,b)=>dist(a.x,a.y,P.x,P.y)-dist(b.x,b.y,P.x,P.y)).slice(0,8).map(m=>`<div class="foe" data-foe="${m.uid}" title="${esc(loreText(m,true))}">${sprOn()?sprIcon(monSprite(m)):`<span style="color:${m.c};width:1ch">${m.ch}</span>`}<span style="width:12em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:${m.f.boss?'#ff8a1f':m.elite?'#ffe04a':'#ccc'}">${esc(monName(m))}</span>${bar(m.hp,m.maxhp,'#c33','')}</div>`).join('');
  const allies=L.mons.filter(m=>m.faction==='ally').map(m=>`<div class="foe"><span style="color:${m.c}">z</span><span style="width:12em">${m.name}</span>${bar(m.hp,m.maxhp,'#39c','')}</div>`).join('');
  const th=theme(G.depth);
  $('side').innerHTML=`<div class="sg1"><h2>${esc(P.name)}</h2><div class="sub">Level ${P.lvl} ${r.name} ${c.name}</div>
  <div class="sub" style="display:flex;gap:8px;align-items:center;margin-top:-4px">Seed <b style="color:#8ab4ff;letter-spacing:.5px">${esc(G.seed)}</b><button data-copyseed style="padding:0 8px;font-size:12px;line-height:20px">Copy</button></div>
  ${bar(P.hp,s.maxhp,'var(--hp)',`HP ${P.hp} / ${s.maxhp}${P.hp<Math.floor(s.maxhp*HEAL_CAP)?'':P.hp<s.maxhp&&!P.status.regen?' · rest at a fire':''}`).replace('</div>',`<b style="position:absolute;left:${HEAL_CAP*100}%;top:0;bottom:0;width:1px;background:#ffffff55" title="Natural healing stops here. Rest at a campfire to heal fully."></b></div>`)}${s.maxmp>0?bar(P.mp,s.maxmp,'var(--mp)',`MP ${P.mp} / ${s.maxmp}`):''}${bar(P.xp,xpNeed(P.lvl),'var(--xp)',`XP ${P.xp} / ${xpNeed(P.lvl)}`)}
  ${P.status.bone?bar(P.boneHp,P.boneHp,'#999',`Bone armor ${P.boneHp}`):''}
  <div class="grid"><span>STR <b>${s.str}</b></span><span>DEX <b>${s.dex}</b></span><span>INT <b>${s.int}</b></span><span>CON <b>${s.con}</b></span>
  <span>Dmg <b>${s.dmgMin}-${s.dmgMax}</b> <span style="color:${DCOL[s.dtype]}">${s.dtype}</span></span><span>Armor <b>${s.armor}</b></span><span>Acc <b>${s.acc}</b></span><span>Eva <b>${s.eva}</b></span>
  <span>Crit <b>${s.crit}%</b></span><span>Speed <b>${s.speed}</b></span></div>
  <div class="grid"><span>Floor <b>${G.depth}</b>/15</span><span>Gold <b style="color:#ffd84a">${P.gold}</b></span><span style="grid-column:span 2;color:var(--mute)">${th.n}${L.sealed?' · <span style="color:#f66">sealed</span>':''}</span></div>
  ${sts?`<div>${sts}</div>`:''}
  </div><div class="sg2"><div class="sec"><h3>Abilities</h3>${ab}</div>
  <div class="sec"><h3>Spells <span class="kh"><span class="k">c</span> cast · <span class="k">v</span> recast</span></h3>${P.spells.length?P.spells.map(k=>{const sp=SPELLS[k];return `<div class="ab ${P.mp>=sp.mp?'':'off'}" data-sp="${k}" title="${esc(sp.name+': '+sp.desc)}"><span style="color:${P.mp>=sp.mp?SCHOOL[sp.school][1]:''}">${sp.name}</span><span>${sp.mp}mp · ${spellFail(k)}%</span></div>`;}).join(''):'<span style="color:#555">None yet. Spell tomes (§) teach spells.</span>'}</div>
  </div><div class="sg3">${allies?`<div class="sec"><h3>Minions</h3>${allies}</div>`:''}
  <div class="sec"><h3>In sight</h3>${foes||'<span style="color:#555">Nothing hostile.</span>'}</div>
  <div class="sec kh" style="color:var(--mute);font-size:12px"><span class="k">i</span> gear &amp; pack · <span class="k">o</span> explore · <span class="k">&gt;</span> stairs · <span class="k">f</span> fire/throw · <span class="k">r</span> rest at fire · <span class="k">g</span> pick up · <span class="k">p</span> pray/drink · <span class="k">m</span> almanac · <span class="k">F2</span> ${GFX.mode==='sprites'?'ASCII':'sprites'} · <span class="k">+/-</span> zoom · <span class="k">?</span> help</div></div>`;
}
function renderLog(){const L2=G.log.slice(-6);$('log').innerHTML=L2.map((m,i)=>`<div style="color:${m.c};opacity:${m.turn>=G.turn-1?1:.6}">${esc(m.t)}</div>`).join('');}
function render(){if(!G||!L)return;drawMap();renderSide();renderLog();renderDock();
  if(G.mode==='target'){const t=G.tgt;const a=actorAt(t.x,t.y);$('hover').innerHTML=`<span style="color:#ffb347">${esc(t.label)}</span> — ${TOUCH?'tap a tile to aim, tap it again (or Confirm) to use.':'Tab cycle targets, arrows move, Enter/F confirm, Esc cancel.'} ${a&&a!==P?'Target: '+esc(monName(a)):''}`;}
  if(G.mode==='inv')renderInv();}
