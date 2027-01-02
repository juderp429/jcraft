// The rules of Survival mode: day and night, hunger, materials, crafting and enemies.
// Drawing happens in game.js.

import { BOSS, startBoss, stepBoss, hitBoss } from "./boss.js";
import { MOTH, startMoth, stepMoth, hitMoth } from "./moth.js";
import { FURNITURE } from "./furniture.js";
import { CIRCUITS, HEROES, EXTRAS } from "./gadgets.js";
import { WEAPON_RECIPES, WEAPONS, SHOTS } from "./weapons.js";
import { PLANTS } from "./plants.js";
import { FOODS } from "./foods.js";
import { BLOCKS, PLANTS_FROM, FOODS_FROM, BUSH, GRASS, SAND, COAL_ORE, IRON_ORE, WATER, SNOW, GLASS, LAMP, CONCRETE, ROAD, CHEST, RED, PURPLE, FRIDGE, BIRCH, RED_ROCK, BLACK_ROCK, MUD, BONE, DUST, HEROES_FROM, TRAMPOLINE, GATE, MORE, SPACE_FROM } from "./blocks.js";
import { STUFFED, STUFFED_FROM } from "./stuffed.js";
import { moveAxis, blocked } from "./physics.js";
import { healGuards } from "./guards.js";
import { Story, STORY_ITEMS, STORY_GIVES } from "./story.js";

// ---------- Settings to tweak ----------
export const DAY = 80, NIGHT = 40;   // seconds
export const RAID_EVERY = 5;         // enemies attack every this many nights
export const HITS = 15;               // full health: how many enemy hits it takes to die
export const FULL = 20;              // full food
export const LIVES = 3;              // in Deathcore
// The kinds of enemy, in the order of ENEMIES in models.js. strong and fast multiply the usual health and speed.
// moves: how it gets around, if it doesn't just walk. throws: what, how far and how often. wait: seconds between hits.
const FOE_KINDS = [
  { name: "Spark Zoltblock" }, { name: "Flame Zoltblock" }, { name: "Shadowling" },
  { name: "Frost Golem", half: 0.45, tall: 2.8, strong: 1.8, fast: 0.6, throws: ["iceball", 15, 3.5] },
  { name: "Lava Slime", half: 0.45, tall: 1, moves: "hop" },
  { name: "Thorn Witch", tall: 2.4, strong: 0.8, fast: 0.8, moves: "float", throws: ["thorns", 13, 5] },
  { name: "Skeleton Pirate", tall: 1.9, strong: 0.9, fast: 1.05 },
  { name: "Shock Eel", half: 0.4, tall: 0.8, strong: 0.8, moves: "swim" },
  { name: "Sand Scorpion", half: 0.45, tall: 1, harm: 2, wait: 1.6, moves: "burrow" },
  { name: "Robo-Spider", half: 0.45, tall: 1.4, strong: 0.9, moves: "climb", throws: ["web", 12, 4.5] },
  { name: "Ghost Knight", tall: 2.2, strong: 0.7, fast: 0.6, moves: "ghost" },
  // These never leave the water.
  { name: "Razorjaw", half: 0.45, tall: 1, strong: 1.1, harm: 2, moves: "swim" },
  { name: "Ink Kraken", half: 0.45, tall: 1.9, strong: 1.3, fast: 0.8, moves: "swim" },
  { name: "Ghost Jelly", half: 0.45, tall: 1.7, strong: 0.9, fast: 0.55, moves: "swim" },
  { name: "Spike Puffer", half: 0.45, tall: 1, strong: 0.8, fast: 0.75, harm: 2, moves: "swim" },
  // These fly.
  { name: "Doom Bat", half: 0.4, tall: 1, strong: 0.6, fast: 1.3, moves: "fly" },
  { name: "Ember Dragon", half: 0.45, tall: 1.5, strong: 1.2, moves: "fly" },
  { name: "Tunnel Worm", half: 0.42, tall: 2.9, strong: 1.6, fast: 1.1, harm: 2.5 }, // on land, and under it
  { name: "Panda King", half: 0.45, tall: 2.5, strong: 1.9, fast: 0.75, harm: 2, wait: 2.2, throws: ["bamboo", 14, 4] },
  { name: "Hypno Cobra", half: 0.45, tall: 2.3, strong: 1.1, fast: 0.85, harm: 3, wait: 1.8 },
  { name: "Boulder Brute", half: 0.45, tall: 2.6, strong: 2.1, fast: 0.6, harm: 2, wait: 1.7, throws: ["rock", 16, 3] },
  { name: "Camo Chameleon", half: 0.45, tall: 1.4, strong: 0.9, fast: 0.95, harm: 1.5, wait: 1.7 },
  { name: "Twister", half: 0.45, tall: 2.1, strong: 0.8, fast: 1.1, wait: 3 },
  { name: "Jack-o'-Boomer", half: 0.45, tall: 2, strong: 0.9, harm: 3 },
  { name: "Hornet Queen", half: 0.45, tall: 1.3, strong: 1.1, fast: 1.05, moves: "fly" },
  BOSS,
  { name: "Pentadrake", half: 0.45, tall: 2.7, strong: 2.4, fast: 0.65, harm: 2, wait: 1.8, throws: ["breath", 15, 3.2] },
  { name: "Turbo Turtle", half: 0.45, tall: 1.15, strong: 1.1, fast: 1.5, wait: 1.3 },
  { name: "Screech Eagle", half: 0.45, tall: 1.5, fast: 1.15, moves: "fly" },
  { name: "Poison Piranha", half: 0.35, tall: 1, strong: 0.7, fast: 1.3, moves: "swim" }, // never leaves the water
  // The villains. line is what they shout when they see you.
  { name: "Professor Tick-Tock", half: 0.35, tall: 2.1, strong: 1.3, fast: 0.9, throws: ["gear", 14, 2.8], line: "Your time is up! Mwahaha!" },
  { name: "Baron Bolt", half: 0.4, tall: 2, strong: 1.5, fast: 0.9, wait: 2, throws: ["bolt", 14, 4], line: "All your batteries are MINE!" },
  // A dragon for each head of the Pentadrake. The Ember Dragon is the fire one. breath: what it shoots
  { name: "Toxic Dragon", half: 0.45, tall: 1.5, strong: 1.2, moves: "fly", breath: "toxicbreath" },
  { name: "Frost Dragon", half: 0.45, tall: 1.5, strong: 1.3, fast: 0.9, moves: "fly", breath: "frostbreath" },
  { name: "Thunder Dragon", half: 0.45, tall: 1.5, strong: 1.1, fast: 1.15, moves: "fly", breath: "lightning" },
  { name: "Venom Dragon", half: 0.45, tall: 1.5, strong: 1.2, moves: "fly", breath: "venombreath" },
  { name: "Glow Manta", half: 0.45, tall: 0.9, strong: 1.1, harm: 1.5, moves: "swim" }, // never leaves the water
  { name: "Red Panda Warrior", half: 0.3, tall: 0.95, strong: 0.5, fast: 1.3, harm: 0.5, wait: 2.2 }, // only comes when the Panda King calls
  { name: "Ninja Starfish", half: 0.35, tall: 1.25, strong: 0.7, fast: 1.2, wait: 1.5 }, // always three of them
  MOTH,
];
export const FOES = FOE_KINDS.map(f => f.name);
const SLIME = 4, PIRATE = 6, EEL = 7, SCORPION = 8, RAZORJAW = 11, KRAKEN = 12, JELLY = 13, PUFFER = 14, BAT = 15, DRAGON = 16, WORM = 17, COBRA = 19, CHAMELEON = 21, TWISTER = 22, BOOMER = 23, HORNET = 24;
const BREATHS = ["poisonspit", "icebreath", "firebreath", "lightning", "venomspit"]; // what each of a Pentadrake's heads shoots
export const DOOMZOLT = 25, GLOOMOTH = 39; // the final boss, and his partner in Story
const PENTADRAKE = 26, TURTLE = 27, EAGLE = 28, PIRANHA = 29, TICK = 30, BARON = 31, MANTA = 36, PANDA = 18, RED_PANDA = 37, NINJA = 38;
const GLEAM = { wait: 1.2, every: 7, far: 10, lasts: 2.5 }; // seconds until a manta dazzles you, and for how long
const WATCH = { wait: 1.1, slow: 3, every: 8 }, SHIELD = { on: 2.6, every: 7 }; // seconds
const SCREAM = { wait: 0.7, rings: 4, gap: 0.14, speed: 15, far: 15, harm: 1.5 };
const TURBO = { rev: 0.7, go: 1.9, dizzy: 1.7, speed: 13, harm: 2 }; // seconds getting ready, spinning and dizzy
const BREATHES = kind => (kind === DRAGON ? "ember" : FOE_KINDS[kind].breath);
const swims = kind => FOE_KINDS[kind].moves === "swim", flies = kind => FOE_KINDS[kind].moves === "fly";
const KRAKEN_INK = 11, BURST = 3.2; // how far a kraken squirts, and how near a puffer has to be to hurt
const DIGGABLE = [SAND, RED_ROCK];
const THORNS = { grow: 1, last: 3.2, wide: 1.1 }; // seconds before they hurt, seconds until they're gone, and how far they reach
const KEEP = 0.5;                    // share of your materials you keep when you die
const HUNGER_TIME = 14;              // seconds to lose one food
const BERRY_FOOD = 4;
const SWORD_DAMAGE = [2, 4, 6, 10, 14, 20];  // bare hands, wooden, stone, iron, and the steel and star swords of Story
const BREATH = 20;                   // seconds you can stay under water
const CYCLE = DAY + NIGHT;

// Per block: seconds to mine by hand, pickaxe level needed, seconds for an enemy to break it,
// and what you get (itself, unless `gives` says otherwise).
const RULES = {
  1: { mine: 0.6, enemy: 0.8 }, 2: { mine: 0.6, enemy: 0.8 }, 4: { mine: 0.6, enemy: 0.8 },
  3: { mine: 2.4, pick: 1, enemy: 3 },
  5: { mine: 1.2, enemy: 2 }, 6: { mine: 0.25, enemy: 0.3 }, 7: { mine: 1, enemy: 2 },
  8: { mine: 2.4, pick: 1, enemy: 6 },
  [COAL_ORE]: { mine: 2.8, pick: 1, enemy: 3, gives: ["coal", 3] },
  [IRON_ORE]: { mine: 3.6, pick: 2, enemy: 3, gives: ["iron", 3] },
  [BUSH]: { mine: 0.3, enemy: 0.3, gives: ["berries", 5] },
  [SNOW]: { mine: 0.5, enemy: 0.8 }, [GLASS]: { mine: 0.4, enemy: 0.6 }, [LAMP]: { mine: 0.4, enemy: 1 },
  [CONCRETE]: { mine: 2.6, pick: 1, enemy: 4 }, [ROAD]: { mine: 2.4, pick: 1, enemy: 3 },
  [RED]: { mine: 0.8, enemy: 1.5 }, [PURPLE]: { mine: 0.8, enemy: 1.5 },
  [CHEST]: { mine: 0.8, enemy: 2 }, // gives a random find, see openChest
};
BLOCKS.forEach((b, i) => {
  if (b?.plant) RULES[i] = { mine: 0.2, enemy: 0.2 };
  if (b?.clear) RULES[i] = { mine: 0.25, enemy: 0.3, gives: [6, 1] };
});
RULES[BIRCH] = { mine: 1.2, enemy: 2, gives: [5, 1] };
RULES[RED_ROCK] = RULES[BLACK_ROCK] = { mine: 2.4, pick: 1, enemy: 3, gives: [3, 1] };
RULES[MUD] = { mine: 0.6, enemy: 0.8, gives: [2, 1] };
RULES[BONE] = { mine: 1, enemy: 2 };
FURNITURE.forEach((_, i) => { RULES[FRIDGE + i] = { mine: 0.5, enemy: 1.2 }; });
[...CIRCUITS, ...HEROES, ...EXTRAS].forEach((b, i) => { RULES[DUST + i] = { mine: b.thin ? 0.2 : 0.5, enemy: 1.2, gives: [DUST + i - (b.off ?? 0), 1] }; });
RULES[GATE].enemy = 5;
// Ore gives its gem or metal, and either half of a door gives the door.
MORE.forEach((b, i) => { RULES[SPACE_FROM + i] = { mine: b.mine ?? (b.thin ? 0.2 : 0.5), pick: b.pick, enemy: b.group === "Doors" ? 3 : 1.2, gives: [SPACE_FROM + i + (b.gem === 1 ? 1 : 0) - (b.off ?? 0), 1] }; });
STUFFED.forEach((_, i) => { RULES[STUFFED_FROM + i] = { mine: 0.2, enemy: 0.5 }; });
const NATURAL = { 3: 3, 5: 2, [BIRCH]: 2, [RED_ROCK]: 3, [BLACK_ROCK]: 3 }; // how many you get from ones that were there from the start
const PILES = { every: 80, near: 9, far: 55, apart: 8, stone: 12, planks: 9, coal: 9, iron: 8, garden: 6, bushes: 5, snacks: 13, most: 85 }; // piles of stone, planks and ore, vegetable patches, berry bushes and food on the ground: how often, where, and how many
const PICK_NAMES = ["", "wooden pickaxe", "stone pickaxe", "iron pickaxe", "steel pickaxe", "Power drill"]; // the last two are only in Story

