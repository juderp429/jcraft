// Story mode: the radio, the chapters and the blueprints. The rules it changes are in survival.js, and game.js draws it.
// Saved with the rest of your Survival things, as `story`.

import { named, GLASS, DUST, WATER } from "./blocks.js";

export const WORKBENCH = named("Workbench"), FURNACE = named("Furnace"), ANTENNA = named("Antenna"), ANVIL = named("Anvil"), FORGE = named("Forge"), PAD = named("Launch pad");
export const GENERATOR = named("Generator"), BENCH = named("Circuit bench"), DEEP = named("Deep drill");
const COPPER_ORE = named("Copper ore"), COPPER = named("Copper bar"), BRICKS = 8;
const SILVER_ORE = named("Silver ore"), SILVER = named("Silver bar"), GOLD_ORE = named("Gold ore"), GOLD = named("Gold bar"), DIAMOND_ORE = named("Diamond ore"), DIAMOND = named("Diamond");
const BARON = 31, WORM = 17; // numbers from FOE_KINDS in survival.js
const WOOD = 5, PLANKS = 7, STONE = 3;
const CONTROL = "Mission Control", DOOMZOLT = "DOOMZOLT";
const NEAR = 6; // how close a machine has to be, in blocks

// Things you carry that aren't blocks.
export const STORY_ITEMS = { ironore: "iron ore", copperore: "copper ore", steel: "steel", plate: "steel plates", wire: "copper wire",
  battery: "batteries", silverore: "silver ore", circuit: "circuit boards", tracker: "Bolt Tracker", core: "Power Core", goldore: "gold ore", motor: "drill motors", crystal: "deep crystals" };
// Rocket parts: you carry them to the Launch pad and press T.
const PARTS = { core: "Power Core" };
// What a block gives in Story, when that isn't what Survival gives.
export const STORY_GIVES = { 11: ["ironore", 3], [COPPER_ORE]: ["copperore", 1], [SILVER_ORE]: ["silverore", 1], [GOLD_ORE]: ["goldore", 1] };
// The pickaxe these need in Story: 4 is steel, and 5 is the Power drill.
const STORY_PICKS = { [GOLD_ORE]: 4, [DIAMOND_ORE]: 5 };

