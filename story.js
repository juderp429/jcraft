// Story mode: the radio, the chapters and the blueprints. The rules it changes are in survival.js, and game.js draws it.
// Saved with the rest of your Survival things, as `story`.

import { BLOCKS, named, GLASS, DUST, WATER, LEVER, LEVER_ON, GATE } from "./blocks.js";
import { FACILITY, CODE, LANDING, MOONSTONE_ORE, inFacility } from "./moon.js";

export const WORKBENCH = named("Workbench"), FURNACE = named("Furnace"), ANTENNA = named("Antenna"), ANVIL = named("Anvil"), FORGE = named("Forge"), PAD = named("Launch pad");
export const GENERATOR = named("Generator"), BENCH = named("Circuit bench"), DEEP = named("Deep drill"), REFINERY = named("Fuel refinery"), ROCKET = named("Moon rocket");
const CLAM = named("Pearl clam"), SAND = 4, MOON_ROCK = named("Moon rock"), BEACON = named("Moon beacon"), SUN_BLOCKER = named("Sun Blocker");
const COPPER_ORE = named("Copper ore"), COPPER = named("Copper bar"), BRICKS = 8;
const SILVER_ORE = named("Silver ore"), SILVER = named("Silver bar"), GOLD_ORE = named("Gold ore"), GOLD = named("Gold bar"), DIAMOND_ORE = named("Diamond ore"), DIAMOND = named("Diamond");
const BARON = 31, WORM = 17, KRAKEN = 12, TICK = 30, PANDA = 18, DRAKE = 26, BIG_BOSS = 25, MOTH = 39; // numbers from FOE_KINDS in survival.js
const WOOD = 5, PLANKS = 7, STONE = 3;
const CONTROL = "Mission Control", DOOMZOLT = "DOOMZOLT";
const NEAR = 6; // how close a machine has to be, in blocks

// Things you carry that aren't blocks.
export const STORY_ITEMS = { ironore: "iron ore", copperore: "copper ore", steel: "steel", plate: "steel plates", wire: "copper wire",
  battery: "batteries", silverore: "silver ore", circuit: "circuit boards", tracker: "Bolt Tracker", core: "Power Core", goldore: "gold ore", motor: "drill motors", crystal: "deep crystals",
  pearl: "pearls", greatpearl: "Great Pearl", pearlglass: "pearl glass", shield: "Heat shield", vtracker: "Villain Tracker", computer: "Flight Computer", nose: "Golden Nose Cone", engine: "Dragonfire Engine", fuel: "rocket fuel", tank: "Fuel Tank",
  moonstone: "moonstone", key0: "gate key", key1: "gate key", key2: "gate key" };
