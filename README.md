# Delve: the Ashen Depths

A browser roguelike written in plain JavaScript, HTML and CSS. You don't need a build step or a server: open `index.html` in a browser to play. Keep the folder together, because the page loads the other files from it.

## Layout

```
index.html              Page markup; loads the CSS and every script in order
css/style.css           All styling (layout, panels, pop-ups, touch controls)
assets/
  dawnlike-atlas.png    The DawnLike sprites the game uses, packed into one image
js/
  data/                 Definitions only: what things are, no game logic
    atlas.js            Sprite name -> cell in the atlas image
    races-classes.js    Races and classes
    abilities.js        Class abilities
    perks.js            Level-up perks
    monsters.js         Monsters, elites, bosses, resistances
    items.js            Weapons, armor, potions, scrolls, wands, tomes, trinkets
    tiles.js            Tile types
  core/
    util.js             $, clamp, esc, cap
    rng.js              Seeded random numbers
    state.js            G (the run) and L (the current floor)
    messages.js         Message log
    turns.js            Turn loop
  world/
    mapgen.js           Floor generation
    itemgen.js          Item creation, loot
    fov.js              Field of view
  player/
    stats.js            Derived stats
    actions.js          Moving, attacking, pickup, stairs, auto-explore, campfires
  combat/combat.js      Damage, resistances, status effects, death
  ai/
    distance-map.js     Pathing map
    monster-ai.js       Monster behaviour
  magic/
    abilities.js        Running abilities
    spells.js           Spells
    targeting.js        Targeting mode
  items/use.js          Using and equipping items
  render/
    render.js           ASCII drawing, camera, sidebar
    sprites.js          Sprite drawing, graphics toggle, zoom
    fx.js               Flashes and projectiles
  ui/                   Pop-up screens: inventory, almanac, perks, shop, help, title
  input/
    keyboard.js         Keyboard controls
    touch.js            Touch controls
  main.js               Startup (always last)
```

## How the files work together

- **Shared names:** every file is a normal script, and all files share the same global names. A function defined in `combat.js` can be called from `spells.js` with no imports.
- **Load order:** the order of the `<script>` tags in `index.html` matters only for code that runs at load time, such as data tables or a line that calls a function right away. Data files come first and `main.js` comes last, so code inside functions can use anything from any file.
- **No modules:** the game doesn't use JavaScript modules (`import`/`export`). Browsers block modules on pages opened straight from a folder, and avoiding them is what lets you double-click `index.html` to play.

## Adding a new system

1. Create a file in the folder that fits it, for example `js/world/weather.js`.
2. Add `<script src="js/world/weather.js"></script>` to `index.html`. Put it after the data and core files it uses and before `main.js`.
3. Hook the new system into the existing code where it needs to run. For example, call it from the turn loop in `core/turns.js` or from floor generation in `world/mapgen.js`.

New monsters, items, races or classes usually need only a new entry in the matching `js/data/` file. For a new sprite, add its name to `js/data/atlas.js` and its 16x16 picture to the atlas image.

## Credits

The sprites are from the DawnLike tileset by DragonDePlatino, using DawnBringer's palette (CC-BY-SA 3.0 / CC-BY 4.0). Keep these credits if you share the game.