export const ITEMS = { 6: "leaves", 8: "bricks", [GLASS]: "glass", 3: "stone", 4: "sand", 5: "wood", 7: "planks", coal: "coal", iron: "iron", berries: "berries", arrow: "arrows", [DUST]: "redstone", ...STORY_ITEMS };
const redstone = ({ redstone: n, ...cost }) => (n ? { ...cost, [DUST]: n } : cost);
export const RECIPES = [
  { name: "6 planks", use: "For building and tools", cost: { 5: 1 }, gives: [7, 6] },
  { name: "4 bricks", use: "Slowest for enemies to break", cost: { 3: 4, coal: 1 }, gives: [8, 4] },
  { name: "4 glass", use: "For windows and underwater rooms", cost: { 4: 4, coal: 1 }, gives: [GLASS, 4] },
  { name: "Wooden pickaxe", use: "Mines stone and coal", cost: { 7: 5 }, tool: ["pick", 1] },
  { name: "Stone pickaxe", use: "Mines iron, and digs faster", cost: { 7: 3, 3: 5 }, tool: ["pick", 2] },
  { name: "Iron pickaxe", use: "Digs fastest", cost: { 7: 3, iron: 4, coal: 2 }, tool: ["pick", 3] },
  { name: "Wooden sword", use: "Hits twice as hard as your hands", cost: { 7: 4 }, tool: ["sword", 1] },
  { name: "Stone sword", use: "Hits three times as hard", cost: { 7: 2, 3: 6 }, tool: ["sword", 2] },
  { name: "Iron sword", use: "Hits five times as hard", cost: { 7: 2, iron: 4, coal: 2 }, tool: ["sword", 3] },
  { name: "Bucket", use: "Scoops up water or lava", cost: { iron: 3 }, gives: ["bucket", 1], hold: "bucket" },
  { name: "Iron armor", use: "Halves damage from enemies", cost: { iron: 8, coal: 3 }, tool: ["armor", 1] },
  { name: "Hazmat suit", use: "Radiation can't hurt you", cost: { 6: 10, iron: 4 }, tool: ["suit", 1] },
  ...WEAPON_RECIPES.map(r => ({ ...r, cost: redstone(r.cost), group: "Weapons" })),
  ...[...CIRCUITS, ...HEROES, ...EXTRAS].map(({ name, use, cost, makes = 1 }, i) => ({ name: makes > 1 ? `${makes} × ${name}` : name, use, cost: cost && redstone(cost), gives: [DUST + i, makes],
    group: i < CIRCUITS.length ? "Redstone and TNT" : i < CIRCUITS.length + HEROES.length ? "Figurines" : "Furniture" })).filter(r => r.cost),
  ...FURNITURE.map(({ name, use, cost }, i) => ({ name, use, cost, gives: [FRIDGE + i, 1], group: "Furniture" })).filter(r => r.cost),
  ...MORE.map(({ name, use, cost, makes = 1, hidden, made, group }, i) => ({ name: makes > 1 ? `${makes} × ${name}` : name, use, cost: hidden ? null : made ? { [SPACE_FROM + i - 1]: made } : cost, gives: [SPACE_FROM + i, makes], group })).filter(r => r.cost),
  ...STUFFED.map((_, i) => BLOCKS[STUFFED_FROM + i]).map(({ name, kind, use, cost, group }, i) => ({ name, kind, use, cost, gives: [STUFFED_FROM + i, 1], group })),
];
export const GROUPS = ["Tools and basics", "Wood blocks", "Stone blocks", "Colorful blocks", "Metal blocks", "Nature blocks", "Handy blocks", "Weapons", "Redstone and TNT", "Nuclear", "Furniture", "Paintings", "Balloons", "Clothes", "Jackets", "Barber shop", "Bags", "Sports", "Courts, fields and arenas", "Flags", "School", "Doors", "Instruments", "Figurines", "Stuffed animals", "Gems and metals"];

// What stores and malls trade.
const GARDEN = PLANTS.map(({ name, food, meal }, i) => ({ name, food, meal, block: PLANTS_FROM + i })).filter(s => s.food); // fruit and vegetables
const SNACKS = [...GARDEN, ...FURNITURE.map(({ name, food }, i) => ({ name, food, block: FRIDGE + i })), ...EXTRAS.map(({ name, food }, i) => ({ name, food, block: TRAMPOLINE + i })), ...MORE.map(({ name, food, meal }, i) => ({ name, food, meal, block: SPACE_FROM + i }))].filter(s => s.food);
const gem = name => SPACE_FROM + MORE.findIndex(b => b.name === name);
export const TRADES = [
  { name: "6 berries", use: "Food", cost: { coal: 1 }, gives: ["berries", 6] },
  { name: "4 coal", use: "For crafting and fuel", cost: { 3: 8 }, gives: ["coal", 4] },
  { name: "2 iron", use: "For the best gear", cost: { coal: 6 }, gives: ["iron", 2] },
  { name: "4 iron", use: "Swap a big load of wood", cost: { 5: 30 }, gives: ["iron", 4] },
  { name: "8 bricks", use: "Slowest for enemies to break", cost: { iron: 1 }, gives: [8, 8] },
  { name: "4 lamps", use: "Bright at night", cost: { coal: 2 }, gives: [LAMP, 4] },
  { name: "8 iron", use: "Swap a diamond", cost: { [gem("Diamond")]: 1 }, gives: ["iron", 8] },
  ...["Emerald", "Ruby", "Sapphire", "Gold bar"].map(name => ({ name: "4 iron", use: `Swap ${name === "Emerald" ? "an" : "a"} ${name.toLowerCase()}`, cost: { [gem(name)]: 1 }, gives: ["iron", 4] })),
  ...SNACKS.map(({ name, block }) => ({ name: `2 ${name.toLowerCase()}`, use: "Snack", cost: { 3: 5 }, gives: [block, 2] })),
];
const TROPHY = SPACE_FROM + MORE.findIndex(b => b.name === "Doomzolt trophy");
const CARE_EVERY = 30; // seconds between visits to a first-aid station

const number = (value, fallback, max = Infinity) => (Number.isFinite(value) && value >= 0 ? Math.min(value, max) : fallback);

export class Survival {
  // hooks: changeBlock(cell, block), say(text), hurt(), die(), shield()
  // shield() lets a vehicle take an enemy's hit. It returns true if it did.
  constructor(world, player, hooks, guards = []) {
    Object.assign(this, { world, player, hooks, guards });
    const s = world.progress ?? {};
    this.time = number(s.time, 0);
    this.health = number(s.health, HITS, HITS) || HITS;
    this.food = number(s.food, FULL, FULL);
    this.lives = world.mode === "deathcore" ? number(s.lives, LIVES, LIVES) || LIVES : Infinity;
    this.tools = { pick: number(s.tools?.pick, 0, 5), sword: number(s.tools?.sword, 0, 5), armor: number(s.tools?.armor, 0, 1), suit: number(s.tools?.suit, 0, 1), helmet: number(s.tools?.helmet, 0, 1), space: number(s.tools?.space, 0, 1) }; // the last two are only in Story
    this.items = {};
    for (const [key, count] of Object.entries(s.items ?? {})) this.items[key] = number(count, 0);
    this.beaten = number(s.beaten, 0); // enemies already dealt with tonight, so reloading can't skip or repeat them
    this.spawned = this.beaten;
    this.piles = Array.isArray(s.piles) ? s.piles.filter(p => Array.isArray(p) && p.every(Number.isFinite)) : []; // [x, z] of each pile so far
    this.searched = s.searched?.length === 3 && s.searched.every(Number.isFinite) ? s.searched : null; // [day, x, z] when piles last appeared
    this.won = number(s.won, 0) || undefined; // the day you beat the final boss
    this.enemies = [];
    this.screams = [];
    this.thorns = []; // { pos, yaw, age, wait }: vines grown by Thorn Witches
    this.hungerClock = this.healClock = this.hitClock = this.drownClock = this.burnClock = 0;
    this.air = BREATH;
    this.mining = null;
    this.wasNight = this.night;
    this.story = world.mode === "story" ? new Story(this, s.story) : null;
  }

  toJSON() {
    const { time, health, food, tools, items, beaten, lives, piles, searched, won } = this;
    return { won, lives, time, health, food, tools, items, beaten, piles, searched, story: this.story?.toJSON() };
  }

  get boss() { return this.enemies.find(e => e.boss); } // either of them
  get doomzolt() { return this.enemies.find(e => e.kind === DOOMZOLT); }
  get gloomoth() { return this.enemies.find(e => e.kind === GLOOMOTH); }
  get day() { return Math.floor(this.time / CYCLE) + 1; }
  get clock() { return this.time % CYCLE; }
  get night() { return this.clock >= DAY; }
  get secondsLeft() { return (this.night ? CYCLE : DAY) - this.clock; }
  get raid() { return !this.world.moon && this.night && this.day % RAID_EVERY === 0; } // he doesn't attack his own Moon
  get nextRaid() { return Math.ceil(this.day / RAID_EVERY) * RAID_EVERY; }
  get raidSize() { return this.story ? this.story.raid.size : Math.min(4 + 2 * (this.day / RAID_EVERY - 1), 16); }
  // The recipes for crafting. Story has its own on top.
  get recipes() { return this.story ? this.story.recipes(RECIPES) : RECIPES; }
  // 1 in daylight, 0 at night, sliding between them at dusk and dawn.
  get daylight() {
    const t = this.clock;
    if (t >= DAY) return 0;
    return Math.min(1, (DAY - t) / 8, this.day === 1 ? 1 : t / 6);
  }

  count(key) { return this.items[key] ?? 0; }
  give(key, n) { this.items[key] = this.count(key) + n; this.story?.gain(key, n); }

  // ---------- Crafting and eating ----------
  owned(recipe) { return !!recipe.tool && this.tools[recipe.tool[0]] >= recipe.tool[1]; }
  canCraft(recipe) { return !this.owned(recipe) && !this.story?.missing(recipe) && Object.entries(recipe.cost).every(([key, n]) => this.count(key) >= n); }
  craft(recipe) {
    if (!this.canCraft(recipe)) return;
    for (const [key, n] of Object.entries(recipe.cost)) this.items[key] -= n;
    if (recipe.tool) this.tools[recipe.tool[0]] = recipe.tool[1];
    else if (recipe.ride) { this.hooks.ride?.(recipe.ride); this.story?.gain(`ride:${recipe.ride}`, 1); } // a vehicle, in Story
    else this.give(...recipe.gives);
  }

  // Eats the food in your hand if you hold some, or else berries, or else any snack you have.
  eat(holding) {
    if (this.food > FULL - 1) return this.hooks.say("You're full.");
    const held = SNACKS.find(s => s.block === holding && this.count(s.block));
    if (held || !this.count("berries")) {
      const snack = held ?? SNACKS.find(s => this.count(s.block));
      if (!snack) return this.hooks.say("You have nothing to eat. Look for fruit, vegetables and bushes with red dots, or trade for snacks in a store.");
      this.items[snack.block]--;
      return this.snack(snack);
    }
    this.items.berries--;
    this.food = Math.min(FULL, this.food + BERRY_FOOD);
  }

  firstAid() {
    if (this.health >= HITS) return this.hooks.say("You're already healthy.");
    const wait = Math.ceil((this.careAt ?? 0) - this.time);
    if (wait > 0) return this.hooks.say(`The first-aid station will be ready again in ${wait} seconds.`);
    this.careAt = this.time + CARE_EVERY;
    this.health = HITS;
    this.hooks.say("All patched up. You're back to full health.");
  }

  sleep() {
    if (!this.night) return this.hooks.say(`You can sleep once it's dark, in ${Math.ceil(this.secondsLeft)} seconds.`);
    if (this.raid) return this.hooks.say("You can't sleep while enemies are attacking!");
    this.time += this.secondsLeft + 0.01;
    this.health = HITS;
    this.food = Math.max(0, this.food - 2);
  }

  snack({ name, meal = name, food }) {
    this.food = Math.min(FULL, this.food + food);
    this.hooks.say(`Crunch! You ate: ${meal}.`);
  }