// Rocket parts: you carry them to the Launch pad and press T.
const PARTS = { core: "Power Core", shield: "Heat shield", computer: "Flight Computer", nose: "Golden Nose Cone", engine: "Dragonfire Engine", tank: "Fuel Tank" };
const ALL_PARTS = Object.keys(PARTS).length;
// You never lose these when you die.
const PRECIOUS = new Set([...Object.keys(PARTS), "greatpearl", "tracker", "vtracker", "motor"]);
// What a block gives in Story, when that isn't what Survival gives.
export const STORY_GIVES = { 11: ["ironore", 3], [COPPER_ORE]: ["copperore", 1], [SILVER_ORE]: ["silverore", 1], [GOLD_ORE]: ["goldore", 1], [CLAM]: ["pearl", 1], [MOONSTONE_ORE]: ["moonstone", 1] };
// The pickaxe these need in Story: 4 is steel, and 5 is the Power drill.
const STORY_PICKS = { [GOLD_ORE]: 4, [DIAMOND_ORE]: 5, [MOONSTONE_ORE]: 5 };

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
  // Chapter 5
  { name: "Diving helmet", use: "Your air lasts four times as long under water", cost: { [GLASS]: 2, [COPPER]: 2, battery: 1 }, tool: ["helmet", 1], at: ANVIL, from: [4, 1] },
  { name: "Submarine", use: "Dives deep. Put it in the water with S, then press F. It runs on coal", cost: { plate: 8, [GLASS]: 6, motor: 1, battery: 4, circuit: 2 }, ride: "submarine", hold: "ride:submarine", at: ANVIL, from: [4, 2] },
  { name: "Pearl glass", use: "Glass that no heat can crack", cost: { pearl: 1, [GLASS]: 2, coal: 2 }, gives: ["pearlglass", 1], at: FORGE, from: [4, 5] },
  { name: "Heat shield", use: "A rocket part. Carry it to the Launch pad", cost: { pearlglass: 4, plate: 4, greatpearl: 1 }, gives: ["shield", 1], at: ANVIL, from: [4, 6] },
  // Chapter 6
  { name: "Villain Tracker", use: "Points the way to any villain", cost: { tracker: 1, [GOLD]: 2, circuit: 2 }, gives: ["vtracker", 1], at: BENCH, from: [5, 0] },
  { name: "Fuel refinery", use: "Turns deep crystals into rocket fuel. Put it down with S", cost: { plate: 4, [GOLD]: 2, circuit: 2, [GLASS]: 4 }, gives: [REFINERY, 1], hold: REFINERY, at: ANVIL, from: [5, 8] },
  { name: "2 rocket fuel", use: "Careful. It's very, very burny", cost: { crystal: 1, coal: 3 }, gives: ["fuel", 2], at: REFINERY, from: [5, 9] },
  { name: "Fuel Tank", use: "A rocket part. Carry it to the Launch pad", cost: { plate: 6, fuel: 10, wire: 8 }, gives: ["tank", 1], at: ANVIL, from: [5, 10] },
  // Chapter 7
  { name: "Spacesuit", use: "There's no air on the Moon. You can't fly without it", cost: { pearlglass: 2, wire: 12, battery: 4, [GOLD]: 2, plate: 2 }, tool: ["space", 1], at: BENCH, from: [6, 0] },
  // Chapter 8: on the Moon, these are made from what you find there
  { name: "Moon beacon", use: "Marks your Moon base. Put it down with S", cost: { moonstone: 2, [MOON_ROCK]: 12 }, gives: [BEACON, 1], hold: BEACON, at: ANVIL, from: [7, 2] },
  { name: "Star sword", use: "Hits ten times as hard as your hands. Made for Doomzolt", cost: { moonstone: 6, [MOON_ROCK]: 8 }, tool: ["sword", 5], at: ANVIL, from: [7, 3] },
].map(r => ({ ...r, group: "Mission" }));
const MACHINE_NAMES = { [WORKBENCH]: "Workbench", [FURNACE]: "Furnace", [ANVIL]: "Anvil", [FORGE]: "Forge", [GENERATOR]: "Generator", [BENCH]: "Circuit bench", [REFINERY]: "Fuel refinery" };
const MACHINES = new Set([WORKBENCH, FURNACE, ANTENNA, ANVIL, FORGE, PAD, GENERATOR, BENCH, DEEP, REFINERY, ROCKET, BEACON]);
const IN_ROCKET = [WORKBENCH, FURNACE, ANVIL, FORGE, GENERATOR, BENCH, REFINERY]; // the rocket has a workshop on board: standing by it is like standing by all of these // enemies can't break these in Story
// Survival recipes that Story leaves out: it has its own, or they don't belong.
const LEFT_OUT = new Set(["Workbench", "Furnace", "Boss bell", "4 glass", "Antenna", "4 bricks", "Anvil", "Forge", "Launch pad", "Moon rocket", "Copper bar", "6 × Redstone", "Generator", "Circuit bench", "Deep drill", "Silver bar", "Gold bar", "Fuel refinery", "Pearl clam", "Moonstone ore", "Moon beacon", "Sun Blocker"]);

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
  {
    title: "Under the Sea", about: "Build a submarine and find the pearls.",
    steps: [
      { text: "Melt 12 glass in the Furnace", tip: "Glass is made from sand. Look for a beach. Each 4 glass takes 4 sand and 1 coal", have: s => s.total(GLASS), need: 12,
        says: [[CONTROL, "A submarine needs windows, and windows need glass. Glass is melted sand, so find a beach!"]] },
      { text: "Craft a Diving helmet", tip: "2 glass, 2 copper bars and 1 battery, at the Anvil", have: s => s.tools.helmet, need: 1,
        says: [[CONTROL, "You'll have to swim a bit down there. New blueprint: the Diving helmet. Your air lasts four times as long."]] },
      { text: "Build the Submarine", tip: "8 steel plates, 6 glass, 1 drill motor, 4 batteries and 2 circuit boards, at the Anvil", have: s => s.total("ride:submarine"), need: 1,
        says: [[CONTROL, "Now the big one. New blueprint: your very own Submarine! It needs a drill motor to turn the propeller."]] },
      { text: "Find 5 pearls on the sea floor", tip: "Put the Submarine in deep water with S and press F. Space goes up and Shift goes down. Pink clams hold the pearls: get out and mine them", point: "clam", have: s => s.total("pearl"), need: 5,
        says: [[CONTROL, "She floats! Take her out to deep water, where the underwater cities are. Look for pink clams on the sea floor."], [CONTROL, "The arrow points to the sea, and then to the nearest clam. Sea monsters live down there, so don't stay out long."]] },
      { text: "Beat the Ink Kraken and take the Great Pearl", tip: "It squirts ink that slows you, then swims in to grab you. Keep moving, and hit it when it comes close", hunt: "kraken", have: s => s.total("greatpearl"), need: 1,
        says: [[CONTROL, "Five pearls! But my scanner shows one GIANT pearl close by, and something with a lot of arms is holding it."], [CONTROL, "It's the Ink Kraken! Stay in deep water and it will come for you."]] },
      { text: "Make 4 pearl glass in the Forge", tip: "Each takes 1 pearl, 2 glass and 2 coal", have: s => s.total("pearlglass"), need: 4,
        says: [[CONTROL, "The Great Pearl! It's as big as your head. Go home and melt your small pearls into pearl glass."]] },
      { text: "Craft the Heat shield and put it in the Launch pad", tip: "4 pearl glass, 4 steel plates and the Great Pearl, at the Anvil. Then press T on the Launch pad", have: s => (s.parts.includes("shield") ? 1 : 0), need: 1,
        says: [[CONTROL, "Pearl glass can take any heat. New blueprint: the Heat shield! Build it and put it in the Launch pad."]] },
      { text: "Survive the next attack", tip: "Look away from a Hypno Cobra, and step away from a Thorn Witch's thorns", have: s => s.raids - s.raidsAt, need: 1,
        says: [[CONTROL, "Two rocket parts in! Doomzolt is sending something nasty tonight, or very soon. Be ready."]] },
    ],
    ends: [[CONTROL, "Still standing! Four parts to go: the Flight Computer, the Nose Cone, the Engine and the Fuel Tank."], [CONTROL, "I built three of them already. And three villains stole them. Doomzolt pays well, it seems."], [CONTROL, "Professor Tick-Tock, the Panda King and the Pentadrake. Let's go and get our rocket back."]],
  },
  {
    title: "Time and Fuel", about: "Professor Tick-Tock, the Panda King and the Pentadrake each guard a rocket part.",
    steps: [
      { text: "Craft the Villain Tracker", tip: "Your Bolt Tracker, 2 gold bars and 2 circuit boards, at the Circuit bench", have: s => s.total("vtracker"), need: 1,
        says: [[CONTROL, "Your Bolt Tracker only finds Baron Bolt. With gold and new circuits, it can find ANY villain. New blueprint!"]] },
      { text: "Follow the tracker to Professor Tick-Tock", tip: "Walk the way the arrow points. A vehicle gets you there faster", hunt: "tick", have: s => s.found, need: 1,
        says: [[CONTROL, "First, Professor Tick-Tock. He has the Flight Computer. Follow the arrow!"]] },
      { text: "Beat Professor Tick-Tock and take the Flight Computer", tip: "He slows time with his watch and throws gears. When he's losing he turns back time, once. Don't give up", hunt: "tick", have: s => s.total("computer"), need: 1,
        says: [[CONTROL, "There he is! He'll slow you down with his pocket watch. And when he's nearly beaten, he turns back time. Beat him twice!"]] },
      { text: "Follow the tracker to the Panda King", tip: "Walk the way the arrow points", hunt: "panda", have: s => s.found, need: 1,
        says: [[CONTROL, "The Flight Computer! Next is the Panda King. He's wearing our Golden Nose Cone as a hat. I'm not joking."]] },
      { text: "Beat the Panda King and take the Golden Nose Cone", tip: "He throws bamboo and calls Red Panda Warriors. They run off when the king is beaten, so go for him", hunt: "panda", have: s => s.total("nose"), need: 1,
        says: [[CONTROL, "He's big and he hits hard. Don't waste time on his Red Panda Warriors: beat the king and they all run away."]] },
      { text: "Follow the tracker to the Pentadrake", tip: "Walk the way the arrow points. Eat well first: this is the hardest fight yet", hunt: "drake", have: s => s.found, need: 1,
        says: [[CONTROL, "One more: the Pentadrake. Five heads, and it sleeps on top of our Engine. Bring your best armor and lots of food."]] },
      { text: "Beat the Pentadrake and take the Dragonfire Engine", tip: "Each head breathes something different. Keep moving sideways, and hit it between breaths", hunt: "drake", have: s => s.total("engine"), need: 1,
        says: [[CONTROL, "Five heads: poison, ice, fire, lightning and venom. Never stand still!"]] },
      { text: "Put the three parts in the Launch pad", tip: "Go home and press T on the Launch pad", have: s => ["computer", "nose", "engine"].filter(p => s.parts.includes(p)).length, need: 3,
        says: [[CONTROL, "YOU DID IT! All three! Take them home and put them in the Launch pad."]] },
      { text: "Craft a Fuel refinery and put it down", tip: "4 steel plates, 2 gold bars, 2 circuit boards and 4 glass, at the Anvil", have: s => s.near(REFINERY), need: 1,
        says: [[CONTROL, "Five parts! Only the Fuel Tank is left, and I never got to build that one. So you will. New blueprint: the Fuel refinery."]] },
      { text: "Make 10 rocket fuel", tip: "Each 2 fuel takes 1 deep crystal and 3 coal. Your Deep drill can bring up more crystals", have: s => s.total("fuel"), need: 10,
        says: [[CONTROL, "Now turn your deep crystals into rocket fuel. If you run out, the Deep drill can bring up more."]] },
      { text: "Craft the Fuel Tank and put it in the Launch pad", tip: "6 steel plates, 10 rocket fuel and 8 copper wire, at the Anvil. Then press T on the Launch pad", have: s => (s.parts.includes("tank") ? 1 : 0), need: 1,
        says: [[CONTROL, "That's enough fuel to reach the Moon and come back. New blueprint: the Fuel Tank. It's the last part!"]] },
      { text: "Survive the next attack", tip: "Dragons! Hide under a roof when they breathe, and hit them when they dive", have: s => s.raids - s.raidsAt, need: 1,
        says: [[CONTROL, "All six parts are in. Doomzolt knows. He's sending his dragons. Hold on for one more night!"]] },
    ],
    ends: [[CONTROL, "The dragons have gone, and the pad is safe. There's nothing left to find, and nothing left to steal."], [CONTROL, "It's time to build a rocket."]],
  },
  {
    title: "Liftoff", about: "A spacesuit, a rocket, and a countdown.",
    steps: [
      { text: "Craft a Spacesuit", tip: "2 pearl glass, 12 copper wire, 4 batteries, 2 gold bars and 2 steel plates, at the Circuit bench", have: s => s.tools.space, need: 1,
        says: [[CONTROL, "There's no air on the Moon, so first, a Spacesuit. New blueprint! It needs pearl glass for the helmet."]] },
      { text: "Press T on the Launch pad to build the rocket", tip: "All six parts must be in. Keep the space above the pad clear", have: s => s.built, need: 1,
        says: [[CONTROL, "You look like a real astronaut! Now go to the Launch pad and press T. Stand back a bit. It's big."]] },
      { text: "Get ready, then press T on the rocket", tip: "Take food, your best sword and armor, batteries and building blocks. You can fly home again later", event: "launch",
        says: [[CONTROL, "LOOK AT HER! That's your rocket. You built every piece."], [CONTROL, "Pack food, weapons and blocks. When you're ready, press T on the rocket. Next stop: the Moon."]] },
    ],
    ends: [[CONTROL, "We have liftoff! You're on your way to the Moon!"]],
  },
  {
    title: "The Moon", about: "Big floaty jumps, a Moon base, and strange new rocks.",
    steps: [
      { text: "Mine 20 moon rock", tip: "Everything is light here: jump, and see how high you go! Your rocket is your workshop now: stand by it to craft", have: s => s.total(MOON_ROCK), need: 20,
        says: [[CONTROL, "Touchdown! You're standing on the MOON! Try a jump. Go on."], [CONTROL, "Your rocket has a workshop on board. Stand next to it and press C, and you can make anything."], [CONTROL, "First, dig up some moon rock. We'll build with it."]] },
      { text: "Find 8 moonstone", tip: "It glows blue. Some lies on the ground, and more is just under it. You need your Power drill", have: s => s.total("moonstone"), need: 8,
        says: [[CONTROL, "See anything glowing blue? That's moonstone. It's the only thing harder than diamond. Find some!"]] },
      { text: "Craft a Moon beacon and put it down", tip: "2 moonstone and 12 moon rock, next to your rocket", have: s => s.near(BEACON), need: 1,
        says: [[CONTROL, "Perfect. Now make this place a base. New blueprint: the Moon beacon. If you get beaten up here, you wake up by your rocket."]] },
      { text: "Craft the Star sword", tip: "6 moonstone and 8 moon rock, next to your rocket", have: s => s.tools.sword, need: 5,
        says: [[CONTROL, "Moon base one! I've saved the best blueprint for last: the Star sword. Nothing hits harder."]] },
      { text: "Follow the arrow to Doomzolt's secret facility", tip: "Take food and building blocks. You can fly home for more: press T on the rocket", point: "door", have: s => s.at(FACILITY.door, 7), need: 1,
        says: [[CONTROL, "That sword is glowing! Now... my scanner has found a huge, dark building to the north. That's it. That's his facility."], [CONTROL, "Follow the arrow. And be brave."]] },
    ],
    ends: [[CONTROL, "There's the door. It says KEEP OUT. I think we'll go in anyway."]],
  },
  {
    title: "The Dark Facility", about: "Bridges, puzzles and a guard behind every door.",
    steps: [
      { text: "Find the 2 hidden levers and switch them on", tip: "Press T on a lever. They hide behind the dark pillars", have: s => s.levers(0), need: 2,
        says: [[CONTROL, "It feels heavy in here. He's made his own gravity. The gate is shut: look for levers!"]] },
      { text: "Beat the Ghost Knight captain", tip: "It drifts through walls. Beat it, and it drops the gate key", room: 0, have: s => s.total("key0"), need: 1,
        says: [[CONTROL, "The levers woke a guard! A Ghost Knight, and it's a big one. It has the gate key."]] },
      { text: "Cross the bridge", tip: "Don't fall! If you do, there are steps back up along the left wall", have: s => s.inside(FACILITY.rooms[1].inside), need: 1,
        says: [[CONTROL, "The gate is open! There's a bridge ahead, over a very deep pit. Slowly now."]] },
      { text: "Switch on the 3 levers up high", tip: "Climb the steps of rock. There's a lever on top of each", have: s => s.levers(1), need: 3,
        says: [[CONTROL, "Another gate. I can see three levers, but they're high up. Time to climb."]] },
      { text: "Beat the giant Robo-Spider", tip: "Its webs slow you down. Keep moving, and hit it when it comes close", room: 1, have: s => s.total("key1"), need: 1,
        says: [[CONTROL, "Something is coming down from the ceiling. Eight legs. All metal. Get your sword up!"]] },
      { text: "Cross the broken bridge", tip: "Jump the gaps, or put blocks in them with S", have: s => s.inside(FACILITY.rooms[2].inside), need: 1,
        says: [[CONTROL, "Two gates down! The next bridge is broken. Jump, or fill the gaps with your own blocks."]] },
      { text: "Set the 4 levers to match the code", tip: "The code is written on the wall behind you, from left to right", have: s => s.code(), need: 4,
        says: [[CONTROL, "Four levers this time, and only one way is right. There's writing on the wall behind you: ON, OFF, ON, ON."]] },
      { text: "Beat the Boulder Brute", tip: "It's slow and very strong, and throws rocks from far away. Get in close and keep moving", room: 2, have: s => s.total("key2"), need: 1,
        says: [[CONTROL, "You cracked the code! And here comes the last guard: a Boulder Brute, the biggest one I've ever seen."]] },
      { text: "Go into Doomzolt's hall", tip: "Eat something first, and check your armor. This is it", have: s => s.inside(FACILITY.hall), need: 1,
        says: [[CONTROL, "The last gate is open. Behind it is the hall, and the Sun Blocker, and... him."], [CONTROL, "Whatever happens: I'm proud of you. Now go!"]] },
    ],
    ends: [[DOOMZOLT, "SO. THE LITTLE BUILDER HAS COME ALL THE WAY TO MY MOON."]],
  },
  {
    title: "Doomzolt", about: "Stop the Sun Blocker.",
    steps: [
      { text: "Press T on the Sun Blocker", tip: "It's the big dark machine at the far end of the hall", event: "core",
        says: [[CONTROL, "That machine at the end is the Sun Blocker! Get to it and press T to shut it down!"]] },
      { text: "Beat Doomzolt and Gloomoth!", tip: "Dodge, then hit whoever is tired. Jump over his stomp wave, and step out of its purple rings", have: s => (s.s.won ? 1 : 0), need: 1,
        says: [[DOOMZOLT, "TOUCH MY MACHINE? I THINK NOT. YOUR SUN ENDS TODAY, AND SO DO YOU!"], [CONTROL, "HE'S HERE! Wait until he's tired, then hit him with everything you've got!"]] },
      { text: "Press T on the Sun Blocker to switch it off", tip: "Nobody is guarding it now", event: "core",
        says: [[CONTROL, "YOU DID IT! YOU BEAT THEM BOTH! ...Sorry. I'm shouting. Quick, switch off the Sun Blocker, for good!"]] },
      { text: "Fly home to Earth", tip: "Go back to your rocket and press T on it", event: "home",
        says: [[CONTROL, "It's off! The sun is safe! Come home. Everybody wants to see you."]] },
    ],
    ends: [[CONTROL, "Welcome home, hero! Look at those fireworks! They built a golden statue of you, right there."], [CONTROL, "And here's a prize from all of us: a rocket pack. Press Space twice, and you can FLY."], [CONTROL, "Your rocket still works, too. The Moon is yours now. Mission Control, signing off... for today."]],
  },
];
// What Doomzolt says when you tune in the Antenna.
const BROADCAST = [
  [CONTROL, "Kssht... I'm getting something. It's coming from... the Moon?"],
  [DOOMZOLT, "PEOPLE OF THE WORLD. I AM DOOMZOLT."],
  [DOOMZOLT, "MY ARMY HATES YOUR SUN. SO I AM BUILDING A MACHINE TO BLOCK IT OUT. FOREVER."],
  [DOOMZOLT, "ENJOY YOUR DAYLIGHT WHILE YOU STILL HAVE IT. MWAHAHAHA!"],
  [CONTROL, "...Oh no. That's why they only attack at night. He wants it to be night all the time!"],
];
// The last fight: Doomzolt calls his partner when he has this much health left.
const CALLS = 0.6;
const PARTNER = [[DOOMZOLT, "GLOOMOTH! BLOT OUT THIS PEST!"], [CONTROL, "A giant moth! Step out of its purple rings, and hit it when it rests!"]];
// Who comes in an attack, by chapter: the kinds of enemy (numbers from FOE_KINDS in survival.js), how many, and how strong.
const RAIDS = [{ kinds: [2, 2, 2, 0], size: 4, level: 1 }, { kinds: [2, 2, 0, 0, 1, 6], size: 6, level: 1.6 },
  { kinds: [2, 0, 0, 1, 1, 6, 9, 3], size: 8, level: 2.2 }, { kinds: [0, 1, 1, 6, 9, 3, 10, 20, 22], size: 9, level: 2.8 },
  { kinds: [1, 6, 9, 3, 10, 20, 22, 5, 19, 28], size: 10, level: 3.4 }, { kinds: [16, 32, 33, 34, 35, 15, 20, 10, 5, 19, 1], size: 11, level: 4 }, { kinds: [16, 32, 33, 34, 35, 15, 20, 10, 5, 19, 1, 23], size: 12, level: 4.4 }];