// Blueprints: recipes that Mission Control sends you. at: the machine you must stand near. from: [chapter, step] when it arrives.
export const BLUEPRINTS = [
  { name: "Workbench", use: "Tools are made here. Put it down with S", cost: { [PLANKS]: 4 }, gives: [WORKBENCH, 1], hold: WORKBENCH, from: [0, 1] },
  { name: "Furnace", use: "Melts ore into metal. Put it down with S", cost: { [STONE]: 8 }, gives: [FURNACE, 1], hold: FURNACE, at: WORKBENCH, from: [0, 4] },
  { name: "2 iron", use: "Melt iron ore into iron", cost: { ironore: 2, coal: 1 }, gives: ["iron", 2], at: FURNACE, from: [0, 5] },
  { name: "4 glass", use: "Melt sand into glass", cost: { 4: 4, coal: 1 }, gives: [GLASS, 4], at: FURNACE, from: [0, 5] },
  { name: "Antenna", use: "Picks up radio signals from far away. Put it down under the open sky", cost: { iron: 6, [PLANKS]: 4, coal: 2 }, gives: [ANTENNA, 1], hold: ANTENNA, at: WORKBENCH, from: [0, 6] },
  { name: "4 bricks", use: "Bake stone into bricks. Slowest for enemies to break", cost: { [STONE]: 4, coal: 1 }, gives: [BRICKS, 4], at: FURNACE, from: [1, 0] },
  { name: "Copper bar", use: "Melt copper ore into copper", cost: { copperore: 1, coal: 1 }, gives: [COPPER, 1], at: FURNACE, from: [1, 1] },
  { name: "Anvil", use: "Metal is hammered into shape here. Put it down with S", cost: { iron: 4 }, gives: [ANVIL, 1], hold: ANVIL, at: WORKBENCH, from: [1, 3] },
  { name: "4 copper wire", use: "Hammer copper into wire", cost: { [COPPER]: 1 }, gives: ["wire", 4], at: ANVIL, from: [1, 4] },
  { name: "Forge", use: "Much hotter than a Furnace: it makes steel. Put it down with S", cost: { [BRICKS]: 12, iron: 4, [COPPER]: 2 }, gives: [FORGE, 1], hold: FORGE, at: ANVIL, from: [1, 4] },
  { name: "Steel", use: "Iron and coal, made very hot. Much stronger than iron", cost: { iron: 2, coal: 2 }, gives: ["steel", 1], at: FORGE, from: [1, 5] },
  { name: "Steel sword", use: "Hits seven times as hard as your hands", cost: { [PLANKS]: 2, steel: 4 }, tool: ["sword", 4], at: ANVIL, from: [1, 5] },
  { name: "Steel plate", use: "Hammer steel flat. Rockets are made of these", cost: { steel: 2 }, gives: ["plate", 1], at: ANVIL, from: [1, 6] },
  { name: "Launch pad", use: "Where the rocket will stand. Put it down under the open sky", cost: { plate: 4, [BRICKS]: 8, wire: 8 }, gives: [PAD, 1], hold: PAD, at: ANVIL, from: [1, 7] },
  // Chapter 3
  { name: "6 redstone", use: "Red dust that carries electricity", cost: { iron: 1, coal: 1 }, gives: [DUST, 6], at: FURNACE, from: [2, 0] },
  { name: "Generator", use: "Makes electricity. Put it down with S", cost: { plate: 2, wire: 8, [DUST]: 4 }, gives: [GENERATOR, 1], hold: GENERATOR, at: ANVIL, from: [2, 1] },
  { name: "Battery", use: "Electricity you can carry", cost: { [COPPER]: 1, iron: 1, coal: 2 }, gives: ["battery", 1], at: GENERATOR, from: [2, 2] },
  { name: "Circuit bench", use: "For tiny, clever parts. Put it down with S", cost: { [PLANKS]: 6, plate: 1, battery: 2 }, gives: [BENCH, 1], hold: BENCH, at: WORKBENCH, from: [2, 3] },
  { name: "Silver bar", use: "Melt silver ore into silver", cost: { silverore: 1, coal: 1 }, gives: [SILVER, 1], at: FORGE, from: [2, 4] },
  { name: "Circuit board", use: "The brain of every machine", cost: { [SILVER]: 1, wire: 4, [DUST]: 2 }, gives: ["circuit", 1], at: BENCH, from: [2, 5] },
  { name: "Bolt Tracker", use: "Points the way to Baron Bolt", cost: { circuit: 2, battery: 2 }, gives: ["tracker", 1], at: BENCH, from: [2, 6] },
  // Chapter 4
  { name: "Steel pickaxe", use: "Mines gold, and digs faster still", cost: { [PLANKS]: 3, steel: 4 }, tool: ["pick", 4], at: ANVIL, from: [3, 0] },
  { name: "Gold bar", use: "Melt gold ore into gold", cost: { goldore: 1, coal: 1 }, gives: [GOLD, 1], at: FORGE, from: [3, 1] },
  { name: "Drill motor", use: "Spins very, very fast", cost: { circuit: 2, battery: 2, wire: 8, plate: 2 }, gives: ["motor", 1], at: BENCH, from: [3, 3] },
  { name: "Power drill", use: "Mines diamonds, and digs fastest of all", cost: { motor: 1, steel: 6, [GOLD]: 2 }, tool: ["pick", 5], at: ANVIL, from: [3, 4] },
  { name: "Deep drill", use: "Drills right through the bedrock. Put it down at the very bottom of the world", cost: { motor: 1, plate: 6, [DIAMOND]: 2, battery: 2 }, gives: [DEEP, 1], hold: DEEP, at: ANVIL, from: [3, 6] },
].map(r => ({ ...r, group: "Mission" }));
const MACHINE_NAMES = { [WORKBENCH]: "Workbench", [FURNACE]: "Furnace", [ANVIL]: "Anvil", [FORGE]: "Forge", [GENERATOR]: "Generator", [BENCH]: "Circuit bench" };
const MACHINES = new Set([WORKBENCH, FURNACE, ANTENNA, ANVIL, FORGE, PAD, GENERATOR, BENCH, DEEP]); // enemies can't break these in Story
// Survival recipes that Story leaves out: it has its own, or they don't belong.
const LEFT_OUT = new Set(["Workbench", "Furnace", "Boss bell", "4 glass", "Antenna", "4 bricks", "Anvil", "Forge", "Launch pad", "Moon rocket", "Copper bar", "6 × Redstone", "Generator", "Circuit bench", "Deep drill", "Silver bar", "Gold bar"]);

