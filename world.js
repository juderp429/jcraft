// The block world: terrain generation, saving, and ray casting.
// Nothing in here knows about graphics.
//
// The map is a grid of square regions. A Region works in its own coordinates, from 0 to REGION, and is made when
// somebody comes near it. World joins the regions together and remembers what the player changed.

import { planFields, SPORT } from "./fields.js";
import { BLOCKS, GRASS, DIRT, STONE, SAND, WOOD, LEAVES, BEDROCK, COAL_ORE, IRON_ORE, BUSH, WATER, SNOW, BRICK, LAMP, LAVA, BIRCH, PINE, CHERRY, MAPLE, ASPEN, RED_ROCK, BLACK_ROCK, MUD, BONE, EGG, ORES } from "./blocks.js";
import { planSettlements, buildSettlement } from "./settlements.js";
import { moonRegion } from "./moon.js";

export const H = 48;        // world height in blocks; width and depth are world.w and world.d
export const WATER_TOP = 14; // the sea fills everything below here, up to and including this layer

// Which plants grow wild where.
const wild = home => BLOCKS.flatMap((b, i) => (b?.plant?.includes(home) ? [i] : []));
const WILD = { g: wild("g"), s: wild("s"), d: wild("d"), b: wild("b"), w: wild("w"), p: wild("p") };

// Food that lies about, in every part of the world: how much of it on each kind of ground.
const FOOD = BLOCKS.flatMap((b, i) => (b?.food ? [i] : [])), BEACH_FOOD = FOOD.filter(i => BLOCKS[i].sand);
const FOOD_LEFT = 0.6; // food used to be easier to find: this much of it is still there
const FOOD_ON = { [GRASS]: 0.022, [SNOW]: 0.014, [SAND]: 0.016, [RED_ROCK]: 0.012, [BLACK_ROCK]: 0.01, [MUD]: 0.014 };

// The prehistoric lands, in a ring around everything else.
// low, hills: lowest ground and hill height. trees, plants: how thickly they grow. `beside` puts it behind that city.
export const LANDS = [
  { name: "Dinosaur Jungle", low: 17, hills: 6, trees: 0.022, plants: 0.13, wild: "pg", beside: "plains" },
  { name: "Red Badlands", low: 17, hills: 12, top: RED_ROCK, trees: 0, plants: 0.012, wild: "d", nests: 0.0015, beside: "desert" },
  { name: "Ice Age Tundra", low: 18, hills: 9, top: SNOW, trees: 0.008, plants: 0.02, wild: "s", beside: "snow" },
  { name: "Ancient Sea", low: 2, hills: 4, top: SAND, trees: 0, plants: 0.09, wild: "w", beside: "ocean" },
  { name: "Fern Prairie", low: 17, hills: 5, trees: 0.004, plants: 0.17, wild: "p", nests: 0.001 },
  { name: "Volcano Land", low: 17, hills: 7, top: BLACK_ROCK, trees: 0.004, plants: 0.008, wild: "p" },
  { name: "Giant Bug Swamp", low: 12.4, hills: 6, top: MUD, trees: 0.012, plants: 0.14, wild: "p" },
  { name: "Flying Reptile Cliffs", low: 17, hills: 6, trees: 0.004, plants: 0.05, wild: "pg", nests: 0.0025 },
];
const EDGE = 64; // how wide the ring is

export const REGION = 192 + EDGE * 2; // how wide one region is
const ACROSS = 25;                    // how many regions the map is wide, so the border is 4000 blocks from the start
const MIDDLE = ACROSS >> 1;
const CORE = { 1: 96, 2: 192, 3: 192, 4: REGION }; // how wide the whole map was in earlier versions
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export const SAVE_KEYS = { creative: "jcraft-world-v1", survival: "jcraft-survival-v1", deathcore: "jcraft-deathcore-v1" };