// Villains you track down. kind: its number in FOE_KINDS. far: how far away it hides. loot: what it drops.
// swims: it lives in deep water, and comes to you there.
const HUNTS = {
  baron: { kind: BARON, name: "Baron Bolt", health: 90, far: 150, loot: ["core"], helpers: [0, 0] },
  kraken: { kind: KRAKEN, name: "The Ink Kraken", health: 80, far: 0, loot: ["greatpearl"], helpers: [], swims: true },
  tick: { kind: TICK, name: "Professor Tick-Tock", health: 120, far: 180, loot: ["computer"], helpers: [] },
  panda: { kind: PANDA, name: "The Panda King", health: 150, far: 200, loot: ["nose"], helpers: [] },
  drake: { kind: DRAKE, name: "The Pentadrake", health: 220, far: 230, loot: ["engine"], helpers: [] },
};
// The guards of the facility's three rooms.
const GUARDS = [{ kind: 10, name: "The Ghost Knight captain", health: 110, helpers: [2, 2] }, { kind: 9, name: "The giant Robo-Spider", health: 130, helpers: [2, 2, 2] }, { kind: 20, name: "The Boulder Brute", health: 170, helpers: [2, 2] }];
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
    this.built = number(saved?.built); // 1 once the rocket stands on the pad
    this.clams = Array.isArray(saved?.clams) ? saved.clams.filter(c => Array.isArray(c) && c.length === 3 && c.every(Number.isInteger)) : []; // where pearl clams have been put
    this.clamClock = 0;
    this.opened = number(saved?.opened); // how many of the facility's gates are open
    this.landed = number(saved?.landed); // 1 once the rocket stands on the Moon
    this.done = number(saved?.done);     // 1 once the story is finished
    this.downed = Array.isArray(saved?.downed) ? saved.downed.filter(k => k === BIG_BOSS || k === MOTH) : []; // which of the two last bosses you've beaten
    this.flight = 0; // seconds until the rocket takes off
    this.foe = null; // the villain, while it's here
    this.drilling = 0; // seconds until the Deep drill is done
    this.queue = []; // radio lines waiting to be said
    this.wait = 1.5;
    this.clock = 0;
    this.nearby = new Set();
    if (!saved) this.say(this.now?.says);
    else if (saved.flew) { // just out of the rocket
      if (this.now?.event === "home" && !s.world.moon) { this.next(); this.partyDue = true; }
      else this.say(this.chapter === 7 && this.step === 0 && !this.landed ? this.now.says : [[CONTROL, s.world.moon ? "Touchdown! You're back on the Moon." : "Touchdown! Welcome back to Earth.", true]]);
    }
    else if (this.now) this.queue.push([CONTROL, `Kssht... Welcome back! Next: ${this.now.text.toLowerCase()}.`, true]);
  }
  toJSON() { const { chapter, step, raids, raidsAt, totals, log, parts, target, found, drilled, built, clams, opened, landed, done, downed } = this; return { chapter, step, raids, raidsAt, totals, log, parts, target, found, drilled, built, clams, opened, landed, done, downed }; }

  get now() { return CHAPTERS[this.chapter].steps?.[this.step]; } // undefined when there's no more story yet
  get tools() { return this.s.tools; }
  total(key) { return this.totals[key] ?? 0; }
  gain(key, n) { if (n > 0) this.totals[key] = this.total(key) + n; }
  near(block) { return this.nearby.has(block) ? 1 : 0; }
  safe(block) { return MACHINES.has(block); }
  pick(block) { return STORY_PICKS[block]; }
  keeps(key) { return PRECIOUS.has(key); }
  // ---------- The Moon ----------
  at([x, z], far) { const { pos } = this.s.player; return this.s.world.moon && Math.hypot(pos[0] - x, pos[2] - z) < far ? 1 : 0; }
  inside([x0, z0, x1, z1]) { const { pos } = this.s.player; return this.s.world.moon && pos[0] >= x0 && pos[0] <= x1 + 1 && pos[2] >= z0 && pos[2] <= z1 + 1 ? 1 : 0; }
  levers(n) { return this.s.world.moon ? FACILITY.rooms[n].levers.filter(cell => this.s.world.get(...cell) === LEVER_ON).length : 0; }
  code() { return this.s.world.moon ? FACILITY.rooms[2].levers.filter((cell, i) => (this.s.world.get(...cell) === LEVER_ON) === CODE[i]).length : 0; }
  // The facility can't be mined, except for blocks you put there yourself.
  locked({ cell, block, edit }) {
    const { world } = this.s;
    return world.moon && !edit && inFacility(cell[0], cell[2]) && (!world.edits.has(world.index(...cell)) || [LEVER, LEVER_ON, GATE, SUN_BLOCKER].includes(block));
  }
  // The guard of room n comes when you're in its room, and drops the key to its gate.
  guard(n, dt) {
    const { s } = this, room = FACILITY.rooms[n], guard = GUARDS[n], [px, , pz] = s.player.pos;
    if (this.total(`key${n}`) > 0) return; // beaten already
    if (this.foe && !s.enemies.includes(this.foe)) this.foe = null;
    if (this.foe && !inFacility(px, pz)) { s.enemies = s.enemies.filter(e => e !== this.foe && e.helps !== this.foe); this.foe = null; } // you left: it goes back to wait
    this.rest = Math.max(0, (this.rest ?? 0) - dt);
    if (this.foe || this.rest > 0 || s.health <= 0 || !this.inside(room.inside)) return;
    s.arrive([...room.boss], guard.kind, true);
    this.foe = s.enemies.at(-1);
    Object.assign(this.foe, { health: guard.health, full: guard.health, loot: [`key${n}`] });
    guard.helpers.forEach((kind, i) => { s.arrive([room.boss[0] + (i - 1) * 3, room.boss[1], room.boss[2] + 2], kind, true); s.enemies.at(-1).helps = this.foe; });
    this.rest = 8;
    s.hooks.puff?.([room.boss[0], room.boss[1] + 1.5, room.boss[2]], 0x8a5ae0, 50, 5, 0.3, 1.4);
    s.hooks.sound?.("roar", s.player.pos);
    s.hooks.say(`${guard.name.toUpperCase()} IS HERE!`);
  }
  // ---------- The last fight ----------
  get finale() { return this.chapter === 9 && this.step === 1 && !!this.s.world.moon && !this.s.won; }
  // Doomzolt starts alone, and calls Gloomoth when he's losing. If you died or closed the game, whoever isn't beaten yet waits for you in the hall.
  fight() {
    const { s } = this, owed = kind => !this.downed.includes(kind), { doomzolt } = s;
    if (!s.boss && this.inside(FACILITY.hall)) {
      const both = owed(BIG_BOSS);
      if (both) s.arrive([...FACILITY.throne], BIG_BOSS, true); else this.callMoth();
      this.say([both ? [DOOMZOLT, "BACK AGAIN? GOOD. I WASN'T FINISHED WITH YOU.", true] : [CONTROL, "Gloomoth is still here! Dodge, and hit it when it lands to rest.", true]]);
    } else if (doomzolt && doomzolt.health < doomzolt.full * CALLS && owed(MOTH) && !s.gloomoth) {
      this.callMoth();
      this.queue = [...PARTNER];
      this.wait = 0;
    }
  }
  callMoth() { // down through the hole in the roof
    const { s } = this, [x, y, z] = FACILITY.core, [x0, z0, x1, z1] = FACILITY.hall, at = [x + 0.5, y + 10, z + 0.5];
    s.arrive(at, MOTH, true);
    s.gloomoth.home = [x0, z0, x1, z1, y + 15];
    s.hooks.puff?.(at, 0x8a3aff, 60, 6, 0.35, 1.6);
  }
  // You beat one of them. Returns true if that wins the game.
  bossDown(kind) {
    if (!this.finale) return kind === BIG_BOSS;
    if (!this.downed.includes(kind)) this.downed.push(kind);
    if (this.downed.length === 2) return true;
    this.queue = [[CONTROL, kind === BIG_BOSS ? "Doomzolt is down! Now finish Gloomoth!" : "The moth is down! Now finish Doomzolt!"]];
    this.wait = 0;
    return false;
  }
  // Opens the gates that you have the keys for.
  gates() {
    const { s } = this;
    while (this.opened < 3 && this.total(`key${this.opened}`) > 0) {
      for (const cell of FACILITY.rooms[this.opened].gate) s.hooks.changeBlock(cell, 0);
      this.opened++;
      this.rest = 0;
      s.hooks.sound?.("bell", s.player.pos);
      s.hooks.say("CLANG! The gate key fits. The gate is open!");
    }
  }
  leaves(block) { return block === CLAM ? WATER : undefined; } // what's there once it's mined
  // The nearest pearl clam, or else the nearest city under the sea: [x, z].
  nearestClam() {
    const { world, player } = this.s, [px, , pz] = player.pos, far = p => Math.hypot(p[0] - px, p[1] - pz);
    const clams = this.clams.map(([x, , z]) => [x + 0.5, z + 0.5]), cities = (world.settlements ?? []).filter(c => c.biome === "ocean").map(c => [c.x, c.z]);
    return [...(clams.length ? clams : cities)].sort((a, b) => far(a) - far(b))[0] ?? null;
  }
  // Pearl clams appear on the floor of deep water near you, a few at a time.
  putClams() {
    const { world, player, hooks } = this.s, [px, , pz] = player.pos;
    this.clams = this.clams.filter(([x, y, z]) => !world.loaded(x, z) || world.get(x, y, z) === CLAM);
    if (this.clams.filter(([x, , z]) => Math.hypot(x - px, z - pz) < 70).length >= 6) return;
    for (let tries = 0; tries < 30; tries++) {
      const a = Math.random() * Math.PI * 2, far = 6 + Math.random() * 50, x = Math.floor(px + Math.cos(a) * far), z = Math.floor(pz + Math.sin(a) * far);
      if (!world.loaded(x, z)) continue;
      let y = world.surface(x, z) - 1, deep = 0;
      while (y > 1 && world.get(x, y, z) === WATER) { y--; deep++; }
      if (deep < 5 || world.get(x, y, z) !== SAND && world.get(x, y, z) !== 3 || world.edits.has(world.index(x, y, z)) || this.clams.some(c => Math.hypot(c[0] - x, c[2] - z) < 7)) continue;
      hooks.changeBlock([x, y + 1, z], CLAM);
      this.clams.push([x, y + 1, z]);
      return;
    }
  }
  // You pressed T on the Moon rocket: it flies to the Moon, or home again.
  launch() {
    const { s } = this, { say } = s.hooks, first = this.now?.event === "launch";
    if (this.chapter < 6 || this.chapter === 6 && !first) return say("The Moon rocket! It isn't ready to fly yet.");
    if (!s.tools.space) return say("You can't go without a Spacesuit!");
    if (s.boss) return say(`Not now! ${s.doomzolt ? "Doomzolt" : "Gloomoth"} is right behind you!`);
    if (this.flight > 0) return;
    this.to = s.world.moon ? "earth" : "moon";
    this.flight = first ? 11 : 3;
    s.hooks.sound?.("rocket", s.player.pos);
    if (first) this.next([[CONTROL, "All systems go. Hold on tight!"], [CONTROL, "5... 4... 3... 2... 1..."], [CONTROL, "LIFTOFF!"]]);
    else say(this.to === "moon" ? "3... 2... 1... Off to the Moon!" : "3... 2... 1... Going home!");
  }
  // You pressed T on the Launch pad: rocket parts you carry go in.
  pad(cell) {
    const { s } = this, carried = Object.keys(PARTS).filter(p => s.count(p) > 0 && !this.parts.includes(p));
    for (const part of carried) { s.items[part]--; this.parts.push(part); }
    if (carried.length) { s.hooks.sound?.("tada", s.player.pos); return s.hooks.say(`CLUNK! The ${carried.map(p => PARTS[p]).join(", the ")} ${carried.length > 1 ? "are" : "is"} in. Rocket parts: ${this.parts.length} of ${ALL_PARTS}.`); }
    if (this.parts.length === ALL_PARTS && !this.built) { // every part is in: up she goes
      const above = [cell[0], cell[1] + 1, cell[2]];
      const inWay = BLOCKS[s.world.get(...above)];
      if (inWay && !inWay.thin && !inWay.plant && !inWay.clear) return s.hooks.say(`Something is in the way: ${inWay.name.toLowerCase()}. Clear the space above the Launch pad.`); // flowers and leaves just make way
      s.hooks.changeBlock(above, ROCKET);
      this.built = 1;
      s.hooks.sound?.("tada", s.player.pos);
      return s.hooks.say("CLANK! WHIRR! CLUNK! The Moon rocket is built!");
    }
    if (this.built) return s.hooks.say("The Launch pad did its job. Press T on the rocket when you're ready to fly.");
    s.hooks.say(this.parts.length ? `The Launch pad has ${this.parts.length} of ${ALL_PARTS} rocket parts: ${this.parts.map(p => PARTS[p]).join(", ")}.` : "The Launch pad is ready for the rocket parts. None yet!");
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
    if (hunt.loot.every(key => this.total(key) > 0)) return; // beaten already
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
    if (this.foe || this.rest > 0 || s.health <= 0 || hunt.far > 0 && Math.hypot(this.target[0] - px, this.target[1] - pz) > 24) return;
    // Here it comes, on dry ground near you if there is any.
    const spot = () => { const a = Math.random() * Math.PI * 2, far = 9 + Math.random() * 5, x = Math.floor(px + Math.cos(a) * far), z = Math.floor(pz + Math.sin(a) * far), y = world.surface(x, z); return [x + 0.5, y + 0.01, z + 0.5, world.get(x, y - 1, z) === WATER || Math.abs(y - py) > 6]; };
    const sea = () => { const a = Math.random() * Math.PI * 2, far = 8 + Math.random() * 6, x = Math.floor(px + Math.cos(a) * far), z = Math.floor(pz + Math.sin(a) * far), y = world.surface(x, z); return [x + 0.5, y - 2.7, z + 0.5, world.get(x, y - 3, z) !== WATER]; };
    const land = () => { let at = (hunt.swims ? sea : spot)(); for (let i = 0; i < 40 && at[3]; i++) at = (hunt.swims ? sea : spot)(); return hunt.swims && at[3] ? null : at.slice(0, 3); };
    const here = land();
    if (!here) { this.rest = 2; return; } // it only comes in deep water
    s.arrive(here, hunt.kind, true);
    this.foe = s.enemies.at(-1);
    Object.assign(this.foe, { health: hunt.health, full: hunt.health, loot: [...hunt.loot] });
    for (const kind of hunt.helpers) { s.arrive(land() ?? here, kind, true); s.enemies.at(-1).helps = this.foe; }
    this.found = 1;
    this.rest = 8;
    s.hooks.sound?.("zap", player.pos);
    s.hooks.say(`${hunt.name.toUpperCase()} IS HERE!`);
  }
  get raid() { return RAIDS[Math.min(this.chapter, RAIDS.length - 1)]; }

  // What the top corner of the screen shows.
  get view() {
    const chapter = CHAPTERS[this.chapter], step = this.now;
    if (!step) return { title: "The End", text: "You saved the sun!", tip: "Press Space twice to fly with your rocket pack. Your rocket still flies to the Moon" };
    const have = step.have ? Math.min(step.need, step.have(this)) : 0;
    let count = step.need > 1 ? `${have} / ${step.need}` : "";
    const goal = step.hunt ? !this.foe && HUNTS[step.hunt].far > 0 && this.target : step.point === "clam" ? this.nearestClam() : step.point === "door" && FACILITY.door;
    if (goal) { // the tracker: how far, and which way to turn
      const { pos, yaw } = this.s.player, dx = goal[0] - pos[0], dz = goal[1] - pos[2], turn = Math.atan2(-dx, -dz) - yaw;
      count = `${step.need > 1 ? `${count} · ` : ""}${Math.round(Math.hypot(dx, dz))} blocks ${ARROWS[(Math.round(turn / (Math.PI / 4)) % 8 + 8) % 8]}`;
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
    if (name === "core") {
      const { s } = this;
      if (this.now?.event !== "core") return s.hooks.say(s.won ? "It's off, for good. The sun is safe." : "It hums and crackles. It's pointing at the sun!");
      if (this.chapter === 9 && this.step === 0) { // he won't let you touch it
        this.next();
        s.arrive([...FACILITY.throne], BIG_BOSS, true);
      } else { // with him gone, it can be switched off
        s.hooks.changeBlock(FACILITY.core, 0);
        s.hooks.puff?.([FACILITY.core[0] + 0.5, FACILITY.core[1] + 2, FACILITY.core[2] + 0.5], 0xb040f0, 90, 9, 0.3, 2, true);
        s.hooks.sound?.("boom", s.player.pos);
        s.hooks.say("BZZZT... KA-BOOM! The Sun Blocker is gone!");
        this.next();
      }
    }
    if (name === "antenna") {
      if (this.now?.event !== "antenna") return this.s.hooks.say(this.chapter || this.step > 7 ? "Kssht... Only static. Doomzolt has gone quiet." : "Kssht... Just static.");
      this.next(BROADCAST);
    }
  }
  // On to the next step. first: radio lines to say before it. Older lines that are still waiting are dropped, so the radio never falls behind.
  next(first = []) {
    const hunted = this.now?.hunt;
    this.step++;
    if (this.now?.hunt !== hunted) { this.target = null; this.found = 0; this.foe = null; } // a new villain to find
    this.queue = [...first];
    this.s.hooks.sound?.("tada", this.s.player.pos);
    if (this.now) return this.say(this.now.says);
    this.say(CHAPTERS[this.chapter].ends);
    if (this.chapter === CHAPTERS.length - 1) this.done = 1;
    if (this.chapter < CHAPTERS.length - 1) { this.chapter++; this.step = 0; this.raidsAt = this.raids; this.target = null; this.found = 0; this.say(this.now?.says ?? [[CONTROL, `Chapter ${this.chapter + 1} is on its way. Keep building, and watch out on the attack nights!`]]); }
  }
  dusk() { if (this.s.raid) this.say([[CONTROL, "Here they come! Stay close to your shelter. They'll leave when the sun comes up."]]); }
  dawn(day) { if (day % 5 === 0) this.say([[CONTROL, "My scanner shows something falling from the Moon. They attack TONIGHT. Get ready!"]]); }

  update(dt) {
    const hunt = HUNTS[this.now?.hunt], { s } = this;
    if (hunt) this.track(dt, hunt);
    if (this.flight > 0 && (this.flight -= dt) <= 0) { this.flight = 0; s.hooks.travel?.(this.to); }
    if (s.world.moon) {
      if (!this.landed) { // the rocket stands where it came down
        const [x, , z] = LANDING;
        s.hooks.changeBlock([x + 4, s.world.surface(x + 4, z), z], ROCKET);
        this.landed = 1;
      }
      if (this.now?.room !== undefined) this.guard(this.now.room, dt);
      this.gates();
      if (this.finale) this.fight();
    }
    if (this.partyDue) { // home, with Doomzolt beaten
      this.partyDue = false;
      const [x, , z] = s.player.pos.map(Math.floor);
      s.hooks.party?.([x + 4, s.world.surface(x + 4, z + 4), z + 4]);
    }
    if (this.drilling > 0 && (this.drilling -= dt) <= 0) this.drillDone();
    if (this.now?.point === "clam" && (this.clamClock -= dt) <= 0) { this.clamClock = 1.5; this.putClams(); }
    // Which machines are close by?
    if ((this.clock -= dt) <= 0) {
      this.clock = 0.4;
      const { world, player } = this.s, [px, py, pz] = player.pos.map(Math.floor);
      this.nearby.clear();
      for (let y = py - 3; y <= py + 4; y++) for (let z = pz - NEAR; z <= pz + NEAR; z++) for (let x = px - NEAR; x <= px + NEAR; x++) {
        const block = world.get(x, y, z);
        if (MACHINES.has(block)) this.nearby.add(block);
      }
      if (this.nearby.has(ROCKET)) for (const machine of IN_ROCKET) this.nearby.add(machine);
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
