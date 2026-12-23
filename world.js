// The block world: block types, terrain generation, saving, and ray casting.
// Nothing in here knows about graphics.

export const W = 96, H = 40, D = 96; // world size in blocks (x, y, z)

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
];
const GRASS = 1, DIRT = 2, STONE = 3, SAND = 4, WOOD = 5, LEAVES = 6, BEDROCK = 9;
const SAVE_KEY = "jcraft-world-v1";

function hash(x, z, seed) {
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
  constructor() {
    let save = null;
    try { save = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { /* unreadable save: start fresh */ }
    this.seed = Number.isInteger(save?.seed) ? save.seed : Math.floor(Math.random() * 1e9);
    this.player = Array.isArray(save?.player) && save.player.length === 5 && save.player.every(Number.isFinite) ? save.player : null;
    this.edits = new Map(); // cell index -> block, only for cells the player changed
    this.cells = new Uint8Array(W * H * D);
    this.generate();
    if (Array.isArray(save?.edits)) {
      for (const [i, block] of save.edits) {
        if (i >= 0 && i < this.cells.length && (block === 0 || BLOCKS[block])) {
          this.cells[i] = block;
          this.edits.set(i, block);
        }
      }
    }
  }

  index(x, y, z) { return x + W * (z + D * y); }
  inside(x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < W && y < H && z < D; }
  get(x, y, z) { return this.inside(x, y, z) ? this.cells[this.index(x, y, z)] : 0; }

  // The sides and floor of the world act as invisible walls.
  solid(x, y, z) {
    if (y >= H) return x < 0 || z < 0 || x >= W || z >= D;
    return !this.inside(x, y, z) || this.cells[this.index(x, y, z)] !== 0;
  }

  set(x, y, z, block) {
    const i = this.index(x, y, z);
    this.cells[i] = block;
    this.edits.set(i, block);
  }

  height(x, z) {
    const s = this.seed;
    return Math.floor(7 + noise(x / 28, z / 28, s) * 14 + noise(x / 11, z / 11, s + 1) * 4);
  }

  generate() {
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      const h = this.height(x, z), sandy = h <= 12;
      for (let y = 0; y <= h; y++) {
        const block = y === 0 ? BEDROCK : y < h - 3 ? STONE : sandy ? SAND : y < h ? DIRT : GRASS;
        this.cells[this.index(x, y, z)] = block;
      }
    }
    for (let x = 3; x < W - 3; x++) for (let z = 3; z < D - 3; z++) {
      const h = this.height(x, z);
      const nearStart = Math.abs(x - W / 2) < 4 && Math.abs(z - D / 2) < 4;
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
      if (block) return { cell, normal, block };
      const a = next[0] < next[1] ? (next[0] < next[2] ? 0 : 2) : (next[1] < next[2] ? 1 : 2);
      if (next[a] > reach) return null;
      cell[a] += step[a];
      next[a] += delta[a];
      normal.fill(0);
      normal[a] = -step[a];
    }
  }

  // Returns false when the browser refuses storage, e.g. in some private windows.
  save(player) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ seed: this.seed, player, edits: [...this.edits] }));
      return true;
    } catch { return false; }
  }

  static erase() { try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing stored */ } }
}