export function hash(x, z, seed) {
  let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise(x, z, seed) {
  const x0 = Math.floor(x), z0 = Math.floor(z);
  const ease = t => t * t * (3 - 2 * t);
  const fx = ease(x - x0), fz = ease(z - z0);
  const a = hash(x0, z0, seed), b = hash(x0 + 1, z0, seed);
  const c = hash(x0, z0 + 1, seed), d = hash(x0 + 1, z0 + 1, seed);
  return (a + (b - a) * fx) * (1 - fz) + (c + (d - c) * fx) * fz;
}

class Region {
  // gen: the map version, see World. w: how wide it is. wild: what the land looks like where regions meet, or null in the middle.
  constructor(gen, seed, w, wild = null) {
    this.gen = gen;
    this.seed = seed;
    this.w = this.d = w;
    this.edge = gen < 4 ? 0 : EDGE;
    this.wild = wild;
    this.signs = [];   // { x, y, z, text, color }: a sign on a wall facing -z, centred on x
    this.screens = []; // { x, y, z, w, h }: theater screens, also facing -z
    this.settlements = [];
    this.anchors = [];
    this.lakes = [];
    this.secrets = [];
    this.schools = []; // see planSchool in settlements.js
    if (gen > 1) this.plan();
  }
  build() {
    this.cells = new Uint16Array(this.w * H * this.d);
    if (this.gen === 1) this.generateOld(); else this.generate();
    return this;
  }

  index(x, y, z) { return x + this.w * (z + this.d * y); }
  inside(x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < this.w && y < H && z < this.d; }
  get(x, y, z) { return this.inside(x, y, z) ? this.cells[this.index(x, y, z)] : 0; }

  // The sides and floor of the world act as invisible walls.
  solid(x, y, z) {
    if (y >= H) return x < 0 || z < 0 || x >= this.w || z >= this.d;
    if (!this.inside(x, y, z)) return true;
    const block = this.cells[this.index(x, y, z)];
    return block !== 0 && block !== WATER && block !== LAVA && !BLOCKS[block].thin;
  }

  palm(x, y, z) {
    const tall = 5 + Math.floor(hash(x, z, this.seed + 3) * 2);
    for (let i = 0; i < tall; i++) this.put(x, y + i, z, WOOD);
    this.put(x, y + tall, z, LEAVES);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      for (const far of [1, 2]) this.put(x + a * far, y + tall, z + b * far, LEAVES);
      this.put(x + a * 3, y + tall - 1, z + b * 3, LEAVES);
    }
  }

  put(x, y, z, block) { if (this.inside(x, y, z)) this.cells[this.index(x, y, z)] = block; }

  // ---------- The big map: grassland, snow, desert and sea, with a city in each and villages between ----------
  // Decides where everything goes, and sets this.terrain(x, z), which gives the ground height and biome of any place.
  plan() {
    const { w, seed } = this;
    this.settlements = planSettlements(this);
    const half = w / 2;
    const areas = [{ x: half, z: half, biome: "plains", pull: 8 }, ...this.settlements.filter(s => s.city).map(s => ({ ...s, pull: 0 }))];
    const LAND = { plains: [16, 7], snow: [18, 10], desert: [16, 5], ocean: [3, 4] }; // lowest ground, hill size
    if (this.edge) {
      const out = 128, sides = [[0, -out], [0, out], [-out, 0], [out, 0]];
      let side = Math.floor(hash(1, 1, seed + 320) * 4);
      for (const land of LANDS) {
        const city = this.settlements.find(s => s.city && s.biome === land.beside);
        const [a, b] = city ? [Math.sign(city.x - half) * out, Math.sign(city.z - half) * out] : sides[side++ % 4];
        if (this.wild && hash(LANDS.indexOf(land), 7, seed + 321) < 0.55) { // farther out, much of the land between is ordinary
          areas.push({ x: half + a, z: half + b, biome: city?.biome ?? ["plains", "snow", "desert", "ocean"][Math.floor(hash(LANDS.indexOf(land), 8, seed + 321) * 4)], pull: -16 });
          continue;
        }
        LAND[land.name] = [land.low, land.hills];
        this.anchors.push({ x: half + a, z: half + b, biome: land.name, land });
        areas.push({ x: half + a, z: half + b, biome: land.name, pull: -16 });
      }
    }
    const volcano = this.anchors.find(a => a.biome === "Volcano Land");

    this.volcano = volcano;
    const terrain = this.terrain = (x, z) => {
      const wx = x + (noise(x / 14, z / 14, seed + 5) - 0.5) * 16, wz = z + (noise(x / 14, z / 14, seed + 6) - 0.5) * 16;
      const hills = noise(x / 28, z / 28, seed) * 0.75 + noise(x / 11, z / 11, seed + 1) * 0.25;
      let sum = 0, total = 0, best = -1, biome = "plains";
      for (const a of areas) {
        const pull = Math.exp((a.pull - Math.hypot(wx - a.x, wz - a.z)) / 8);
        sum += pull * (LAND[a.biome][0] + LAND[a.biome][1] * hills);
        total += pull;
        if (pull > best) { best = pull; biome = a.biome; }
      }
      // Level off the land where it meets the sea, to make wide beaches.
      let h = sum / total;
      if (biome === "Red Badlands") h = Math.round(h / 4) * 4 + 1; // flat-topped steps
      if (biome === "Flying Reptile Cliffs" && noise(x / 9, z / 9, seed + 330) > 0.55) h += 11;
      if (biome === "Volcano Land") h = Math.max(h, 42 - Math.hypot(x - volcano.x, z - volcano.z) * 1.15);
      const above = h - WATER_TOP;
      if (above > -1 && above < 2.5) h = WATER_TOP + 1;
      else if (above >= 2.5 && above < 4) h = WATER_TOP + 1 + (above - 2.5) * 2;
      return { h, biome };
    };
    for (const s of this.settlements) if (!s.city) {
      const here = terrain(s.x, s.z);
      s.biome = here.biome === "snow" || here.biome === "desert" ? here.biome : "plains"; // a village at sea gets its own island
      s.level = Math.max(WATER_TOP + 2, Math.round(here.h));
    }

  }

  generate() {
    const { w, d, seed, volcano, terrain } = this, half = w / 2;
    this.heights = new Uint8Array(w * d); // ground height where things may grow or be dug, else 0
    this.ground = new Uint8Array(w * d);  // ground height everywhere
    this.zone = new Uint8Array(w * d);    // which prehistoric land each column is in: its place in LANDS + 1, or 0
    for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) {
      let { h, biome } = terrain(x, z), room = Infinity;
      if (this.wild) { // meet the neighbours smoothly
        const own = ease((Math.min(x, z, w - 1 - x, d - 1 - z) + 0.5) / 30);
        if (own < 1) {
          const shared = this.wild(x, z);
          h = shared.h + (h - shared.h) * own;
          if (own + (noise(x / 6, z / 6, seed + 332) - 0.5) * 0.6 < 0.5) biome = shared.biome;
        }
      }
      for (const s of this.settlements) { // flatten the ground under towns
        const out = Math.max(Math.abs(x - s.x), Math.abs(z - s.z)) - s.half;
        room = Math.min(room, out);
        const t = Math.max(0, Math.min(1, out / 9)), ease = t * t * (3 - 2 * t);
        h = s.level + (h - s.level) * ease;
        if (out <= 2) biome = s.biome;
      }
      h = Math.round(h);
      const place = LANDS.findIndex(l => l.name === biome), land = LANDS[place], crater = !!volcano && biome === "Volcano Land" && Math.hypot(x - volcano.x, z - volcano.z) < 5;
      if (crater) h = 33;
      this.zone[x + w * z] = place + 1;
      this.column(x, z, h, biome);
      const pool = biome === "Volcano Land" && h < 27 && h > WATER_TOP + 1 && noise(x / 5, z / 5, seed + 331) > 0.84;
      if (crater) for (const y of [34, 35]) this.put(x, y, z, LAVA);
      if (pool) this.put(x, h, z, LAVA);
      this.ground[x + w * z] = h;
      this.heights[x + w * z] = room > 3 && !crater && !pool ? h : 0;
    }

    for (const s of this.settlements) buildSettlement(this, s);
    this.addLavaLakes();
    this.addSecretPassages();
    this.addFossils();
    const rim = this.wild ? 0 : 3; // things grow right up to the next region
    for (let x = rim; x < w - rim; x++) for (let z = rim; z < d - rim; z++) {
      if (Math.abs(x - half) < 9 && Math.abs(z - half) < 9 && !this.wild) continue;
      this.grow(x, z);
    }
  }

  column(x, z, h, biome, sea = true) {
    const land = LANDS.find(l => l.name === biome);
    const top = land?.top ? land.top : h <= WATER_TOP + 1 || biome === "desert" ? SAND : biome === "snow" ? SNOW : GRASS;
    const under = [SAND, RED_ROCK, BLACK_ROCK].includes(top) ? top : DIRT;
    for (let y = 0; y <= h; y++) this.put(x, y, z, y === 0 ? BEDROCK : y < h - 3 ? this.ore(x, y, z) : y < h ? under : top);
    if (sea) for (let y = h + 1; y <= WATER_TOP; y++) this.put(x, y, z, WATER);
  }

  // Whatever grows at one place.
  grow(x, z) {
    const { w, d, seed } = this, h = this.heights[x + w * z];
    if (!h) return;
    const ground = this.get(x, h, z), chance = hash(x, z, seed + 2), land = LANDS[this.zone[x + w * z] - 1];
    const roomy = x > 2 && z > 2 && x < w - 3 && z < d - 3; // trees need space inside the region
    if (land) return roomy || chance >= land.trees ? this.growAncient(land, x, h, z, chance) : undefined;
    if ((ground === GRASS && chance < 0.012) || (ground === SNOW && chance < 0.007)) { if (roomy) this.tree(x, h + 1, z, ground === SNOW ? "pine" : this.gen >= 4 ? this.woods(x, z) : "oak"); }
    else if (ground === SAND && h === WATER_TOP + 1 && chance < 0.015) { if (roomy) this.palm(x, h + 1, z); }
    else if (ground === GRASS && hash(x, z, seed + 4) < 0.01) this.addBush(x, z);
    else if (this.gen >= 4 && !this.addFood(x, h, z, ground)) this.addPlant(x, h, z, ground);
  }

  addFood(x, h, z, ground) {
    const { seed } = this, chance = FOOD_ON[ground] ?? 0, roll = hash(x, z, seed + 350);
    if (h <= WATER_TOP || roll >= chance || this.get(x, h + 1, z)) return false;
    if (roll >= chance * FOOD_LEFT) return true; // nothing grows here instead, so the rest of the land stays as it was
    const list = ground === SAND && h <= WATER_TOP + 2 && hash(x, z, seed + 351) < 0.5 ? BEACH_FOOD : FOOD;
    this.put(x, h + 1, z, list[Math.floor(hash(x, z, seed + 352) * 0.9999 * list.length)]);
    return true;
  }

  // Plants, trees and nests of the prehistoric lands.
  growAncient(land, x, h, z, chance) {
    const { seed } = this, wet = h < WATER_TOP - 1, more = hash(x, z, seed + 340);
    if (h <= WATER_TOP && !wet) return;
    if (!wet && chance < land.trees) {
      if (land.name === "Ice Age Tundra") return this.tree(x, h + 1, z, "pine");
      if (land.name === "Volcano Land") { // burnt
        for (let y = 1; y < 4 + more * 4; y++) this.put(x, h + y, z, WOOD);
        return;
      }
      if (more < 0.35 && x > 6 && z > 6 && x < this.w - 7 && z < this.d - 7) return this.giantTree(x, h + 1, z);
      return more < 0.8 ? this.palm(x, h + 1, z) : this.tree(x, h + 1, z);
    }
    if (hash(x, z, seed + 341) < (land.nests ?? 0)) {
      for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) if (this.heights[x + a + this.w * (z + b)] === h) this.put(x + a, h + 1, z + b, EGG);
      return;
    }
    if (this.addFood(x, h, z, this.get(x, h, z))) return;
    if (hash(x, z, seed + 310) > land.plants || ![0, WATER].includes(this.get(x, h + 1, z))) {
      if (land.top === undefined && hash(x, z, seed + 4) < 0.006) this.addBush(x, z);
      return;
    }
    const list = WILD[wet ? "w" : more < 0.7 ? land.wild[0] : land.wild.at(-1)];
    if (wet || land.wild !== "w") this.put(x, h + 1, z, list[Math.floor(hash(x >> 2, z >> 2, seed + 342) * 0.999 * list.length + more * 3) % list.length]);
  }

  giantTree(x, y, z) {
    const tall = Math.min(11 + Math.floor(hash(x, z, this.seed + 3) * 5), H - y - 4);
    if (tall < 7) return;
    for (let i = -1; i < tall; i++) for (const a of [0, 1]) for (const b of [0, 1]) this.put(x + a, y + i, z + b, WOOD);
    for (let up = -2; up <= 2; up++) {
      const r = [3.2, 4.6, 4.8, 3.8, 2.2][up + 2];
      for (let a = -5; a <= 6; a++) for (let b = -5; b <= 6; b++)
        if (Math.hypot(a - 0.5, b - 0.5) < r && !this.get(x + a, y + tall + up, z + b)) this.put(x + a, y + tall + up, z + b, LEAVES);
    }
  }

  // Skeletons of long-dead dinosaurs, mostly in the badlands.
  addFossils() {
    const { w, d, seed } = this;
    for (let i = 0, found = 0; i < 900 && found < 16; i++) {
      const x = 12 + Math.floor(hash(i, 1, seed + 350) * (w - 30)), z = 12 + Math.floor(hash(i, 2, seed + 350) * (d - 24)), name = LANDS[this.zone[x + w * z] - 1]?.name;
      if (name !== "Red Badlands" && !(name === "Volcano Land" && i % 3 === 0) && !(name === "Fern Prairie" && i % 5 === 0)) continue;
      const h = this.heights[x + w * z];
      if (h <= WATER_TOP + 1) continue;
      let flat = true;
      for (let a = -5; a <= 7; a++) for (let b = -2; b <= 2; b++) flat &&= this.heights[x + a + w * (z + b)] === h;
      if (!flat) continue;
      found++;
      for (let a = -5; a <= 5; a++) this.put(x + a, h + (a < -2 ? 1 : 3), z, BONE); // spine and tail
      this.put(x - 2, h + 2, z, BONE);
      for (const a of [-1, 1, 3]) for (const side of [-1, 1]) for (const y of [1, 2, 3]) this.put(x + a, h + y, z + side * (y === 3 ? 1 : 2), BONE); // ribs
      for (const [a, y] of [[6, 3], [6, 4], [7, 3]]) for (const b of [-1, 0, 1]) this.put(x + a, h + y, z + b, BONE); // skull
      for (let a = -5; a <= 7; a++) for (let b = -2; b <= 2; b++) this.heights[x + a + w * (z + b)] = 0;
    }
  }

  // Trees of one kind grow near each other.
  woods(x, z) {
    const kinds = ["oak", "birch", "cherry", "maple", "pine", "aspen", "oak"];
    return kinds[Math.floor(Math.min(0.999, Math.max(0, noise(x / 18, z / 18, this.seed + 300) * 1.4 - 0.2)) * kinds.length)];
  }

  addPlant(x, h, z, ground) {
    const { seed } = this, wet = h < WATER_TOP - 1, home = wet ? "w" : ground === GRASS ? "g" : ground === SNOW ? "s" : h <= WATER_TOP + 1 ? "b" : "d";
    if (h < WATER_TOP + 1 && !wet) return;
    if (hash(x, z, seed + 310) > { g: 0.07, s: 0.025, d: 0.03, b: 0.015, w: 0.08 }[home]) return;
    // Often the same kind as its neighbours, so meadows form.
    const patch = hash(x, z, seed + 311) < 0.65, pick = patch ? hash(x >> 3, z >> 3, seed + 312) : hash(x, z, seed + 313);
    this.put(x, h + 1, z, WILD[home][Math.floor(pick * WILD[home].length)]);
  }

  // Lava lakes in caves near the bottom of the world. A sloping tunnel with lamps at the top leads to each one.
  addLavaLakes() {
    const { w, d, seed } = this, lakes = this.lakes = [], R = 7, LAKE = 3; // R: cave size, LAKE: top layer of lava
    const land = (x, z) => x > 2 && z > 2 && x < w - 3 && z < d - 3 && this.heights[x + w * z] > WATER_TOP;
    for (let i = 0; i < 1500 && lakes.length < 8; i++) {
      const cx = 12 + Math.floor(hash(i, 1, seed + 70) * (w - 24)), cz = 12 + Math.floor(hash(i, 2, seed + 70) * (d - 24));
      const [ax, az] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(hash(i, 3, seed + 70) * 4)];
      if (Math.hypot(cx - w / 2, cz - d / 2) < 16 || lakes.some(l => Math.hypot(l.x - cx, l.z - cz) < 26)) continue;

      // The whole cave and tunnel must be under open land, away from towns and the sea.
      let clear = true;
      for (let a = -R - 1; a <= R + 1; a++) for (let b = -R - 1; b <= R + 1; b++) clear &&= land(cx + a, cz + b);
      const tunnel = [];
      for (let step = 0; clear; step++) {
        const x = cx + ax * (R - 1 + step), z = cz + az * (R - 1 + step), floor = LAKE + 1 + step;
        for (const side of [-2, -1, 0, 1, 2]) clear &&= land(x + az * side, z + ax * side);
        if (!clear || floor > this.heights[x + w * z]) break;
        tunnel.push([x, floor, z]);
      }
      const mouth = tunnel.at(-1);
      if (!clear || !mouth || Math.hypot(mouth[0] - w / 2, mouth[2] - d / 2) < 14) continue;

      for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) {
        const far = Math.hypot(a, b) + noise((cx + a) / 3, (cz + b) / 3, seed + 71) * 2 - 1;
        if (far > R) continue;
        const roof = LAKE + 2 + Math.round(4 * (1 - (far / R) ** 2));
        for (let y = LAKE + 1; y <= roof; y++) this.put(cx + a, y, cz + b, 0);
        if (far < R - 2) for (let y = 1; y <= LAKE; y++) this.put(cx + a, y, cz + b, LAVA);
        else this.put(cx + a, LAKE, cz + b, STONE);
      }
      tunnel.forEach(([x, floor, z], n) => {
        for (const side of [0, 1]) {
          const tx = x + az * side, tz = z + ax * side;
          this.put(tx, floor - 1, tz, STONE);
          for (let y = floor; y < floor + 4; y++) this.put(tx, y, tz, 0);
        }
        if (n === tunnel.length - 1) for (let out = 1; out < 5; out++) for (const side of [-1, 0, 1, 2]) { // keep the way in clear
          const ox = x + ax * out + az * side, oz = z + az * out + ax * side;
          if (this.inside(ox, 0, oz)) this.heights[ox + w * oz] = 0;
        }
        if (n % 6 === 3) this.put(x - az, floor + 1, z - ax, LAMP); // set into the wall
        for (const side of [-2, -1, 0, 1, 2]) this.heights[x + az * side + w * (z + ax * side)] = 0; // no trees in the way
      });
      for (const side of [-1, 2]) { // a pair of lamp posts marks the way in
        const x = mouth[0] + az * side, z = mouth[2] + ax * side, y = this.surface(x, z);
        for (let k = 0; k < 3; k++) this.put(x, y + k, z, WOOD);
        this.put(x, y + 3, z, LAMP);
      }
      lakes.push({ x: cx, z: cz, mouth });
    }
  }

  // Hidden stairs under one building in each town on land, leading to a lava lake.
  // Three bricks in the floor give the entrance away.
  addSecretPassages() {
    this.secrets = [];
    for (const town of this.settlements) {
      const lakes = [...this.lakes].sort((a, b) => Math.hypot(a.x - town.x, a.z - town.z) - Math.hypot(b.x - town.x, b.z - town.z));
      search: for (const lake of lakes) for (const start of town.cellars ?? []) {
        const path = this.planPassage(start, town.level, lake);
        if (!path) continue;
        path.forEach(([x, y, z], n) => {
          for (let up = 0; up < 3; up++) if (y + up < town.level) this.put(x, y + up, z, 0);
          this.put(x, y - 1, z, n % 8 === 5 ? LAMP : STONE); // lamps in the floor light the way
          if (n < 3) this.put(x, town.level, z, BRICK);
        });
        this.secrets.push({ town, lake, path });
        break search;
      }
    }
  }

  // Goes down one step at a time, then along to the edge of the lake. Null if it would come out under the sea.
  planPassage([x, z], level, lake) {
    const path = [], bottom = 4;
    let y = level;
    for (;;) {
      if (x < 2 || z < 2 || x >= this.w - 2 || z >= this.d - 2 || this.ground[x + this.w * z] < Math.min(y + 5, level)
        || (y === bottom && this.ground[x + this.w * z] < bottom + 5)) return null;
      // Don't cut through other tunnels, unless both are level there and simply join up.
      const near = Math.hypot(x - lake.x, z - lake.z) < 9, open = up => up < level && !this.solid(x, up, z);
      if (y > bottom ? [-1, 0, 1, 2, 3].some(up => open(y + up)) : !near && open(y) !== open(y + 2)) return null;
      path.push([x, y, z]);
      if (y > bottom) { y--; x++; continue; }
      if (Math.hypot(x - lake.x, z - lake.z) <= 6) return path;
      // If the lake is behind, go sideways first, so as not to dig away the stairs above.
      if (lake.x < x && z === lake.z && path.length <= level - bottom + 1) return null;
      if (lake.x > x || z === lake.z) x += Math.sign(lake.x - x);
      else z += Math.sign(lake.z - z);
    }
  }

  // Ore comes in small clumps. Iron is only found deep down.
  ore(x, y, z) {
    const clump = hash(x >> 1, z >> 1, this.seed + 100 + (y >> 1));
    if (hash(x, z, this.seed + 200 + y) > 0.75) return STONE;
    if (clump < 0.05) return COAL_ORE;
    return clump > 0.94 && y <= 11 ? IRON_ORE : STONE;
  }

  // Grows a bush if the column has bare grass on top. Returns where it grew.
  addBush(x, z) {
    const y = this.surface(x, z);
    if (y >= H || this.get(x, y - 1, z) !== GRASS) return null;
    this.put(x, y, z, BUSH);
    return [x, y, z];
  }

  // ---------- The first version's map, kept for worlds that were built on it ----------
  oldHeight(x, z) {
    const s = this.seed;
    return Math.floor(7 + noise(x / 28, z / 28, s) * 14 + noise(x / 11, z / 11, s + 1) * 4);
  }

  generateOld() {
    const { w, d } = this;
    for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) {
      const h = this.oldHeight(x, z), sandy = h <= 12;
      for (let y = 0; y <= h; y++) this.put(x, y, z, y === 0 ? BEDROCK : y < h - 3 ? STONE : sandy ? SAND : y < h ? DIRT : GRASS);
    }
    for (let x = 3; x < w - 3; x++) for (let z = 3; z < d - 3; z++) {
      const h = this.oldHeight(x, z), nearStart = Math.abs(x - w / 2) < 4 && Math.abs(z - d / 2) < 4;
      if (h > 12 && !nearStart && hash(x, z, this.seed + 2) < 0.012) this.tree(x, h + 1, z);
    }
  }

  tree(x, y, z, kind = "oak") {
    if (this.gen < 4) kind = "oak";
    if (kind === "pine") {
      const tall = 7 + Math.floor(hash(x, z, this.seed + 3) * 3);
      for (let dy = 2; dy <= tall; dy++) {
        const r = dy === tall ? 0 : (tall - dy) % 2 ? Math.min(2, 1 + Math.floor((tall - dy) / 4)) : (dy > tall - 2 ? 0 : 1);
        for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++)
          if (Math.abs(dx) + Math.abs(dz) <= r + (r > 1 ? 1 : 0) && !this.get(x + dx, y + dy, z + dz)) this.put(x + dx, y + dy, z + dz, PINE);
      }
      for (let dy = 0; dy < tall - 1; dy++) this.put(x, y + dy, z, WOOD);
      return;
    }
    const leaf = { cherry: CHERRY, maple: MAPLE, aspen: ASPEN }[kind] ?? LEAVES, wood = kind === "birch" || kind === "aspen" ? BIRCH : WOOD;
    const trunk = 4 + Math.floor(hash(x, z, this.seed + 3) * 2);
    for (let dy = trunk - 2; dy <= trunk + 1; dy++) {
      const r = dy < trunk ? 2 : 1;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && (r === 2 || dy > trunk)) continue;
        if (!this.get(x + dx, y + dy, z + dz)) this.cells[this.index(x + dx, y + dy, z + dz)] = leaf;
      }
    }
    for (let dy = 0; dy < trunk; dy++) this.cells[this.index(x, y + dy, z)] = wood;
  }

  // Lowest standing height at a column that is above every block in it.
  surface(x, z) {
    let y = H;
    while (y > 0 && !this.get(x, y - 1, z)) y--;
    return y;
  }
}

