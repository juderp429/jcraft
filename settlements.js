// Plans and builds the cities and villages.

import { hash, GRASS, SAND, WOOD, PLANKS, BRICK, STONE, DIRT, BUSH, WATER, SNOW, GLASS, LAMP, CONCRETE, ROAD, CHEST } from "./world.js";

const PITCH = 13, LOTS = 4;            // a city is 4x4 lots, each 10 wide with a 3 wide road beside it
const CITY_HALF = (PITCH * LOTS + 3) >> 1, VILLAGE_HALF = 17;
const STOREY = 4;

// One city in each corner of the map, with kinds shuffled by seed, and a village between each pair.
export function planSettlements({ w, seed }) {
  const kinds = ["plains", "snow", "desert", "ocean"];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(hash(i, 1, seed + 50) * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  const levels = { plains: 17, snow: 19, desert: 17, ocean: 4 };
  const nudge = (i, size) => Math.round((hash(i, 2, seed + 51) - 0.5) * 2 * size);
  const near = 42, far = w - 42, mid = w / 2;
  const cities = [[near, near], [far, near], [near, far], [far, far]].map(([x, z], i) => (
    { city: true, biome: kinds[i], level: levels[kinds[i]], half: CITY_HALF, x: x + nudge(i, 5), z: z + nudge(i + 4, 5) }));
  const villages = [[mid, 28], [mid, w - 28], [28, mid], [w - 28, mid]].map(([x, z], i) => (
    { city: false, half: VILLAGE_HALF, x: x + nudge(i + 8, 2), z: z + nudge(i + 12, 4) }));
  return [...cities, ...villages];
}

export function buildSettlement(world, place) {
  place.cellars = []; // where a secret passage could start: [x, z], heading towards +x
  let n = 0;
  const rand = () => hash(place.x + n++, place.z, world.seed + 60);
  if (place.city) buildCity(world, place, rand);
  else buildVillage(world, place, rand);
}

function fill(world, x0, y0, z0, x1, y1, z1, block) {
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) world.put(x, y, z, block);
}

function lampPost(world, x, y, z, pole) {
  fill(world, x, y, z, x, y + 2, z, pole);
  world.put(x, y + 3, z, LAMP);
}

// ---------- Cities ----------
function buildCity(world, { x, z, level, biome, cellars }, rand) {
  const x0 = x - CITY_HALF, z0 = z - CITY_HALF, size = PITCH * LOTS + 3, sea = biome === "ocean";
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++)
    world.put(x0 + i, level, z0 + j, i % PITCH < 3 || j % PITCH < 3 ? ROAD : CONCRETE);

  const tallest = Math.floor(rand() * 4); // which of the four middle lots gets the tower
  for (let i = 0; i < LOTS; i++) for (let j = 0; j < LOTS; j++) {
    const lx = x0 + i * PITCH + 3, lz = z0 + j * PITCH + 3; // lots are 10x10 from here
    lampPost(world, lx, level + 1, lz, CONCRETE);
    const middle = (i === 1 || i === 2) && (j === 1 || j === 2), tower = middle && (i - 1) * 2 + j - 1 === tallest;
    if (!tower && rand() < 0.16) buildPark(world, lx, level, lz, biome);
    else {
      const storeys = tower ? 5 : sea ? 1 + Math.floor(rand() * 2) : (middle ? 2 : 1) + Math.floor(rand() * 3);
      const wall = biome === "desert" ? (rand() < 0.6 ? SAND : BRICK) : sea ? CONCRETE : rand() < 0.35 ? BRICK : CONCRETE;
      buildTower(world, lx + 1, level, lz + 1, { storeys, wall, roof: biome === "snow" ? SNOW : CONCRETE, glassy: sea || tower, rand });
      if (!sea) cellars.push([lx + 3, lz + 5]);
    }
  }
}

function buildPark(world, x, y, z, biome) {
  const ground = { plains: GRASS, snow: SNOW, desert: SAND, ocean: SAND }[biome];
  fill(world, x + 1, y, z + 1, x + 8, y, z + 8, ground);
  if (biome === "ocean") { // a glowing garden on the sea floor
    for (const [a, b, tall] of [[2, 3, 4], [6, 2, 6], [4, 6, 3], [7, 7, 5]]) lampPostTall(world, x + a, y + 1, z + b, tall);
  } else if (biome === "desert") {
    fill(world, x + 3, y, z + 3, x + 6, y, z + 6, WATER);
  } else {
    world.tree(x + 5, y + 1, z + 5);
    if (biome === "plains") for (const [a, b] of [[2, 7], [7, 2], [8, 8]]) world.put(x + a, y + 1, z + b, BUSH);
  }
}
function lampPostTall(world, x, y, z, tall) {
  fill(world, x, y, z, x, y + tall - 1, z, GLASS);
  world.put(x, y + tall, z, LAMP);
}