// A step is done when have(story) reaches need, or when its event happens. tip: how to do it. says: what the radio says when it starts.
export const CHAPTERS = [
  {
    title: "The Radio", about: "A voice on the radio needs your help.",
    steps: [
      { text: "Get 3 wood", tip: "Hold left click on a tree trunk", have: s => s.total(WOOD), need: 3,
        says: [[CONTROL, "Kssht... Hello? Hello! Is somebody there? This is Mission Control."], [CONTROL, "Something is wrong with the Moon, and I need your help. But first, you need tools."], [CONTROL, "Find a tree, and hold left click on it to get wood."]] },
      { text: "Craft a Workbench and put it down", tip: "Press C. Make planks first, then the Workbench. Put it down with S", have: s => s.near(WORKBENCH), need: 1,
        says: [[CONTROL, "Nice! I'm sending you a blueprint: the Workbench. Press C to craft. You'll need planks."]] },
      { text: "Craft a wooden pickaxe", tip: "Stand by your Workbench and press C", have: s => s.tools.pick, need: 1,
        says: [[CONTROL, "That's your Workbench. Stand close to it to make tools. Start with a wooden pickaxe."]] },
      { text: "Craft a stone pickaxe and a sword", tip: "Mine stone with your pickaxe. Then press C at the Workbench", have: s => (s.tools.pick >= 2 ? 1 : 0) + (s.tools.sword >= 1 ? 1 : 0), need: 2,
        says: [[CONTROL, "Now dig down to stone. You'll want a stone pickaxe, and a sword. Trust me about the sword."]] },
      { text: "Craft a Furnace and put it down", tip: "It takes 8 stone, at the Workbench", have: s => s.near(FURNACE), need: 1,
        says: [[CONTROL, "New blueprint: the Furnace. It melts ore into metal. You can't build a rocket out of wood!"], [CONTROL, "Did I say rocket? Forget that for now."]] },
      { text: "Melt 6 iron in the Furnace", tip: "Look for piles of iron ore and coal ore on the ground. Stand by the Furnace and press C", have: s => s.total("iron"), need: 6,
        says: [[CONTROL, "The Furnace is hot! Find iron ore and coal. There are piles of them lying around. Then melt the ore into iron."]] },
      { text: "Craft an Antenna and put it down outside", tip: "6 iron, 4 planks and 2 coal, at the Workbench. It needs open sky above it", have: s => s.near(ANTENNA), need: 1,
        says: [[CONTROL, "Your little radio can't hear the Moon. Build an Antenna, and put it down under the open sky."]] },
      { text: "Press T on the Antenna", tip: "Look at the Antenna and press T", event: "antenna",
        says: [[CONTROL, "There it is! Press T on the Antenna to tune in. Let's hear who's up there."]] },
      { text: "Survive the attack on night 5", tip: "Build walls and a roof, and keep your sword ready. A bed skips the quiet nights", have: s => s.raids, need: 1,
        says: [[CONTROL, "So now you know. Doomzolt sends his enemies every 5th night. They only come in the dark, and the sun sends them away."], [CONTROL, "Build a shelter, and get through the attack. I'll work on the rocket plans."]] },
    ],
    ends: [[CONTROL, "You made it! The sun is up and they're gone."], [CONTROL, "Doomzolt wants a night that never ends. We're going to stop him. We're going to the Moon."], [CONTROL, "I'm drawing up the plans for a launch pad. Rest, eat, and get ready."]],
  },
  // The chapters to come. They show in the mission log, locked.
  {
    title: "Fire and Metal", about: "Copper, steel and a launch pad.",
    steps: [
      { text: "Craft an iron pickaxe", tip: "3 planks, 4 iron and 2 coal, at the Workbench", have: s => s.tools.pick, need: 3,
        says: [[CONTROL, "Good morning! I've drawn the plans for a launch pad. It has to be made of steel, and steel starts deep underground."], [CONTROL, "First you need an iron pickaxe. Melt more iron if you have to."]] },
      { text: "Dig deep and find 6 copper ore", tip: "Copper is orange, far down in the rock. Dig steps so you can climb out, and watch out for lava", have: s => s.total("copperore"), need: 6,
        says: [[CONTROL, "Now dig! Copper is deep down, near the bottom of the world. It's orange. Don't dig straight down, or you'll never get out."], [CONTROL, "New blueprint: bricks, baked in the Furnace. You'll need lots later."]] },
      { text: "Melt 6 copper bars in the Furnace", tip: "Stand by the Furnace and press C. Each bar takes 1 copper ore and 1 coal", have: s => s.total(COPPER), need: 6,
        says: [[CONTROL, "That's copper! Take it up to your Furnace and melt it into bars."]] },
      { text: "Craft an Anvil and put it down", tip: "4 iron, at the Workbench", have: s => s.near(ANVIL), need: 1,
        says: [[CONTROL, "Shiny! Now you need somewhere to hammer metal into shape. New blueprint: the Anvil."]] },
      { text: "Craft a Forge and put it down", tip: "12 bricks, 4 iron and 2 copper bars, at the Anvil", have: s => s.near(FORGE), need: 1,
        says: [[CONTROL, "CLANG! Lovely sound. Your Furnace isn't hot enough for steel, so here's a new blueprint: the Forge."], [CONTROL, "You can hammer copper into wire on the Anvil, too. Keep some copper for that."]] },
      { text: "Make 8 steel in the Forge", tip: "Each steel takes 2 iron and 2 coal. Stand by the Forge and press C", have: s => s.total("steel"), need: 8,
        says: [[CONTROL, "Feel that heat! Make steel: iron and coal, very hot. There's a blueprint for a steel sword too, if you have steel to spare."]] },
      { text: "Hammer 4 steel plates on the Anvil", tip: "Each plate takes 2 steel", have: s => s.total("plate"), need: 4,
        says: [[CONTROL, "Real steel! A rocket is mostly steel plates. Hammer some flat on the Anvil."]] },
      { text: "Craft the Launch pad and put it down outside", tip: "4 steel plates, 8 bricks and 8 copper wire, at the Anvil. It needs open sky above it", have: s => s.near(PAD), need: 1,
        says: [[CONTROL, "Here it is, the big one. New blueprint: the Launch pad! Put it somewhere with nothing but sky above."]] },
      { text: "Survive the next attack", tip: "They're stronger this time. A steel sword and iron armor help a lot", have: s => s.raids - s.raidsAt, need: 1,
        says: [[CONTROL, "A launch pad! It's really happening. Don't worry, Doomzolt's enemies can't break it, or your machines."], [CONTROL, "But he knows what we're doing now. His next attack will be bigger. Be ready."]] },
    ],
    ends: [[CONTROL, "Phew! You sent them packing."], [CONTROL, "Bad news, though. A rocket needs a Power Core, and somebody just stole the only one. He left a note: \"All your batteries are MINE!\""], [CONTROL, "That's Baron Bolt. We'll have to build our own electrics, and then go and get it back."]],
  },
  {
    title: "Sparks", about: "Wires, batteries and circuits. Baron Bolt has the Power Core.",
    steps: [
      { text: "Make 8 redstone in the Furnace", tip: "Each 6 redstone takes 1 iron and 1 coal", have: s => s.total(DUST), need: 8,
        says: [[CONTROL, "To catch Baron Bolt, we have to find him first. And to find him, we need electricity."], [CONTROL, "Start with redstone. It's a red dust that carries power. New blueprint, at the Furnace."]] },
      { text: "Craft a Generator and put it down", tip: "2 steel plates, 8 copper wire and 4 redstone, at the Anvil", have: s => s.near(GENERATOR), need: 1,
        says: [[CONTROL, "Now something to make the power. New blueprint: the Generator!"]] },
      { text: "Make 4 batteries at the Generator", tip: "Each takes 1 copper bar, 1 iron and 2 coal", have: s => s.total("battery"), need: 4,
        says: [[CONTROL, "Hear it hum? Now you can make batteries: electricity you can carry around."], [CONTROL, "Careful. Baron Bolt LOVES batteries."]] },
      { text: "Craft a Circuit bench and put it down", tip: "6 planks, 1 steel plate and 2 batteries, at the Workbench", have: s => s.near(BENCH), need: 1,
        says: [[CONTROL, "Good. Next, a place to build tiny, clever parts. New blueprint: the Circuit bench."]] },
      { text: "Find silver ore and melt 4 silver bars", tip: "Silver is pale grey, deep down like copper. Melt it in the Forge", have: s => s.total(SILVER), need: 4,
        says: [[CONTROL, "Circuits need silver. It's deep in the rock, pale and shiny. You need your iron pickaxe, and the Forge to melt it."]] },
      { text: "Make 3 circuit boards", tip: "Each takes 1 silver bar, 4 copper wire and 2 redstone, at the Circuit bench", have: s => s.total("circuit"), need: 3,
        says: [[CONTROL, "Silver! Now make circuit boards. They're the brain of every machine we'll build."]] },
      { text: "Craft the Bolt Tracker", tip: "2 circuit boards and 2 batteries, at the Circuit bench", have: s => s.total("tracker"), need: 1,
        says: [[CONTROL, "Here's my best idea yet. Baron Bolt is full of electricity, so a machine can sniff him out. New blueprint: the Bolt Tracker!"]] },
      { text: "Follow the Bolt Tracker", tip: "Walk the way the arrow points. Take food, armor and your best sword", hunt: "baron", have: s => s.found, need: 1,
        says: [[CONTROL, "It works! It's beeping. Follow the arrow at the top of your screen."], [CONTROL, "He's strong. Eat first, and take your best sword and some armor."]] },
      { text: "Beat Baron Bolt and take the Power Core", tip: "Hits bounce off his electric shield. Wait until it goes off, then hit him. Keep moving when his hand sparks", hunt: "baron", have: s => s.total("core"), need: 1,
        says: [[CONTROL, "There he is! His shield goes on and off. Hit him when it's OFF. And keep moving!"]] },
      { text: "Put the Power Core in the Launch pad", tip: "Go back to your Launch pad and press T on it", have: s => s.parts.includes("core"), need: 1,
        says: [[CONTROL, "YES! You got the Power Core! Bring it home, and press T on the Launch pad to put it in."]] },
      { text: "Survive the next attack", tip: "Robo-Spiders climb walls, and Frost Golems are slow but strong", have: s => s.raids - s.raidsAt, need: 1,
        says: [[CONTROL, "The first rocket part is in! Doomzolt will be furious. Get ready for his next attack."]] },
    ],
    ends: [[CONTROL, "They're gone. You're getting good at this!"], [CONTROL, "Next, the rocket's computer needs gold, and its engine needs diamonds. They're deeper than you've ever dug."], [CONTROL, "And there's something even deeper, under the bedrock itself. Time for bigger drills."]],
  },
  {
    title: "Into the Deep", about: "Drills that can reach the gold and diamonds far below.",
    steps: [
      { text: "Craft a steel pickaxe", tip: "3 planks and 4 steel, at the Anvil", have: s => s.tools.pick, need: 4,
        says: [[CONTROL, "Gold is too tough for an iron pickaxe. New blueprint: the steel pickaxe."]] },
      { text: "Dig deeper and find 6 gold ore", tip: "Gold is yellow, deeper than copper. Watch out for lava lakes", have: s => s.total("goldore"), need: 6,
        says: [[CONTROL, "Now go down, past the copper. Gold is yellow. There's lava down there too, so dig carefully."]] },
      { text: "Melt 6 gold bars in the Forge", tip: "Each bar takes 1 gold ore and 1 coal", have: s => s.total(GOLD), need: 6,
        says: [[CONTROL, "Gold! Melt it into bars in the Forge."]] },
      { text: "Craft a drill motor", tip: "2 circuit boards, 2 batteries, 8 copper wire and 2 steel plates, at the Circuit bench", have: s => s.total("motor"), need: 1,
        says: [[CONTROL, "Diamonds are the hardest thing there is. No pickaxe can break them. You need a drill, and a drill needs a motor."]] },
      { text: "Craft the Power drill", tip: "1 drill motor, 6 steel and 2 gold bars, at the Anvil", have: s => s.tools.pick, need: 5,
        says: [[CONTROL, "Listen to it spin! Now build the Power drill around it."]] },
      { text: "Find 4 diamonds", tip: "Diamonds are pale blue, right at the bottom of the world, just above the bedrock", have: s => s.total(DIAMOND), need: 4,
        says: [[CONTROL, "BRRRRR! That drill can cut anything. Diamonds hide at the very bottom of the world. Go and find some!"]] },
      { text: "Craft the Deep drill and put it down on the bedrock", tip: "1 drill motor, 6 steel plates, 2 diamonds and 2 batteries, at the Anvil. Then carry it to the very bottom", have: s => s.near(DEEP), need: 1,
        says: [[CONTROL, "Diamonds! Beautiful. Now for the big one: a drill with a diamond tip, that can go right through the bedrock."], [CONTROL, "Build it, then take it all the way down and put it on the bedrock."]] },
      { text: "Drill up 6 deep crystals", tip: "Press T on the Deep drill. Each go uses 1 battery. Stay close, and keep your sword ready", have: s => s.total("crystal"), need: 6,
        says: [[CONTROL, "My scanner shows glowing crystals under the bedrock. Rocket fuel is made from them! Press T on the drill, and bring batteries."], [CONTROL, "One more thing. My scanner shows something big moving down there..."]] },
      { text: "Survive the next attack", tip: "Ghost Knights drift through walls, and Boulder Brutes throw rocks from far away", have: s => s.raids - s.raidsAt, need: 1,
        says: [[CONTROL, "Six deep crystals! Get back up to the daylight. Doomzolt's next attack can't be far off."]] },
    ],
    ends: [[CONTROL, "Another attack beaten! Gold, diamonds and deep crystals: we have nearly all we need from under the ground."], [CONTROL, "But a rocket gets very, VERY hot. Its windows need pearl glass, and pearls are at the bottom of the sea."], [CONTROL, "I hope you like submarines."]],
  },
  { title: "Under the Sea", about: "Build a submarine and find the pearls." },
  { title: "Time and Fuel", about: "Professor Tick-Tock, the Panda King and the Pentadrake each guard a rocket part." },
  { title: "Liftoff", about: "A spacesuit, a rocket, and a countdown." },
  { title: "The Moon", about: "Big floaty jumps, a Moon base, and strange new rocks." },
  { title: "The Dark Facility", about: "Bridges, puzzles and a guard behind every door." },
  { title: "Doomzolt", about: "Stop the Sun Blocker." },
];
// What Doomzolt says when you tune in the Antenna.
const BROADCAST = [
  [CONTROL, "Kssht... I'm getting something. It's coming from... the Moon?"],
  [DOOMZOLT, "PEOPLE OF THE WORLD. I AM DOOMZOLT."],
  [DOOMZOLT, "MY ARMY HATES YOUR SUN. SO I AM BUILDING A MACHINE TO BLOCK IT OUT. FOREVER."],
  [DOOMZOLT, "ENJOY YOUR DAYLIGHT WHILE YOU STILL HAVE IT. MWAHAHAHA!"],
  [CONTROL, "...Oh no. That's why they only attack at night. He wants it to be night all the time!"],
];
// Who comes in an attack, by chapter: the kinds of enemy (numbers from FOE_KINDS in survival.js), how many, and how strong.
const RAIDS = [{ kinds: [2, 2, 2, 0], size: 4, level: 1 }, { kinds: [2, 2, 0, 0, 1, 6], size: 6, level: 1.6 },
  { kinds: [2, 0, 0, 1, 1, 6, 9, 3], size: 8, level: 2.2 }, { kinds: [0, 1, 1, 6, 9, 3, 10, 20, 22], size: 9, level: 2.8 }];