// ---------- Joining regions together ----------
// The land the player started on: the region in the middle. Worlds made with an earlier version keep their whole map
// there, with new land around it.
const plans = new Map();
function middle(core, seed) {
  const key = `${core} ${seed}`;
  if (!plans.has(key)) {
    plans.clear();
    const old = new Region(core, seed, CORE[core]), rim = (REGION - CORE[core]) / 2;
    const terrain = core > 1 ? (x, z) => old.terrain(x - rim, z - rim) : (x, z) => { // the first map had no sea, so the land rises around it
      const h = old.oldHeight(x - rim, z - rim), out = Math.max(rim - x, x - rim - 95, rim - z, z - rim - 95, 0);
      return { h: h + (Math.max(h, 17) - h) * ease(out / 24), biome: "plains" };
    };
    plans.set(key, { old, rim, terrain });
  }
  return plans.get(key);
}

// The land along the lines where regions meet. x and z are counted from the corner of the middle region.
function borderland(core, seed, x, z) {
  const hills = noise(x / 40, z / 40, seed + 700) * 7 + noise(x / 12, z / 12, seed + 701) * 2, dip = noise(x / 80, z / 80, seed + 702), climate = noise(x / 170, z / 170, seed + 703);
  let h = 16.5 + hills - Math.max(0, dip - 0.68) * 60, biome = climate > 0.7 ? "snow" : climate < 0.28 ? "desert" : "plains";
  const above = h - WATER_TOP;
  if (above > -1 && above < 2.5) h = WATER_TOP + 1;
  const out = Math.max(-x, x - REGION + 1, -z, z - REGION + 1, 0);
  if (out < 70) { // next to the middle region, carry on from its land
    const here = middle(core, seed).terrain(x, z);
    h = here.h + (h - here.h) * ease(out / 70);
    if (out + noise(x / 9, z / 9, seed + 704) * 20 < 34) biome = here.biome;
  }
  return { h: Math.max(2, h), biome };
}

