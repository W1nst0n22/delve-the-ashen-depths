// Title screen, seed entry, character creation, death and victory screens.
// ----- Title / creation -----
let pick={race:'human',cls:'warrior',name:'',seed:'',daily:false,step:0};
const SEEDCH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function randomSeed(){let s='';for(let i=0;i<8;i++){s+=SEEDCH[Math.floor(Math.random()*SEEDCH.length)];if(i===3)s+='-';}return s;}
function cleanSeed(v){return String(v||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,24);}
function dailySeed(){const d=new Date();const z=n=>String(n).padStart(2,'0');return `DAILY-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`;}
function copyText(t,btn){const done=()=>{if(btn){const o=btn.textContent;btn.textContent='Copied!';setTimeout(()=>{btn.textContent=o;},1200);btn.blur();}};
  const fallback=()=>{const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
    let ok=false;try{ok=document.execCommand('copy');}catch(e){}ta.remove();if(ok)done();else if(btn){btn.textContent=t;btn.blur();}};
  try{navigator.clipboard.writeText(t).then(done,fallback);}catch(e){fallback();}}
function hof(){try{return JSON.parse(localStorage.getItem('delve_hof')||'[]');}catch(e){return [];}}
function saveHof(e){try{const h=hof();h.push(e);h.sort((a,b)=>b.score-a.score);localStorage.setItem('delve_hof',JSON.stringify(h.slice(0,10)));}catch(e2){}}
const LOGO=` ____  _____ _    __     _______
|  _ \\| ____| |   \\ \\   / / ____|
| | | |  _| | |    \\ \\ / /|  _|
| |_| | |___| |___  \\ V / | |___
|____/|_____|_____|  \\_/  |_____|`;
function openTitle(){
  if(G)G.mode='title';
  const races=Object.entries(RACES).map(([k,r],i)=>`<div class="opt ${pick.race===k?'sel':''}" data-r="${k}"><b><span class="k">${String.fromCharCode(97+i)}</span> ${r.name}</b> <span class="mute" style="font-size:12px">${fmtMods(r)}</span><small>${r.desc}</small></div>`).join('');
  const classes=Object.entries(CLASSES).map(([k,c],i)=>`<div class="opt ${pick.cls===k?'sel':''}" data-c="${k}"><b><span class="k">${i+1}</span> ${c.name}</b><small>${c.desc}<br><span style="color:#aaa">${c.abil.map(a=>ABIL[a].name).join(' · ')}</span>${c.spells.length?`<br><span style="color:#c9a0ff">Spells: ${c.spells.map(k=>SPELLS[k].name).join(', ')}</span>`:''}</small></div>`).join('');
  const h=hof();
  showOv(`<div style="display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap"><div><pre class="logo">${LOGO}</pre><div class="mute" style="margin-top:6px">the Ashen Depths — a roguelike in 15 floors</div></div>
  <div style="flex:1;min-width:260px;max-width:440px">${h.length?`<h3 class="mute" style="margin:0 0 4px;font-size:13px">Hall of fame</h3><table class="hof">${h.slice(0,5).map(e=>`<tr ${e.seed?`data-seed="${esc(e.seed)}" style="cursor:pointer" title="Click to load seed ${esc(e.seed)}"`:''}><td style="color:${e.win?'#ff8a1f':'#ccc'}">${esc(e.name)}</td><td class="mute">L${Number(e.lvl)||0} ${esc(e.race)} ${esc(e.cls)}</td><td>F${Number(e.depth)||0}</td><td style="color:#ffd84a">${Number(e.score)||0}</td><td class="mute" style="font-size:12px">${esc(e.seed||'')}</td></tr>`).join('')}</table><div class="mute" style="font-size:12px;margin-top:3px">Click a run to load its seed.</div>`:''}</div></div>
  <h2 style="margin-top:14px">Race <span class="mute" style="font-size:13px"><span class="kh">(letters)</span></span></h2><div class="opts">${races}</div>
  <h2>Class <span class="mute" style="font-size:13px"><span class="kh">(numbers)</span></span></h2><div class="opts">${classes}</div>
  <div class="startrow" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><input type="text" id="nm" placeholder="Name your hero" maxlength="18" value="${esc(pick.name)}">
  <input type="text" id="seed" placeholder="Seed (blank = random)" maxlength="24" value="${esc(pick.daily?dailySeed():pick.seed)}" ${pick.daily?'disabled':''} style="width:15em;text-transform:uppercase" title="Letters, numbers and dashes. The same seed builds the same floors.">
  <label class="mute"><input type="checkbox" id="daily" ${pick.daily?'checked':''}> Daily challenge</label>
  <button id="go" style="border-color:var(--acc);color:#fff;font-weight:700">Start run<span class="kh"> (Enter)</span></button><button id="rnd">Random hero<span class="kh"> (R)</span></button><button id="gfx">Graphics: ${GFX.mode==='sprites'?'Sprites':'ASCII'}<span class="kh"> (F2)</span></button></div>
  <div class="mute" style="margin-top:14px;font-size:12px">Sprites: DawnLike by DragonDePlatino · palette by DawnBringer · CC-BY-SA 3.0 / CC-BY 4.0</div>`,'',!!$('go'));
  ov.querySelectorAll('[data-r]').forEach(el=>el.onclick=()=>{pick.race=el.dataset.r;keepName();openTitle();});
  ov.querySelectorAll('[data-c]').forEach(el=>el.onclick=()=>{pick.cls=el.dataset.c;keepName();openTitle();});
  $('go').onclick=()=>{keepName();startGame();};$('rnd').onclick=()=>{randomHero();};
  $('gfx').onclick=()=>{keepName();toggleGfx();openTitle();};
  $('daily').onchange=e=>{keepName();pick.daily=e.target.checked;openTitle();};
  ov.querySelectorAll('tr[data-seed]').forEach(tr=>tr.onclick=()=>{keepName();pick.seed=tr.dataset.seed;pick.daily=false;openTitle();});
}
function fmtMods(r){return ['str','dex','int','con'].filter(k=>r[k]).map(k=>`${r[k]>0?'+':''}${r[k]} ${k.toUpperCase()}`).join(' ');}
function keepName(){const n=$('nm');if(n)pick.name=n.value.trim();const sd=$('seed');if(sd&&!sd.disabled)pick.seed=cleanSeed(sd.value);}
function randomHero(){keepName();const rs0=Math.random;pick.race=Object.keys(RACES)[Math.floor(rs0()*7)];pick.cls=Object.keys(CLASSES)[Math.floor(rs0()*7)];openTitle();}
const NAMES=['Aldric','Brena','Corvin','Dagny','Eskel','Fenna','Garrick','Hilde','Ivo','Juna','Kestrel','Lysa','Mordun','Nyx','Orin','Piper','Quill','Rook','Sable','Tamsin'];
function startGame(){
  const seedStr=pick.daily?dailySeed():(cleanSeed(pick.seed)||randomSeed());
  rs=seedFrom(seedStr);
  G={mode:'play',depth:1,maxDepth:1,turn:0,log:[],kills:0,over:false,known:{},lore:{},lastSpell:null,bestiary:{},journal:[],uniques:new Set(),pendingPerks:0,daily:pick.daily,seed:seedStr};
  const pk=Object.keys(POTIONS),cols=R.shuffle(POTCOL.slice());G.potLabel={};pk.forEach((k,i)=>G.potLabel[k]=cols[i]);
  G.scrLabel={};for(const k of Object.keys(SCROLLS))G.scrLabel[k]=`${R.pick(SYL)} ${R.pick(SYL)}${R.ch(.5)?' '+R.pick(SYL):''}`;
  const c=CLASSES[pick.cls];
  P={name:pick.name||NAMES[Math.floor(Math.random()*NAMES.length)],race:pick.race,cls:pick.cls,lvl:1,xp:0,hp:1,mp:0,gold:0,
    base:{str:c.str,dex:c.dex,int:c.int,con:c.con},bonus:{},equip:{weapon:null,offhand:null,head:null,body:null,hands:null,feet:null,cloak:null,amulet:null,ring1:null,ring2:null},
    inv:[],perks:[],spells:c.spells.slice(),status:{},cd:{},energy:100,x:0,y:0,uid:0};
  for(const g of c.gear){const it=WEAPONS[g]?mkWeapon(g):mkArmor(g);P.equip[it.slot]=it;}
  for(const [t,k,q] of c.items){const it=t==='potion'?mkPotion(k,q):t==='thrown'?mkThrown(k,q):mkScroll(k,q);P.inv.push(it);if(t!=='thrown')G.known[t+':'+k]=true;}
  P.inv.push(mkScroll('tele',1));G.known['scroll:tele']=true;
  rs=seedFrom(seedStr+'#play'); // separate stream for combat and loot rolls
  const s=pstats();P.hp=s.maxhp;P.mp=s.maxmp;
  genLevel(1);P.x=L.start[0];P.y=L.start[1];
  ov.classList.remove('show');ov.innerHTML='';
  msg(`${P.name} the ${RACES[P.race].name} ${CLASSES[P.cls].name} enters the Ashen Depths.`,'#ffd84a');
  msg(`Seed: ${G.seed}${pick.daily?' (daily challenge)':''}. Share it so others can play the same dungeon.`,'#8ab4ff');
  msg('Press ? for help. I opens your gear, O auto-explores, G picks up, C casts spells.','#999');
  computeFOV();computeDmap();resize();render();
}
function endGame(win){
  if(G.ended)return;G.ended=true;
  const score=G.maxDepth*150+G.kills*5+P.gold+P.lvl*60+(win?6000:0);
  saveHof({name:P.name,race:RACES[P.race].name,cls:CLASSES[P.cls].name,lvl:P.lvl,depth:G.maxDepth,score,win,seed:G.seed});
  G.mode='dead';G.over=true;render();
  const s=pstats();
  const gear=SLOTS.map(([k])=>P.equip[k]).filter(Boolean).map(it=>`<div style="color:${itemColor(it)}">${esc(itemName(it))}</div>`).join('');
  showOv(`<h1 style="color:${win?'#ff8a1f':'#d9413b'}">${win?'Victory!':'You have died.'}</h1>
  <h2>${esc(P.name)}, level ${P.lvl} ${RACES[P.race].name} ${CLASSES[P.cls].name}</h2>
  <div class="mute">${win?'You slew Vorgath the Ashen Wyrm and freed the Depths.':esc(G.cause||'Died')+` on floor ${G.depth}.`}</div>
  <div class="grid" style="max-width:520px;margin:12px 0;font-size:15px"><span>Score <b style="color:#ffd84a">${score}</b></span><span>Deepest floor <b>${G.maxDepth}</b></span><span>Kills <b>${G.kills}</b></span><span>Turns <b>${G.turn}</b></span><span>Gold <b>${P.gold}</b></span><span>Perks <b>${P.perks.length}</b></span></div>
  <div class="inv" style="grid-template-columns:1fr 1fr"><div><h3 class="mute" style="font-size:13px;margin:0">Final gear</h3>${gear}</div><div><h3 class="mute" style="font-size:13px;margin:0">Perks</h3>${P.perks.map(k=>PERKS[k].name).join(', ')||'—'}</div></div>
  <div class="sr" style="max-width:520px;margin-top:12px"><span>Seed</span><b style="color:#8ab4ff">${esc(G.seed)}</b><span></span></div>
  <div class="actions"><button id="again" style="border-color:var(--acc);color:#fff">New run<span class="kh"> (Enter)</span></button><button id="replay">Replay this seed</button><button id="cpseed">Copy seed</button></div>`);
  $('again').onclick=()=>{pick.seed='';openTitle();};
  $('replay').onclick=()=>{pick.daily=G.daily;pick.seed=G.daily?'':G.seed;openTitle();};
  $('cpseed').onclick=e=>copyText(G.seed,e.currentTarget);
}