// An 8x8 building with a door, windows, and stairs all the way up. The inside is filled with air, so it stays dry under water.
function buildTower(world, x, y, z, { storeys, wall, roof, glassy, rand }) {
  const top = y + storeys * STOREY;
  fill(world, x, y, z, x + 7, top, z + 7, wall);
  const chestOn = rand() < 0.6 ? Math.floor(rand() * storeys) : -1;
  for (let s = 0; s < storeys; s++) {
    const f = y + s * STOREY;                     // the floor; the rooms are the three layers above it
    fill(world, x + 1, f, z + 1, x + 6, f, z + 6, s ? PLANKS : CONCRETE);
    fill(world, x + 1, f + 1, z + 1, x + 6, f + 3, z + 6, 0);
    for (let i = 1; i <= 6; i++) {
      if (!glassy && (i === 3 || i === 4)) continue; // a pillar between the windows
      for (let h = glassy ? 1 : 2; h <= 3; h++) for (const [a, b] of [[i, 0], [i, 7], [0, i], [7, i]]) world.put(x + a, f + h, z + b, GLASS);
    }
    world.put(x + 3, f + STOREY, z + 3, LAMP); // a ceiling light, flush with the floor above
  }
  fill(world, x, top, z, x + 7, top, z + 7, roof);
  world.put(x + 3, top, z + 3, LAMP);
  for (let i = 0; i <= 7; i++) for (const [a, b] of [[i, 0], [i, 7], [0, i], [7, i]]) if ((a + b) % 2 === 0) world.put(x + a, top + 1, z + b, wall);
  for (let s = 0; s < storeys; s++) { // stairs last, because they cut through floors and the roof; sides alternate
    const f = y + s * STOREY, row = z + (s % 2 ? 6 : 1);
    if (s) world.put(x + 3, f, z + 3, LAMP);
    fill(world, x + 1, f + STOREY, row, x + 3, f + STOREY, row, 0);
    for (let i = 0; i < 3; i++) fill(world, x + 1 + i, f + 1, row, x + 1 + i, f + 1 + i, row, PLANKS);
    if (s === chestOn) world.put(x + 6, f + 1, z + 3, CHEST);
  }
  // Doors on two sides, facing the roads.
  fill(world, x + 5, y + 1, z, x + 5, y + 2, z, 0);
  fill(world, x, y + 1, z + 4, x, y + 2, z + 4, 0);
  world.put(x + 5, y + 3, z, LAMP);
  world.put(x, y + 3, z + 4, LAMP);
}

// ---------- Villages ----------
function buildVillage(world, { x, z, level, biome, cellars }, rand) {
  const path = biome === "desert" ? STONE : DIRT;
  fill(world, x - 16, level, z - 1, x + 16, level, z + 1, path);
  fill(world, x - 1, level, z - 16, x + 1, level, z + 16, path);

  // A well in the middle
  fill(world, x - 2, level, z - 2, x + 2, level + 1, z + 2, STONE);
  fill(world, x - 1, level + 1, z - 1, x + 1, level + 1, z + 1, WATER);
  for (const a of [-2, 2]) for (const b of [-2, 2]) fill(world, x + a, level + 2, z + b, x + a, level + 3, z + b, WOOD);
  fill(world, x - 2, level + 4, z - 2, x + 2, level + 4, z + 2, PLANKS);
  world.put(x, level + 4, z, LAMP);

  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    buildHouse(world, x + (sx < 0 ? -10 : 4), level, z + (sz < 0 ? -9 : 4), sz, biome, rand);
    cellars.push([x + (sx < 0 ? -8 : 6), z + (sz < 0 ? -7 : 6)]);
    lampPost(world, x + sx * 2, level + 1, z + sz * 12, WOOD);
    if (sx > 0 && biome !== "desert") { // a berry garden
      fill(world, x + sx * 12, level, z + sz * 5, x + sx * 12 + 2, level, z + sz * 5, GRASS);
      for (const a of [0, 2]) world.put(x + sx * 12 + a, level + 1, z + sz * 5, BUSH);
    }
  }
}

// A 7x6 house with a pitched roof. `side` says which way the village path is.
function buildHouse(world, x, y, z, side, biome, rand) {
  const wall = biome === "desert" ? SAND : PLANKS, roof = biome === "snow" ? SNOW : BRICK;
  fill(world, x, y, z, x + 6, y + 3, z + 5, wall);
  fill(world, x + 1, y, z + 1, x + 5, y, z + 4, PLANKS);
  fill(world, x + 1, y + 1, z + 1, x + 5, y + 3, z + 4, 0);
  for (const a of [0, 6]) for (const b of [0, 5]) fill(world, x + a, y + 1, z + b, x + a, y + 3, z + b, WOOD);
  for (const a of [0, 6]) fill(world, x + a, y + 2, z + 2, x + a, y + 2, z + 3, GLASS);
  const front = side < 0 ? z + 5 : z, back = side < 0 ? z : z + 5;
  for (const a of [2, 4]) world.put(x + a, y + 2, back, GLASS);
  fill(world, x + 3, y + 1, front, x + 3, y + 2, front, 0);
  if (biome === "desert") fill(world, x, y + 4, z, x + 6, y + 4, z + 5, SAND); // flat roof
  else for (let i = 0; i < 3; i++) {
    fill(world, x, y + 4 + i, z + i, x + 6, y + 4 + i, z + 5 - i, wall);
    for (const b of [z + i - 1, z + 6 - i]) fill(world, x - 1, y + 4 + i, b, x + 7, y + 4 + i, b, roof);
    if (i === 2) fill(world, x - 1, y + 7, z + 2, x + 7, y + 7, z + 3, roof);
  }
  world.put(x + 3, y + 4, z + 2, LAMP);
  if (rand() < 0.7) world.put(x + 1, y + 1, side < 0 ? z + 1 : z + 4, CHEST);
}