// Turns some of the rock deep down into gems and metals, in small clumps.
const COMMON = ORES.reduce((sum, [, common]) => sum + common, 0);
function hideGems(cells, seed) {
  for (let y = 1; y <= 13; y++) for (let z = 0; z < REGION; z++) for (let x = 0; x < REGION; x++) {
    const n = x + REGION * (z + REGION * y);
    if (cells[n] !== STONE || hash(x >> 1, z >> 1, seed + (y >> 1)) > 0.07 || hash(x, z, seed + 50 + y) > 0.7) continue;
    let pick = hash(x >> 1, z >> 1, seed + 100 + (y >> 1)) * COMMON;
    const [ore, , top] = ORES.find(([, common]) => (pick -= common) < 0) ?? ORES[0];
    if (y <= top) cells[n] = ore;
  }
}

const moveSchool = ({ x, z, cells, turned, boards, signs, till, ...s }, dx, dz) => ({ ...s, x: x + dx, z: z + dz, ...(till && { till: [till[0] + dx, till[1], till[2] + dz] }),
  cells: cells.map(([a, y, b, block]) => [a + dx, y, b + dz, block]), turned: turned.map(([a, y, b, way]) => [a + dx, y, b + dz, way]),
  boards: boards.map(([a, y, b]) => [a + dx, y, b + dz]), signs: signs.map(o => ({ ...o, x: o.x + dx, z: o.z + dz })) });

