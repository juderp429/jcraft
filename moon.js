// The Moon of Story mode: grey land with craters, and Doomzolt's secret facility.
// It's a map of its own, saved beside the world it belongs to, so nothing here changes the land of any world.

import { named, BEDROCK, LAMP, PURPLE, BLACK_ROCK, LEVER, GATE, LAVA } from "./blocks.js";

const MOON_ROCK = named("Moon rock"), BASALT = named("Basalt"), ORE = named("Moonstone ore"), SUN_BLOCKER = named("Sun Blocker"), PLANKS = 7;
export const MOONSTONE_ORE = ORE;
const CX = 4000, CZ = 4000; // where the rocket lands: the middle of the map
export const LANDING = [CX, 20, CZ], FLOOR = 20; // the ground is flat here, and in the facility
const Z0 = CZ - 110, HALF = 8, TALL = 7; // the facility's front wall, half its width, and how high its rooms are

// ---------- The facility ----------
// It runs north (towards -z) from its door: three rooms with a gate each, two bridges, and Doomzolt's hall.
const room = n => ({ south: Z0 - 32 * n, north: Z0 - 32 * n - 19 }); // the walls at each end of room n
const HALL = { south: Z0 - 89, north: Z0 - 122, half: 16, tall: 15 };
export const FACILITY = {
  bounds: [CX - 18, HALL.north - 1, CX + 18, Z0 + 1], // x0, z0, x1, z1: normal gravity in here, and the walls can't be mined
  door: [CX + 0.5, Z0 + 3.5],
  rooms: [0, 1, 2].map(n => {
    const { south, north } = room(n), gate = [-1, 0, 1].flatMap(a => [0, 1, 2, 3].map(up => [CX + a, FLOOR + up, north]));
    return { gate, inside: [CX - HALF + 1, north + 1, CX + HALF - 1, south - 1], boss: [CX + 0.5, FLOOR + 0.01, north + 5.5], middle: [CX + 0.5, FLOOR + 0.01, (south + north) / 2] };
  }),
  hall: [CX - HALL.half + 1, HALL.north + 1, CX + HALL.half - 1, HALL.south - 1],
  core: [CX, FLOOR, HALL.north + 5],
  throne: [CX + 0.5, FLOOR + 0.01, HALL.north + 14.5],
};
// The levers of each room: [x, y, z]. Room 3's must be set like CODE, from left to right as you walk in.
const PILLARS = [[CX - 5, room(1).south - 6, 2], [CX + 4, room(1).south - 10, 3], [CX - 2, room(1).south - 15, 4]]; // x, z, how high
FACILITY.rooms[0].levers = [[CX - 6, FLOOR, room(0).south - 12], [CX + 6, FLOOR, room(0).south - 6]];
FACILITY.rooms[1].levers = PILLARS.map(([x, z, high]) => [x, FLOOR + high, z]);
FACILITY.rooms[2].levers = [-6, -2, 2, 6].map(a => [CX + a, FLOOR, room(2).north + 4]);
export const CODE = [true, false, true, true];
const SIGNS = [
  { x: CX + 0.5, y: FLOOR + 5.4, z: Z0 + 1, text: "KEEP OUT", color: "#b040f0" },
  { x: CX + 0.5, y: FLOOR + 5.4, z: room(2).south, text: "ON  OFF  ON  ON", color: "#b040f0" },
];