// Villains you track down. kind: its number in FOE_KINDS. far: how far away it hides. loot: what it drops.
const HUNTS = { baron: { kind: BARON, name: "Baron Bolt", health: 90, far: 150, loot: ["core"], helpers: [0, 0] } };
const ARROWS = ["↑", "↖", "←", "↙", "↓", "↘", "→", "↗"];

const number = (value, fallback = 0) => (Number.isFinite(value) && value >= 0 ? value : fallback);

export class Story {
  // s: the Survival rules. saved: what toJSON gave last time.
  constructor(s, saved) {
    this.s = s;
    this.chapter = Math.min(number(saved?.chapter), CHAPTERS.length - 1);
    this.step = number(saved?.step);
    this.raids = number(saved?.raids); // attacks you got through
    this.raidsAt = number(saved?.raidsAt); // and how many of them came before this chapter
    this.totals = {}; // everything you've ever picked up or made: key -> how many
    for (const [key, n] of Object.entries(saved?.totals ?? {})) this.totals[key] = number(n);
    this.log = Array.isArray(saved?.log) ? saved.log.filter(l => Array.isArray(l) && l.every(t => typeof t === "string")).slice(-40) : [];
    this.parts = Array.isArray(saved?.parts) ? saved.parts.filter(p => PARTS[p]) : []; // rocket parts in the Launch pad
    this.target = Array.isArray(saved?.target) && saved.target.every(Number.isFinite) ? saved.target.slice(0, 2) : null; // [x, z] of the villain you're tracking
    this.found = number(saved?.found); // 1 once you've reached it
    this.drilled = number(saved?.drilled); // how many times the Deep drill has run
    this.foe = null; // the villain, while it's here
    this.drilling = 0; // seconds until the Deep drill is done
    this.queue = []; // radio lines waiting to be said
    this.wait = 1.5;
    this.clock = 0;
    this.nearby = new Set();
    if (!saved) this.say(this.now?.says);
    else if (this.now) this.queue.push([CONTROL, `Kssht... Welcome back! Next: ${this.now.text.toLowerCase()}.`, true]);
  }
  toJSON() { const { chapter, step, raids, raidsAt, totals, log, parts, target, found, drilled } = this; return { chapter, step, raids, raidsAt, totals, log, parts, target, found, drilled }; }