// Makes the region in column i, row j of the map. Everything it returns uses the whole map's coordinates, except the
// arrays with one entry per cell or column. This is also called in the background, by mapmaker.js.
export function makeRegion({ core, seed, i, j, moon }) {
  if (moon) return moonRegion({ seed, i, j }, REGION, H); // the Moon of Story mode is a map of its own
  const x0 = i * REGION, z0 = j * REGION, dx = x0 - MIDDLE * REGION, dz = z0 - MIDDLE * REGION;
  let region;
  if (i !== MIDDLE || j !== MIDDLE) region = new Region(5, Math.floor(hash(i, j, seed + 900) * 1e9), REGION, (x, z) => borderland(core, seed, x + dx, z + dz)).build();
  else if (core === 4) region = new Region(4, seed, REGION).build();
  else { // an older map, with new land around it
    const { old, rim, terrain } = middle(core, seed), size = CORE[core], outside = (x, z) => x < rim || z < rim || x >= rim + size || z >= rim + size;
    old.build();
    region = Object.assign(Object.create(Region.prototype), { gen: 5, seed, w: REGION, d: REGION, cells: new Uint16Array(REGION * H * REGION), heights: new Uint8Array(REGION * REGION), zone: new Uint8Array(REGION * REGION), anchors: [] });
    for (let x = 0; x < REGION; x++) for (let z = 0; z < REGION; z++) {
      if (outside(x, z)) {
        const { h, biome } = terrain(x, z), top = Math.round(h);
        region.column(x, z, top, biome, core > 1);
        region.heights[x + REGION * z] = Math.max(rim - x, rim - z, x - rim - size, z - rim - size) > 4 ? top : 0;
      } else for (let y = 0; y < H; y++) region.put(x, y, z, old.get(x - rim, y, z - rim));
    }
    for (let x = 0; x < REGION; x++) for (let z = 0; z < REGION; z++) region.grow(x, z);
    const move = o => ({ ...o, x: o.x + rim, z: o.z + rim });
    region.settlements = old.settlements.map(s => ({ ...move(s), cellars: [] }));
    region.signs = old.signs.map(move);
    region.screens = old.screens.map(move);
    region.lakes = old.lakes.map(l => ({ ...move(l), mouth: [l.mouth[0] + rim, l.mouth[1], l.mouth[2] + rim] }));
    region.secrets = old.secrets.map(s => ({ path: s.path.map(([x, y, z]) => [x + rim, y, z + rim]) }));
    region.schools = old.schools.map(s => moveSchool(s, rim, rim));
    plans.clear(); // it's big, and quick to plan again
  }
  hideGems(region.cells, region.seed + 5000);
  const fields = planFields(region, REGION);
  const place = ({ x, z, ...rest }) => ({ ...rest, x: x + x0, z: z + z0 }), at = ([x, y, z]) => [x + x0, y, z + z0];
  return {
    i, j, x0, z0, cells: region.cells, zone: region.zone,
    settlements: region.settlements.map(({ cellars, ...s }) => place(s)), signs: region.signs.map(place), screens: region.screens.map(place),
    anchors: region.anchors.map(place), lakes: region.lakes.map(l => ({ ...place(l), mouth: at(l.mouth) })), secrets: region.secrets.map(s => ({ path: s.path.map(at) })),
    schools: [...(region.schools ?? []).map(s => moveSchool(s, x0, z0)), ...fields.map(({ town, pitch, ...f }) => ({ ...moveSchool(f, x0, z0), town: [town[0] + x0, town[1] + z0], pitch: [pitch[0] + x0, pitch[1] + z0, pitch[2], pitch[3]] }))],
  };
}