  // ---------- Mining ----------
  // Call while the button is held. `mining.part` goes from 0 to 1.
  mine(target, dt) {
    const rule = target && RULES[target.block];
    if (!rule) { this.mining = null; return; }
    if (this.story?.locked(target)) { this.mining = null; return this.hooks.say("It won't break. Doomzolt built this place strong."); }
    const { pick } = this.tools, needs = this.story?.pick(target.block) ?? rule.pick ?? 0;
    if (needs > pick) {
      this.mining = null;
      return this.hooks.say(`You need a ${PICK_NAMES[needs]} for ${BLOCKS[target.block].name.toLowerCase()}. Press C to craft.`);
    }
    const key = target.cell.join();
    if (this.mining?.key !== key) this.mining = { key, part: 0 };
    this.mining.part += dt * (1 + pick * 0.75) / rule.mine;
    if (this.mining.part < 1) return;
    this.mining = null;
    if (target.block === CHEST) this.openChest();
    else this.collect(target.block, !!target.edit || this.world.edits.has(this.world.index(...target.cell)));
    if (target.block === 6 && !target.edit && Math.random() < 0.08) { // not the leaves in a vehicle
      const fruit = FOODS.filter(f => f.tree), pick = fruit[Math.floor(Math.random() * fruit.length)];
      this.give(FOODS_FROM + FOODS.indexOf(pick), 1);
      this.hooks.say(`Something fell out of the leaves: ${pick.name.toLowerCase()}. Yum!`);
    }
    (target.edit ?? this.hooks.changeBlock)(target.cell, this.story?.leaves(target.block) ?? 0);
    this.hooks.got?.(target.block);
  }

  // What a block gives you. placed: a person put it there
  collect(block, placed) {
    const [item, n] = (this.story && STORY_GIVES[block]) ?? RULES[block]?.gives ?? [block, 1];
    this.give(item, placed ? n : NATURAL[block] ?? n);
  }

  openChest() {
    const roll = n => 1 + Math.floor(Math.random() * n);
    const finds = [["iron", 2 + roll(4)], ["coal", 3 + roll(4)], ["berries", 3 + roll(4)], [7, 5 + roll(6)], [3, 5 + roll(6)]];
    for (const [item, n] of finds) this.give(item, n);
    const snack = SNACKS[roll(SNACKS.length) - 1];
    this.give(snack.block, 1);
    let extra = "";
    if (Math.random() < 0.4) { // sometimes a treasure as well
      const weapons = Object.keys(WEAPONS), hero = roll(HEROES.length) - 1, weapon = weapons[roll(weapons.length) - 1], figure = Math.random() < 0.5;
      this.give(figure ? HEROES_FROM + hero : weapon, 1);
      extra = ` And a treasure: ${figure ? `a ${HEROES[hero].hero} figurine` : WEAPONS[weapon].name.toLowerCase()}!`;
    }
    this.hooks.say(`You found ${finds.map(([item, n]) => `${n} ${item === "berries" && n === 1 ? "berry" : ITEMS[item]}`).join(", ")}, ${snack.name.toLowerCase()}.${extra}`);
  }

  // ---------- Damage ----------
  damage(amount, cause) {
    if (this.health <= 0) return;
    this.health = Math.max(0, this.health - amount);
    this.hooks.hurt();
    if (this.health > 0) return;
    this.enemies = [];
    this.screams = [];
    this.thorns = [];
    if (this.raid) this.beaten = this.spawned = this.raidSize; // the attack ends with you
    this.hooks.die(cause);
  }

  // You wake up at the start with your tools and buildings, but only part of your materials.
  revive() {
    this.player.dazzled = this.player.slowed = this.player.trance = this.poison = this.weak = 0;
    this.health = HITS;
    this.food = FULL;
    this.air = BREATH;
    for (const key in this.items) if (!this.story?.keeps(key)) this.items[key] = Math.floor(this.items[key] * KEEP);
    this.hungerClock = this.healClock = 0;
  }

  fall(speed, gravity) {
    const height = speed * speed / (2 * gravity);
    if (height > 4) this.damage(Math.floor(height - 3), "You fell too far.");
  }

  // The nearest enemy the player is pointing at, or null.
  enemyAt(origin, dir, reach) {
    let best = null;
    for (const enemy of this.enemies) {
      if (enemy.buried) continue;
      let near = 0, far = reach;
      for (let i = 0; i < 3; i++) {
        const low = enemy.pos[i] - (i === 1 ? 0 : enemy.half + 0.1), high = enemy.pos[i] + (i === 1 ? enemy.tall : enemy.half + 0.1);
        const a = (low - origin[i]) / (dir[i] || 1e-9), b = (high - origin[i]) / (dir[i] || 1e-9);
        near = Math.max(near, Math.min(a, b));
        far = Math.min(far, Math.max(a, b));
      }
      if (near <= far && (!best || near < best.distance)) best = { enemy, distance: near };
    }
    return best;
  }

  strike(enemy) {
    if (this.hitClock > 0) return;
    this.hitClock = 0.4;
    this.hit(enemy, SWORD_DAMAGE[this.tools.sword], this.player);
  }

  // Fighting a prehistoric animal. Beating one gives you bones.
  strikeBeast(animals, beast) {
    if (this.hitClock > 0) return;
    this.hitClock = 0.4;
    this.wound(animals, beast, SWORD_DAMAGE[this.tools.sword]);
  }
  get bareHarm() { return SWORD_DAMAGE[this.tools.sword]; }
  wound(animals, beast, damage) {
    if (beast.health <= 0 || !animals.strike(beast, damage)) return;
    if (this.practice) return this.hooks.say(`You beat the ${beast.type.name}!`);
    const bones = 1 + Math.round(Math.min(4, beast.type.size));
    this.give(BONE, bones);
    this.hooks.say(`You beat the ${beast.type.name}! You got ${bones} bone${bones === 1 ? "" : "s"}.`);
  }
  // Hitting one of the people in a city or village
  strikeVillager(villagers, v) {
    if (this.hitClock > 0) return;
    this.hitClock = 0.4;
    this.shove(villagers, v, SWORD_DAMAGE[this.tools.sword]);
  }
  shove(villagers, v, damage) {
    if (villagers.strike(v, damage)) this.hooks.say(`${v.name} has had enough and ran away!`);
  }
  bitten(beast, harm) {
    if (this.health <= 0 || this.hooks.shield?.()) return;
    this.damage(this.tools.armor ? harm / 2 : harm, beast.type ? `The ${beast.type.name} got you.` : `${beast.name} got you.`);
  }

  // Also used by guardians and vehicles.
  hit(enemy, damage, from) {
    if (enemy.health <= 0) return;
    if (enemy.shield > 0) {
      this.hooks.sound?.("zap", enemy.pos);
      this.hooks.puff?.([enemy.pos[0], enemy.pos[1] + 1.1, enemy.pos[2]], 0xd8ff70, 16, 4, 0.1, 0.4);
      return this.hooks.say("BZZT! Nothing gets through his shield. Wait until it's gone!");
    }
    if (this.weak > 0) damage /= 2; // venom
    if (enemy.boss) {
      if (!(enemy.kind === GLOOMOTH ? hitMoth : hitBoss)(this, enemy, damage)) return;
      this.enemies = this.enemies.filter(e => e !== enemy && e.minion !== enemy);
      if (!(this.story ? this.story.bossDown(enemy.kind) : enemy.kind === DOOMZOLT)) { // one of two, or a Gloomoth from an egg
        this.hooks.sound?.("boom", enemy.pos);
        for (const color of [0x8a3aff, 0xffd890]) this.hooks.puff?.([enemy.pos[0], enemy.pos[1] + 1.5, enemy.pos[2]], color, 50, 6, 0.3, 1.6);
        return this.hooks.say(!this.boss ? "You beat Gloomoth!" : enemy.kind === DOOMZOLT ? "Doomzolt is down! Now finish Gloomoth!" : "Gloomoth is down! Now finish Doomzolt!");
      }
      if (!this.practice) {
        this.won ??= this.day;
        this.health = HITS;
        this.give(TROPHY, 1);
        this.give("iron", 30);
      }
      return this.hooks.win?.(enemy);
    }
    const stage = enemy.turbo?.stage;
    if (stage === "rev" || stage === "go") { // its shell is really hard
      enemy.health -= damage * 0.3;
      this.hooks.sound?.("hit", enemy.pos);
      this.hooks.say("CLONK! Its shell is too hard. Wait until it's dizzy!");
      if (enemy.health > 0) return;
    } else enemy.health -= damage * (stage === "dizzy" ? 1.5 : 1);
    enemy.flash = 0.15;
    const dx = enemy.pos[0] - from.pos[0], dz = enemy.pos[2] - from.pos[2], d = Math.hypot(dx, dz) || 1;
    enemy.vel = [dx / d * 7, 4, dz / d * 7];
    enemy.stunned = 0.3;
    enemy.buried = false;
    if (enemy.kind === TICK && !enemy.rewound && enemy.health < enemy.full / 2) return this.rewind(enemy);
    if (enemy.kind === SLIME && !enemy.small) return this.split(enemy);
    if (enemy.health > 0) return;
    this.enemies.splice(this.enemies.indexOf(enemy), 1);
    this.enemies = this.enemies.filter(e => e.minion !== enemy); // her little hornets leave with her
    if (enemy.loot) {
      for (const block of enemy.loot) this.give(block, 1);
      this.hooks.say(`You beat ${enemy.kind === PIRATE ? "the pirate" : FOES[enemy.kind]} and got back: ${enemy.loot.map(b => ITEMS[b] ?? BLOCKS[b].name).join(", ")}!`);
    }
    if (enemy.egg || enemy.minion || enemy.twins && --enemy.twins.left) return;
    this.beaten++;
    if (this.beaten >= this.raidSize) this.hooks.say("You beat them all! You're safe until the next attack.");
  }

  // A Lava Slime turns into two small ones the first time it's hit.
  split(slime) {
    this.enemies.splice(this.enemies.indexOf(slime), 1);
    const health = Math.max(3, slime.health / 2), twins = { left: 2 };
    slime.health = 0;
    for (const side of [-1, 1]) {
      const across = [Math.cos(slime.yaw) * side, -Math.sin(slime.yaw) * side];
      this.enemies.push({ ...slime, pos: [...slime.pos], vel: [slime.vel[0] * 0.5 + across[0] * 4, 6, slime.vel[2] * 0.5 + across[1] * 4], small: true, twins, half: 0.28, tall: 0.6, health, full: health, bite: 0.8, stunned: 0.45, dig: null });
    }
    this.hooks.puff?.([slime.pos[0], slime.pos[1] + 0.5, slime.pos[2]], 0xff8a1c, 16, 3, 0.14, 0.7, true);
  }

  // ---------- Time passing ----------
  update(dt, running, underwater, inLava) {
    if (this.health <= 0) return;
    this.story?.update(dt);
    this.time += dt;
    this.hitClock = Math.max(0, this.hitClock - dt);
    if (this.night !== this.wasNight) {
      this.wasNight = this.night;
      if (this.night) this.dusk(); else this.dawn();
    }

    const [day, sx, sz] = this.searched ?? [];
    if (day !== this.day || Math.hypot(this.player.pos[0] - sx, this.player.pos[2] - sz) > PILES.every) this.scatter();

    this.weak = Math.max(0, (this.weak ?? 0) - dt);
    if (this.poison > 0) {
      const before = this.poison;
      this.poison -= dt;
      if (Math.ceil(before) !== Math.ceil(this.poison)) this.damage(0.5, `The ${this.poisoner}'s poison got you.`);
      if (this.health <= 0) return;
    }
    this.hungerClock += dt * (running ? 1.6 : 1);
    if (this.hungerClock >= HUNGER_TIME) {
      this.hungerClock = 0;
      this.food = Math.max(0, this.food - 1);
      if (this.food === 5) this.hooks.say("You're getting hungry. Press E to eat.");
    }
    if (inLava && (this.burnClock += dt) >= 0.4) {
      this.burnClock = 0;
      this.damage(1, "You fell into lava.");
      if (this.health <= 0) return;
    }
    if (!underwater) this.air = Math.min(BREATH, this.air + dt * 8);
    else if ((this.air = Math.max(0, this.air - dt * (this.tools.helmet ? 0.25 : 1))) === 0 && (this.drownClock += dt) >= 1) {
      this.drownClock = 0;
      this.damage(2, "You ran out of air.");
      if (this.health <= 0) return;
    }
    this.healClock += dt;
    if (this.healClock >= 4) {
      this.healClock = 0;
      if (this.food === 0) {
        this.damage(1, "You starved.");
        if (this.health <= 0) return;
      }
      else if (this.food >= 10) this.health = Math.min(HITS, this.health + 1);
    }

    if (this.raid && this.spawned < this.raidSize && this.clock - DAY >= NIGHT * 0.5 * this.spawned / this.raidSize) this.spawn();
    this.stepEnemies(dt);
  }
  stepEnemies(dt) {
    this.stepScreams(dt);
    for (const enemy of [...this.enemies]) this.stepEnemy(enemy, dt);
    for (const t of [...this.thorns]) {
      t.age += dt;
      if (t.age > THORNS.last) { this.thorns.splice(this.thorns.indexOf(t), 1); continue; }
      const { pos } = this.player;
      t.wait -= dt;
      if (t.age < THORNS.grow || t.wait > 0 || Math.hypot(pos[0] - t.pos[0], pos[2] - t.pos[2]) > THORNS.wide || Math.abs(pos[1] - t.pos[1]) > 1.2) continue;
      t.wait = 0.9;
      this.slow(0.8);
      if (!this.hooks.shield?.()) this.damage(this.tools.armor ? 0.5 : 1, "The Thorn Witch got you.");
      if (this.health <= 0) return;
    }
  }
  slow(seconds) { if (!this.practice) this.player.slowed = Math.max(this.player.slowed ?? 0, seconds); }
  // Something an enemy threw has hit you.
  pelted({ kind, harm, vel }) {
    if (this.health <= 0 || this.hooks.shield?.()) return;
    if (!this.practice) {
      if (kind.poison) { this.poison = kind.poison; this.poisoner = kind.by; this.hooks.say("You're poisoned! It hurts a little every second."); }
      if (kind.venom) { this.weak = kind.venom; this.hooks.say("Venom! Your hits are weak for a moment."); }
    }
    this.slow(kind.slow ?? 0);
    if (kind === SHOTS.web && !this.practice) this.hooks.say("You're stuck in a sticky web! You'll be slow for a moment.");
    if (harm) this.damage(this.tools.armor ? harm / 2 : harm, `The ${kind.by} got you.`);
  }