// Calls put(x, y, z, block) for every block of the facility.
function facility(put) {
  const box = (x0, y0, z0, x1, y1, z1, block) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, block); };
  // A stretch of building from z1 (north) to z0 (south): walls, a floor and a roof, hollow inside.
  const shell = (z1, z0, half = HALF, tall = TALL) => {
    box(CX - half, FLOOR - 1, z1, CX + half, FLOOR + tall, z0, BLACK_ROCK);
    box(CX - half + 1, FLOOR, z1 + 1, CX + half - 1, FLOOR + tall - 1, z0, 0);
    for (let z = z1; z <= z0; z++) if ((z - Z0) % 6 === 0) for (const a of [-half, half]) { put(CX + a, FLOOR + 3, z, LAMP); put(CX + a, FLOOR + tall, z, PURPLE); }
  };
  const wall = (z, door, half = HALF, tall = TALL) => {
    box(CX - half, FLOOR, z, CX + half, FLOOR + tall - 1, z, BLACK_ROCK);
    box(CX - 2, FLOOR, z, CX + 2, FLOOR + 4, z, PURPLE); // a purple frame
    box(CX - 1, FLOOR, z, CX + 1, FLOOR + 3, z, door);
  };
  shell(HALL.south, Z0);
  wall(Z0, 0);
  for (const a of [-3, 3]) { box(CX + a, FLOOR, Z0 + 1, CX + a, FLOOR + 5, Z0 + 2, BLACK_ROCK); put(CX + a, FLOOR + 6, Z0 + 1, LAMP); } // gateposts outside
  for (const n of [0, 1, 2]) {
    const { south, north } = room(n);
    if (n) wall(south, 0);
    wall(north, GATE);
  }
  // Room 1: the levers hide behind two pillars.
  for (const [x, , z] of FACILITY.rooms[0].levers) {
    const side = Math.sign(x - CX);
    box(x - side, FLOOR, z - 1, x - side, FLOOR + TALL - 1, z + 1, BLACK_ROCK);
    put(x - side, FLOOR + 3, z, PURPLE);
  }
  // Room 2: three stairs of rock, each higher than the last, with a lever on top.
  for (const [x, z, high] of PILLARS) for (let k = 0; k < high; k++) box(x + k, FLOOR, z, x + k, FLOOR + high - 1 - k, z, k ? BASALT : PURPLE);
  // The two bridges over the pits. The second is broken: jump, or put blocks in the gaps.
  for (const n of [0, 1]) {
    const from = room(n).north - 1, to = room(n + 1).south + 1;
    box(CX - HALF + 1, FLOOR - 8, to, CX + HALF - 1, FLOOR - 1, from, 0);
    box(CX - HALF + 1, FLOOR - 9, to, CX + HALF - 1, FLOOR - 9, from, BLACK_ROCK);
    for (let z = to; z <= from; z++) if ((z - Z0) % 4 === 0) for (const a of [-5, 5]) put(CX + a, FLOOR - 9, z, LAVA); // a red glow far below
    for (let z = to; z <= from; z++) if (!n || ![3, 4, 5, 8, 9].includes(from - z)) box(CX - 1, FLOOR - 1, z, CX + 1, FLOOR - 1, z, n ? PLANKS : BASALT);
    for (let k = 0; k < 8; k++) box(CX - HALF + 1, FLOOR - 8, from - k, CX - HALF + 2, FLOOR - 8 + (7 - k), from - k, BASALT); // steps back up, along the west wall
  }
  // Doomzolt's hall, with the Sun Blocker at the far end.
  shell(HALL.north, HALL.south - 1, HALL.half, HALL.tall);
  box(CX - HALL.half, FLOOR, HALL.south, CX + HALL.half, FLOOR + HALL.tall - 1, HALL.south, BLACK_ROCK);
  box(CX - 2, FLOOR, HALL.south, CX + 2, FLOOR + 4, HALL.south, PURPLE);
  box(CX - 1, FLOOR, HALL.south, CX + 1, FLOOR + 3, HALL.south, 0);
  for (const a of [-10, 10]) for (const z of [HALL.north + 8, HALL.north + 16, HALL.north + 24]) { box(CX + a, FLOOR, z, CX + a, FLOOR + HALL.tall - 1, z, PURPLE); put(CX + a, FLOOR + 4, z, LAMP); put(CX + a, FLOOR + 9, z, LAMP); }
  box(CX - 3, FLOOR - 1, HALL.north + 2, CX + 3, FLOOR - 1, HALL.north + 8, PURPLE);
  put(...FACILITY.core, SUN_BLOCKER);
  box(CX - 1, FLOOR + HALL.tall, HALL.north + 4, CX + 1, FLOOR + HALL.tall, HALL.north + 6, 0); // its beam goes out through the roof
  for (const room of FACILITY.rooms) for (const lever of room.levers) put(...lever, LEVER);
}