const SOON = 150, NOW = 24, GONE = 420; // how close to a region it gets made in the background, is needed at once, and is let go
const LISTS = ["settlements", "signs", "screens", "anchors", "lakes", "secrets", "schools"];

export const cleanCargo = things => Object.fromEntries(Object.entries(things).filter(([, n]) => Number.isInteger(n) && n > 0));
export class World {
  // key: the name of its save. null: a world that is only looked at, and never saved.
  // moon: this is the Moon of a Story world, which has a save of its own.
  constructor(mode, key = SAVE_KEYS[mode], moon = false) {
    this.mode = mode;
    this.moon = moon;
    this.key = key;
    let save = null;
    try { save = JSON.parse(key && localStorage.getItem(key)); } catch { /* unreadable save: start fresh */ }
    // A saved world keeps the map version it was made with in the middle, so nothing the player built moves.
    // 1: the first small map. 2: cities and villages. 3: also stores, malls, arcades, theaters and hospitals.
    // 4: wild plants, more kinds of tree, and the prehistoric lands around the outside. 5: new land in every direction.
    if (save && (save.gen ?? 1) < 4 && !save.edits?.length) save = null;
    const gen = save ? save.gen ?? 1 : 5;
    this.core = gen < 5 ? gen : save && CORE[save.core] ? save.core : 4;
    this.w = this.d = ACROSS * REGION;
    this.seed = Number.isInteger(save?.seed) ? save.seed : Math.floor(Math.random() * 1e9);
    // Saves from before version 5 count from the corner of their smaller map.
    const size = CORE[gen], shift = size ? MIDDLE * REGION + (REGION - size) / 2 : 0, move = pos => [pos[0] + shift, pos[1], pos[2] + shift];
    this.player = Array.isArray(save?.player) && save.player.length === 5 && save.player.every(Number.isFinite) ? [...move(save.player), ...save.player.slice(3)] : null;
    this.progress = save?.progress ?? null; // Survival health, materials and so on
    this.savedVehicles = Array.isArray(save?.vehicles) ? save.vehicles.map(v => (v?.pos?.length === 3 ? { ...v, pos: move(v.pos), home: v.home?.pos?.length === 3 ? { ...v.home, pos: move(v.home.pos) } : undefined } : v)) : null;
    this.parked = new Set(Array.isArray(save?.parked) ? save.parked : this.savedVehicles ? [MIDDLE + ACROSS * MIDDLE] : []); // regions whose vehicles have been put out
    this.armed = new Set(Array.isArray(save?.armed) ? save.armed : []); // regions that have their war machines
    this.edits = new Map(); // cell index -> block, only for cells the player changed
    if (Array.isArray(save?.edits)) for (const [n, block] of save.edits) {
      if (!Number.isInteger(n) || n < 0 || !(block === 0 || BLOCKS[block])) continue;
      const i = size ? this.index(n % size + shift, Math.floor(n / size / size), Math.floor(n / size) % size + shift) : n;
      if (i < this.w * this.d * H) this.edits.set(i, block);
    }
    this.turned = new Map(Array.isArray(save?.turned) ? save.turned.filter(t => Number.isInteger(t?.[0]) && [0, 1, 2, 3].includes(t[1])) : []); // cell index -> which way the furniture there faces
    this.words = new Map(Array.isArray(save?.words) ? save.words.filter(w => Number.isInteger(w?.[0]) && typeof w[1] === "string") : []); // cell index -> what's written on the sign there
    this.bags = new Map((Array.isArray(save?.bags) ? save.bags : []).filter(b => Number.isInteger(b?.[0]) && b[1] && typeof b[1] === "object").map(([n, things]) => [n, cleanCargo(things)])); // cell index -> what's in the bag there
    // Where the player had built before there were schools, in squares of 4 by 4: see putSchool.
    this.built = new Set(Array.isArray(save?.built) ? save.built : [...this.edits].filter(([, block]) => block).map(([n]) => (n % this.w >> 2) + (Math.floor(n / this.w) % this.d >> 2) * this.w));
    // The same for barber shops, which came later still.
    this.builtLater = new Set(Array.isArray(save?.builtLater) ? save.builtLater : [...this.edits].filter(([, block]) => block).map(([n]) => (n % this.w >> 2) + (Math.floor(n / this.w) % this.d >> 2) * this.w));
    // And for clothing shops and sports fields, the newest. Vehicles count too, so that none ends up under the ground. The piles
    // of materials and food that Survival leaves about don't: those make way.
    const square = (x, z) => (x >> 2) + (z >> 2) * this.w, piles = Array.isArray(save?.progress?.piles) ? save.progress.piles : [];
    if (Array.isArray(save?.builtNow)) {
      this.builtNow = new Set(save.builtNow);
      this.piled = new Set(Array.isArray(save.piled) ? save.piled : []);
    } else {
      const heaps = new Set(piles.filter(p => Array.isArray(p)).flatMap(([x, z]) => [0, 1].flatMap(a => [0, 1].map(b => x + a + (z + b) * this.w))));
      const placed = [...this.edits].filter(([, block]) => block).map(([n]) => n), spots = [this.player, ...(this.savedVehicles ?? []).flatMap(v => [!v?.carried && v?.pos, v?.home?.pos])].filter(p => p && Number.isFinite(p[0]) && Number.isFinite(p[2]));
      this.piled = new Set(placed.filter(n => heaps.has(n % (this.w * this.d))));
      this.builtNow = new Set([...placed.filter(n => !this.piled.has(n)).map(n => square(n % this.w, Math.floor(n / this.w) % this.d)), ...spots.flatMap(([x, , z]) => [-4, 0, 4].flatMap(a => [-4, 0, 4].map(b => square(Math.floor(x) + a, Math.floor(z) + b))))]);
    }
    this.courts = (Array.isArray(save?.courts) ? save.courts : []).filter(c => SPORT[c?.field] && [c.x, c.y, c.z, c.wide, c.deep, ...(c.pitch ?? [])].every(Number.isFinite) && c.pitch?.length === 4); // the sports fields the player built
    this.camps = (Array.isArray(save?.camps) ? save.camps : []).filter(c => [c?.x, c?.y, c?.z].every(Number.isFinite) && Array.isArray(c.people) && c.people.every(v => v?.looks && v.at?.length === 3 && v.at.every(Number.isFinite))); // people from spawn eggs
    this.regions = new Map(); // number -> region, only the ones near the player
    this.asked = new Set();   // being made in the background
    this.changes = [];        // regions that came or went, for the game to pick up: { region, gone }
    this.last = null;         // the region looked at last: usually the next one too
    for (const list of LISTS) this[list] = [];
    const [x, , z] = this.player ?? [this.w / 2, 0, this.d / 2];
    this.need(x, z);
  }

