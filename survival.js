// The rules of Survival mode: day and night, hunger, materials, crafting and enemies.
// Drawing happens in game.js.

import { FURNITURE } from "./furniture.js";
import { CIRCUITS, HEROES, EXTRAS } from "./gadgets.js";
import { WEAPON_RECIPES, WEAPONS } from "./weapons.js";
import { BLOCKS, BUSH, COAL_ORE, IRON_ORE, WATER, SNOW, GLASS, LAMP, CONCRETE, ROAD, CHEST, RED, PURPLE, FRIDGE, BIRCH, RED_ROCK, BLACK_ROCK, MUD, BONE, DUST, HEROES_FROM, TRAMPOLINE, GATE, MORE, SPACE_FROM } from "./blocks.js";
import { STUFFED, STUFFED_FROM } from "./stuffed.js";
import { moveAxis } from "./physics.js";
import { healGuards } from "./guards.js";

// ---------- Settings to tweak ----------
export const DAY = 80, NIGHT = 40;   // seconds
export const RAID_EVERY = 5;         // enemies attack every this many nights
export const HITS = 15;               // full health: how many enemy hits it takes to die
export const FULL = 20;              // full food
export const LIVES = 3;              // in Deathcore
export const FOES = ["Spark Zoltblock", "Flame Zoltblock", "Shadowling"]; // the kinds of enemy, in the order of ENEMIES in models.js
const KEEP = 0.5;                    // share of your materials you keep when you die
const HUNGER_TIME = 14;              // seconds to lose one food
const BERRY_FOOD = 4;
const SWORD_DAMAGE = [2, 4, 6, 10];  // bare hands, wooden, stone, iron
const BREATH = 20;                   // seconds you can stay under water
const CYCLE = DAY + NIGHT;

