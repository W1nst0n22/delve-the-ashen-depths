// Merchant screen.
// ----- Shop -----
function openShop(m){G.mode='shop';G.shop={m,tab:0,idx:0};renderShop();}
function renderShop(){const sh=G.shop;const list=sh.tab===0?sh.m.stock:P.inv;sh.idx=clamp(sh.idx,0,Math.max(0,list.length-1));
  const price=it=>sh.tab===0?Math.round(itemValue(it)*1.2):Math.max(1,Math.floor(itemValue(it)*.35));
  const rows=list.length?list.map((it,i)=>`<div class="row ${sh.idx===i?'cur':''}" data-i="${i}"><span class="k">${String.fromCharCode(97+i)}</span> ${itemIcon(it)} <span style="color:${itemColor(it)}">${esc(itemName(it))}</span> <span style="float:right;color:#ffd84a">${price(it)}g</span></div>`).join(''):'<div class="mute">Nothing here.</div>';
  const it=list[sh.idx];
  showOv(`<h2>The Merchant <span class="mute" style="font-size:13px">"Coin for steel, friend." · You have <span style="color:#ffd84a">${P.gold}</span> gold</span></h2>
  <div class="actions" style="margin:0 0 10px"><button data-t="0" style="${sh.tab===0?'border-color:var(--acc)':''}">Buy</button><button data-t="1" style="${sh.tab===1?'border-color:var(--acc)':''}">Sell</button><span class="mute kh" style="align-self:center">Tab switch · ↑↓ or letter select · Enter ${sh.tab===0?'buy':'sell'} · Esc leave</span></div>
  <div class="inv" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)"><div class="scrl">${rows}</div><div class="det scrl">${it?`<div class="nm" style="color:${itemColor(it)}">${esc(itemName(it))}</div><div style="margin-top:6px">${itemDetails(it,false)}</div><div class="actions"><button data-a="go">${sh.tab===0?'Buy':'Sell'} for ${price(it)}g</button></div>`:''}</div></div>`,'fixed',true);
  ov.querySelectorAll('.row').forEach(el=>el.onclick=()=>{const i=+el.dataset.i;if(!TOUCH&&sh.idx===i)shopAct();else{sh.idx=i;renderShop();}});
  ov.querySelectorAll('button[data-t]').forEach(b=>b.onclick=()=>{sh.tab=+b.dataset.t;sh.idx=0;renderShop();});
  const g=ov.querySelector('button[data-a=go]');if(g)g.onclick=shopAct;}
function shopAct(){const sh=G.shop;if(sh.tab===0){const it=sh.m.stock[sh.idx];if(!it)return;const pr=Math.round(itemValue(it)*1.2);if(P.gold<pr){msg('You cannot afford that.','#f96');renderShop();return;}
    let bought=it;if((it.type==='potion'||it.type==='scroll')&&it.qty>1)bought=Object.assign({},it,{uid:UID++,qty:1});
    if(!addToInv(bought)){msg('Your pack is full.','#f96');renderShop();return;}P.gold-=pr;if(bought===it)sh.m.stock.splice(sh.idx,1);else it.qty--;msg(`You buy ${itemName(Object.assign({},bought,{qty:1}))}.`,'#ffd84a');}
  else{const it=P.inv[sh.idx];if(!it)return;const pr=Math.max(1,Math.floor(itemValue(it)*.35));let sold=it;
    if((it.type==='potion'||it.type==='scroll')&&it.qty>1){it.qty--;sold=Object.assign({},it,{uid:UID++,qty:1});}else P.inv.splice(sh.idx,1);
    P.gold+=pr;const same=(sold.type==='potion'||sold.type==='scroll')&&sh.m.stock.find(o=>o.type===sold.type&&o.kind===sold.kind);if(same)same.qty+=1;else sh.m.stock.push(sold);
    msg(`You sell ${itemName(Object.assign({},sold,{qty:1}))} for ${pr} gold.`,'#ffd84a');}
  renderShop();renderSide();renderLog();}
function shopKey(e){const sh=G.shop;const k=e.key;
  if(k==='Escape'){closeOv();return;}
  if(k==='Tab'||k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();sh.tab=1-sh.tab;sh.idx=0;}
  else if(k==='ArrowDown'){sh.idx++;}else if(k==='ArrowUp'){sh.idx=Math.max(0,sh.idx-1);}
  else if(k==='Enter'){shopAct();return;}
  else if(/^[a-z]$/.test(k)){sh.idx=k.charCodeAt(0)-97;} // letters select; Enter confirms
  renderShop();}