  dusk() {
    this.beaten = this.spawned = 0;
    if (this.raid) this.hooks.say("They're coming! Survive until morning.");
    else this.hooks.say(`Night ${this.day}. It's quiet. Enemies attack on night ${this.nextRaid}.`);
    this.story?.dusk();
  }

  dawn() {
    const survived = this.day - 1;
    this.enemies = this.enemies.filter(e => e.egg);
    this.screams = [];
    this.thorns = [];
    healGuards(this.guards);
    this.beaten = this.spawned = 0;
    this.hooks.say(survived % RAID_EVERY === 0 ? `Morning! You survived the attack on night ${survived}.${this.won || this.story ? "" : " To win the game, craft a Boss bell and ring it!"}` : `Day ${this.day} begins.`);
    if (survived % RAID_EVERY === 0) this.story?.event("raid");
    this.story?.dawn(this.day);
    for (let i = 0; i < 25; i++) { // a few new berry bushes every morning
      const [x, z] = [0, 2].map(i => Math.floor(this.player.pos[i] + (Math.random() - 0.5) * 240)); // near you
      if (Math.hypot(x - this.player.pos[0], z - this.player.pos[2]) < 3) continue;
      const cell = this.world.loaded(x, z) && this.world.addBush(x, z);
      if (cell) this.hooks.changeBlock(cell, BUSH);
    }
  }