  get now() { return CHAPTERS[this.chapter].steps?.[this.step]; } // undefined when there's no more story yet
  get tools() { return this.s.tools; }
  total(key) { return this.totals[key] ?? 0; }
  gain(key, n) { if (n > 0) this.totals[key] = this.total(key) + n; }
  near(block) { return this.nearby.has(block) ? 1 : 0; }
  safe(block) { return MACHINES.has(block); }
  pick(block) { return STORY_PICKS[block]; }
  // You pressed T on the Launch pad: rocket parts you carry go in.
  pad() {
    const { s } = this, carried = Object.keys(PARTS).filter(p => s.count(p) > 0 && !this.parts.includes(p));
    for (const part of carried) { s.items[part]--; this.parts.push(part); }
    if (carried.length) { s.hooks.sound?.("tada", s.player.pos); return s.hooks.say(`CLUNK! The ${carried.map(p => PARTS[p]).join(" and the ")} is in. Rocket parts: ${this.parts.length} of 6.`); }
    s.hooks.say(this.parts.length ? `The Launch pad has ${this.parts.length} of 6 rocket parts: ${this.parts.map(p => PARTS[p]).join(", ")}.` : "The Launch pad is ready for the rocket parts. None yet!");
  }
  // You pressed T on a Deep drill at this cell.
  deepDrill(cell) {
    const { s } = this, { say } = s.hooks;
    if (cell[1] > 2) return say("It can't reach from here. Put it down at the very bottom of the world, on the bedrock.");
    if (this.drilling > 0) return say("BRRRRR! It's still drilling.");
    if (!s.count("battery")) return say("The Deep drill needs a battery. Make some at the Generator.");
    s.items.battery--;
    this.drilling = 5;
    s.hooks.sound?.("engine", s.player.pos);
    say("BRRRRRRRR! The Deep drill bites into the bedrock...");
  }
  drillDone() {
    const { s } = this;
    s.give("crystal", 2);
    s.hooks.sound?.("tada", s.player.pos);
    s.hooks.say(`The drill brought up 2 deep crystals! You have ${s.count("crystal")}.`);
    if (++this.drilled === 2) { // the noise wakes a giant worm
      this.say([[CONTROL, "The ground is shaking! Something heard the drill. It's a TUNNEL WORM! Step away when the ground moves, and hit it when it bursts out!"]]);
      const [x, y, z] = s.player.pos;
      s.arrive([x + 2.5, y, z + 0.5], WORM, true);
      Object.assign(s.enemies.at(-1), { health: 70, full: 70, loot: ["crystal", "crystal"] });
    }
  }
  // Tracking a villain down: it waits at this.target, and shows itself when you get close.
  track(dt, hunt) {
    const { s } = this, { world, player } = s, [px, py, pz] = player.pos;
    if (!this.target) {
      const angle = Math.random() * Math.PI * 2, edge = 40;
      this.target = [Math.max(edge, Math.min(world.w - edge, Math.round(px + Math.cos(angle) * hunt.far))), Math.max(edge, Math.min(world.d - edge, Math.round(pz + Math.sin(angle) * hunt.far)))];
      this.found = 0;
    }
    if (this.foe && !s.enemies.includes(this.foe)) this.foe = null; // beaten, or gone
    if (this.foe && Math.hypot(this.foe.pos[0] - px, this.foe.pos[2] - pz) > 70) { // you ran away: it goes back to wait
      s.enemies = s.enemies.filter(e => e !== this.foe && e.helps !== this.foe);
      this.foe = null;
    }
    this.rest = Math.max(0, (this.rest ?? 0) - dt);
    if (this.foe || this.rest > 0 || s.health <= 0 || Math.hypot(this.target[0] - px, this.target[1] - pz) > 24) return;
    // Here it comes, on dry ground near you if there is any.
    const spot = () => { const a = Math.random() * Math.PI * 2, far = 9 + Math.random() * 5, x = Math.floor(px + Math.cos(a) * far), z = Math.floor(pz + Math.sin(a) * far), y = world.surface(x, z); return [x + 0.5, y + 0.01, z + 0.5, world.get(x, y - 1, z) === WATER || Math.abs(y - py) > 6]; };
    const land = () => { let at = spot(); for (let i = 0; i < 40 && at[3]; i++) at = spot(); return at.slice(0, 3); };
    s.arrive(land(), hunt.kind, true);
    this.foe = s.enemies.at(-1);
    Object.assign(this.foe, { health: hunt.health, full: hunt.health, loot: [...hunt.loot] });
    for (const kind of hunt.helpers) { s.arrive(land(), kind, true); s.enemies.at(-1).helps = this.foe; }
    this.found = 1;
    this.rest = 8;
    s.hooks.sound?.("zap", player.pos);
    s.hooks.say(`${hunt.name.toUpperCase()} IS HERE!`);
  }
  get raid() { return RAIDS[Math.min(this.chapter, RAIDS.length - 1)]; }

