// Mouse hover and Look descriptions.
// ================= HOVER / LOOK =================
cv.addEventListener('mousemove',e=>{if(fromTouch()||!G||!L||G.mode!=='play')return;const r=cv.getBoundingClientRect();const x=Math.floor((e.clientX-r.left-offX)/CW)+camX,y=Math.floor((e.clientY-r.top-offY)/CH)+camY;
  if(!inb(x,y)||!L.seen[I(x,y)]){$('hover').textContent='';return;}$('hover').innerHTML=lookAt(x,y);});
cv.addEventListener('click',e=>{if(fromTouch()||!G||!L)return;const r=cv.getBoundingClientRect();const x=Math.floor((e.clientX-r.left-offX)/CW)+camX,y=Math.floor((e.clientY-r.top-offY)/CH)+camY;if(!inb(x,y))return;
  if(G.mode==='target'){G.tgt.x=x;G.tgt.y=y;confirmTarget();return;}
  if(G.mode!=='play')return;if(x===P.x&&y===P.y){interact();render();return;}
  if(dist(x,y,P.x,P.y)===1){tryMove(x-P.x,y-P.y);render();return;}if(L.seen[I(x,y)])travelTo(x,y);});
function loreText(m,plain){const lo=G.lore[m.key]||{};const w=[],r=[],im=[];
  for(const k in lo){const v=m.res[k]||0;if(v<0)w.push(k);else if(v>=100)im.push(k);else if(v>0)r.push(k);}
  const col=k=>plain?k:`<span style="color:${DCOL[k]||'#ccc'}">${k}</span>`;
  const out=[];if(w.length)out.push('weak: '+w.map(col).join(', '));if(r.length)out.push('resists: '+r.map(col).join(', '));if(im.length)out.push('immune: '+im.map(col).join(', '));
  return out.length?out.join(' · '):'weaknesses unknown';}
function lookAt(x,y){const k=I(x,y);const parts=[];const vis=L.vis[k];const s=pstats();
  if(vis){const a=x===P.x&&y===P.y?P:monAt(x,y);
    if(a===P)parts.push('You.');
    else if(a&&a.disguised)parts.push('<span style="color:#ffcc44">A treasure chest.</span>');
    else if(a&&(!a.f.invis||s.seeInv||dist(x,y,P.x,P.y)<=1)){const st=Object.keys(a.status).map(k=>STNAME[k]?.[0]||k).join(', ');
      const ms=mstats(a);const hit=clamp(s.acc-ms.eva,10,97);
      parts.push(`<span style="color:${a.c}">${esc(monName(a))}</span>${a.faction==='ally'?' (ally)':a.faction==='neutral'?' (bump to trade)':''} — HP ${a.hp}/${a.maxhp}, dmg ${a.dmg[0]}-${a.dmg[1]}, armor ${a.armor}${a.faction==='enemy'?`, your hit ${hit}%`:''}${a.awake||a.faction!=='enemy'?'':', asleep'}${st?' ['+st+']':''}${a.faction==='enemy'?' · '+loreText(a):''}`);}}
  const its=L.items.filter(o=>o.x===x&&o.y===y&&(o.known||vis));for(const o of its)parts.push(`<span style="color:${itemColor(o.it)}">${esc(itemName(o.it))}</span>`);
  const t=L.t[k];const tn={0:'stone wall',1:'floor',2:'closed door',3:'open door',4:L.sealed?'sealed stairs':'stairs down',5:'shallow water',6:'lava!',11:(()=>{const f=L.feat.get(k);return f&&f.fuel>0?`${f.fuel>=2?'campfire':'low campfire'} (${f.fuel} rest${f.fuel>1?'s':''} left — walk into it or press R)`:'cold campfire ashes (used up)';})(),7:'shrine',8:'fountain',9:'chest',10:'rubble'}[t];
  const tr=L.traps.get(k);if(tr&&!tr.hidden)parts.push(`<span style="color:#fc6">${trapName(tr.kind)}</span>`);
  if(!parts.length||t!==T.FLOOR)parts.push(tn);
  return parts.join(' · ');}
