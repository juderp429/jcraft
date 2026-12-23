# jcraft

A small 3D block-building game that runs in the browser.

**Play it: https://juderp429.github.io/jcraft/** (needs a keyboard and mouse)

| Control | Action |
| --- | --- |
| Mouse | Look around |
| W A D | Walk (hold Shift to run) |
| X or ↓ | Walk backward |
| Space | Jump, or swim up |
| Left click | Break a block |
| S | Place a block, or reverse a vehicle |
| K | Pick up the vehicle you're looking at, or put it down |
| T | Use or open what you're pointing at, pet an animal, or open a vehicle's storage |
| 0–9 or wheel | Choose a block |
| R | Return to the start (Creative) |
| C | Craft (Survival) |
| E | Eat berries (Survival) |
| B or I | Inventory: blocks, furniture and plants |
| N | Animal guide: see every type and bring one to you |
| F | Get in or out of a vehicle |
| V | Look from inside or outside a vehicle |
| M | Music on or off |
| Esc | Pause |

## The map

The map is 8,000 blocks wide, with the border 4,000 blocks from where you start. New land is made as you travel.
It is built from areas 320 blocks wide. Each has a grassland, snow, desert and underwater city, and four villages between them, plus sandy beaches along the sea. You start in the middle. Cities also have a mall, store, arcade, theater, hospital and nurse's office, and villages have a store and a nurse.
There are 49 kinds of furniture, toys and gadgets, and 9 kinds of snacks (press T to eat one). In Survival, beds skip quiet nights, ovens open crafting and phones warn you about attacks.
Press T to play arcade machines, trade at counters and heal at first-aid stations.
Prehistoric lands lie between those areas: a dinosaur jungle, fern prairie, volcano, red badlands, ice age tundra,
giant bug swamp, ancient sea and flying reptile cliffs. Dinosaurs and other prehistoric creatures live only there.
Survival enemies come in two kinds: Sparkfangs, punk lizards crackling with electricity, and Flame Knights with burning swords.
More than 1,000 types of animal, dinosaurs included, roam the land, sea and sky, and about 100 types of plant and several kinds of tree grow wild.
People live in every city and village. They watch TV, cook, read, shop, garden, chat, go to the movies and look after their pets. Press T to talk to one.
In Survival, prehistoric animals can hurt you. Hunters such as the T. rex chase you on sight. The others attack if you hit them or stand too close.
Theaters show six 3D movies: sit close to hear the soundtrack, and press T on the screen to change the movie.
Lava lakes lie in deep caves: look for a pair of lamp posts beside a tunnel,
or for secret stairs under three odd bricks in the floor of a town building. Chests in the buildings hold iron, coal and berries in Survival.

There are 14 kinds of vehicle around the towns: cars, police cars, race cars, motorbikes, buses, trucks,
fire trucks, ambulances, planes, helicopters, hot-air balloons, boats, submarines and a cruise ship. Drive with W, A, S and D.
Aircraft and submarines go up with Space and down with Shift. In Survival they burn coal, except the rowing boats.
Crashes, enemies and lava damage vehicles. A wrecked one comes back to its parking spot after 20 seconds.
A stone guardian looks after each city and village and fights enemies that come near.

## Modes

- **Creative**: unlimited blocks and no enemies.
- **Survival**: gather materials, craft with C and eat berries with E. Enemies attack every 5th night, a few more each time.
  Fifteen enemy hits will kill you if you don't heal, and dying costs you half of your materials.
- **Deathcore**: Survival with only three lives. Lose them all and the world is deleted, so you start again.

Each mode has its own world. Your worlds are saved in your browser, on that computer only.

## Code

- `index.html`: the page, menu and hotbar
- `game.js`: graphics, player movement and controls
- `survival.js`: Survival rules, crafting and enemies, with the main settings at the top
- `physics.js`: walking into and landing on blocks
- `blocks.js`: the list of blocks
- `world.js`: terrain and saving
- `mapmaker.js`: makes new land in the background
- `settlements.js`: cities and villages
- `vehicles.js`: how vehicles move
- `animals.js`: the list of animals, where they live and how they move
- `creatures.js`: 3D shapes of the animals
- `plants.js`: the list of plants and their shapes
- `guards.js`: the town guardians
- `models.js`: 3D models of enemies, guardians and vehicles
- `furniture.js`: shapes of beds, fridges, phones and so on
- `music.js`: the soundtrack, made up as you play
- `fun.js`: instruments and the arcade game
- `villagers.js`: the people in cities and villages, what they do all day, and their pets
- `movies.js`: the six theater movies, filmed live with the game's 3D models
- `textures.js`: draws the block pictures
- `vendor/`: [three.js](https://threejs.org) 0.188.0, minified with esbuild (MIT license)

There is no build step. To run it locally, use `python3 -m http.server` in this folder and open http://localhost:8000.
Pushing to `main` updates the live site.
