// The block world: terrain generation, saving, and ray casting.
// Nothing in here knows about graphics.

import { BLOCKS, GRASS, DIRT, STONE, SAND, WOOD, LEAVES, BEDROCK, COAL_ORE, IRON_ORE, BUSH, WATER, SNOW, BRICK, LAMP, LAVA, BIRCH, PINE, CHERRY, MAPLE, ASPEN, RED_ROCK, BLACK_ROCK, MUD, BONE, EGG } from "./blocks.js";
import { planSettlements, buildSettlement } from "./settlements.js";

export const H = 48;        // world height in blocks; width and depth are world.w and world.d
export const WATER_TOP = 14; // the sea fills everything below here, up to and including this layer

// Which plants grow wild where.
const wild = home => BLOCKS.flatMap((b, i) => (b?.plant?.includes(home) ? [i] : []));
const WILD = { g: wild("g"), s: wild("s"), d: wild("d"), b: wild("b"), w: wild("w"), p: wild("p") };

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

const SAVE_KEYS = { creative: "jcraft-world-v1", survival: "jcraft-survival-v1" };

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

export class World {
  constructor(mode) {
    this.mode = mode;
    let save = null;
    try { save = JSON.parse(localStorage.getItem(SAVE_KEYS[mode])); } catch { /* unreadable save: start fresh */ }
    // A saved world keeps the map version it was made with, so nothing the player built moves.
    // 1: the first small map. 2: cities and villages. 3: also stores, malls, arcades, theaters and hospitals.
    // 4: wild plants, more kinds of tree, and the prehistoric lands around the outside.
    if (save && (save.gen ?? 1) < 4 && !save.edits?.length) save = null;
    this.gen = save ? save.gen ?? 1 : 4;
    this.signs = [];   // { x, y, z, text, color }: a sign on a wall facing -z, centred on x
    this.screens = []; // { x, y, z, w, h }: theater screens, also facing -z
    this.w = this.d = this.gen === 1 ? 96 : this.gen < 4 ? 192 : 192 + EDGE * 2;
    this.edge = this.gen < 4 ? 0 : EDGE;
    this.seed = Number.isInteger(save?.seed) ? save.seed : Math.floor(Math.random() * 1e9);
    this.player = Array.isArray(save?.player) && save.player.length === 5 && save.player.every(Number.isFinite) ? save.player : null;
    this.progress = save?.progress ?? null; // Survival health, materials and so on
    this.savedVehicles = save?.vehicles;
    this.edits = new Map(); // cell index -> block, only for cells the player changed
    this.cells = new Uint8Array(this.w * H * this.d);
    if (this.gen === 1) this.generateOld(); else this.generate();
    if (Array.isArray(save?.edits)) {
      for (const [i, block] of save.edits) {
        if (i >= 0 && i < this.cells.length && (block === 0 || BLOCKS[block])) {
          this.cells[i] = block;
          this.edits.set(i, block);
        }
      }
    }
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

  set(x, y, z, block) {
    // Water flows into a gap that opens right next to it.
    if (block === 0 && [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]].some(([a, b, c]) => this.get(x + a, y + b, z + c) === WATER)) block = WATER;
    const i = this.index(x, y, z);
    this.cells[i] = block;
    this.edits.set(i, block);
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
  generate() {
    const { w, d, seed } = this;
    this.settlements = planSettlements(this);
    const half = w / 2;
    this.heights = new Uint8Array(w * d); // ground height where things may grow or be dug, else 0
    this.ground = new Uint8Array(w * d);  // ground height everywhere
    const areas = [{ x: half, z: half, biome: "plains", pull: 8 }, ...this.settlements.filter(s => s.city).map(s => ({ ...s, pull: 0 }))];
    const LAND = { plains: [16, 7], snow: [18, 10], desert: [16, 5], ocean: [3, 4] }; // lowest ground, hill size
    this.zone = new Uint8Array(w * d); // which prehistoric land each column is in: its place in LANDS + 1, or 0
    this.anchors = [];
    if (this.edge) {
      const out = 128, sides = [[0, -out], [0, out], [-out, 0], [out, 0]];
      let side = Math.floor(hash(1, 1, seed + 320) * 4);
      for (const land of LANDS) {
        const city = this.settlements.find(s => s.city && s.biome === land.beside);
        const [a, b] = city ? [Math.sign(city.x - half) * out, Math.sign(city.z - half) * out] : sides[side++ % 4];
        LAND[land.name] = [land.low, land.hills];
        this.anchors.push({ x: half + a, z: half + b, biome: land.name, land });
        areas.push({ x: half + a, z: half + b, biome: land.name, pull: -16 });
      }
    }
    const volcano = this.anchors.find(a => a.biome === "Volcano Land");

    const terrain = (x, z) => {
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

    for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) {
      let { h, biome } = terrain(x, z), room = Infinity;
      for (const s of this.settlements) { // flatten the ground under towns
        const out = Math.max(Math.abs(x - s.x), Math.abs(z - s.z)) - s.half;
        room = Math.min(room, out);
        const t = Math.max(0, Math.min(1, out / 9)), ease = t * t * (3 - 2 * t);
        h = s.level + (h - s.level) * ease;
        if (out <= 2) biome = s.biome;
      }
      h = Math.round(h);
      const place = LANDS.findIndex(l => l.name === biome), land = LANDS[place], crater = biome === "Volcano Land" && Math.hypot(x - volcano.x, z - volcano.z) < 5;
      if (crater) h = 33;
      this.zone[x + w * z] = place + 1;
      const top = land?.top ? land.top : h <= WATER_TOP + 1 || biome === "desert" ? SAND : biome === "snow" ? SNOW : GRASS;
      const under = [SAND, RED_ROCK, BLACK_ROCK].includes(top) ? top : DIRT;
      for (let y = 0; y <= h; y++) this.put(x, y, z, y === 0 ? BEDROCK : y < h - 3 ? this.ore(x, y, z) : y < h ? under : top);
      for (let y = h + 1; y <= WATER_TOP; y++) this.put(x, y, z, WATER);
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
    for (let x = 3; x < w - 3; x++) for (let z = 3; z < d - 3; z++) {
      const h = this.heights[x + w * z];
      if (!h || (Math.abs(x - half) < 9 && Math.abs(z - half) < 9)) continue;
      const ground = this.get(x, h, z), chance = hash(x, z, seed + 2), land = LANDS[this.zone[x + w * z] - 1];
      if (land) {
        this.growAncient(land, x, h, z, chance);
        continue;
      }
      if ((ground === GRASS && chance < 0.012) || (ground === SNOW && chance < 0.007)) this.tree(x, h + 1, z, ground === SNOW ? "pine" : this.gen >= 4 ? this.woods(x, z) : "oak");
      else if (ground === SAND && h === WATER_TOP + 1 && chance < 0.015) this.palm(x, h + 1, z);
      else if (ground === GRASS && hash(x, z, seed + 4) < 0.01) this.addBush(x, z);
      else if (this.gen >= 4) this.addPlant(x, h, z, ground);
    }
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

  // The prehistoric land at a place, or null.
  landAt(x, z) { return this.zone && this.inside(Math.floor(x), 0, Math.floor(z)) ? LANDS[this.zone[Math.floor(x) + this.w * Math.floor(z)] - 1] ?? null : null; }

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
    try {
      localStorage.setItem(SAVE_KEYS[this.mode], JSON.stringify({ gen: this.gen, seed: this.seed, player, progress, vehicles, edits: [...this.edits] }));
      return true;
    } catch { return false; }
  }

  static erase(mode) { try { localStorage.removeItem(SAVE_KEYS[mode]); } catch { /* nothing stored */ } }
}