// Per block: seconds to mine by hand, pickaxe level needed, seconds for an enemy to break it,
// and what you get (itself, unless `gives` says otherwise).
const RULES = {
  1: { mine: 0.6, enemy: 0.8 }, 2: { mine: 0.6, enemy: 0.8 }, 4: { mine: 0.6, enemy: 0.8 },
  3: { mine: 2.4, pick: 1, enemy: 3 },
  5: { mine: 1.2, enemy: 2 }, 6: { mine: 0.25, enemy: 0.3 }, 7: { mine: 1, enemy: 2 },
  8: { mine: 2.4, pick: 1, enemy: 6 },
  [COAL_ORE]: { mine: 2.8, pick: 1, enemy: 3, gives: ["coal", 1] },
  [IRON_ORE]: { mine: 3.6, pick: 2, enemy: 3, gives: ["iron", 1] },
  [BUSH]: { mine: 0.3, enemy: 0.3, gives: ["berries", 3] },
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
const PICK_NAMES = ["", "wooden pickaxe", "stone pickaxe", "iron pickaxe"];

export const ITEMS = { 6: "leaves", 8: "bricks", [GLASS]: "glass", 3: "stone", 4: "sand", 5: "wood", 7: "planks", coal: "coal", iron: "iron", berries: "berries", arrow: "arrows", [DUST]: "redstone" };
const redstone = ({ redstone: n, ...cost }) => (n ? { ...cost, [DUST]: n } : cost);
export const RECIPES = [
  { name: "4 planks", use: "For building and tools", cost: { 5: 1 }, gives: [7, 4] },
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
  ...WEAPON_RECIPES.map(r => ({ ...r, cost: redstone(r.cost), group: "Weapons" })),
  ...[...CIRCUITS, ...HEROES, ...EXTRAS].map(({ name, use, cost, makes = 1 }, i) => ({ name: makes > 1 ? `${makes} × ${name}` : name, use, cost: cost && redstone(cost), gives: [DUST + i, makes],
    group: i < CIRCUITS.length ? "Redstone and TNT" : i < CIRCUITS.length + HEROES.length ? "Figurines" : "Furniture" })).filter(r => r.cost),
  ...FURNITURE.map(({ name, use, cost }, i) => ({ name, use, cost, gives: [FRIDGE + i, 1], group: "Furniture" })).filter(r => r.cost),
  ...MORE.map(({ name, use, cost, makes = 1, hidden, made, group }, i) => ({ name: makes > 1 ? `${makes} × ${name}` : name, use, cost: hidden ? null : made ? { [SPACE_FROM + i - 1]: made } : cost, gives: [SPACE_FROM + i, makes], group })).filter(r => r.cost),
  ...STUFFED.map((_, i) => BLOCKS[STUFFED_FROM + i]).map(({ name, kind, use, cost, group }, i) => ({ name, kind, use, cost, gives: [STUFFED_FROM + i, 1], group })),
];
export const GROUPS = ["Tools and basics", "Weapons", "Redstone and TNT", "Furniture", "Doors", "Instruments", "Figurines", "Stuffed animals", "Gems and metals"];

// What stores and malls trade.
const SNACKS = [...FURNITURE.map(({ name, food }, i) => ({ name, food, block: FRIDGE + i })), ...EXTRAS.map(({ name, food }, i) => ({ name, food, block: TRAMPOLINE + i })), ...MORE.map(({ name, food }, i) => ({ name, food, block: SPACE_FROM + i }))].filter(s => s.food);
const gem = name => SPACE_FROM + MORE.findIndex(b => b.name === name);
export const TRADES = [
  { name: "3 berries", use: "Food", cost: { coal: 1 }, gives: ["berries", 3] },
  { name: "2 coal", use: "For crafting and fuel", cost: { 3: 8 }, gives: ["coal", 2] },
  { name: "1 iron", use: "For the best gear", cost: { coal: 6 }, gives: ["iron", 1] },
  { name: "4 iron", use: "Swap a big load of wood", cost: { 5: 30 }, gives: ["iron", 4] },
  { name: "8 bricks", use: "Slowest for enemies to break", cost: { iron: 1 }, gives: [8, 8] },
  { name: "4 lamps", use: "Bright at night", cost: { coal: 2 }, gives: [LAMP, 4] },
  { name: "8 iron", use: "Swap a diamond", cost: { [gem("Diamond")]: 1 }, gives: ["iron", 8] },
  ...["Emerald", "Ruby", "Sapphire", "Gold bar"].map(name => ({ name: "4 iron", use: `Swap ${name === "Emerald" ? "an" : "a"} ${name.toLowerCase()}`, cost: { [gem(name)]: 1 }, gives: ["iron", 4] })),
  ...SNACKS.map(({ name, block }) => ({ name: `2 ${name.toLowerCase()}`, use: "Snack", cost: { 3: 5 }, gives: [block, 2] })),
];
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
    this.tools = { pick: number(s.tools?.pick, 0, 3), sword: number(s.tools?.sword, 0, 3), armor: number(s.tools?.armor, 0, 1) };
    this.items = {};
    for (const [key, count] of Object.entries(s.items ?? {})) this.items[key] = number(count, 0);
    this.beaten = number(s.beaten, 0); // enemies already dealt with tonight, so reloading can't skip or repeat them
    this.spawned = this.beaten;
    this.enemies = [];
    this.hungerClock = this.healClock = this.hitClock = this.drownClock = this.burnClock = 0;
    this.air = BREATH;
    this.mining = null;
    this.wasNight = this.night;
  }

  toJSON() {
    const { time, health, food, tools, items, beaten, lives } = this;
    return { lives, time, health, food, tools, items, beaten };
  }

  get day() { return Math.floor(this.time / CYCLE) + 1; }
  get clock() { return this.time % CYCLE; }
  get night() { return this.clock >= DAY; }
  get secondsLeft() { return (this.night ? CYCLE : DAY) - this.clock; }
  get raid() { return this.night && this.day % RAID_EVERY === 0; }
  get nextRaid() { return Math.ceil(this.day / RAID_EVERY) * RAID_EVERY; }
  get raidSize() { return Math.min(4 + 2 * (this.day / RAID_EVERY - 1), 16); }
  // 1 in daylight, 0 at night, sliding between them at dusk and dawn.
  get daylight() {
    const t = this.clock;
    if (t >= DAY) return 0;
    return Math.min(1, (DAY - t) / 8, this.day === 1 ? 1 : t / 6);
  }

  count(key) { return this.items[key] ?? 0; }
  give(key, n) { this.items[key] = this.count(key) + n; }

  // ---------- Crafting and eating ----------
  owned(recipe) { return !!recipe.tool && this.tools[recipe.tool[0]] >= recipe.tool[1]; }
  canCraft(recipe) { return !this.owned(recipe) && Object.entries(recipe.cost).every(([key, n]) => this.count(key) >= n); }
  craft(recipe) {
    if (!this.canCraft(recipe)) return;
    for (const [key, n] of Object.entries(recipe.cost)) this.items[key] -= n;
    if (recipe.tool) this.tools[recipe.tool[0]] = recipe.tool[1];
    else this.give(...recipe.gives);
  }

  eat() {
    if (this.food > FULL - 1) return this.hooks.say("You're full.");
    if (!this.count("berries")) {
      const snack = SNACKS.find(s => this.count(s.block));
      if (!snack) return this.hooks.say("You have nothing to eat. Look for bushes with red dots, or trade for snacks in a store.");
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

  snack({ name, food }) {
    this.food = Math.min(FULL, this.food + food);
    this.hooks.say(`Crunch! You ate: ${name}.`);
  }

  // ---------- Mining ----------
  // Call while the button is held. `mining.part` goes from 0 to 1.
  mine(target, dt) {
    const rule = target && RULES[target.block];
    if (!rule) { this.mining = null; return; }
    const { pick } = this.tools;
    if ((rule.pick ?? 0) > pick) {
      this.mining = null;
      return this.hooks.say(`You need a ${PICK_NAMES[rule.pick]} for ${BLOCKS[target.block].name.toLowerCase()}. Press C to craft.`);
    }
    const key = target.cell.join();
    if (this.mining?.key !== key) this.mining = { key, part: 0 };
    this.mining.part += dt * (1 + pick * 0.75) / rule.mine;
    if (this.mining.part < 1) return;
    this.mining = null;
    if (target.block === CHEST) this.openChest();
    else this.give(...(rule.gives ?? [target.block, 1]));
    if (target.block === 6 && Math.random() < 0.08) {
      this.give("berries", 1);
      this.hooks.say("You found a berry in the leaves.");
    }
    (target.edit ?? this.hooks.changeBlock)(target.cell, 0);
    this.hooks.got?.(target.block);
  }

  openChest() {
    const roll = n => 1 + Math.floor(Math.random() * n);
    const finds = [["iron", roll(3)], ["coal", roll(3)], ["berries", 1 + roll(3)]];
    for (const [item, n] of finds) this.give(item, n);
    const snack = SNACKS[roll(SNACKS.length) - 1];
    this.give(snack.block, 1);
    let extra = "";
    if (Math.random() < 0.4) { // sometimes a treasure as well
      const weapons = Object.keys(WEAPONS), hero = roll(HEROES.length) - 1, weapon = weapons[roll(weapons.length) - 1], figure = Math.random() < 0.5;
      this.give(figure ? HEROES_FROM + hero : weapon, 1);
      extra = ` And a treasure: ${figure ? `a ${HEROES[hero].hero} figurine` : WEAPONS[weapon].name.toLowerCase()}!`;
    }
    this.hooks.say(`You found ${finds.map(([item, n]) => `${n} ${item === "berries" && n === 1 ? "berry" : item}`).join(", ")}, ${snack.name.toLowerCase()}.${extra}`);
  }

  // ---------- Damage ----------
  damage(amount, cause) {
    if (this.health <= 0) return;
    this.health = Math.max(0, this.health - amount);
    this.hooks.hurt();
    if (this.health > 0) return;
    this.enemies = [];
    if (this.raid) this.beaten = this.spawned = this.raidSize; // the attack ends with you
    this.hooks.die(cause);
  }

  // You wake up at the start with your tools and buildings, but only part of your materials.
  revive() {
    this.health = HITS;
    this.food = FULL;
    this.air = BREATH;
    for (const key in this.items) this.items[key] = Math.floor(this.items[key] * KEEP);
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
  bitten(beast, harm) {
    if (this.health <= 0 || this.hooks.shield?.()) return;
    this.damage(this.tools.armor ? harm / 2 : harm, `The ${beast.type.name} got you.`);
  }

  // Also used by guardians and vehicles.
  hit(enemy, damage, from) {
    if (enemy.health <= 0) return;
    enemy.health -= damage;
    enemy.flash = 0.15;
    const dx = enemy.pos[0] - from.pos[0], dz = enemy.pos[2] - from.pos[2], d = Math.hypot(dx, dz) || 1;
    enemy.vel = [dx / d * 7, 4, dz / d * 7];
    enemy.stunned = 0.3;
    if (enemy.health > 0) return;
    this.enemies.splice(this.enemies.indexOf(enemy), 1);
    if (enemy.egg) return;
    this.beaten++;
    if (this.beaten >= this.raidSize) this.hooks.say("You beat them all! You're safe until the next attack.");
  }

  // ---------- Time passing ----------
  update(dt, running, underwater, inLava) {
    if (this.health <= 0) return;
    this.time += dt;
    this.hitClock = Math.max(0, this.hitClock - dt);
    if (this.night !== this.wasNight) {
      this.wasNight = this.night;
      if (this.night) this.dusk(); else this.dawn();
    }

    this.hungerClock += dt * (running ? 1.6 : 1);
    if (this.hungerClock >= HUNGER_TIME) {
      this.hungerClock = 0;
      this.food = Math.max(0, this.food - 1);
      if (this.food === 5) this.hooks.say("You're getting hungry. Press E to eat berries.");
    }
    if (inLava && (this.burnClock += dt) >= 0.4) {
      this.burnClock = 0;
      this.damage(1, "You fell into lava.");
      if (this.health <= 0) return;
    }
    if (!underwater) this.air = Math.min(BREATH, this.air + dt * 8);
    else if ((this.air = Math.max(0, this.air - dt)) === 0 && (this.drownClock += dt) >= 1) {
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
  stepEnemies(dt) { for (const enemy of [...this.enemies]) this.stepEnemy(enemy, dt); }

  dusk() {
    this.beaten = this.spawned = 0;
    if (this.raid) this.hooks.say("They're coming! Survive until morning.");
    else this.hooks.say(`Night ${this.day}. It's quiet. Enemies attack on night ${this.nextRaid}.`);
  }

  dawn() {
    const survived = this.day - 1;
    this.enemies = this.enemies.filter(e => e.egg);
    healGuards(this.guards);
    this.beaten = this.spawned = 0;
    this.hooks.say(survived % RAID_EVERY === 0 ? `Morning! You survived the attack on night ${survived}.` : `Day ${this.day} begins.`);
    for (let i = 0; i < 25; i++) { // a few new berry bushes every morning
      const [x, z] = [0, 2].map(i => Math.floor(this.player.pos[i] + (Math.random() - 0.5) * 240)); // near you
      if (Math.hypot(x - this.player.pos[0], z - this.player.pos[2]) < 3) continue;
      const cell = this.world.loaded(x, z) && this.world.addBush(x, z);
      if (cell) this.hooks.changeBlock(cell, BUSH);
    }
  }

  // ---------- Enemies ----------
  spawn() {
    const [px, , pz] = this.player.pos;
    for (let tries = 0; tries < 60; tries++) {
      const angle = Math.random() * Math.PI * 2, far = 16 + Math.random() * 10;
      const x = Math.floor(px + Math.cos(angle) * far), z = Math.floor(pz + Math.sin(angle) * far);
      if (x < 1 || z < 1 || x >= this.world.w - 1 || z >= this.world.d - 1) continue;
      if (this.world.get(x, this.world.surface(x, z) - 1, z) === WATER && tries < 40) continue; // prefer dry land
      this.arrive([x + 0.5, this.world.surface(x, z) + 0.01, z + 0.5], this.spawned % FOES.length);
      this.spawned++;
      return;
    }
  }
  arrive(pos, kind, egg = false) {
    const level = Math.max(1, this.day / RAID_EVERY);
    this.enemies.push({
      kind, egg, pos, vel: [0, 0, 0],
      half: 0.3, tall: 1.7, grounded: false, yaw: 0, stunned: 0, flash: 0, walked: Math.random() * 6,
      health: 10 + 3 * (level - 1), full: 10 + 3 * (level - 1), speed: Math.min(3 + 0.2 * level, 4.4),
      bite: 0.5, stuck: 0, best: Infinity, dig: null,
    });
  }

  // Enemies walk straight at you. They jump up steps, climb if you're higher up,
  // and break blocks when nothing else works.
  stepEnemy(e, dt) {
    const { world, player } = this;
    const away = ({ pos }) => Math.hypot(pos[0] - e.pos[0], pos[1] - e.pos[1], pos[2] - e.pos[2]);
    // A guardian standing close by gets attacked first.
    const prey = this.guards.find(g => g.health > 0 && away(g) < 3 && away(g) < away(player)) ?? player;
    const dx = prey.pos[0] - e.pos[0], dy = prey.pos[1] - e.pos[1], dz = prey.pos[2] - e.pos[2];
    const flat = Math.hypot(dx, dz), wall = e.wall;
    e.yaw = Math.atan2(-dx, -dz);
    e.flash = Math.max(0, e.flash - dt);
    e.stunned = Math.max(0, e.stunned - dt);
    e.frozen = Math.max(0, (e.frozen ?? 0) - dt);

    if (!e.stunned) {
      const go = flat > (this.practice ? 2.2 : 0.7) ? e.speed / flat : 0;
      e.vel[0] = dx * go;
      e.vel[2] = dz * go;
      // Keep the group from standing inside each other.
      for (const other of this.enemies) {
        const ox = e.pos[0] - other.pos[0], oz = e.pos[2] - other.pos[2], near = Math.hypot(ox, oz);
        if (other !== e && near < 0.7 && near > 0.001) { e.vel[0] += ox / near * 1.5; e.vel[2] += oz / near * 1.5; }
      }
      if (wall && dy > 0.6) e.vel[1] = 3;
      else if (wall && e.grounded) e.vel[1] = 8.2;
    }
    if (world.get(...e.pos.map(Math.floor)) === WATER) e.vel[1] = wall && dy > 0.6 ? 5 : dy > 0 ? 2.5 : -2.5; // swimming
    e.vel[1] = Math.max(e.vel[1] - 26 * dt, -40);
    e.grounded = false;
    moveAxis(world, e, 1, e.vel[1] * dt);
    const x0 = e.pos[0], z0 = e.pos[2];
    const hitX = moveAxis(world, e, 0, e.vel[0] * dt), hitZ = moveAxis(world, e, 2, e.vel[2] * dt);
    e.wall = hitX || hitZ;
    e.walked += Math.hypot(e.pos[0] - x0, e.pos[2] - z0) * 3;

    // Aim from the enemy's eyes to the player's chest.
    const ray = [dx, dy + 1.1 - 1.4, dz], length = Math.hypot(...ray) || 1, dir = ray.map(v => v / length);
    const eyes = [e.pos[0], e.pos[1] + 1.4, e.pos[2]];
    e.bite = Math.max(0, e.bite - dt);
    if (length < 1.8 && !world.raycast(eyes, dir, length, true)) {
      e.dig = null;
      e.stuck = 0;
      if (e.bite === 0 && !e.stunned) {
        e.bite = 1.1;
        if (prey === player && this.hooks.shield?.()) return;
        if (prey === player) this.damage(this.tools.armor ? 0.5 : 1, "The enemies got you.");
        else {
          prey.health -= 2;
          prey.flash = 0.15;
          if (prey.health <= 0) this.hooks.say("The guardian has been knocked out until morning!");
        }
      }
      return;
    }

    // If it hasn't got closer for a moment, it starts breaking what's in the way.
    if (length < e.best - 0.3) { e.best = length; e.stuck = 0; } else e.stuck += dt;
    if (e.stuck < 1) return;
    if (!e.dig || !RULES[world.get(...e.dig.cell)]) e.dig = this.pickDig(e, eyes, dir, dx, dy, dz);
    if (!e.dig) { // nothing to break here: walk on and look again soon
      e.best = length;
      e.stuck = 0;
      return;
    }
    e.dig.time += dt;
    if (e.dig.time >= RULES[world.get(...e.dig.cell)].enemy) {
      this.hooks.changeBlock(e.dig.cell, 0);
      e.dig = null;
      e.best = length;
    }
  }

  pickDig(e, eyes, dir, dx, dy, dz) {
    const { world } = this, [x, y, z] = e.pos.map(Math.floor);
    const alongX = Math.abs(dx) > Math.abs(dz);
    const fx = x + (alongX ? Math.sign(dx) : 0), fz = z + (alongX ? 0 : Math.sign(dz));
    const level = [[fx, y + 1, fz], [fx, y, fz]];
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