  // ---------- Regions ----------
  region(x, z) {
    const { last } = this;
    if (last && x >= last.x0 && z >= last.z0 && x < last.x0 + REGION && z < last.z0 + REGION) return last;
    const found = this.regions.get(Math.floor(x / REGION) + ACROSS * Math.floor(z / REGION));
    if (found) this.last = found;
    return found;
  }
  loaded(x, z) { return !!this.region(Math.floor(x), Math.floor(z)); }
  near(x, z, far) {
    const list = [], from = v => Math.max(0, Math.floor((v - far) / REGION)), to = v => Math.min(ACROSS - 1, Math.floor((v + far) / REGION));
    for (let i = from(x); i <= to(x); i++) for (let j = from(z); j <= to(z); j++) list.push([i, j]);
    return list;
  }
  add(region) {
    const key = region.i + ACROSS * region.j;
    this.asked.delete(key);
    if (this.regions.has(key)) return;
    this.regions.set(key, region);
    region.schools = region.schools.filter(s => this.putSchool(region, s));
    for (const [n, block] of this.edits) {
      const x = n % this.w - region.x0, z = Math.floor(n / this.w) % this.d - region.z0;
      if (x >= 0 && z >= 0 && x < REGION && z < REGION) region.cells[x + REGION * (z + REGION * Math.floor(n / this.w / this.d))] = block;
    }
    this.changed(region, false);
  }
  // Schools came later than the other buildings, so one is left out if the player had already built something there.
  putSchool(region, { x, y, z, wide, deep, cells, turned, signs, barber, newest, changes }) {
    const built = newest ? this.builtNow : barber ? this.builtLater : this.built;
    for (let a = x >> 2; a <= x + wide - 1 >> 2; a++) for (let b = z >> 2; b <= z + deep - 1 >> 2; b++) if (built.has(a + b * this.w)) return false;
    const inside = o => o.x >= x && o.x < x + wide && o.z >= z - 1 && o.z < z + deep;
    const passage = new Set(region.secrets.flatMap(s => s.path.slice(0, 3).map(([a, , b]) => `${a},${b}`))); // keep the way down free
    for (const [a, up, b, block] of cells) {
      const hidden = up <= y + 2 && passage.has(`${a},${b}`);
      if (!hidden || up > y) region.cells[a - region.x0 + REGION * (b - region.z0 + REGION * up)] = hidden ? 0 : block;
    }
    if (newest) for (const n of this.piled) {
      const a = n % this.w, b = Math.floor(n / this.w) % this.d;
      if (a >= x && b >= z && a < x + wide && b < z + deep) { this.edits.delete(n); this.piled.delete(n); }
    }
    if (changes) for (let i = 0; i < changes.length; i += 2) region.cells[changes[i]] = changes[i + 1];
    for (const [a, up, b, way] of turned) if (!this.edits.has(this.index(a, up, b))) this.turned.set(this.index(a, up, b), way);
    region.signs = [...region.signs.filter(o => !inside(o)), ...signs]; // it may have taken a shop's place
    region.screens = region.screens.filter(o => !inside(o));
    return true;
  }
  changed(region, gone) {
    this.last = null;
    this.changes.push({ region, gone });
    for (const list of LISTS) this[list] = [...this.regions.values()].flatMap(r => r[list]);
  }
  // Makes the regions right around a place, if they aren't there yet. This takes a moment.
  need(x, z) {
    for (const [i, j] of this.near(x, z, NOW)) if (!this.regions.has(i + ACROSS * j)) this.add(makeRegion({ core: this.core, seed: this.seed, i, j, moon: this.moon }));
  }
  // Call often. Gets land ready before the player reaches it, and lets go of what's far behind.
  travel(x, z) {
    this.need(x, z);
    for (const [i, j] of this.near(x, z, SOON)) {
      const key = i + ACROSS * j;
      if (this.regions.has(key) || this.asked.has(key)) continue;
      this.asked.add(key);
      this.maker()?.postMessage({ core: this.core, seed: this.seed, i, j, moon: this.moon });
    }
    const keep = new Set(this.near(x, z, GONE).map(([i, j]) => i + ACROSS * j));
    for (const [key, region] of this.regions) if (!keep.has(key)) {
      this.regions.delete(key);
      this.changed(region, true);
    }
  }
  maker() {
    if (this.worker === undefined) {
      try {
        this.worker = new Worker(new URL("./mapmaker.js", import.meta.url), { type: "module" });
        this.worker.onmessage = e => this.add(e.data);
        this.worker.onerror = () => { this.worker = null; }; // then regions are made when they're needed
      } catch { this.worker = null; }
    }
    return this.worker;
  }
  close() { this.worker?.terminate(); this.worker = null; }

