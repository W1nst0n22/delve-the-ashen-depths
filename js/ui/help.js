// Help screen and credits.
// ----- Help -----
function openHelp(){G.mode='help';showOv(`<h2>How to play</h2>
<div class="inv" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))"><div class="th" style="grid-column:1/-1">
<b>Move / attack</b>: use the pad (hold to keep walking; it stops when a foe appears), or tap the map. Tapping far away travels there; with foes in view it takes a single step. Walk into enemies to attack.<br>
<b>Pad center</b>: wait a turn, or confirm while aiming.<br>
<b>Inspect</b>: hold a finger on a tile, an ability, a spell or a foe in the list. The Look button does the same for your next tap.<br>
<b>Aim</b>: tap a foe to aim, tap it again or Confirm to use. Prev and Next cycle foes.<br>
<b>Map</b>: pinch or use − + to zoom, drag to look around.<br>
<b>Abilities and spells</b>: tap them in the panel.<br>
<b>Fire</b> shoots a bow or throws · <b>Grab</b> picks up · <b>Use</b> prays or drinks · <b>Rest</b> walks to a campfire and rests, since wounds only close to half your max HP elsewhere.
</div><div class="kh">
<b>Move / attack</b><br>Arrow keys, WASD, numpad, or vi-keys (hjkl yubn). Walk into enemies to attack, into doors to open, into chests to loot. Click the map to travel.<br><br>
<b>Wait</b> <span class="k">.</span> or <span class="k">space</span> or <span class="k">5</span><br>
<b>Rest at a campfire</b> <span class="k">r</span> or walk into it (Ψ). R also walks you to the nearest campfire you've seen. Away from fires, wounds only close to half your max HP.<br>
<b>Auto-explore</b> <span class="k">o</span> (stops when enemies appear)<br>
<b>Descend</b> <span class="k">&gt;</span> (travels to known stairs)<br>
<b>Pick up</b> <span class="k">g</span> or <span class="k">,</span> (gold is automatic)<br>
<b>Pray / drink at fountain</b> <span class="k">p</span>
</div><div class="kh">
<b>Graphics</b> <span class="k">F2</span> switches between sprites and ASCII; <span class="k">+</span>/<span class="k">-</span> zoom.<br><br><b>The Delver's Almanac</b> <span class="k">m</span> — bestiary, how every stat works, and your journal.<br><br><b>Inventory &amp; gear</b> <span class="k">i</span> — swap equipment any time for free; see stat changes before you commit.<br><br>
<b>Abilities</b> <span class="k">1</span>-<span class="k">4</span><br>
<b>Cast a spell</b> <span class="k">c</span> · <b>recast last</b> <span class="k">v</span><br>
<b>Fire bow / throw</b> <span class="k">f</span><br>
<b>Targeting</b>: Tab cycles foes, arrows move the cursor, Enter or F fires, Esc cancels. Clicking works too.
</div><div class="goal">
<b>Goal</b>: descend 15 floors and slay Vorgath the Ashen Wyrm. Guardians on floors 5 and 10 seal the stairs until slain.<br><br>
Potions and scrolls start unidentified and change every run. Gold buys gear from wandering merchants. Rings go in two slots. Two-handed weapons block the off-hand.<br><br>
<span style="color:#ffe04a">Yellow-backed</span> foes are elites with a special trait and guaranteed loot.<br><br>
<b>Weaknesses</b>: weapons deal <span style="color:#e8e8e8">slash</span>, <span style="color:#d8d0a0">pierce</span> or <span style="color:#c8a880">blunt</span> damage, and spells deal fire, cold, shock, poison, holy or arcane. Each monster is weak to some types and resists others. You discover them by hitting; hover over (or hold a finger on) a monster to see what you know. Carry a backup weapon and swap it in from your pack.<br><br>
<b>Seeds</b>: your seed is under your name. Copy it and share it, or type one on the start screen. The same seed builds the same floors, monsters and floor loot; what happens in fights depends on your choices.<br><br><b>Magic</b>: any class can learn spells from tomes (§). Failure chance falls with INT and level and rises with heavy armor.
</div></div><div class="mute" style="margin-top:12px;font-size:12px">Sprites: DawnLike 16x16 tileset by DragonDePlatino, colour palette by DawnBringer. Licensed CC-BY-SA 3.0 / CC-BY 4.0. Found on OpenGameArt.org (search "DawnLike").</div><div class="actions"><button onclick="">Close<span class="kh"> (Esc)</span></button></div>`);
ov.querySelector('.actions button').onclick=closeOv;}