// ---------- The land ----------
const hash = (x, z, seed) => {
  let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const noise = (x, z, seed) => {
  const x0 = Math.floor(x), z0 = Math.floor(z), ease = t => t * t * (3 - 2 * t), fx = ease(x - x0), fz = ease(z - z0);
  const a = hash(x0, z0, seed), b = hash(x0 + 1, z0, seed), c = hash(x0, z0 + 1, seed), d = hash(x0 + 1, z0 + 1, seed);
  return (a + (b - a) * fx) * (1 - fz) + (c + (d - c) * fx) * fz;
};
const GRID = 44; // one crater, at most, in each square this wide
function height(x, z, seed) {
  let h = 15 + noise(x / 46, z / 46, seed) * 9 + noise(x / 13, z / 13, seed + 1) * 2.5;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const i = Math.floor(x / GRID) + a, j = Math.floor(z / GRID) + b;
    if (hash(i, j, seed + 7) < 0.3) continue;
    const r = 5 + hash(i, j, seed + 8) * 11, far = Math.hypot(x - (i + 0.2 + hash(i, j, seed + 9) * 0.6) * GRID, z - (j + 0.2 + hash(i, j, seed + 10) * 0.6) * GRID) / r;
    if (far < 1) h -= (1 - far * far) * r * 0.45; // the bowl
    else if (far < 1.35) h += (1.35 - far) * 4;   // and its rim
  }
  // Flat where the rocket lands, and all around the facility.
  const [x0, z0, x1, z1] = FACILITY.bounds, out = Math.max(x0 - x, x - x1, z0 - z, z - z1, 0), land = Math.hypot(x - CX, z - CZ);
  const flat = Math.max(1 - Math.max(0, out - 3) / 10, 1 - Math.max(0, land - 7) / 10, 0);
  return Math.round(Math.max(3, h) * (1 - flat) + FLOOR * flat);
}

// One region of the Moon: what makeRegion in world.js gives, for region i, j. size: how wide a region is. high: how tall the world is.
export function moonRegion({ seed, i, j }, size, high) {
  const x0 = i * size, z0 = j * size, cells = new Uint16Array(size * high * size);
  const put = (x, y, z, block) => { if (x >= x0 && z >= z0 && x < x0 + size && z < z0 + size && y >= 0 && y < high) cells[x - x0 + size * (z - z0 + size * y)] = block; };
  for (let z = z0; z < z0 + size; z++) for (let x = x0; x < x0 + size; x++) {
    const top = height(x, z, seed), dark = noise(x / 30, z / 30, seed + 20) > 0.62;
    for (let y = 0; y < top; y++) put(x, y, z, y === 0 ? BEDROCK : y < top - 1 && y > top - 9 && hash(x >> 1, z >> 1, seed + 30 + (y >> 1)) < 0.03 ? ORE : dark && y > top - 3 ? BASALT : MOON_ROCK);
    if (hash(x, z, seed + 40) < 0.0016) put(x, top - 1, z, ORE); // a little lies right on top
  }
  const [a0, b0, a1, b1] = FACILITY.bounds, here = a1 >= x0 && a0 < x0 + size && b1 >= z0 && b0 < z0 + size;
  if (here) facility(put);
  return { i, j, x0, z0, cells, settlements: [], signs: here ? SIGNS.filter(s => s.x >= x0 && s.x < x0 + size && s.z >= z0 && s.z < z0 + size) : [], screens: [], anchors: [], lakes: [], secrets: [], schools: [] };
}
export const inFacility = (x, z) => x >= FACILITY.bounds[0] && x <= FACILITY.bounds[2] + 1 && z >= FACILITY.bounds[1] && z <= FACILITY.bounds[3] + 1;