  // ---------- Blocks ----------
  index(x, y, z) { return x + this.w * (z + this.d * y); }
  inside(x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < this.w && y < H && z < this.d; }
  get(x, y, z) {
    if (y < 0 || y >= H) return 0;
    const r = this.region(x, z);
    return r ? r.cells[x - r.x0 + REGION * (z - r.z0 + REGION * y)] : 0;
  }
  // The sides and floor of the world, and land that isn't ready yet, act as invisible walls.
  solid(x, y, z) {
    if (y >= H) return x < 0 || z < 0 || x >= this.w || z >= this.d;
    if (y < 0 || !this.region(x, z)) return true;
    const block = this.get(x, y, z);
    return block !== 0 && block !== WATER && block !== LAVA && !BLOCKS[block].thin;
  }
  put(x, y, z, block) {
    const r = y >= 0 && y < H && this.region(x, z);
    if (r) r.cells[x - r.x0 + REGION * (z - r.z0 + REGION * y)] = block;
  }
  set(x, y, z, block, dry = false) {
    // Water flows into a gap that opens right next to it.
    if (!dry && block === 0 && [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]].some(([a, b, c]) => this.get(x + a, y + b, z + c) === WATER)) block = WATER;
    this.put(x, y, z, block);
    if (block === 0 || block === WATER) this.turned.delete(this.index(x, y, z));
    if (!BLOCKS[block]?.sign) this.words.delete(this.index(x, y, z));
    this.edits.set(this.index(x, y, z), block);
    this.piled.delete(this.index(x, y, z));
  }
  // Lowest standing height at a column that is above every block in it.
  surface(x, z) {
    let y = H;
    while (y > 0 && !this.get(x, y - 1, z)) y--;
    return y;
  }
  addBush(x, z) { return Region.prototype.addBush.call(this, x, z); }

  // The prehistoric land at a place, or null.
  landAt(x, z) {
    x = Math.floor(x);
    z = Math.floor(z);
    const r = this.region(x, z);
    return r?.zone ? LANDS[r.zone[x - r.x0 + REGION * (z - r.z0)] - 1] ?? null : null;
  }

  // Step cell by cell along a ray to the first block. `normal` points out of the face that was hit.
  // `past` looks past things you can walk through, such as plants.
  raycast(origin, dir, reach, past = false) {
    const cell = origin.map(Math.floor), step = dir.map(Math.sign);
    const delta = dir.map(d => (d ? Math.abs(1 / d) : Infinity));
    const next = dir.map((d, i) => (d > 0 ? (cell[i] + 1 - origin[i]) * delta[i] : d < 0 ? (origin[i] - cell[i]) * delta[i] : Infinity));
    const normal = [0, 0, 0];
    for (;;) {
      const block = this.get(...cell);
      if (block && block !== WATER && block !== LAVA && !(past && BLOCKS[block].thin)) return { cell, normal, block };
      const a = next[0] < next[1] ? (next[0] < next[2] ? 0 : 2) : (next[1] < next[2] ? 1 : 2);
      if (next[a] > reach) return null;
      cell[a] += step[a];
      next[a] += delta[a];
      normal.fill(0);
      normal[a] = -step[a];
    }
  }

  // Returns false when the browser refuses storage, e.g. in some private windows.
  save(player, progress, vehicles) {
    if (!this.key) return true;
    try {
      localStorage.setItem(this.key, JSON.stringify({ gen: 5, core: this.core, seed: this.seed, player, progress, vehicles, parked: [...this.parked], armed: [...this.armed], edits: [...this.edits], words: [...this.words], bags: [...this.bags], built: [...this.built], builtLater: [...this.builtLater], builtNow: [...this.builtNow], piled: [...this.piled], courts: this.courts, camps: this.camps, turned: [...this.turned] }));
      return true;
    } catch { return false; }
  }

  static erase(key) { try { localStorage.removeItem(key); } catch { /* nothing stored */ } }
}
