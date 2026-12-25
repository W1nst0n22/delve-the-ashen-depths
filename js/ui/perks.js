// Perk choice screen.
// ----- Perks -----
function openPerks(){
  const pool=Object.keys(PERKS).filter(k=>!(PERKS[k].once&&P.perks.includes(k)));R.shuffle(pool);
  const n=3+(RACES[P.race].extraPerk||0);G.perkOpts=pool.slice(0,n);G.mode='perk';
  showOv(`<h2>Level ${P.lvl}! Choose a perk</h2><div class="mute"><span class="kh">Press a letter or click.</span><span class="th">Tap one to take it.</span></div><div class="opts">${G.perkOpts.map((k,i)=>`<div class="opt" data-i="${i}"><b><span class="k">${String.fromCharCode(97+i)}</span> ${PERKS[k].name}</b><small>${PERKS[k].desc}</small></div>`).join('')}</div>`);
  ov.querySelectorAll('.opt').forEach(el=>el.onclick=()=>pickPerk(+el.dataset.i));}
function pickPerk(i){const k=G.perkOpts[i];if(!k)return;P.perks.push(k);msg(`You gain ${PERKS[k].name}.`,'#ffd84a');G.pendingPerks--;
  const s=pstats();P.hp=Math.min(s.maxhp,P.hp+(PERKS[k].mods.maxhp||0));closeOv();if(G.pendingPerks>0)openPerks();}
