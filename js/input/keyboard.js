// Keyboard controls.
// ================= INPUT =================
const KEYDIR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],k:[0,-1],j:[0,1],h:[-1,0],l:[1,0],y:[-1,-1],u:[1,-1],b:[-1,1],n:[1,1],
  w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],Home:[-1,-1],PageUp:[1,-1],End:[-1,1],PageDown:[1,1]};
const CODEDIR={Numpad8:[0,-1],Numpad2:[0,1],Numpad4:[-1,0],Numpad6:[1,0],Numpad7:[-1,-1],Numpad9:[1,-1],Numpad1:[-1,1],Numpad3:[1,1]};
function keyDir(e){if(CODEDIR[e.code])return CODEDIR[e.code];return KEYDIR[e.key]||KEYDIR[e.key.toLowerCase&&e.key.length===1?e.key.toLowerCase():e.key]||null;}
document.addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT'&&e.target.type==='text'){if(e.key==='Enter'){keepName();startGame();}return;}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='F2'){e.preventDefault();toggleGfx();if(!G||G.mode==='title')openTitle();return;}
  if(!G||G.mode==='title'){titleKey(e);return;}
  routeKey(e);
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Tab'].includes(e.key))e.preventDefault();
});
function routeKey(e){
  switch(G.mode){
    case 'play':playKey(e);break;case 'target':targetKey(e);break;case 'inv':invKey(e);break;case 'shop':shopKey(e);break;case 'spells':spellKey(e);break;case 'pickup':pickupKey(e);break;case 'almanac':almKey(e);break;
    case 'perk':{const i=e.key.toLowerCase().charCodeAt(0)-97;if(e.key.length===1&&i>=0&&i<G.perkOpts.length)pickPerk(i);break;}
    case 'help':if(e.key==='Escape'||e.key==='?'||e.key==='Enter')closeOv();break;
    case 'dead':if(e.key==='Enter'){e.preventDefault();pick.seed='';openTitle();}break;
  }
}
function titleKey(e){const k=e.key;
  if(k==='Enter'){keepName();startGame();return;}
  if(k==='r'||k==='R'){randomHero();return;}
  const ri=k.charCodeAt(0)-97;const rk=Object.keys(RACES);if(k.length===1&&ri>=0&&ri<rk.length){pick.race=rk[ri];keepName();openTitle();return;}
  const ci=+k-1;const ck=Object.keys(CLASSES);if(/^[1-7]$/.test(k)){pick.cls=ck[ci];keepName();openTitle();}}
function playKey(e){
  if(G.over)return;const k=e.key;
  const d=keyDir(e);
  if(d&&!(e.code&&e.code.startsWith('Digit'))){tryMove(d[0],d[1]);render();return;}
  if(/^[1-4]$/.test(k)&&!e.code.startsWith('Numpad')){useAbility(+k-1);render();return;}
  switch(k){
    case '.':case ' ':case 'z':case 'Clear':endTurn();break;
    case '5':endTurn();break;
    case 'i':case 'I':case 'e':openInv();return;
    case 'o':case 'O':case 'x':autoExplore();return;
    case '>':descend();break;
    case 'r':rest();return;
    case 'f':case 'F':case 't':fireOrThrow();break;
    case 'p':case 'Enter':interact();break;
    case 'g':case ',':pickupCmd();return;
    case 'c':case 'C':openSpells();return;
    case 'm':case 'M':openAlmanac();return;
    case 'v':case 'V':if(G.lastSpell&&P.spells.includes(G.lastSpell))castSpell(G.lastSpell);else openSpells();break;
    case '?':openHelp();return;
    case '+':case '=':zoomStep(1);return;
    case '-':case '_':zoomStep(-1);return;
  }
  render();
}
window.addEventListener('resize',resize);
