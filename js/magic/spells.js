// Spell casting and spell effects.
// ================= SPELLS =================
function spellFail(key){const sp=SPELLS[key];const s=pstats();let pen=0;
  for(const sl in P.equip){const it=P.equip[sl];if(it&&it.type==='armor'&&it.eva<0)pen+=-it.eva*1.5;}
  let f=sp.lvl*12-(s.int-10)*3-(P.lvl-1)*2+pen-s.spell/5;
  if(P.cls==='mage')f-=15;if(P.cls==='cleric'&&sp.school==='holy')f-=15;if(P.cls==='necromancer'&&sp.school==='shadow')f-=15;
  return clamp(Math.round(f),2,95);}
function readTome(it){const sp=SPELLS[it.kind];P.inv.splice(P.inv.indexOf(it),1);
  if(P.spells.includes(it.kind)){msg(`You already know ${sp.name}. Studying it again grants insight.`,'#d08cff');gainXP(15*sp.lvl+5*G.depth);return;}
  P.spells.push(it.kind);jot(`Learned the spell ${sp.name}.`,SCHOOL[sp.school][1]);msg(`You learn ${sp.name}! Press C to cast (fail ${spellFail(it.kind)}%).`,SCHOOL[sp.school][1]);}
function castSpell(key){const sp=SPELLS[key];if(!sp)return;if(stunBlock())return;
  if(P.mp<sp.mp){msg(`Not enough mana for ${sp.name} (${sp.mp}).`,'#69f');return;}
  G.lastSpell=key;
  const go=(x,y)=>{if(R.int(1,100)<=spellFail(key)){P.mp-=Math.ceil(sp.mp/2);msg(`Your ${sp.name} fizzles!`,'#888');endTurn();return;}
    if(doSpell(key,x,y)!==false){P.mp-=sp.mp;endTurn();}};
  if(sp.t)startTarget(sp.t,go,sp.name);else go();}