  // What the top corner of the screen shows.
  get view() {
    const chapter = CHAPTERS[this.chapter], step = this.now;
    if (!step) return { title: `Chapter ${this.chapter + 1}: ${chapter.title}`, text: "More of the story is coming soon!", tip: "Until then: build, explore and get stronger" };
    const have = step.have ? Math.min(step.need, step.have(this)) : 0;
    let count = step.need > 1 ? `${have} / ${step.need}` : "";
    if (step.hunt && this.target && !this.foe) { // the tracker: how far, and which way to turn
      const { pos, yaw } = this.s.player, dx = this.target[0] - pos[0], dz = this.target[1] - pos[2], turn = Math.atan2(-dx, -dz) - yaw;
      count = `${Math.round(Math.hypot(dx, dz))} blocks ${ARROWS[(Math.round(turn / (Math.PI / 4)) % 8 + 8) % 8]}`;
    }
    return { title: `Chapter ${this.chapter + 1}: ${chapter.title}`, text: step.text, tip: step.tip, count };
  }
  arrived(r) { const [chapter, step] = r.from; return this.chapter > chapter || this.chapter === chapter && this.step >= step; }
  // The recipes you can see: your blueprints first.
  recipes(all) { return [...BLUEPRINTS.filter(r => this.arrived(r)), ...all.filter(r => !LEFT_OUT.has(r.name))]; }
  // The machine a recipe needs you to stand near, if you aren't: its name. Tools are made at the Workbench.
  missing(recipe) {
    const machine = recipe.at ?? (recipe.tool ? WORKBENCH : null);
    return machine && !this.near(machine) ? MACHINE_NAMES[machine] : null;
  }

