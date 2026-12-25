// Startup. Keep this file last.
// test hook
window.__delve={spawnMon,applyStatus,monSummon,dealDamage,openShop,shopAct,readTome,genLevel,dropAt,computeFOV,mkTome,mkPotion,mkWeapon,mkArmor,threats,monAct,openAlmanac,castSpell,pickupCmd,spellFail,get G(){return G;},get P(){return P;},get L(){return L;},startGame,pick,tryMove,endTurn,autoExplore,descend,useAbility,hostilesVisible,openInv,closeOv,pickPerk,confirmTarget,interact,equip,useItem};

if(matchMedia('(pointer:coarse)').matches)setTouch();
resize();openTitle();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{resize();});
