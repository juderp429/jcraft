// Story mode: the radio, the chapters and the blueprints. The rules it changes are in survival.js, and game.js draws it.
// Saved with the rest of your Survival things, as `story`.

import { named, GLASS } from "./blocks.js";

export const WORKBENCH = named("Workbench"), FURNACE = named("Furnace"), ANTENNA = named("Antenna"), ANVIL = named("Anvil"), FORGE = named("Forge"), PAD = named("Launch pad");
const COPPER_ORE = named("Copper ore"), COPPER = named("Copper bar"), BRICKS = 8;
const WOOD = 5, PLANKS = 7, STONE = 3;
const CONTROL = "Mission Control", DOOMZOLT = "DOOMZOLT";
const NEAR = 6; // how close a machine has to be, in blocks

// Things you carry that aren't blocks.
export const STORY_ITEMS = { ironore: "iron ore", copperore: "copper ore", steel: "steel", plate: "steel plates", wire: "copper wire" };
// What a block gives in Story, when that isn't what Survival gives.
export const STORY_GIVES = { 11: ["ironore", 3], [COPPER_ORE]: ["copperore", 1] };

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
].map(r => ({ ...r, group: "Mission" }));
const MACHINE_NAMES = { [WORKBENCH]: "Workbench", [FURNACE]: "Furnace", [ANVIL]: "Anvil", [FORGE]: "Forge" };
const MACHINES = new Set([WORKBENCH, FURNACE, ANTENNA, ANVIL, FORGE, PAD]); // enemies can't break these in Story
// Survival recipes that Story leaves out: it has its own, or they don't belong.
const LEFT_OUT = new Set(["Workbench", "Furnace", "Boss bell", "4 glass", "Antenna", "4 bricks", "Anvil", "Forge", "Launch pad", "Moon rocket", "Copper bar"]);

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
  { title: "Sparks", about: "Wires, batteries and circuits. Baron Bolt has the Power Core." },
  { title: "Into the Deep", about: "Drills that can reach the gold and diamonds far below." },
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
const RAIDS = [{ kinds: [2, 2, 2, 0], size: 4, level: 1 }, { kinds: [2, 2, 0, 0, 1, 6], size: 6, level: 1.6 }];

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
    this.queue = []; // radio lines waiting to be said
    this.wait = 1.5;
    this.clock = 0;
    this.nearby = new Set();
    if (!saved) this.say(this.now?.says);
    else if (this.now) this.queue.push([CONTROL, `Kssht... Welcome back! Next: ${this.now.text.toLowerCase()}.`, true]);
  }
  toJSON() { const { chapter, step, raids, raidsAt, totals, log } = this; return { chapter, step, raids, raidsAt, totals, log }; }

  get now() { return CHAPTERS[this.chapter].steps?.[this.step]; } // undefined when there's no more story yet
  get tools() { return this.s.tools; }
  total(key) { return this.totals[key] ?? 0; }
  gain(key, n) { if (n > 0) this.totals[key] = this.total(key) + n; }
  near(block) { return this.nearby.has(block) ? 1 : 0; }
  safe(block) { return MACHINES.has(block); }
  get raid() { return RAIDS[Math.min(this.chapter, RAIDS.length - 1)]; }

  // What the top corner of the screen shows.
  get view() {
    const chapter = CHAPTERS[this.chapter], step = this.now;
    if (!step) return { title: `Chapter ${this.chapter + 1}: ${chapter.title}`, text: "More of the story is coming soon!", tip: "Until then: build, explore and get stronger" };
    const have = step.have ? Math.min(step.need, step.have(this)) : 0;
    return { title: `Chapter ${this.chapter + 1}: ${chapter.title}`, text: step.text, tip: step.tip, count: step.need > 1 ? `${have} / ${step.need}` : "" };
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
    if (this.chapter < CHAPTERS.length - 1) { this.chapter++; this.step = 0; this.raidsAt = this.raids; this.say(this.now?.says ?? [[CONTROL, `Chapter ${this.chapter + 1} is on its way. Keep building, and watch out on the attack nights!`]]); }
  }
  dusk() { if (this.s.raid) this.say([[CONTROL, "Here they come! Stay close to your shelter. They'll leave when the sun comes up."]]); }
  dawn(day) { if (day % 5 === 0) this.say([[CONTROL, "My scanner shows something falling from the Moon. They attack TONIGHT. Get ready!"]]); }

  update(dt) {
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
