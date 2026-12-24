// The insides of vehicles: small rooms you can walk around in and furnish.
// A room is a little block world of its own. The front of the vehicle is at z = 0.
import { BLOCKS, GLASS, LAMP, SNOW, CONCRETE, ROAD, RED, PLANKS, WATER, LAVA, BED, SOFA, TABLE, CHAIR, TV, COMPUTER, FRIDGE, SINK, OVEN, DRAWERS, PLANT, RUG, BOOKSHELF, PIANO, TOILET, FIRST_AID, SPIN_CHAIR, PHONE, BATHTUB, FLOOR_LAMP, COUNTER } from "./blocks.js";
import { World } from "./world.js";

const both = (w, block, ...zs) => zs.flatMap(z => [[1, 1, z, block], [w, 1, z, block]]);
const row = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
// size: width, length and height inside. things: what's in there to start with, as [x, y, z, block].
const CABINS = {
  car: { size: [3, 5, 2], wall: RED, floor: ROAD, things: both(3, SOFA, 5) },
  police: { size: [3, 5, 2], wall: SNOW, floor: ROAD, things: [...both(3, SOFA, 5), [1, 1, 3, PHONE]] },
  bus: { size: [4, 12, 3], wall: SNOW, floor: ROAD, things: both(4, SOFA, ...row(4, 10)) },
  truck: { size: [4, 9, 3], wall: SNOW, floor: PLANKS, things: [[1, 1, 9, DRAWERS]] },
  firetruck: { size: [4, 8, 3], wall: RED, floor: CONCRETE, things: [...both(4, SOFA, 4, 5), [1, 1, 8, FIRST_AID]] },
  ambulance: { size: [4, 7, 3], wall: SNOW, floor: CONCRETE, things: [[1, 1, 5, BED], [1, 1, 7, FIRST_AID], [4, 1, 4, CHAIR]] },
  rockettruck: { size: [4, 7, 3], wall: CONCRETE, floor: ROAD, things: both(4, SOFA, 4) },
  plane: { size: [4, 12, 3], wall: SNOW, floor: CONCRETE, things: [...both(4, SOFA, 4, 6, 8, 10), [1, 1, 12, SINK]] },
  bomber: { size: [4, 10, 3], wall: CONCRETE, floor: ROAD, things: both(4, SOFA, 5, 6) },
  helicopter: { size: [4, 6, 3], wall: SNOW, floor: ROAD, things: both(4, SOFA, 5) },
  gunship: { size: [4, 6, 3], wall: CONCRETE, floor: ROAD, things: both(4, SOFA, 5) },
  tank: { size: [3, 5, 2], wall: CONCRETE, floor: ROAD, things: both(3, CHAIR, 4) },
  robot: { size: [4, 4, 3], wall: CONCRETE, floor: ROAD, things: [[1, 1, 4, FLOOR_LAMP]] },
  submarine: { size: [5, 12, 3], wall: CONCRETE, floor: ROAD, things: [[1, 1, 7, BED], [1, 1, 9, BED], [5, 1, 5, COMPUTER], [5, 1, 8, TABLE], [5, 1, 9, CHAIR], [5, 1, 12, TOILET]] },
  battleship: { size: [7, 16, 4], wall: CONCRETE, floor: PLANKS, things: [...both(7, BED, 7, 9, 11), [1, 1, 4, COMPUTER], [7, 1, 4, COMPUTER], [4, 1, 9, TABLE], [4, 1, 10, CHAIR], [1, 1, 16, OVEN], [2, 1, 16, SINK], [3, 1, 16, FRIDGE], [7, 1, 14, FIRST_AID]] },
  cruise: { size: [11, 24, 4], wall: SNOW, floor: PLANKS, things: [...both(11, SOFA, 6, 7), ...both(11, PLANT, 4, 9), [6, 1, 8, TABLE], [5, 1, 8, CHAIR], [7, 1, 8, CHAIR], [6, 1, 12, RUG], [2, 1, 12, PIANO], [11, 1, 12, TV], [9, 1, 12, SOFA],
    ...both(11, BED, 15, 18, 21), ...both(11, DRAWERS, 16, 19, 22), [1, 1, 24, OVEN], [2, 1, 24, SINK], [3, 1, 24, FRIDGE], [4, 1, 24, COUNTER], [11, 1, 24, BATHTUB], [10, 1, 24, TOILET], [8, 1, 24, BOOKSHELF]] },
};
export const hasCabin = kind => !!CABINS[kind];