  say(lines) { if (lines) this.queue.push(...lines); }
  // Something happened: "antenna" (you pressed T on one) or "raid" (you got through an attack).
  event(name) {
    if (name === "raid") this.raids++;
    if (name === "antenna") {
      if (this.now?.event !== "antenna") return this.s.hooks.say(this.chapter || this.step > 7 ? "Kssht... Only static. Doomzolt has gone quiet." : "Kssht... Just static.");
      this.next(BROADCAST);
    }
  }
  // On to the next step. first: radio lines to say before it. Older lines that are still waiting are dropped, so the radio never falls behind.
  next(first = []) {
    this.step++;
    this.queue = [...first];
    this.s.hooks.sound?.("tada", this.s.player.pos);
    if (this.now) return this.say(this.now.says);
    this.say(CHAPTERS[this.chapter].ends);
    if (this.chapter < CHAPTERS.length - 1) { this.chapter++; this.step = 0; this.raidsAt = this.raids; this.target = null; this.found = 0; this.say(this.now?.says ?? [[CONTROL, `Chapter ${this.chapter + 1} is on its way. Keep building, and watch out on the attack nights!`]]); }
  }
  dusk() { if (this.s.raid) this.say([[CONTROL, "Here they come! Stay close to your shelter. They'll leave when the sun comes up."]]); }
  dawn(day) { if (day % 5 === 0) this.say([[CONTROL, "My scanner shows something falling from the Moon. They attack TONIGHT. Get ready!"]]); }

  update(dt) {
    const hunt = HUNTS[this.now?.hunt];
    if (hunt) this.track(dt, hunt);
    if (this.drilling > 0 && (this.drilling -= dt) <= 0) this.drillDone();
    // Which machines are close by?
    if ((this.clock -= dt) <= 0) {
      this.clock = 0.4;
      const { world, player } = this.s, [px, py, pz] = player.pos.map(Math.floor);
      this.nearby.clear();
      for (let y = py - 3; y <= py + 4; y++) for (let z = pz - NEAR; z <= pz + NEAR; z++) for (let x = px - NEAR; x <= px + NEAR; x++) {
        const block = world.get(x, y, z);
        if (MACHINES.has(block)) this.nearby.add(block);
      }
      const step = this.now;
      if (step?.have && step.have(this) >= step.need) this.next();
    }
    // The radio says one line at a time.
    if ((this.wait -= dt) <= 0 && this.queue.length) {
      const [who, text, quiet] = this.queue.shift();
      this.wait = Math.max(3.5, text.length * 0.065);
      if (!quiet) this.log = [...this.log, [who, text]].slice(-40);
      this.s.hooks.radio?.(who, text, this.wait);
    }
  }
}