function doSpell(key,tx,ty){
  const s=pstats(),sp=SPELLS[key],col=SCHOOL[sp.school][1];const tgt=tx!=null?monAt(tx,ty):null;
  const needT=()=>{if(!tgt||tgt.faction!=='enemy'){msg('No enemy there.','#888');return false;}boltFX(lineCells(P.x,P.y,tx,ty),'*',col);return true;};
  const foesIn=r=>L.mons.filter(m=>m.faction==='enemy'&&m.hp>0&&!m.disguised&&dist(m.x,m.y,P.x,P.y)<=r&&L.vis[I(m.x,m.y)]);
  const ring=r=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx||dy)flash(P.x+dx,P.y+dy,'*',col,300);};
  const sm=s.spellMult;
  switch(key){
    case 'dart':if(!needT())return false;spellDamage(tgt,4,7,'arcane','arcane dart',col);return;
    case 'firebolt':if(!needT())return false;spellDamage(tgt,6,10,'fire','firebolt',col);if(tgt.hp>0&&R.ch(.35))applyStatus(tgt,'burn',3,Math.ceil(2*sm));return;
    case 'frostshard':if(!needT())return false;spellDamage(tgt,5,9,'cold','frost shard',col);if(tgt.hp>0)applyStatus(tgt,'slow',3);return;
    case 'spark':if(!needT())return false;spellDamage(tgt,4,10,'shock','spark',col);return;
    case 'mend':healActor(P,s.maxhp*.2+s.int/2);msg('Warm light mends your wounds.',col);flash(P.x,P.y,'+',col,400);return;
    case 'hex':if(!needT())return false;applyStatus(tgt,'curse',10);msg(`${cap(nm(tgt))} is hexed!`,col);return;
    case 'phase':teleportActor(P,8);flash(P.x,P.y,'*',col,300);msg('You phase through space.',col);onEnter();return;
    case 'holylight':if(!needT())return false;spellDamage(tgt,8,13,'holy','holy light',col);return;
    case 'entangle':if(!needT())return false;applyStatus(tgt,'root',5);msg(`Roots burst up and grip ${nm(tgt)}!`,col);return;
    case 'frostarmor':applyStatus(P,'frost',20);msg('A coat of ice hardens around you.',col);return;
    case 'flamewave':{const fs=foesIn(2);ring(2);if(!fs.length){msg('The flames find no one.','#888');return;}for(const m of fs){spellDamage(m,8,13,'fire','flame wave',col);if(m.hp>0)applyStatus(m,'burn',3,Math.ceil(2*sm));}return;}
    case 'chain':{if(!needT())return false;let cur=tgt;const hit=new Set();for(let i=0;i<4&&cur;i++){hit.add(cur);spellDamage(cur,8,14,'shock','lightning',col);
      const nx=L.mons.find(o=>!hit.has(o)&&o.faction==='enemy'&&o.hp>0&&dist(o.x,o.y,cur.x,cur.y)<=3);if(nx)boltFX(lineCells(cur.x,cur.y,nx.x,nx.y),'*',col);cur=nx;}return;}
    case 'venom':{const path=projPath(P.x,P.y,tx,ty,8);const e=path[path.length-1]||[tx,ty];boltFX(path,'*',col);
      for(const[dx,dy]of[[0,0],...DIRS8]){const x=e[0]+dx,y=e[1]+dy;flash(x,y,'░',col,400);const a=actorAt(x,y);if(a&&a.hp>0&&a.faction!=='ally'){if(a===P)G.causeHint='Choked on your own venom';spellDamage(a,3,6,'poison','venom',col);if(a.hp>0)applyStatus(a,'poison',6,Math.ceil((2+G.depth/2)*sm));}}return;}
    case 'terror':{const fs=foesIn(6).filter(m=>!m.f.boss);if(!fs.length){msg('No one to frighten.','#888');return false;}for(const m of fs){applyStatus(m,'fear',8);flash(m.x,m.y,'!',col,400);}msg('Shadows whisper terrors to your foes.',col);return;}
    case 'ward':P.wardHp=Math.round((10+s.int)*sm);applyStatus(P,'ward',30);msg(`A shimmering shield surrounds you (absorbs ${P.wardHp}).`,col);return;
    case 'regrowth':applyStatus(P,'regen',20);delete P.status.poison;msg('Life surges through you.',col);return;
    case 'thunder':{const fs=foesIn(2);ring(2);if(!fs.length){msg('Thunder rolls over empty stone.','#888');return;}for(const m of fs){spellDamage(m,10,16,'shock','thunderclap',col);if(m.hp>0)applyStatus(m,'stun',1);}return;}
    case 'siphon':{if(!needT())return false;const dd=spellDamage(tgt,10,16,null,'soul siphon',col);healActor(P,dd);return;}
    case 'haste':applyStatus(P,'haste',12);msg('Time slows around you.',col);return;
    case 'purify':for(const k of['poison','burn','slow','confuse','stun','root'])delete P.status[k];healActor(P,s.maxhp*.25);msg('You are cleansed.',col);return;
    case 'blizzard':{const fs=foesIn(6);if(!fs.length){msg('Snow swirls, finding no one.','#888');return false;}for(const m of fs){flash(m.x,m.y,'*',col,400);spellDamage(m,12,18,'cold','blizzard',col);if(m.hp>0)applyStatus(m,'slow',4);}return;}
    case 'meteor':{const path=projPath(P.x,P.y,tx,ty,9);const e=path[path.length-1]||[tx,ty];boltFX(path,'*',col);msg('A meteor crashes down!',col);
      for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const x=e[0]+dx,y=e[1]+dy;flash(x,y,'*',col,450);const a=actorAt(x,y);if(a&&a.hp>0&&a.faction!=='ally'){if(a===P)G.causeHint='Crushed by your own meteor';spellDamage(a,18,28,'fire','meteor',col);if(a.hp>0)applyStatus(a,'burn',3,Math.ceil(3*sm));}}return;}
    case 'wrath':{const fs=hostilesVisible();if(!fs.length){msg('No foe in sight.','#888');return false;}for(const m of fs){flash(m.x,m.y,'↯',col,400);spellDamage(m,12,20,'holy','divine wrath',col);}return;}
  }
}
function openSpells(){if(!P.spells.length){msg('You know no spells yet. Find spell tomes (§) in the Depths.','#888');return;}G.mode='spells';renderSpells();}
function renderSpells(){
  const rows=P.spells.map((k,i)=>{const sp=SPELLS[k];const sc=SCHOOL[sp.school];const ok=P.mp>=sp.mp;const f=spellFail(k);
    return `<div class="row" data-k="${k}" style="${ok?'':'opacity:.5'}"><span class="k">${String.fromCharCode(97+i)}</span> <span style="color:${sc[1]}">${sp.name}</span> <span class="mute">· ${sc[0]} ${sp.lvl} · ${sp.mp} MP · <span style="color:${f>30?'#e66':f>12?'#ec6':'#7d7'}">${f}% fail</span></span><div class="mute" style="white-space:normal;padding-left:1.6em;font-size:12px">${sp.desc}</div></div>`;}).join('');
  showOv(`<h2>Spellbook <span class="mute" style="font-size:13px">MP ${P.mp}/${pstats().maxmp} · Spell power ${Math.round(pstats().spellMult*100)}%</span></h2>
  <div class="mute" style="margin-bottom:8px"><span class="kh">Press a letter to cast. V recasts your last spell.</span><span class="th">Tap a spell to cast it.</span> Heavy armor raises failure; INT and level lower it.</div>${rows}
  <div class="actions"><button id="spx">Close<span class="kh"> (Esc)</span></button></div>`);
  ov.querySelectorAll('.row[data-k]').forEach(el=>el.onclick=()=>{ov.classList.remove('show');G.mode='play';castSpell(el.dataset.k);render();});
  $('spx').onclick=closeOv;}
function spellKey(e){const k=e.key;if(k==='Escape'){closeOv();return;}
  const i=k.length===1?k.charCodeAt(0)-97:-1;if(i>=0&&i<P.spells.length){ov.classList.remove('show');G.mode='play';castSpell(P.spells[i]);render();}
  else if(k==='Escape'||k==='C')closeOv();}