const W = 32, TALL = 8;
export class Cabin {
  constructor(v) {
    const { size: [w, l, h], wall, floor, things } = CABINS[v.kind], middle = Math.ceil(w / 2);
    this.v = v;
    this.w = this.d = W;
    this.size = [w, l, h];
    this.cells = new Uint16Array(W * W * TALL);
    const slit = v.kind === "tank";
    for (let x = 0; x <= w + 1; x++) for (let y = 0; y <= h + 1; y++) for (let z = 0; z <= l + 1; z++) {
      const side = x === 0 || x === w + 1, end = z === 0 || z === l + 1;
      if (!side && !end && y > 0 && y <= h) continue;
      const window = y > 1 && y <= Math.max(2, h - 1) && side !== end && (z === 0 || !slit && (side ? z % 4 !== 0 : x !== middle));
      this.cells[this.index(x, y, z)] = window ? GLASS : y === 0 ? floor : y > h ? (x === middle && z % 4 === 2 ? LAMP : wall) : wall;
    }
    this.fixed = new Set([...this.cells.keys()].filter(n => this.cells[n])); // the walls can't be broken
    this.seat = [middle, 1, 2];
    this.doors = [[middle, 1, l + 1], [middle, 2, l + 1]];
    this.put(...this.seat, SPIN_CHAIR);
    this.put(middle, 1, 1, COMPUTER);
    for (const cell of [this.seat, [middle, 1, 1]]) this.fixed.add(this.index(...cell));
    for (const cell of this.doors) this.put(...cell, PLANKS);
    for (const thing of things) this.put(...thing);
    // What the player has changed
    for (const [n, block] of Object.entries(v.cabin ?? {})) if (this.free(Number(n))) this.cells[n] = block;
    this.body = { pos: [middle + 0.5, 1.01, l + 0.4], vel: [0, 0, 0], half: 0.3, tall: 1.75, grounded: false };
    if (this.solid(middle, 1, l) || this.solid(middle, 2, l)) this.body.pos = this.clear() ?? this.body.pos;
  }
  index(x, y, z) { return x + W * (z + W * y); }
  inside(x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < W && y < TALL && z < W; }
  get(x, y, z) { return this.inside(x, y, z) ? this.cells[this.index(x, y, z)] : 0; }
  put(x, y, z, block) { this.cells[this.index(x, y, z)] = block; }
  solid(x, y, z) {
    const block = this.get(x, y, z);
    return block !== 0 && block !== WATER && block !== LAVA && !BLOCKS[block].thin;
  }
  // Is this one of the cells that the player may change?
  free(n) {
    const [w, l, h] = this.size, x = n % W, z = Math.floor(n / W) % W, y = Math.floor(n / W / W);
    return x > 0 && x <= w && z > 0 && z <= l && y > 0 && y <= h && !this.fixed.has(n);
  }
  can(cell) { return this.free(this.index(...cell)); }
  set(cell, block) {
    const n = this.index(...cell);
    if (!this.free(n)) return false;
    this.cells[n] = block;
    (this.v.cabin ??= {})[n] = block;
    if (this.v.words) delete this.v.words[n];
    return true;
  }
  isSeat(cell) { return cell.every((c, i) => c === this.seat[i]); }
  isDoor(cell) { return this.doors.some(d => cell.every((c, i) => c === d[i])); }
  clear() { // somewhere to stand, from the back to the front
    const [w, l] = this.size;
    for (let z = l; z > 0; z--) for (let x = 1; x <= w; x++) if (!this.solid(x, 1, z) && !this.solid(x, 2, z)) return [x + 0.5, 1.01, z + 0.5];
    return null;
  }
}
Cabin.prototype.raycast = World.prototype.raycast;
