// Inventory and equipment screen.
// ----- Inventory -----
const SLOTS=[['weapon','Weapon'],['offhand','Off-hand'],['head','Head'],['body','Body'],['hands','Hands'],['feet','Feet'],['cloak','Cloak'],['amulet','Amulet'],['ring1','Ring'],['ring2','Ring']];
function openInv(){G.mode='inv';G.inv={col:0,idx:0};renderInv();}
function invSel(){const v=G.inv;if(v.col===0)return{it:P.inv[v.idx],slot:null};const sl=SLOTS[v.idx];return{it:P.equip[sl[0]],slot:sl[0]};}
const CMP=[['dmgMin','Min damage'],['dmgMax','Max damage'],['armor','Armor'],['eva','Evasion'],['acc','Accuracy'],['crit','Crit chance'],['maxhp','Max HP'],['maxmp','Max MP'],['speed','Speed'],['spellMult','Spell power'],['str','Strength'],['dex','Dexterity'],['int','Intelligence'],['con','Constitution'],['lifesteal','Lifesteal'],['thorns','Thorns'],['rFire','Fire res'],['rCold','Cold res'],['rPois','Poison res'],['sight','Sight'],['mf','Magic find']];
function renderInv(){
  const v=G.inv;v.idx=clamp(v.idx,0,Math.max(0,(v.col===0?P.inv.length:SLOTS.length)-1));
  const s=pstats();
  const pack=P.inv.length?P.inv.map((it,i)=>`<div class="row ${v.col===0&&v.idx===i?'cur':''}" data-c="0" data-i="${i}"><span class="k">${String.fromCharCode(97+i)}</span> ${itemIcon(it)} <span style="color:${itemColor(it)}">${esc(itemName(it))}</span></div>`).join(''):'<div class="mute">Your pack is empty.</div>';
  const eq=SLOTS.map(([k,n],i)=>{const it=P.equip[k];return `<div class="row ${v.col===1&&v.idx===i?'cur':''}" data-c="1" data-i="${i}"><span class="sl">${n}</span>${it?`${itemIcon(it)} <span style="color:${itemColor(it)}">${esc(itemName(it))}</span>`:'<span style="color:#555">—</span>'}</div>`;}).join('');
  const {it,slot}=invSel();let det='<div class="mute">Select an item.</div>';
  if(it){const lines=itemDetails(it,true);
    let cmp='';
    if(['weapon','armor','jewel'].includes(it.type)){
      const after=slot?pstats(Object.assign({},P.equip,{[slot]:null})):hypothetical(it);
      const rows=CMP.map(([k,n])=>{let a=s[k],b=after[k];if(k==='spellMult'){a=Math.round(a*100);b=Math.round(b*100);}const d=Math.round((b-a)*100)/100;if(!d)return '';return `<div class="sr"><span>${n}</span><b>${a} → ${b}</b><span class="${d>0?'up':'dn'}">${d>0?'+':''}${d}</span></div>`;}).join('');
      cmp=`<div class="sh">${slot?'If removed':'If equipped'+(P.equip[equipSlotFor(it)]?` (replaces ${esc(itemName(P.equip[equipSlotFor(it)],false))})`:'')}</div>${rows||'<div class="mute">No change.</div>'}`;}
    const acts=slot?`<button data-a="unequip"><span class="k">Enter</span> Unequip</button>`:
      `<button data-a="use"><span class="k">Enter</span> ${['weapon','armor','jewel'].includes(it.type)?'Equip':it.type==='potion'?'Drink':it.type==='scroll'||it.type==='tome'?'Read':it.type==='wand'?'Zap':'Throw'}</button>${it.slot==='ring'?'<button data-a="ring2"><span class="k">2</span> Equip in ring slot 2</button>':''}<button data-a="drop"><span class="k">d</span> Drop</button>`;
    det=`<div class="nm" style="color:${itemColor(it)}">${esc(itemName(it))}</div><div class="mute">${it.rar!=null?RAR[it.rar].n+' · ':''}value ${itemValue(it)}g</div><div style="margin-top:6px">${lines}</div>${cmp}<div class="actions">${acts}</div>`;}
  showOv(`<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap"><h2>Inventory <span class="mute" style="font-size:13px">${P.inv.length}/26 · ${P.gold} gold</span></h2><span class="mute kh">↑↓ select · ←→ / Tab switch list · Enter use/equip · d drop · ? Almanac · Esc close</span></div>
  <div class="inv inv3"><div class="scrl"><h3 class="mute" style="margin:0 0 4px;font-size:13px">Backpack</h3>${pack}</div><div class="scrl"><h3 class="mute" style="margin:0 0 4px;font-size:13px">Equipped</h3>${eq}
  <div class="mute" style="margin-top:10px;font-size:12px">Dmg ${s.dmgMin}-${s.dmgMax} · Armor ${s.armor} · Eva ${s.eva} · Acc ${s.acc} · Crit ${s.crit}% · Spell ${Math.round(s.spellMult*100)}% · Res F${s.rFire}/C${s.rCold}/P${s.rPois}</div></div><div class="det scrl">${det}</div></div>`,'fixed',true);
  ov.querySelectorAll('.row').forEach(el=>el.onclick=()=>{const c=+el.dataset.c,i=+el.dataset.i;if(!TOUCH&&v.col===c&&v.idx===i){invAction();return;}v.col=c;v.idx=i;renderInv();});
  ov.querySelectorAll('button[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='drop')invDrop();else if(a==='ring2')invAction('ring2');else invAction();});
  ov.querySelectorAll('[data-topic]').forEach(a=>a.onclick=ev=>{ev.stopPropagation();openAlmanac(a.dataset.topic,'inv');});
  const cur=ov.querySelector('.row.cur');if(cur)cur.scrollIntoView({block:'nearest'});
}
function invAction(ringSlot){const{it,slot}=invSel();if(!it)return;
  if(slot){unequip(slot);renderInv();return;}
  if(['weapon','armor','jewel'].includes(it.type)){equip(it,ringSlot&&it.slot==='ring'?ringSlot:null);renderInv();renderSide();return;}
  if(it.type==='potion'||it.type==='scroll'||it.type==='tome'){ov.classList.remove('show');G.mode='play';useItem(it);if(G.mode==='play'&&!G.over)render();return;}
  useItem(it);}
function invDrop(){const{it,slot}=invSel();if(!it||slot)return;P.inv.splice(P.inv.indexOf(it),1);L.items.push({x:P.x,y:P.y,it,stood:1});msg(`You drop ${itemName(it)}.`,'#999');renderInv();}
function invKey(e){const v=G.inv;const k=e.key;
  if(k==='Escape'||k==='i'||k==='I'){closeOv();return;}
  if(k==='ArrowDown'||k==='j'){v.idx++;}else if(k==='ArrowUp'||k==='k'){v.idx=Math.max(0,v.idx-1);}
  else if(k==='ArrowLeft'||k==='ArrowRight'||k==='Tab'||k==='h'||k==='l'){e.preventDefault();v.col=1-v.col;v.idx=0;}
  else if(k==='Enter'||k==='e'){invAction();return;}
  else if(k==='2'){invAction('ring2');return;}
  else if(k==='d'){invDrop();return;}
  else if(k==='?'||k==='m'){const{it}=invSel();openAlmanac(it&&it.type==='weapon'?'scaling':it&&it.type==='armor'?'armor':it&&it.type==='tome'?'spellfail':it&&(it.type==='potion'||it.type==='scroll')?'ident':null,'inv');return;}
  renderInv();}