  // Leaves piles of stone, planks and ore, and patches of food, on open ground near you, every day and whenever you've gone somewhere new.
  scatter() {
    const { world, player, hooks } = this, [px, , pz] = player.pos, open = [GRASS, SAND, SNOW, RED_ROCK, BLACK_ROCK];
    this.searched = [this.day, Math.round(px), Math.round(pz)];
    // Forget the piles that were taken, so new ones can appear there.
    this.piles = this.piles.filter(([x, z]) => !world.loaded(x, z) || [[0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => world.edits.has(world.index(x + a, world.surface(x + a, z + b) - 1, z + b))));
    // Fewer when there are lots here already, so they never fill the place up.
    const share = Math.max(0, 1 - this.piles.filter(p => Math.hypot(p[0] - px, p[1] - pz) < PILES.far).length / PILES.most);
    for (const [block, many] of [[3, PILES.stone], [7, PILES.planks], [COAL_ORE, PILES.coal], [IRON_ORE, PILES.iron], [BUSH, PILES.bushes], ["garden", PILES.garden], ["snack", PILES.snacks]]) for (let made = 0, tries = 0; made < Math.round(many * share) && tries < 400; tries++) {
      const angle = Math.random() * Math.PI * 2, far = PILES.near + Math.random() * (PILES.far - PILES.near);
      const x = Math.floor(px + Math.cos(angle) * far), z = Math.floor(pz + Math.sin(angle) * far);
      if (!world.loaded(x, z) || this.piles.some(p => Math.hypot(p[0] - x, p[1] - z) < (block === "snack" ? 4 : PILES.apart))) continue;
      const cells = (block === "snack" ? [[0, 0]] : [[0, 0], [1, 0], [0, 1], [1, 1]]).map(([a, b]) => [x + a, world.surface(x + a, z + b), z + b]), y = cells[0][1];
      // Only on flat, natural ground, never on something that was built.
      if (!cells.every(([a, h, b]) => h === y && world.loaded(a, b) && open.includes(world.get(a, h - 1, b)) && !world.edits.has(world.index(a, h - 1, b)))) continue;
      if ([...cells, [x, y + 1, z]].some(cell => hooks.occupied?.(cell))) continue; // a car or an animal is there
      if (block === "snack") { // one thing to eat, and coconuts are mostly on beaches
        const kinds = world.get(x, y - 1, z) === SAND && Math.random() < 0.6 ? FOODS.filter(f => f.sand) : FOODS;
        hooks.changeBlock(cells[0], FOODS_FROM + FOODS.indexOf(kinds[Math.floor(Math.random() * kinds.length)]), true);
        this.piles.push([x, z]);
        made++;
        continue;
      }
      const grows = block === "garden" ? GARDEN[Math.floor(Math.random() * GARDEN.length)].block : block;
      for (const cell of cells.slice(0, 3 + Math.floor(Math.random() * 2))) hooks.changeBlock(cell, grows, true);
      if (block !== "garden" && block !== BUSH) hooks.changeBlock([x, y + 1, z], block, true);
      this.piles.push([x, z]);
      made++;
    }
    this.piles.splice(0, this.piles.length - 400);
  }

  // ---------- Enemies ----------
  spawn() {
    const { world, player } = this, [px, py, pz] = player.pos;
    const atSea = [0.4, -0.6].some(up => world.get(Math.floor(px), Math.floor(py + up), Math.floor(pz)) === WATER);
    for (let tries = 0; tries < 60; tries++) {
      const angle = Math.random() * Math.PI * 2, far = 16 + Math.random() * 10;
      const x = Math.floor(px + Math.cos(angle) * far), z = Math.floor(pz + Math.sin(angle) * far);
      if (x < 1 || z < 1 || x >= this.world.w - 1 || z >= this.world.d - 1) continue;
      const top = world.surface(x, z), under = world.get(x, top - 1, z), wet = under === WATER;
      if (wet && !atSea && tries < 40) continue; // prefer dry land
      // Swimmers need deep water, where most enemies are swimmers, and scorpions need sand. The rest come anywhere, each kind once before any comes again.
      const deep = atSea && wet && world.get(x, top - 3, z) === WATER, sea = deep && Math.random() < 0.7;
      const fits = kind => (swims(kind) ? deep : sea ? false : kind === SCORPION ? DIGGABLE.includes(under) : true);
      if (!this.coming?.some(fits)) this.coming = [...(this.coming ?? []), ...(this.story ? [...this.story.raid.kinds] : FOES.map((_, i) => i).filter(i => i !== DOOMZOLT && i !== GLOOMOTH && i !== RED_PANDA)).sort(() => Math.random() - 0.5)];
      const kind = this.coming.splice(this.coming.findIndex(fits), 1)[0];
      this.arrive([x + 0.5, top + (swims(kind) ? -2.7 : flies(kind) ? 4 : 0.01), z + 0.5], kind);
      this.spawned++;
      return;
    }
  }
  arrive(pos, kind, egg = false) {
    const level = this.story ? this.story.raid.level : Math.max(1, this.day / RAID_EVERY), { half = 0.3, tall = 1.7, strong = 1, fast = 1 } = FOE_KINDS[kind], health = (10 + 3 * (level - 1)) * strong;
    this.enemies.push({
      kind, egg, pos, vel: [0, 0, 0],
      half, tall, phase: Math.random() * 6, grounded: false, yaw: 0, stunned: 0, flash: 0, walked: Math.random() * 6,
      health, full: health, speed: Math.min(3 + 0.2 * level, 4.4) * fast,
      bite: 0.5, reload: kind === COBRA || kind === TURTLE ? 0.5 : 1.5 + Math.random() * 2, throwing: 0, buried: false, stuck: 0, best: Infinity, dig: null,
    });
    if (kind === DOOMZOLT) startBoss(this, this.enemies.at(-1));
    if (kind === GLOOMOTH) startMoth(this, this.enemies.at(-1));
  }

  // Enemies walk straight at you. They jump up steps, climb if you're higher up,
  // and break blocks when nothing else works.
  stepEnemy(e, dt) {
    if (e.boss) return (e.kind === GLOOMOTH ? stepMoth : stepBoss)(this, e, dt);
    const { world, player } = this, { moves } = FOE_KINDS[e.kind];
    const away = ({ pos }) => Math.hypot(pos[0] - e.pos[0], pos[1] - e.pos[1], pos[2] - e.pos[2]);
    // A guardian standing close by gets attacked first.
    const prey = this.guards.find(g => g.health > 0 && away(g) < 3 && away(g) < away(player)) ?? player;
    const dx = prey.pos[0] - e.pos[0], dy = prey.pos[1] - e.pos[1], dz = prey.pos[2] - e.pos[2];
    const flat = Math.hypot(dx, dz), wall = e.wall;
    e.yaw = Math.atan2(-dx, -dz);
    e.flash = Math.max(0, e.flash - dt);
    e.stunned = Math.max(0, e.stunned - dt);
    e.frozen = Math.max(0, (e.frozen ?? 0) - dt);
    e.reload = Math.max(0, e.reload - dt);
    e.throwing = Math.max(0, e.throwing - dt);
    if (moves === "swim" && world.get(...e.pos.map(Math.floor)) === WATER) return this.stepSwimmer(e, prey, dx, dy, dz, dt);
    if (e.kind === PENTADRAKE) this.takeOff(e, dy, flat, dt);
    if (e.kind === NINJA && this.ninja(e, prey, dx, dy, dz, flat, dt)) return;
    if (e.kind === WORM && this.tunnel(e, prey, dx, dy, dz, flat, dt)) return;
    if (e.kind === TURTLE && this.turbo(e, prey, dx, dy, dz, flat, dt)) return;
    if (moves === "fly" || e.air > 0) return this.stepFlyer(e, prey, dx, dy, dz, dt);
    const eyeHeight = Math.max(0.6, e.tall * 0.82);

    if (!e.stunned) {
      let go = flat > (this.practice ? 2.2 : e.close && (e.kind === NINJA && this.friend(e) || e.kind === PENTADRAKE || e.kind === TICK || e.kind === BARON && !(e.rush > 0)) ? 4.5 : e.half > 0.4 && e.close ? 1.4 : 0.7) ? e.speed / flat : 0;
      if (e.swell > 0) go = 0;
      if (e.kind === PANDA) this.callPandas(e, dt);
      if (e.kind === RED_PANDA) go *= this.pounce(e, flat, dt);
      if ((e.kind === TICK || e.kind === BARON && !e.rush) && e.sees && flat < 3.5 && flat > 0.1) go = -e.speed * 0.8 / flat; // the villains back away from you
      if (e.charm > 0) go *= 0.5; // no hurry: you're coming to it
      if (moves === "float" && e.sees) go = flat > 7 ? go : flat < 4 ? -go : 0; // a witch keeps her distance
      if (moves === "hop") { // jumps along, with a little rest between jumps
        if (e.grounded) e.rest = (e.rest ?? 0.3) - dt;
        if (e.grounded && e.rest <= 0) { e.vel[1] = e.small ? 6.5 : 8.2; e.rest = 0.25 + Math.random() * 0.25; e.grounded = false; }
        go *= e.grounded ? 0 : 1.7;
      }
      if (moves === "swim") go = 0; // an eel on land can only flop about
      if (moves === "swim" && e.grounded) e.vel[1] = 3.5;
      e.vel[0] = dx * go;
      e.vel[2] = dz * go;
      // Keep the group from standing inside each other.
      for (const other of this.enemies) {
        const ox = e.pos[0] - other.pos[0], oz = e.pos[2] - other.pos[2], near = Math.hypot(ox, oz);
        if (other !== e && near < 0.7 && near > 0.001) { e.vel[0] += ox / near * 1.5; e.vel[2] += oz / near * 1.5; }
      }
      if (moves === "climb" && wall && flat > 1) e.vel[1] = 4.6; // up and over anything
      else if (wall && dy > 0.6) e.vel[1] = 3;
      else if (wall && e.grounded) e.vel[1] = 8.2;
    }
    if (world.get(...e.pos.map(Math.floor)) === WATER) e.vel[1] = wall && dy > 0.6 ? 5 : dy > 0 ? 2.5 : -2.5; // swimming
    if (moves === "ghost") { // straight through everything
      if (!e.stunned) e.vel[1] = Math.max(-e.speed, Math.min(e.speed, (dy + 0.1) * 2));
      else e.vel = e.vel.map(v => v * Math.exp(-dt * 5));
      for (let i = 0; i < 3; i++) e.pos[i] += e.vel[i] * dt;
      e.pos[1] = Math.max(1, e.pos[1]);
      return this.fight(e, prey, dx, dy, dz, eyeHeight, dt);
    }
    if (moves === "float") { // about a block above whatever is below
      let gap = 0;
      while (gap < 6 && !world.solid(Math.floor(e.pos[0]), Math.floor(e.pos[1] - 0.05) - gap, Math.floor(e.pos[2])) && world.get(Math.floor(e.pos[0]), Math.floor(e.pos[1] - 0.05) - gap, Math.floor(e.pos[2])) !== WATER) gap++;
      const high = e.pos[1] - (Math.floor(e.pos[1] - 0.05) - gap + 1);
      if (!e.stunned) e.vel[1] = wall ? 3 : high < 0.85 ? 1.5 : high > 1.3 ? -2 : 0;
      else e.vel = e.vel.map(v => v * Math.exp(-dt * 4));
    } else e.vel[1] = Math.max(e.vel[1] - 26 * dt, e.kind === PENTADRAKE ? -5 : -40); // it glides down
    e.grounded = false;
    moveAxis(world, e, 1, e.vel[1] * dt);
    const x0 = e.pos[0], z0 = e.pos[2];
    const hitX = moveAxis(world, e, 0, e.vel[0] * dt), hitZ = moveAxis(world, e, 2, e.vel[2] * dt);
    e.wall = hitX || hitZ;
    e.walked += Math.hypot(e.pos[0] - x0, e.pos[2] - z0) * 3;

    // Scorpions dig along under the sand until they're close.
    const under = world.get(Math.floor(e.pos[0]), Math.floor(e.pos[1] - 0.1), Math.floor(e.pos[2]));
    const buried = moves === "burrow" && flat > 4 && (DIGGABLE.includes(under) || e.buried && !e.grounded) && !e.stunned && !wall;
    if (buried !== e.buried && e.kind !== WORM) this.hooks.puff?.([e.pos[0], e.pos[1] + 0.2, e.pos[2]], 0xe0c080, 18, 2.6, 0.16, 0.7, true);
    e.buried = buried || e.kind === WORM;
    this.fight(e, prey, dx, dy, dz, eyeHeight, dt);
  }

  // Swimmers glide through water in every direction, but can't leave it.
  stepSwimmer(e, prey, dx, dy, dz, dt) {
    const { world, player } = this, up = dy + 0.5, far = Math.hypot(dx, up, dz) || 1, wet = (x, y, z) => world.get(Math.floor(x), Math.floor(y), Math.floor(z)) === WATER;
    if (far > 48 && !e.egg) { // left behind: something else will come instead
      this.enemies.splice(this.enemies.indexOf(e), 1);
      this.spawned--;
      return;
    }
    if (!e.stunned) {
      const near = { [RAZORJAW]: 0.8, [MANTA]: 0.8, [KRAKEN]: 6, [JELLY]: 1, [PUFFER]: 1.8, [PIRANHA]: 5 }[e.kind] ?? 2.4, ease = Math.min(1, dt * 4);
      let go = far > near ? e.speed * 1.15 : 0, way = [dx / far, up / far, dz / far];
      if (e.kind === KRAKEN || e.kind === PIRANHA) { // keeps its distance, but comes in to get you after every two squirts
        e.dash = Math.max(0, (e.dash ?? 0) - dt);
        if (e.dash) go = far > 1.5 ? e.speed * 1.5 : 0;
        else if (far < 4) go = -e.speed;
      }
      if (e.kind === PUFFER && e.swell > 0) go = 0;
      if (e.kind === MANTA) this.gleam(e, prey, far, dt);
      if (e.kind === RAZORJAW || e.kind === MANTA) { // circles around you, then charges in a straight line
        e.dash = Math.max(0, (e.dash ?? 0) - dt);
        if (!e.dash && !e.reload && far < 10 && this.reachable(prey)) {
          e.dash = 1.1;
          e.reload = 3.5 + Math.random();
          e.charge = way;
          this.hooks.sound?.("whoosh", e.pos);
        }
        if (e.dash) { way = e.charge; go = e.speed * 2.7; }
        else if (far < 6) { // round and round, 5 or so away
          const flat = Math.hypot(dx, dz) || 1, out = (far - 5) * 0.4;
          way = [-dz / flat + dx / flat * out, up / far, dx / flat + dz / flat * out];
          go = e.speed;
        }
        if (go) e.yaw = Math.atan2(-way[0], -way[2]);
      }
      way.forEach((d, i) => { e.vel[i] += (d * go - e.vel[i]) * (e.dash ? 1 : ease); });
      if (e.wall) e.vel[1] = 2.5;
    } else e.vel = e.vel.map(v => v * Math.exp(-dt * 4));
    const was = [...e.pos];
    if (wet(e.pos[0], e.pos[1] + e.vel[1] * dt + (e.vel[1] > 0 ? 0.6 : 0), e.pos[2])) moveAxis(world, e, 1, e.vel[1] * dt);
    e.wall = false;
    for (const axis of [0, 2]) {
      const to = [...e.pos];
      to[axis] += e.vel[axis] * dt;
      if (!wet(...to) || moveAxis(world, e, axis, e.vel[axis] * dt)) e.wall = true;
    }
    e.walked += Math.hypot(...e.pos.map((p, i) => p - was[i])) * 3;
    e.bite = Math.max(0, e.bite - dt);
    if (prey !== player || !this.reachable(player)) { e.swell = 0; return; }
    const { name, harm = 1 } = FOE_KINDS[e.kind], middle = [e.pos[0], e.pos[1] + 0.5, e.pos[2]];
    if (e.kind === PUFFER) { // swells up first, so there's time to swim away
      if (e.swell > 0) {
        if (e.stunned) { e.swell = 0; e.reload = 2; return; } // hitting it lets the air out
        e.swell -= dt;
        if (e.swell > 0) return;
        e.reload = 3 + Math.random();
        this.hooks.sound?.("boom", e.pos);
        this.hooks.puff?.(middle, 0xfff0c0, 40, 6, 0.12, 0.7);
        if (far < BURST) this.sting(e, harm);
      } else if (far < 2.6 && !e.reload && !e.stunned) { e.swell = 1; this.hooks.sound?.("fuse", e.pos); }
      return;
    }
    if (e.kind === KRAKEN || e.kind === PIRANHA) {
      const fish = e.kind === PIRANHA, mouth = fish ? 0.4 : 1.2;
      if (e.dash && far < 1.9 && !e.bite && !e.stunned) { e.bite = 1.4; e.throwing = 0.4; if (fish) e.dash = 0; this.hooks.sound?.("hit", e.pos); return this.sting(e, harm); }
      if (far > KRAKEN_INK || e.reload || e.stunned) return;
      const from = [e.pos[0], e.pos[1] + mouth, e.pos[2]], ray = [dx, dy + 1.1 - mouth, dz], length = Math.hypot(...ray) || 1, dir = ray.map(v => v / length);
      if (world.raycast(from, dir, length, true)) return;
      e.reload = (fish ? 4.5 : 3) + Math.random();
      e.throwing = 0.6;
      e.shots = (e.shots ?? 0) + 1;
      if (e.shots % 2 === 0) e.dash = fish ? 2.5 : 3.5;
      this.hooks.shoot?.(fish ? "toxin" : "ink", from.map((v, i) => v + dir[i] * 0.8), dir, length);
      return;
    }
    if (e.bite || e.stunned) return;
    if (e.kind === RAZORJAW || e.kind === MANTA) {
      if (far > (e.kind === MANTA ? 2 : 1.7)) return;
      e.bite = 1.6;
      e.throwing = 0.3;
      e.dash = 0;
      this.hooks.sound?.("hit", e.pos);
      return this.sting(e, harm);
    }
    if (e.kind === JELLY) {
      if (far > 1.9) return;
      e.bite = 1.5;
      e.throwing = 0.4;
      this.hooks.sound?.("zap", e.pos);
      this.hooks.puff?.(middle, 0xff80d8, 14, 2, 0.08, 0.5);
      this.slow(1.5);
      return this.sting(e, harm);
    }
    if (far > 4) return; // a Shock Eel zaps from a little way off
    e.bite = 2;
    e.throwing = 0.5;
    this.hooks.sound?.("zap", e.pos);
    for (let k = 1; k <= 6; k++) this.hooks.puff?.([e.pos[0] + dx * k / 6, e.pos[1] + 0.4 + up * k / 6, e.pos[2] + dz * k / 6], 0xfff06a, 4, 1.4, 0.08, 0.35);
    this.sting(e, harm);
  }
  // A Glow Manta gets brighter and brighter, then dazzles you if you're looking at it. Look away in time!
  gleam(e, prey, far, dt) {
    const { player } = this;
    e.trick = (e.trick ?? 3) - dt;
    if (!(e.gleam > 0)) {
      if (e.trick > 0 || prey !== player || far > GLEAM.far || e.dash || !this.reachable(player)) return;
      e.trick = GLEAM.every + Math.random() * 3;
      e.gleam = GLEAM.wait;
      this.hooks.sound?.("hypno", e.pos);
      return;
    }
    e.reload = Math.max(e.reload, 0.3);
    e.gleam -= dt;
    if (e.gleam > 0) return;
    e.throwing = 0.6;
    this.hooks.puff?.([e.pos[0], e.pos[1] + 0.5, e.pos[2]], 0xe070ff, 40, 6, 0.12, 0.8);
    const eyes = [e.pos[0], e.pos[1] + 0.5, e.pos[2]], ray = eyes.map((v, i) => v - player.pos[i] - (i === 1 ? 1.5 : 0)), length = Math.hypot(...ray) || 1, flat = Math.cos(player.pitch ?? 0);
    const looking = (-Math.sin(player.yaw) * flat * ray[0] + Math.sin(player.pitch ?? 0) * ray[1] - Math.cos(player.yaw) * flat * ray[2]) / length;
    if (looking < 0.45 || length > GLEAM.far + 2 || this.practice || this.hooks.riding?.() || this.world.raycast(eyes, ray.map(v => -v / length), length, true)) return;
    player.dazzled = GLEAM.lasts;
    this.slow(1);
    this.hooks.say("The Glow Manta dazzled you! Look away when it gets brighter.");
  }
  // Can a swimmer get at them?
  reachable({ pos: [x, y, z] }) { return [0.3, -0.3].some(h => this.world.get(Math.floor(x), Math.floor(y + h), Math.floor(z)) === WATER); }
  sting(e, harm) {
    if (!this.hooks.shield?.()) this.damage(this.tools.armor ? harm / 2 : harm, `The ${FOE_KINDS[e.kind].name} got you.`);
  }

  // Bats circle and swoop, and dragons spit fire and now and then dive at you.
  stepFlyer(e, prey, dx, dy, dz, dt) {
    const { world } = this, flat = Math.hypot(dx, dz) || 1, wet = y => world.get(Math.floor(e.pos[0]), Math.floor(y), Math.floor(e.pos[2])) === WATER;
    const far = Math.hypot(dx, dy + 0.6, dz) || 1;
    e.dash = Math.max(0, (e.dash ?? 0) - dt);
    if (e.kind === HORNET && !e.small && !this.practice) this.callHornets(e, dt);
    else if (e.scream > 0) this.screech(e, dt);
    else if (e.kind !== PENTADRAKE && e.sees && !e.stunned && !e.dash && !e.reload && far < 14) {
      if (e.kind === EAGLE && prey === this.player && (e.shots ?? 0) < 2) { // two screams, then a dive
        e.shots = (e.shots ?? 0) + 1;
        e.reload = 3.6 + Math.random();
        e.scream = SCREAM.wait;
      } else if (BREATHES(e.kind) && prey === this.player && (e.shots ?? 0) < 2) { // two fireballs, then a dive
        const from = [e.pos[0], e.pos[1] + 1.1, e.pos[2]], ray = [dx, dy, dz], length = Math.hypot(...ray) || 1, dir = ray.map(v => v / length);
        e.shots = (e.shots ?? 0) + 1;
        e.reload = 2.2 + Math.random();
        e.throwing = 0.5;
        if (BREATHES(e.kind) === "lightning") {
          e.charge = { left: 0.8, at: null };
          this.hooks.sound?.("fuse", e.pos);
        } else this.hooks.shoot?.(BREATHES(e.kind), from.map((v, i) => v + dir[i] * 1.2), dir, length);
      } else {
        e.shots = 0;
        e.dash = 1.8;
        e.reload = 4 + Math.random();
        this.hooks.sound?.("whoosh", e.pos);
      }
    }
    if (!e.stunned) {
      let to, fast = e.speed; // which way to go, where 1 is full speed
      if (e.dash) { to = [dx / far, (dy + 0.6) / far, dz / far]; fast *= e.kind === BAT ? 2 : 1.9; if (e.close) e.dash = Math.min(e.dash, 0.25); }
      else if (!e.sees) to = [dx / flat, Math.max(-1, Math.min(1, flat < 1.2 ? dy : dy + 1.5)), dz / flat]; // on its way to you
      else {
        const [away, high] = { [BAT]: [5, 3.4], [DRAGON]: [6.5, 2.6], [PENTADRAKE]: [5, 2.6], [EAGLE]: [7, 2.4], [HORNET]: e.small ? [3, 2] : [5.5, 2.8] }[e.kind] ?? [6.5, 2.6];
        const out = Math.max(-1, Math.min(1, (flat - away) * 0.7)), round = e.kind === BAT ? 0.9 : 0.3;
        to = [dx / flat * out - dz / flat * round, Math.max(-1, Math.min(1, dy + high)), dz / flat * out + dx / flat * round];
      }
      if (wet(e.pos[1] - 0.6)) to[1] = 1; // never into the water
      if (e.wall && !e.sees && flat > 1.2) to[1] = 1; // up and over
      to.forEach((d, i) => { e.vel[i] += (d * fast - e.vel[i]) * Math.min(1, dt * (e.dash ? 7 : 4)); });
      for (const other of this.enemies) {
        const ox = e.pos[0] - other.pos[0], oz = e.pos[2] - other.pos[2], near = Math.hypot(ox, oz);
        if (other !== e && near < 1.1 && near > 0.001) { e.vel[0] += ox / near * 10 * dt; e.vel[2] += oz / near * 10 * dt; }
      }
    } else e.vel = e.vel.map(v => v * Math.exp(-dt * 4));
    e.grounded = false;
    moveAxis(world, e, 1, e.vel[1] * dt);
    const hitX = moveAxis(world, e, 0, e.vel[0] * dt), hitZ = moveAxis(world, e, 2, e.vel[2] * dt);
    e.wall = hitX || hitZ;
    e.pos[1] = Math.max(1, e.pos[1]);
    this.fight(e, prey, dx, dy, dz, e.tall * 0.6, dt);
  }
  // The queen calls up to three little hornets. They're gone when she's beaten.
  callHornets(e, dt) {
    e.call = Math.max(0, (e.call ?? 2.5) - dt);
    if (e.call || !e.sees || e.stunned || this.enemies.filter(o => o.minion === e).length >= 3) return;
    e.call = 6;
    e.throwing = 0.6;
    this.arrive([e.pos[0], e.pos[1] + 0.2, e.pos[2]], HORNET);
    Object.assign(this.enemies.at(-1), { minion: e, small: true, half: 0.25, tall: 0.6, health: 3, full: 3, vel: [(Math.random() - 0.5) * 8, 3, (Math.random() - 0.5) * 8] });
    this.hooks.sound?.("buzz", e.pos);
    this.hooks.say("Bzzzz! The Hornet Queen called a little hornet!");
  }
  // The Panda King calls red pandas, two at a time and never more than four. They run off when he's beaten.
  callPandas(e, dt) {
    e.call = Math.max(0, (e.call ?? 2) - dt);
    const here = this.enemies.filter(o => o.minion === e).length;
    if (e.call || !e.sees || here >= 3) return;
    e.call = 9 + Math.random() * 2;
    e.throwing = 0.8; // he holds up his staff
    for (const side of [1, -1].slice(0, 4 - here)) {
      const spot = [e.pos[0] + Math.cos(e.yaw) * side * 1.3, e.pos[1] + 0.1, e.pos[2] - Math.sin(e.yaw) * side * 1.3];
      this.arrive(spot, RED_PANDA);
      const one = this.enemies.at(-1);
      if (blocked(this.world, one)) one.pos = [e.pos[0], e.pos[1] + 0.1, e.pos[2]];
      Object.assign(one, { minion: e, vel: [0, 5, 0], reload: 0.5 + Math.random() });
      this.hooks.puff?.([one.pos[0], one.pos[1] + 0.5, one.pos[2]], 0xe09048, 16, 2.5, 0.14, 0.7);
    }
    this.hooks.sound?.("bell", e.pos);
    this.hooks.say("The Panda King called his red pandas!");
  }
  // Red pandas leap at you. Returns how much faster that makes them.
  pounce(e, flat, dt) {
    e.pounce = Math.max(0, (e.pounce ?? 0) - dt);
    if (!e.pounce && e.grounded && e.sees && !e.reload && flat > 1.8 && flat < 5) {
      e.pounce = 0.55;
      e.reload = 2 + Math.random() * 1.5;
      e.vel[1] = 6.2;
      this.hooks.sound?.("whoosh", e.pos);
    }
    if (e.pounce) return 2;
    return e.bite && flat < 3.6 && flat > 0.1 ? -0.9 : 1; // darts back after a bite
  }
  // A Jack-o'-Boomer stops next to you and swells up. Get away, or hit it to let the air out. Returns true while it's busy.
  boom(e, length, dt) {
    if (!(e.swell > 0)) {
      if (length > 2.7 || e.reload || e.stunned || !e.sees) return;
      e.swell = 1.2;
      this.hooks.sound?.("fuse", e.pos);
      return;
    }
    if (e.stunned) { e.swell = 0; e.reload = 2; return; }
    e.swell -= dt;
    if (e.swell > 0) return;
    e.reload = 3 + Math.random();
    const middle = [e.pos[0], e.pos[1] + 1.3, e.pos[2]], { player } = this;
    this.hooks.sound?.("boom", e.pos);
    this.hooks.puff?.(middle, 0xff8a20, 40, 7, 0.18, 0.8);
    this.hooks.puff?.(middle, 0xffe8a0, 24, 5, 0.1, 0.9, true); // pumpkin seeds
    if (length > 3.4) return;
    const shielded = this.hooks.riding?.();
    this.sting(e, FOE_KINDS[BOOMER].harm);
    if (!shielded && !this.practice) this.throwPlayer(e, 9, 6);
  }
  throwPlayer(e, out, up) {
    const { player } = this, dx = player.pos[0] - e.pos[0], dz = player.pos[2] - e.pos[2], far = Math.hypot(dx, dz) || 1;
    player.vel = [dx / far * out, up, dz / far * out];
    player.grounded = false;
  }

  // A Pentadrake walks for a bit, then flies for a bit. It also takes off when something is in its way.
  takeOff(e, dy, flat, dt) {
    const wet = [0, 1.5, 3].some(h => this.world.get(Math.floor(e.pos[0]), Math.floor(e.pos[1] - h), Math.floor(e.pos[2])) === WATER);
    if (e.air > 0) {
      e.air -= dt;
      if (e.air <= 0 && (wet || dy > 2 || flat > 16 || e.wall)) e.air = 1; // not a good place to land
      if (e.air <= 0) { e.air = 0; e.walk = 5 + Math.random() * 3; }
      return;
    }
    e.walk = (e.walk ?? 2.5) - dt;
    if (e.stunned || e.walk > 0 && !wet && !(e.wall && e.grounded) && dy < 3 && flat < 20) return;
    e.air = 7 + Math.random() * 3;
    e.vel[1] = 5;
    this.hooks.sound?.("whoosh", e.pos);
    this.hooks.puff?.([e.pos[0], e.pos[1] + 0.2, e.pos[2]], 0xd8d8d0, 24, 4, 0.2, 0.7);
  }
  // A Screech Eagle breathes in, then screams rings of sound at you. They push you away. Hide behind something or step aside!
  screech(e, dt) {
    const { player } = this;
    if (e.stunned) { e.scream = 0; return; } // hitting it stops the scream
    const from = [e.pos[0] - Math.sin(e.yaw) * 0.9, e.pos[1] + 1.1, e.pos[2] - Math.cos(e.yaw) * 0.9];
    if (Math.floor(e.scream * 14) !== Math.floor((e.scream - dt) * 14)) this.hooks.puff?.(from, 0xa8f6ff, 2, 1.2, 0.07, 0.3);
    if ((e.scream -= dt) > 0) return;
    e.throwing = 0.8;
    const ray = player.pos.map((v, i) => v + (i === 1 ? 0.9 : 0) - from[i]), far = Math.hypot(...ray) || 1, dir = ray.map(v => v / far), all = { hit: false };
    for (let i = 0; i < SCREAM.rings; i++) this.screams.push({ from, pos: [...from], dir, yaw: 0, far: -i * SCREAM.gap * SCREAM.speed, all });
    this.hooks.sound?.("scream", e.pos);
  }
  stepScreams(dt) {
    const { player } = this;
    for (const s of [...this.screams]) {
      const was = Math.max(0, s.far);
      s.far += SCREAM.speed * dt;
      if (s.far <= 0) continue;
      s.pos = s.from.map((v, i) => v + s.dir[i] * s.far);
      s.size = 0.3 + s.far * 0.13;
      if (s.far > SCREAM.far || this.world.solid(...s.pos.map(Math.floor))) { this.screams.splice(this.screams.indexOf(s), 1); continue; }
      const to = player.pos.map((v, i) => v + (i === 1 ? 0.9 : 0) - s.from[i]), along = to.reduce((sum, v, i) => sum + v * s.dir[i], 0);
      if (along < was - 0.3 || along > s.far + 0.3 || Math.hypot(...to.map((v, i) => v - s.dir[i] * along)) > s.size + 0.35) continue;
      if (!s.all.hit) {
        s.all.hit = true;
        const safe = this.hooks.riding?.();
        this.pelted({ kind: { by: "Screech Eagle", slow: 1.2 }, harm: SCREAM.harm });
        if (this.practice || this.health <= 0) continue;
        this.hooks.say("SCREEEECH! Your ears are ringing!");
        if (!safe) { player.vel = [s.dir[0] * 10, 5, s.dir[2] * 10]; player.grounded = false; }
      }
    }
  }

  // Another ninja who is close enough to throw
  friend(e) { return this.enemies.find(o => o !== e && o.kind === NINJA && !(o.thrown > 0) && !o.stunned && Math.hypot(o.pos[0] - e.pos[0], o.pos[1] - e.pos[1], o.pos[2] - e.pos[2]) < 4.5); }
  // Ninja starfish come in threes and throw each other, like throwing stars. Returns true for one that's flying.
  ninja(e, prey, dx, dy, dz, flat, dt) {
    const { world, player } = this;
    if (!e.team) { // the other two
      e.team = true;
      for (const side of [1, -1]) {
        this.arrive([e.pos[0] + Math.cos(e.yaw) * side * 1.1, e.pos[1] + 0.05, e.pos[2] - Math.sin(e.yaw) * side * 1.1], NINJA, true);
        const one = this.enemies.at(-1);
        if (blocked(world, one)) one.pos = [...e.pos];
        Object.assign(one, { team: true, reload: 2 + side });
      }
    }
    if (e.thrown > 0) {
      e.thrown -= dt;
      e.vel[1] -= 9 * dt;
      e.grounded = false;
      moveAxis(world, e, 1, e.vel[1] * dt);
      const bump = moveAxis(world, e, 0, e.vel[0] * dt) | moveAxis(world, e, 2, e.vel[2] * dt);
      if ((e.trail = (e.trail ?? 0) - dt) <= 0) { e.trail = 0.05; this.hooks.puff?.([e.pos[0], e.pos[1] + 0.5, e.pos[2]], 0xff9a50, 1, 0.5, 0.1, 0.4); }
      const hit = !e.struck && flat < 1.1 && Math.abs(dy) < 1.5;
      if (hit) {
        e.struck = true;
        this.hooks.sound?.("hit", e.pos);
        if (prey !== player) { prey.health -= 2; prey.flash = 0.15; } else {
          const safe = this.hooks.riding?.();
          this.pelted({ kind: { by: FOES[NINJA] }, harm: 1.5 });
          if (!safe && !this.practice && this.health > 0) this.throwPlayer(e, 6, 4);
        }
      }
      if (hit || bump || e.grounded || e.thrown <= 0) { // lands on its feet, a bit dizzy
        Object.assign(e, { thrown: 0, stunned: 0.7, vel: [e.vel[0] * -0.2, 3, e.vel[2] * -0.2], reload: Math.max(e.reload, 2) });
        return false;
      }
      return true;
    }
    if (e.reload || e.stunned || !e.sees || !e.grounded || flat < 2.5 || flat > 13) return false;
    const friend = this.friend(e), far = Math.hypot(dx, dy, dz) || 1;
    e.throwing = 0.6;
    if (friend) {
      const time = flat / 15, from = [e.pos[0], e.pos[1] + 1.1, e.pos[2]];
      if (!world.solid(Math.floor(from[0]), Math.floor(from[1] + 0.9), Math.floor(from[2]))) friend.pos = from;
      Object.assign(friend, { thrown: 1.5, struck: false, trail: 0, dig: null, vel: [dx / time, (player.pos[1] + 0.4 - friend.pos[1]) / time + 4.5 * time, dz / time] });
      e.reload = 5 + Math.random() * 1.5;
      this.hooks.sound?.("whoosh", e.pos);
      if (!e.yelled) { e.yelled = true; this.hooks.say(`"${["HI-YAAAH!", "STAR THROW!", "WHEEEE!"][Math.floor(Math.random() * 3)]}" The ninja starfish are throwing each other!`); }
    } else {
      e.reload = 2.2 + Math.random();
      const from = [e.pos[0] + dx / flat * 0.6, e.pos[1] + 0.8, e.pos[2] + dz / flat * 0.6];
      this.hooks.shoot?.("shuriken", from, [dx / far, (dy + 0.2) / far, dz / far], far);
    }
    return false;
  }

  // A Tunnel Worm digs along just under the ground, where you can't hit it, but you can see the dirt move.
  // Under you, the ground shakes. Step away! It bursts out, looks around for a bit, and dives back in.
  // Returns true unless it's just walking along.
  tunnel(e, prey, dx, dy, dz, flat, dt) {
    const { world, player } = this, dirt = (n, speed, size) => this.hooks.puff?.([e.pos[0], e.pos[1] + 0.25, e.pos[2]], 0x7a5636, n, speed, size, 0.7, true);
    const w = e.worm ??= { stage: "dig", left: 0, up: 0, side: Math.random() < 0.5 ? 1 : -1, puff: 0, snap: 0 };
    const path = e.path ??= [], last = path[0]; // where it has been, newest first: that's where its bumps are
    if (!last || Math.hypot(last[0] - e.pos[0], last[2] - e.pos[2]) > 0.25) { path.unshift([...e.pos]); path.length = Math.min(path.length, 24); }
    w.left = Math.max(0, w.left - dt);
    const out = w.stage === "up", moves = w.stage === "dig" || w.stage === "circle", wet = world.get(...e.pos.map(Math.floor)) === WATER;
    w.up = Math.max(0, Math.min(1, w.up + (out ? 5 : -2.5) * dt));
    e.buried = !(w.up > 0.3);
    e.tall = e.buried ? 0.9 : FOE_KINDS[WORM].tall;
    e.bite = Math.max(e.bite, 0.3); // it only bites from above
    if (moves && (w.puff -= dt) <= 0) { w.puff = 0.18; dirt(2, 1.3, 0.1); }
    if (w.stage === "dig") {
      if (flat > 2.4 || Math.abs(dy) > 2.5 || e.stunned || !e.grounded && !wet) return false;
      Object.assign(w, { stage: "shake", left: 1.1 });
      this.hooks.sound?.("stomp", e.pos);
      if (!w.told && prey === player) { w.told = true; this.hooks.say("The ground is shaking under you! Step away!"); }
    } else if (w.stage === "shake" && !w.left) {
      Object.assign(w, { stage: "up", left: 3.4, snap: 1 });
      this.hooks.sound?.("roar", e.pos);
      dirt(30, 6, 0.2);
      if (flat < 1.35 && Math.abs(dy) < 2.5) {
        if (prey === player) {
          const safe = this.hooks.riding?.();
          this.sting(e, FOE_KINDS[WORM].harm);
          if (!safe && !this.practice && this.health > 0) this.throwPlayer(e, 6, 11);
        } else { prey.health -= 3; prey.flash = 0.15; }
      }
    } else if (out) {
      w.snap = Math.max(0, w.snap - dt);
      if (!w.snap && !e.stunned && w.left > 0.5 && flat < 2.1 && Math.abs(dy) < 3) {
        w.snap = 1.6;
        e.throwing = 0.4;
        this.hooks.sound?.("hit", e.pos);
        if (prey === player) this.sting(e, 1); else { prey.health -= 1; prey.flash = 0.15; }
      }
      if (!w.left) { Object.assign(w, { stage: "circle", left: 2.6 }); dirt(20, 4, 0.16); this.hooks.sound?.("stomp", e.pos); }
    } else if (w.stage === "circle" && !w.left) Object.assign(w, { stage: "dig", side: -w.side });
    // While it shakes it creeps under you, but stops in time. Then it goes around you in a circle.
    let go = [0, 0];
    if (w.stage === "shake" && w.left > 0.6 && flat > 0.1) go = [dx, dz].map(v => v / flat * Math.min(4, flat / dt));
    if (w.stage === "circle" && w.up === 0) { const f = flat || 1, away = Math.max(-1, Math.min(1, flat - 4.5)); go = [dx / f * away - dz / f * w.side, dz / f * away + dx / f * w.side].map(v => v * e.speed * 1.2); }
    e.vel[0] = go[0];
    e.vel[2] = go[1];
    e.vel[1] = wet ? (dy > 0 ? 2.5 : -2.5) : e.wall && e.grounded ? 8.2 : Math.max(Math.min(e.vel[1], 8.2) - 26 * dt, -40);
    if (out) e.vel[1] = Math.min(0, e.vel[1]); // hitting it doesn't knock it out of its hole
    e.grounded = false;
    moveAxis(world, e, 1, e.vel[1] * dt);
    const x = moveAxis(world, e, 0, e.vel[0] * dt), z = moveAxis(world, e, 2, e.vel[2] * dt);
    e.wall = x || z;
    e.dig = null;
    e.walked += Math.hypot(...go) * dt * 3;
    return true;
  }

  // A Turbo Turtle tucks into its shell, spins at you and bounces off walls. Then it's dizzy. Returns true while it's busy.
  turbo(e, prey, dx, dy, dz, flat, dt) {
    const { world, player } = this, wet = world.get(...e.pos.map(Math.floor)) === WATER;
    if (!e.turbo) {
      if (!e.sees || e.reload || e.stunned || !e.grounded || wet || flat > 11 || Math.abs(dy) > 2.5) return false;
      e.turbo = { stage: "rev", left: TURBO.rev, hit: 0, puff: 0 };
      this.hooks.sound?.("fuse", e.pos);
    }
    const u = e.turbo;
    u.left -= dt;
    u.hit = Math.max(0, u.hit - dt);
    if (u.left <= 0) {
      if (u.stage === "rev") { // straight to where you are now, so step aside!
        Object.assign(u, { stage: "go", left: TURBO.go, dir: [dx / (flat || 1), dz / (flat || 1)] });
        this.hooks.sound?.("whoosh", e.pos);
      } else if (u.stage === "go") Object.assign(u, { stage: "dizzy", left: TURBO.dizzy });
      else {
        e.turbo = null;
        e.reload = 1.8 + Math.random() * 1.5;
        return false;
      }
    }
    if (wet && u.stage === "go") u.left = 0;
    const going = u.stage === "go";
    if (going && flat > 4 && u.dir[0] * dx + u.dir[1] * dz < flat * 0.3) { // drifts back around like a race car instead of zooming off
      const turn = (u.dir[0] * dz - u.dir[1] * dx > 0 ? 1 : -1) * dt * 3.2, cos = Math.cos(turn), sin = Math.sin(turn);
      u.dir = [u.dir[0] * cos - u.dir[1] * sin, u.dir[0] * sin + u.dir[1] * cos];
    }
    if (u.stage === "dizzy") for (const i of [0, 2]) e.vel[i] *= Math.exp(-dt * 5);
    else { e.vel[0] = going ? u.dir[0] * TURBO.speed : 0; e.vel[2] = going ? u.dir[1] * TURBO.speed : 0; }
    e.vel[1] = wet ? 2 : Math.max(e.vel[1] - 26 * dt, -40);
    e.grounded = false;
    moveAxis(world, e, 1, e.vel[1] * dt);
    const hitX = moveAxis(world, e, 0, e.vel[0] * dt), hitZ = moveAxis(world, e, 2, e.vel[2] * dt);
    if (going && (hitX || hitZ)) { // boing!
      if (hitX) u.dir[0] *= -1;
      if (hitZ) u.dir[1] *= -1;
      this.hooks.sound?.("hit", e.pos);
      this.hooks.puff?.([e.pos[0], e.pos[1] + 0.4, e.pos[2]], 0xffb040, 10, 3, 0.1, 0.4);
    }
    if (u.stage !== "dizzy" && (u.puff -= dt) <= 0) {
      u.puff = 0.06;
      this.hooks.puff?.([e.pos[0], e.pos[1] + 0.2, e.pos[2]], going ? 0xff6a20 : 0xc8c8b8, 2, 1.6, 0.14, 0.45);
    }
    if (going && !u.hit && flat < 1.15 && Math.abs(dy) < 1.3) {
      u.hit = TURBO.go; // once for each spin
      this.hooks.sound?.("hit", e.pos);
      u.dir = u.dir.map(d => -d); // bounces off you as well
      if (prey !== player) {
        prey.health -= 2;
        prey.flash = 0.15;
        if (prey.health <= 0) this.hooks.say("The guardian has been knocked out until morning!");
      } else {
        const safe = this.hooks.riding?.();
        this.sting(e, TURBO.harm);
        if (!safe && !this.practice && this.health > 0) this.throwPlayer(e, 9, 6);
      }
    }
    return true;
  }

  // What the two villains can do besides throwing things
  villain(e, prey, length, clear, dt) {
    const { player } = this;
    if (!e.spoke && clear && length < 14) {
      e.spoke = true;
      this.hooks.say(`${FOES[e.kind]}: "${FOE_KINDS[e.kind].line}"`);
    }
    e.trick = (e.trick ?? 3) - dt;
    if (e.kind === BARON) { // his shield goes on and off
      e.shield = Math.max(0, (e.shield ?? 0) - dt);
      e.rush = Math.max(0, (e.rush ?? 0) - dt);
      if (e.trick > 0 || !clear || length > 12 || e.charge) return;
      e.trick = SHIELD.every + Math.random() * 2;
      e.shield = SHIELD.on;
      e.rush = SHIELD.on + 1; // and he comes to steal something
      this.hooks.sound?.("zap", e.pos);
      return;
    }
    e.steps ??= []; // where he was in the last few seconds
    if ((e.stepped = (e.stepped ?? 0) - dt) <= 0) {
      e.stepped = 0.5;
      e.steps.push([...e.pos]);
      if (e.steps.length > 8) e.steps.shift();
    }
    if (e.watch > 0) { // tick... tock... Hide, or hit him to stop it!
      if (e.stunned) { e.watch = 0; return; }
      const was = e.watch;
      e.watch -= dt;
      e.reload = Math.max(e.reload, 0.6);
      if (Math.floor(was * 4) !== Math.floor(e.watch * 4)) this.hooks.sound?.("click", e.pos);
      if (e.watch > 0) return;
      this.hooks.sound?.("hypno", e.pos);
      this.hooks.puff?.([e.pos[0], e.pos[1] + 1.4, e.pos[2]], 0xc070ff, 30, 5, 0.12, 0.7);
      if (!clear || length > 15 || this.practice || this.hooks.riding?.()) return;
      this.slow(WATCH.slow);
      this.hooks.puff?.([player.pos[0], player.pos[1] + 1, player.pos[2]], 0xc070ff, 20, 2, 0.1, 0.8);
      this.hooks.say("Tick... tock... He slowed down time! You can only move slowly.");
    } else if (e.trick <= 0 && prey === player && clear && length < 12 && !e.stunned) {
      e.trick = WATCH.every + Math.random() * 2;
      e.watch = WATCH.wait;
    }
  }
  // Just once, when he's losing, Professor Tick-Tock turns back time for himself.
  rewind(e) {
    const glow = at => this.hooks.puff?.([at[0], at[1] + 1, at[2]], 0xc070ff, 30, 4, 0.14, 0.8);
    e.rewound = true;
    e.health = Math.max(1, e.full * 0.75);
    glow(e.pos);
    if (e.steps?.length) e.pos = [...e.steps[0]];
    e.vel = [0, 0, 0];
    glow(e.pos);
    this.hooks.sound?.("hypno", e.pos);
    this.hooks.say("Professor Tick-Tock turned back time! He can only do that once.");
  }
  // Baron Bolt takes redstone, or iron if you have none: up to three.
  drain(e) {
    e.rush = 0; // he got what he came for
    const key = this.count(DUST) > 0 ? DUST : "iron";
    if (this.practice || e.loot?.length >= 3 || this.count(key) < 1) return;
    this.items[key]--;
    (e.loot ??= []).push(key);
    this.hooks.say(`"MINE!" Baron Bolt stole 1 ${ITEMS[key]}. Beat him to get it back!`);
  }

  // Where the head that a Pentadrake is using has its mouth
  mouth(e) {
    if (BREATHES(e.kind)) return [e.pos[0] - Math.sin(e.yaw) * 1.1, e.pos[1] + 1.1, e.pos[2] - Math.cos(e.yaw) * 1.1];
    if (e.kind === BARON) return [e.pos[0] + Math.cos(e.yaw) * 0.47 - Math.sin(e.yaw) * 0.9, e.pos[1] + 1.45, e.pos[2] - Math.sin(e.yaw) * 0.47 - Math.cos(e.yaw) * 0.9]; // his hand
    const side = (e.head - 2) * 0.6, high = 2.5 - Math.abs(e.head - 2) * 0.27, sin = Math.sin(e.yaw), cos = Math.cos(e.yaw);
    return [e.pos[0] + cos * side - sin * 1.3, e.pos[1] + high, e.pos[2] - sin * side - cos * 1.3];
  }
  // Its mouth sparks first. Then it picks a spot, and a moment later lightning hits it: keep moving and it misses!
  lightning(e, dt) {
    const { charge } = e, { player } = this, from = this.mouth(e);
    if (e.stunned) { e.charge = null; return; }
    if (Math.floor(charge.left * 12) !== Math.floor((charge.left - dt) * 12)) this.hooks.puff?.(from, 0xfff06a, 4, 1.4, 0.08, 0.3);
    charge.left -= dt;
    e.throwing = 0.3;
    if (charge.left < 0.3) charge.at ??= [player.pos[0], player.pos[1] + 0.9, player.pos[2]];
    if (charge.left > 0) return;
    e.charge = null;
    const ray = charge.at.map((v, i) => v - from[i]), far = Math.hypot(...ray) || 1, dir = ray.map(v => v / far);
    if (this.world.raycast(from, dir, far, true)) { // something is in the way, so it hits that
      let stop = 0;
      while (stop < far && !this.world.solid(...from.map((v, i) => Math.floor(v + dir[i] * stop)))) stop += 0.1;
      this.hooks.beam?.(from, from.map((v, i) => v + dir[i] * stop));
    } else {
      this.hooks.beam?.(from, charge.at);
      if (Math.hypot(player.pos[0] - charge.at[0], player.pos[2] - charge.at[2]) < 0.9 && Math.abs(player.pos[1] + 0.9 - charge.at[1]) < 1.6) {
        this.pelted({ kind: { by: FOES[e.kind] }, harm: 2 });
        if (!this.practice && this.health > 0) this.hooks.say(`ZAP! Lightning! Keep moving when ${e.kind === BARON ? "his hand" : "its mouth"} sparks.`);
      }
    }
    this.hooks.sound?.("zap", e.pos);
  }

  // Throwing, hitting, and breaking blocks when there's no other way.
  fight(e, prey, dx, dy, dz, eyeHeight, dt) {
    const { world, player } = this, { moves, throws, harm = 1, wait = 1.1, name } = FOE_KINDS[e.kind];
    // Aim from the enemy's eyes to the player's chest.
    const ray = [dx, dy + 1.1 - eyeHeight, dz], length = Math.hypot(...ray) || 1, dir = ray.map(v => v / length);
    const eyes = [e.pos[0], e.pos[1] + eyeHeight, e.pos[2]], clear = !world.raycast(eyes, dir, length, true);
    e.bite = Math.max(0, e.bite - dt);
    e.sees = clear && length < 13;
    if (e.charge) this.lightning(e, dt);
    if (e.kind === TICK || e.kind === BARON) this.villain(e, prey, length, clear, dt);
    if (moves === "swim") return;
    const far = e.kind === NINJA && this.friend(e) || throws?.[0] === "breath" || e.kind === TICK || e.kind === BARON && !(e.rush > 0);
    if (throws && clear && prey === player && !e.stunned && e.reload === 0 && length < throws[1] && length > (far ? 0 : 2.5)) {
      e.reload = throws[2] + Math.random();
      e.throwing = 0.6;
      if (throws[0] === "thorns") {
        let y = Math.floor(player.pos[1] + 0.2); // on the ground under you
        while (y > 1 && !world.solid(Math.floor(player.pos[0]), y - 1, Math.floor(player.pos[2])) && player.pos[1] - y < 5) y--;
        this.thorns.push({ pos: [player.pos[0], y, player.pos[2]], yaw: Math.random() * 6, age: 0, wait: 0 });
        this.hooks.sound?.("zap", e.pos);
      } else if (throws[0] === "bolt") {
        if (e.shield > 0) e.reload = 0.5;
        else {
          e.charge = { left: 0.8, at: null };
          this.hooks.sound?.("fuse", e.pos);
        }
      } else if (throws[0] === "breath") { // a different head each time
        e.head = ((e.head ?? Math.floor(Math.random() * 5)) + 1) % 5;
        const from = this.mouth(e);
        const to = player.pos.map((v, i) => v + (i === 1 ? 1.1 : 0) - from[i]), far = Math.hypot(...to) || 1;
        if (BREATHS[e.head] === "lightning") {
          e.charge = { left: 0.8, at: null };
          this.hooks.sound?.("fuse", e.pos);
        } else this.hooks.shoot?.(BREATHS[e.head], from, to.map(v => v / far), far);
      } else this.hooks.shoot?.(throws[0], eyes.map((v, i) => v + dir[i] * 0.7), dir, length);
    }
    if (e.kind === COBRA && prey === player && !this.practice) this.charm(e, eyes, length, clear, dt);
    if (e.kind === BOOMER) { // it only hurts by going boom
      if (prey === player) this.boom(e, Math.hypot(dx, dy, dz), dt);
      if (prey === player && clear && length < 3) { e.dig = null; e.stuck = 0; return; }
    }
    if (e.kind === CHAMELEON) { // hard to see until it's close, or you hit it
      const hide = length > 5 && !e.stunned && !e.flash && !e.throwing, was = e.camo ?? 1;
      if (!hide) e.shy = 1.6; else e.shy = Math.max(0, (e.shy ?? 0) - dt);
      e.camo = Math.max(0, Math.min(1, was + (e.shy ? -4 : 1) * dt));
      if (was === 1 && e.camo < 1) { e.bite = Math.max(e.bite, 0.9); this.hooks.sound?.("pop", e.pos); } // a moment to react
    }
    const reach = e.kind === CHAMELEON ? 3.8 : Math.max(1.8, eyeHeight + 0.3); // a tall one can reach down to you
    e.close = clear && length < reach;
    if (far && prey === player && clear && length >= reach && length < 6) { // stays back and uses its powers
      e.close = true;
      e.dig = null;
      e.stuck = 0;
      return;
    }
    if (e.close) {
      e.dig = null;
      e.stuck = 0;
      if (e.bite === 0 && !e.stunned) {
        e.bite = wait;
        if (prey === player && this.hooks.shield?.()) return;
        if (prey === player) {
          if (e.kind === PIRATE) this.rob(e);
          if (e.kind === BARON) this.drain(e);
          if (e.kind === TWISTER && !this.practice) { // up you go!
            this.throwPlayer(e, 7, 14);
            this.hooks.sound?.("whoosh", e.pos);
            this.hooks.say("Whoooosh! The Twister threw you into the air!");
          }
          if (e.kind === CHAMELEON) { // its tongue
            e.throwing = 0.4;
            e.tongue = length;
            this.hooks.sound?.("whoosh", e.pos);
          }
          if (e.kind === COBRA) { // the bite wakes you up
            e.charm = player.trance = 0;
            e.reload = 5 + Math.random() * 2;
            e.throwing = 0.4;
            this.hooks.sound?.("hit", e.pos);
          }
          this.damage(this.tools.armor ? harm / 2 : harm, `The ${name} got you.`);
        }
        else {
          prey.health -= 2;
          prey.flash = 0.15;
          if (prey.health <= 0) this.hooks.say("The guardian has been knocked out until morning!");
        }
      }
      return;
    }

    if (moves === "ghost" || (moves === "float" || moves === "fly") && e.sees) return;

    // If it hasn't got closer for a moment, it starts breaking what's in the way.
    if (length < e.best - 0.3) { e.best = length; e.stuck = 0; } else e.stuck += dt;
    if (e.stuck < 1) return;
    if (!e.dig || !RULES[world.get(...e.dig.cell)]) e.dig = this.pickDig(e, eyes, dir, dx, dy, dz);
    if (!e.dig) { // nothing to break here: walk on and look again soon
      e.best = length;
      e.stuck = 0;
      return;
    }
    if (this.story?.safe(world.get(...e.dig.cell))) { e.dig = null; e.best = length; e.stuck = 0; return; } // the machines of Story can't be broken
    e.dig.time += dt;
    if (e.dig.time >= RULES[world.get(...e.dig.cell)].enemy) {
      this.hooks.changeBlock(e.dig.cell, 0);
      e.dig = null;
      e.best = length;
    }
  }

  // A Hypno Cobra catches your eye from far off. Then you walk towards it, until it bites. Look away, hide or hit it to break free.
  charm(e, eyes, length, clear, dt) {
    const { player } = this, flat = Math.hypot(eyes[0] - player.pos[0], eyes[2] - player.pos[2]) || 1;
    const looking = (-Math.sin(player.yaw) * (eyes[0] - player.pos[0]) - Math.cos(player.yaw) * (eyes[2] - player.pos[2])) / flat; // 1: straight at it
    if (e.charm > 0) {
      e.charm -= dt;
      if (e.charm > 0 && !e.stunned && clear && length < 14 && looking > 0.3 && !this.hooks.riding?.()) {
        player.trance = 0.25;
        player.lure = [...eyes];
        return;
      }
      e.charm = player.trance = 0;
      e.reload = 4 + Math.random() * 2;
      this.hooks.say("You snapped out of it!");
    } else if (!e.reload && !e.stunned && clear && length > 2.5 && length < 11 && looking > 0.75 && !(player.trance > 0) && !this.hooks.riding?.()) {
      e.charm = 5;
      this.hooks.sound?.("hypno", e.pos);
      this.hooks.say("The Hypno Cobra is mesmerizing you! Look away or hit it!");
    }
  }

  // A pirate takes one block. You get it back by beating the pirate.
  rob(e) {
    if (this.practice || e.loot?.length >= 3) return;
    const blocks = Object.keys(this.items).filter(key => BLOCKS[key] && this.items[key] > 0);
    if (!blocks.length) return;
    const block = Number(blocks[Math.floor(Math.random() * blocks.length)]);
    this.items[block]--;
    (e.loot ??= []).push(block);
    this.hooks.say(`Arrr! The pirate stole 1 ${BLOCKS[block].name.toLowerCase()}. Beat it to get it back!`);
  }

  pickDig(e, eyes, dir, dx, dy, dz) {
    const { world } = this, [x, y, z] = e.pos.map(Math.floor);
    const alongX = Math.abs(dx) > Math.abs(dz);
    const fx = x + (alongX ? Math.sign(dx) : 0), fz = z + (alongX ? 0 : Math.sign(dz));
    const level = [[fx, y + 1, fz], [fx, y, fz]];
    if (e.tall > 1.99) level.unshift([fx, y + 2, fz]);
    const steep = Math.hypot(dx, dz) < 1.2;
    const cells = steep && dy < -1 ? [[x, y - 1, z]] : steep && dy > 1 ? [[x, y + 2, z], ...level] : dy > 1 ? [...level, [x, y + 2, z]] : level;
    const seen = world.raycast(eyes, dir, 1.6);
    if (seen) cells.push(seen.cell);
    const cell = cells.find(c => RULES[world.get(...c)]);
    return cell ? { cell, time: 0 } : null;
  }
}

// In Creative, enemies only come out of spawn eggs. They chase you, but can't hurt you or break anything.
export class Practice extends Survival {
  constructor(world, player, hooks, guards) {
    super(world, player, hooks, guards);
    this.practice = true;
  }
  damage() {}
  bitten() {}
  pickDig() { return null; }
  update(dt) {
    this.hitClock = Math.max(0, this.hitClock - dt);
    this.stepEnemies(dt);
  }
}
