// The block world: block types, terrain generation, saving, and ray casting.
// Nothing in here knows about graphics.

import { planSettlements, buildSettlement } from "./settlements.js";

export const H = 48;        // world height in blocks; width and depth are world.w and world.d
export const WATER_TOP = 14; // the sea fills everything below here, up to and including this layer

// tiles: [top, side, bottom] picture numbers in the texture sheet (see textures.js)
export const BLOCKS = [
  null, // 0 is air
  { name: "Grass", tiles: [0, 1, 2] },
  { name: "Dirt", tiles: [2, 2, 2] },
  { name: "Stone", tiles: [3, 3, 3] },
  { name: "Sand", tiles: [4, 4, 4] },
  { name: "Wood", tiles: [6, 5, 6] },
  { name: "Leaves", tiles: [7, 7, 7] },
  { name: "Planks", tiles: [8, 8, 8] },
  { name: "Brick", tiles: [9, 9, 9] },
  { name: "Bedrock", tiles: [10, 10, 10], unbreakable: true },
  // Add new blocks at the end: saved worlds store these numbers.
  { name: "Coal ore", tiles: [11, 11, 11] },
  { name: "Iron ore", tiles: [12, 12, 12] },
  { name: "Berry bush", tiles: [13, 13, 13] },
  { name: "Water", tiles: [21, 21, 21] },
  { name: "Snow", tiles: [14, 14, 14] },
  { name: "Glass", tiles: [16, 16, 16] },
  { name: "Lamp", tiles: [17, 17, 17] },
  { name: "Concrete", tiles: [18, 18, 18] },
  { name: "Road", tiles: [19, 19, 19] },
  { name: "Chest", tiles: [8, 20, 8] },
  { name: "Lava", tiles: [15, 15, 15] },
];
export const GRASS = 1, DIRT = 2, STONE = 3, SAND = 4, WOOD = 5, LEAVES = 6, PLANKS = 7, BRICK = 8, BEDROCK = 9,
  COAL_ORE = 10, IRON_ORE = 11, BUSH = 12, WATER = 13, SNOW = 14, GLASS = 15, LAMP = 16, CONCRETE = 17, ROAD = 18, CHEST = 19, LAVA = 20;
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
    // Worlds saved before cities existed keep their old, smaller map, so nothing the player built moves.
    if (save && !save.gen && !save.edits?.length) save = null;
    this.gen = save ? save.gen ?? 1 : 2;
    this.w = this.d = this.gen === 1 ? 96 : 192;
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
    return block !== 0 && block !== WATER && block !== LAVA;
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
      const above = h - WATER_TOP;
      if (above > -1 && above < 2.5) h = WATER_TOP + 1;
      else if (above >= 2.5 && above < 4) h = WATER_TOP + 1 + (above - 2.5) * 2;
      return { h, biome };
    };
    for (const s of this.settlements) if (!s.city) {
      const here = terrain(s.x, s.z);
      s.biome = here.biome === "ocean" ? "plains" : here.biome; // a village at sea gets its own island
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
      const top = h <= WATER_TOP + 1 || biome === "desert" ? SAND : biome === "snow" ? SNOW : GRASS;
      const under = top === SAND ? SAND : DIRT;
      for (let y = 0; y <= h; y++) this.put(x, y, z, y === 0 ? BEDROCK : y < h - 3 ? this.ore(x, y, z) : y < h ? under : top);
      for (let y = h + 1; y <= WATER_TOP; y++) this.put(x, y, z, WATER);
      this.ground[x + w * z] = h;
      this.heights[x + w * z] = room > 3 ? h : 0;
    }

    for (const s of this.settlements) buildSettlement(this, s);
    this.addLavaLakes();
    this.addSecretPassages();
    for (let x = 3; x < w - 3; x++) for (let z = 3; z < d - 3; z++) {
      const h = this.heights[x + w * z];
      if (!h || (Math.abs(x - half) < 9 && Math.abs(z - half) < 9)) continue;
      const ground = this.get(x, h, z), chance = hash(x, z, seed + 2);
      if ((ground === GRASS && chance < 0.012) || (ground === SNOW && chance < 0.007)) this.tree(x, h + 1, z);
      else if (ground === SAND && h === WATER_TOP + 1 && chance < 0.015) this.palm(x, h + 1, z);
      else if (ground === GRASS && hash(x, z, seed + 4) < 0.01) this.addBush(x, z);
    }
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

  tree(x, y, z) {
    const trunk = 4 + Math.floor(hash(x, z, this.seed + 3) * 2);
    for (let dy = trunk - 2; dy <= trunk + 1; dy++) {
      const r = dy < trunk ? 2 : 1;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && (r === 2 || dy > trunk)) continue;
        if (!this.get(x + dx, y + dy, z + dz)) this.cells[this.index(x + dx, y + dy, z + dz)] = LEAVES;
      }
    }
    for (let dy = 0; dy < trunk; dy++) this.cells[this.index(x, y + dy, z)] = WOOD;
  }

  // Lowest standing height at a column that is above every block in it.
  surface(x, z) {
    let y = H;
    while (y > 0 && !this.get(x, y - 1, z)) y--;
    return y;
  }

  // Step cell by cell along a ray to the first block. `normal` points out of the face that was hit.
  raycast(origin, dir, reach) {
    const cell = origin.map(Math.floor), step = dir.map(Math.sign);
    const delta = dir.map(d => (d ? Math.abs(1 / d) : Infinity));
    const next = dir.map((d, i) => (d > 0 ? (cell[i] + 1 - origin[i]) * delta[i] : d < 0 ? (origin[i] - cell[i]) * delta[i] : Infinity));
    const normal = [0, 0, 0];
    for (;;) {
      const block = this.get(...cell);
      if (block && block !== WATER && block !== LAVA) return { cell, normal, block };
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
