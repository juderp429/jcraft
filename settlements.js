// Plans and builds the cities and villages.

import { hash, WATER_TOP } from "./world.js";
import { GRASS, SAND, WOOD, PLANKS, BRICK, STONE, DIRT, BUSH, WATER, SNOW, GLASS, LAMP, CONCRETE, ROAD, CHEST, ARCADE, FIRST_AID, COUNTER, SCREEN, RED, PURPLE,
  FRIDGE, OVEN, SINK, LANTERN, CHANDELIER, DRAWERS, BED, PHONE, TABLE, CHAIR, SOFA, TV, COMPUTER, BOOKSHELF, TOILET, PLANT,
  SPIN_CHAIR, TEDDY, TOY_CAR, BALL, TOY_BLOCKS, FLOWER, CACTUS, COOKING_POT, CLAY_POT, FLOOR_LAMP, RADIO, BATHTUB, CLOCK, WASHER, MICROWAVE, BIN,
  SALTINES, PUFFS, NACHOS, RIDGED, CORN, POTATO, PRETZELS, POPCORN, COOKIES, ROCKING_CHAIR, SHOWER, CONSOLE, MIRROR, BLOCKS, schoolThing, named } from "./blocks.js";

const PITCH = 13, LOTS = 4;            // a city is 4x4 lots, each 10 wide with a 3 wide road beside it
const CITY_HALF = (PITCH * LOTS + 3) >> 1, VILLAGE_HALF = 17;
const STOREY = 4;

// One city in each corner of the map, with kinds shuffled by seed, and a village between each pair.
// `edge` is how much wild land lies around the settled middle of the map.
export function planSettlements({ w: whole, seed, edge = 0 }) {
  const w = whole - edge * 2;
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
  return [...cities, ...villages].map(s => ({ ...s, x: s.x + edge, z: s.z + edge }));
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
  const special = world.gen >= 3 ? planSpecials(tallest, rand) : new Map();
  for (let i = 0; i < LOTS; i++) for (let j = 0; j < LOTS; j++) {
    const lx = x0 + i * PITCH + 3, lz = z0 + j * PITCH + 3; // lots are 10x10 from here
    lampPost(world, lx, level + 1, lz, CONCRETE);
    const middle = (i === 1 || i === 2) && (j === 1 || j === 2), tower = middle && (i - 1) * 2 + j - 1 === tallest;
    const kind = special.get(`${i},${j}`);
    if (kind) {
      SPECIALS[kind](world, lx + 1, level, lz + 1, { sea, roof: biome === "snow" ? SNOW : CONCRETE, rand });
      continue;
    }
    if (!tower && rand() < 0.16) buildPark(world, lx, level, lz, biome);
    else {
      const storeys = tower ? 5 : sea ? 1 + Math.floor(rand() * 2) : (middle ? 2 : 1) + Math.floor(rand() * 3);
      const wall = biome === "desert" ? (rand() < 0.6 ? SAND : BRICK) : sea ? CONCRETE : rand() < 0.35 ? BRICK : CONCRETE;
      buildTower(world, lx + 1, level, lz + 1, { storeys, wall, roof: biome === "snow" ? SNOW : CONCRETE, glassy: sea || tower, rand, furnish: world.gen >= 3 });
      if (!sea) cellars.push([lx + 3, lz + 5]);
    }
  }
  if (world.gen >= 3) planSchool(world, { x0, z0, level, sea, roof: biome === "snow" ? SNOW : CONCRETE }, tallest, special);
}

// ---------- Schools ----------
// Each city has a school, on two ordinary lots and the road between them. It was added later than the rest, so it is kept
// apart from the land in world.schools: World puts it in, but not where the player has already built something.
function planSchool(world, { x0, z0, level, sea, roof }, tallest, special) {
  let best = null;
  for (const i of [0, 2]) for (let j = 0; j < LOTS; j++) { // the middle road is where vehicles park
    const lots = [i, i + 1], isTower = lots.some(a => (a === 1 || a === 2) && (j === 1 || j === 2) && (a - 1) * 2 + j - 1 === tallest);
    const kinds = lots.map(a => special.get(`${a},${j}`)).filter(Boolean);
    if (isTower || kinds.includes("mall")) continue;
    const cost = kinds.length * 10 + kinds.filter(k => k === "hospital").length * 5 + hash(x0 + i, z0 + j, world.seed + 61);
    if (!best || cost < best.cost) best = { i, j, cost };
  }
  if (!best) return;
  const x = x0 + best.i * PITCH + 4, z = z0 + best.j * PITCH + 4, cells = new Map(), school = { x, y: level, z, wide: 21, deep: 8, cells, turned: [], boards: [], signs: [] };
  buildSchool({ signs: school.signs, put: (a, y, b, block, way) => {
    cells.set([a, y, b].join(), [a, y, b, block]);
    if (way) school.turned.push([a, y, b, way]);
    if (BLOCKS[block]?.sign) school.boards.push([a, y, b]);
  } }, x, level, z, { sea, roof });
  school.cells = [...cells.values()];
  world.schools.push(school);
  planShops(world, { x0, z0, level, sea, roof }, tallest, special, best);
}

// ---------- Barber shops and clothing shops ----------
// One of each in every city, on ordinary lots. Like the schools, they came later: see putSchool in world.js.
// used: the lots that are taken already, as "i,j". Returns the lot for a new shop.
function freeLot(world, { x0, z0 }, tallest, used, salt) {
  let best = null;
  for (let i = 0; i < LOTS; i++) for (let j = 0; j < LOTS; j++) {
    if (used.has(`${i},${j}`)) continue;
    if ((i === 1 || i === 2) && (j === 1 || j === 2) && (i - 1) * 2 + j - 1 === tallest) continue;
    const cost = hash(x0 + i, z0 + j, world.seed + salt) + (j === 2 ? 2 : 0); // buses park on the middle road
    if (!best || cost < best.cost) best = { i, j, cost };
  }
  if (best) used.add(`${best.i},${best.j}`);
  return best;
}
// An empty shop: the walls, a checkered floor, big windows and a door. Returns the shop and a way to put things in it.
function openShop(world, { x0, z0, level, sea, roof }, lot, { wall, text, color, ...kind }) {
  const x = x0 + lot.i * PITCH + 4, z = z0 + lot.j * PITCH + 4, cells = new Map(), shop = { ...kind, x, y: level, z, wide: 8, deep: 8, cells, turned: [], boards: [], signs: [{ x: x + 4, y: level + 4.5, z, text, color }] };
  const put = (a, up, b, block, way) => {
    cells.set([a, up, b].join(), [x + a, level + up, z + b, typeof block === "string" ? named(block) : block]);
    if (way) shop.turned.push([x + a, level + up, z + b, way]);
  };
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
    const edge = a === 0 || a === 7 || b === 0 || b === 7;
    for (let up = 5; up < 26; up++) put(a, up, b, sea && level + up <= WATER_TOP ? WATER : 0); // whatever stood here
    put(a, 0, b, edge ? wall : (a + b) % 2 ? SNOW : CONCRETE); // a checkered floor
    for (let up = 1; up < 4; up++) put(a, up, b, !edge ? 0 : up > 1 && (b === 0 && a !== 0 && a !== 7 || b === 7 && a > 1 && a < 6 && up < 3) ? GLASS : wall);
    put(a, 4, b, edge ? wall : roof);
  }
  for (const a of [3, 4]) { put(a, 1, 0, 0); put(a, 2, 0, 0); put(a, 3, 0, LAMP); put(a, 0, 0, CONCRETE); }
  put(2, 4, 3, LAMP); put(5, 4, 4, LAMP);
  return { shop, put, done: () => { shop.cells = [...cells.values()]; world.schools.push(shop); } };
}
function planShops(world, place, tallest, special, school) {
  const used = new Set([...special.keys(), `${school.i},${school.j}`, `${school.i + 1},${school.j}`]);
  const barber = freeLot(world, place, tallest, used, 71), clothes = barber && freeLot(world, place, tallest, used, 91);
  if (barber) furnishBarber(openShop(world, place, barber, { barber: true, wall: BRICK, text: "BARBER", color: "#c92a2a" }));
  if (clothes) furnishClothes(openShop(world, place, clothes, { clothes: true, newest: true, wall: PURPLE, text: "CLOTHES", color: "#d6408a" }));
}
function furnishBarber({ put, done }) {
  // Two chairs, each in front of a mirror. The barbers stand behind them.
  for (const [wall, chair, b, way] of [[1, 2, 3, 2], [6, 5, 4, 3]]) {
    put(wall, 1, b, "Barber counter");
    put(wall, 2, b, MIRROR);
    put(chair, 1, b, "Barber chair", way);
  }
  // Somewhere to wait
  put(1, 1, 6, "Teal couch, right end", 0); put(2, 1, 6, "Teal couch, left end", 0);
  put(6, 1, 6, "Hair dryer chair", 0); put(6, 1, 1, COUNTER); put(6, 2, 1, "Wig stand"); put(1, 1, 1, PLANT); put(4, 1, 6, "Shelves");
  put(1, 2, 1, 0);
  for (const a of [1, 6]) put(a, 1, -1, "Barber pole");
  done();
}
function furnishClothes({ shop, put, done }) {
  put(1, 1, 1, "Mannequin"); put(2, 1, 1, "Mannequin in a dress"); put(6, 1, 1, "Mannequin in a suit"); // in the window
  ["Clothes rack", "Dress rack", "Changing room", "Mirror closet", "Hat rack", "Shoe shelf"].forEach((name, i) => put(i + 1, 1, 6, name));
  put(1, 1, 5, "Clothes rack", 3); put(1, 1, 4, "Striped shirt", 3); put(1, 1, 3, "Blue ball gown", 3); put(1, 1, 2, "Denim jacket", 3);
  put(6, 1, 5, "Top hat", 2); put(6, 1, 4, "Red sneakers", 2); put(3, 1, 4, "Folded shirts");
  put(5, 1, 2, "Clothes counter", 2); shop.till = [shop.x + 5, shop.y + 1, shop.z + 2]; // the assistant stands behind it
  put(5, 1, -1, "Sale sign");
  done();
}

function buildSchool(world, x, y, z, { sea, roof }) {
  const wall = BRICK, item = schoolThing, put = (a, up, b, block, way) => world.put(x + a, y + up, z + b, typeof block === "string" ? item(block) : block, way);
  for (let up = 9; up < 24; up++) for (let a = 0; a < 21; a++) for (let b = 0; b < 8; b++) put(a, up, b, sea && y + up <= WATER_TOP ? WATER : 0); // whatever stood here
  fill(world, x, y, z, x + 20, y + 8, z + 7, wall);
  for (const f of [0, 4]) {
    fill(world, x + 1, y + f, z + 1, x + 19, y + f, z + 6, f ? PLANKS : CONCRETE);
    fill(world, x + 1, y + f + 1, z + 1, x + 19, y + f + 3, z + 6, 0);
    for (const a of [2, 3, 5, 6, 8, 9, 12, 14, 15, 17, 18]) fill(world, x + a, y + f + 2, z, x + a, y + f + 3, z, GLASS);
    for (const a of [0, 20]) fill(world, x + a, y + f + 2, z + 3, x + a, y + f + 3, z + 4, GLASS);
    for (const a of [7, 13]) { // walls between the rooms, with doorways
      fill(world, x + a, y + f + 1, z + 1, x + a, y + f + 3, z + 6, CONCRETE);
      fill(world, x + a, y + f + 1, z + 2, x + a, y + f + 2, z + 2, 0);
    }
    for (const a of [3, 10, 17]) put(a, f + 4, 3, LAMP);
  }
  fill(world, x, y + 8, z, x + 20, y + 8, z + 7, roof);
  for (const a of [3, 10, 17]) put(a, 8, 3, LAMP);
  for (const a of [10, 11]) for (const up of [1, 2]) put(a, up, 0, 0); // front doors
  put(10, 3, 0, LAMP);
  put(11, 3, 0, LAMP);
  world.signs.push({ x: x + 10.5, y: y + 4.5, z, text: "SCHOOL", color: "#b5651d" });
  // The hall: stairs, lockers and a bell
  for (let i = 0; i < 3; i++) {
    put(8 + i, 4, 6, 0);
    fill(world, x + 8 + i, y + 1, z + 6, x + 8 + i, y + 1 + i, z + 6, PLANKS);
  }
  for (const b of [4, 5, 6]) put(12, 1, b, "Locker");
  put(12, 2, 1, "School bell");
  put(8, 1, 1, "Giant pencil");
  put(12, 1, 1, BIN);
  for (const b of [4, 5]) put(12, 5, b, "Locker");
  put(8, 5, 1, "School desk");
  put(8, 6, 1, "Trophy");
  put(12, 6, 1, "Gold star chart");
  // Two classrooms, one above the other
  for (const [f, board] of [[0, "Math board"], [4, "Spelling board"]]) {
    put(3, f + 2, 6, board);
    put(1, f + 1, 6, "School desk");
    put(1, f + 2, 6, f ? "Teacher's apple" : "World globe");
    put(5, f + 2, 6, f ? "Alphabet poster" : "Map of the world");
    for (const [n, a] of [1, 3, 5].entries()) {
      put(a, f + 1, 4, "School desk");
      put(a, f + 2, 4, [["Pencil", "Lined paper", "Notebook"], ["Crayons", "Paper", "Red pencil"]][f / 4][n]);
      put(a, f + 1, 3, "School chair", 1);
    }
    put(1, f + 1, 1, "Bookshelf cart");
    put(3, f + 1, 1, "School desk");
    put(3, f + 2, 1, f ? "Paper airplane" : "Stack of paper");
    put(5, f + 1, 1, "School desk");
    put(5, f + 2, 1, f ? "Pencil cup" : "Pencil sharpener");
  }
  // The lunch room
  for (const [a, block, top] of [[14, FRIDGE], [15, "School desk", "Lunch box"], [16, OVEN, COOKING_POT], [17, "School desk", PRETZELS], [18, "School desk", COOKIES], [19, SINK]]) {
    put(a, 1, 6, block);
    if (top) put(a, 2, 6, top);
  }
  for (const a of [15, 18]) {
    put(a, 1, 3, TABLE);
    put(a, 2, 3, a === 15 ? "Lunch box" : POPCORN);
    put(a - 1, 1, 3, "School chair", 3);
    put(a + 1, 1, 3, "School chair", 2);
  }
  put(19, 1, 1, CHEST);
  // The library, with science at the back
  for (const a of [14, 15, 16]) put(a, 5, 6, BOOKSHELF);
  for (const a of [14, 15, 16]) put(a, 6, 6, BOOKSHELF);
  put(18, 5, 6, "School desk");
  put(18, 6, 6, "Microscope");
  put(19, 5, 6, "School desk");
  put(19, 6, 6, "Abacus");
  put(15, 5, 4, "School chair", 1);
  put(19, 5, 3, TABLE);
  put(19, 6, 3, COMPUTER);
  put(18, 5, 3, SPIN_CHAIR);
  put(16, 5, 1, "Bookshelf cart");
  put(18, 5, 1, PLANT);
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
function buildTower(world, x, y, z, { storeys, wall, roof, glassy, rand, chest = true, furnish = false }) {
  const top = y + storeys * STOREY;
  fill(world, x, y, z, x + 7, top, z + 7, wall);
  const chestOn = chest && rand() < 0.6 ? Math.floor(rand() * storeys) : -1;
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
    if (furnish) furnishRoom(world, x, f + 1, z, rand);
  }
  // Doors on two sides, facing the roads.
  fill(world, x + 5, y + 1, z, x + 5, y + 2, z, 0);
  fill(world, x, y + 1, z + 4, x, y + 2, z + 4, 0);
  world.put(x + 5, y + 3, z, LAMP);
  world.put(x, y + 3, z + 4, LAMP);
}

// Rooms in towers: what stands at each spot along the walls, and what goes on top of it.
const SPOTS = [[6, 1], [6, 2], [6, 4], [6, 5], [6, 6], [5, 6]];
const ROOMS = [
  [[FRIDGE], [OVEN, COOKING_POT], [SINK], [DRAWERS, MICROWAVE], [TABLE, CLAY_POT], [CHAIR]], // kitchen
  [[DRAWERS, LANTERN], [BED], [BED], [BOOKSHELF], [TABLE, PHONE], [CHAIR]],                 // bedroom
  [[PLANT], [TABLE, TV], [SOFA], [SOFA], [BOOKSHELF], [FLOOR_LAMP]],                        // living room
  [[TABLE, COMPUTER], [SPIN_CHAIR], [TABLE, COMPUTER], [SPIN_CHAIR], [BOOKSHELF], [TABLE, PHONE]], // office
  [[TOILET], [SINK], [BATHTUB], [WASHER], [BIN], [SHOWER]],                                 // bathroom
  [[BED], [TOY_BLOCKS], [TEDDY], [TOY_CAR], [DRAWERS, RADIO], [BALL]],                      // child's room
  [[TABLE, FLOWER], [CLOCK], [BOOKSHELF], [ROCKING_CHAIR], [TABLE, CONSOLE], [CACTUS]],         // study
];
function furnishRoom(world, x, y, z, rand) {
  const room = ROOMS[Math.floor(rand() * ROOMS.length)];
  room.forEach(([item, onTop], i) => {
    const [a, b] = SPOTS[i];
    world.put(x + a, y, z + b, item);
    if (onTop) world.put(x + a, y + 1, z + b, onTop);
  });
  world.put(x + 4, y + 2, z + 4, CHANDELIER);
}

// ---------- Special buildings ----------
// Decides which city lots get them. The mall takes two lots, so it has a fixed place.
function planSpecials(tallest, rand) {
  const lots = [];
  for (let i = 0; i < LOTS; i++) for (let j = 0; j < LOTS; j++) {
    const tower = (i === 1 || i === 2) && (j === 1 || j === 2) && (i - 1) * 2 + j - 1 === tallest;
    if (!tower && !(j === 0 && i >= 2)) lots.push(`${i},${j}`);
  }
  const plan = new Map([["2,0", "mall"], ["3,0", "mallEnd"]]);
  for (const kind of ["hospital", "arcade", "theater", "store", "nurse"]) plan.set(lots.splice(Math.floor(rand() * lots.length), 1)[0], kind);
  return plan;
}

const SPECIALS = {
  hospital(world, x, y, z, { roof, rand, sea }) {
    const storeys = sea ? 2 : 3, top = y + storeys * STOREY;
    buildTower(world, x, y, z, { storeys, wall: SNOW, roof, glassy: false, rand, chest: false });
    fill(world, x + 1, top - 2, z, x + 3, top - 2, z, RED); // a red cross on the front
    fill(world, x + 2, top - 3, z, x + 2, top - 1, z, RED);
    for (let s = 0; s < storeys; s++) {
      const f = y + s * STOREY + 1;
      world.put(x + 6, f, z + 6, FIRST_AID);
      for (const b of [2, 4]) { // beds
        world.put(x + 6, f, z + b, BED);
        if (s) world.put(x + 5, f, z + b, BED);
      }
    }
    world.signs.push({ x: x + 4, y: y + 4.5, z, text: "HOSPITAL", color: "#c92a2a" });
  },
  nurse(world, x, y, z, { roof, rand }) {
    buildTower(world, x, y, z, { storeys: 1, wall: SNOW, roof, glassy: false, rand, chest: false });
    world.put(x + 6, y + 1, z + 5, FIRST_AID);
    world.put(x + 6, y + 1, z + 6, FIRST_AID);
    fill(world, x + 2, y + 1, z + 6, x + 3, y + 1, z + 6, BED);
    world.put(x + 6, y + 1, z + 3, TABLE);
    world.put(x + 6, y + 2, z + 3, PHONE);
    world.signs.push({ x: x + 4, y: y + 4.5, z, text: "NURSE", color: "#c92a2a" });
  },
  arcade(world, x, y, z, { roof, rand }) {
    buildTower(world, x, y, z, { storeys: 1, wall: PURPLE, roof, glassy: false, rand, chest: false });
    fill(world, x + 6, y + 1, z + 2, x + 6, y + 1, z + 6, ARCADE);
    fill(world, x + 2, y + 1, z + 6, x + 4, y + 1, z + 6, ARCADE);
    world.signs.push({ x: x + 4, y: y + 4.5, z, text: "ARCADE", color: "#7a2fc0" });
  },
  store(world, x, y, z, { roof, rand }) {
    buildTower(world, x, y, z, { storeys: 1, wall: BRICK, roof, glassy: false, rand, chest: false });
    fill(world, x + 2, y + 1, z + 6, x + 5, y + 1, z + 6, COUNTER);
    fill(world, x + 6, y + 1, z + 2, x + 6, y + 1, z + 4, PLANKS); // shelves
    [PUFFS, NACHOS, RIDGED].forEach((snack, i) => world.put(x + 6, y + 2, z + 2 + i, snack));
    world.signs.push({ x: x + 4, y: y + 4.5, z, text: "STORE", color: "#1c5c74" });
  },
  theater(world, x, y, z, { roof }) {
    fill(world, x, y, z, x + 7, y + 8, z + 7, RED);
    fill(world, x + 1, y + 1, z + 1, x + 6, y + 7, z + 6, 0);
    fill(world, x, y + 8, z, x + 7, y + 8, z + 7, roof);
    for (const a of [1, 6]) world.put(x + a, y + 8, z + 2, LAMP);
    for (const [row, up] of [[3, 0], [1, 1]]) { // two rows of seats, the back one higher
      fill(world, x + 2, y + 1, z + row, x + 5, y + 1 + up, z + row, PURPLE);
    }
    fill(world, x + 1, y + 3, z + 7, x + 6, y + 6, z + 7, SCREEN);
    world.screens.push({ x: x + 4, y: y + 5, z: z + 7, w: 6, h: 4 });
    fill(world, x + 6, y + 1, z, x + 6, y + 2, z, 0); // the doors, at both ends of the front
    fill(world, x + 1, y + 1, z, x + 1, y + 2, z, 0);
    world.put(x + 6, y + 3, z, LAMP);
    world.put(x + 1, y + 3, z, LAMP);
    world.signs.push({ x: x + 4, y: y + 5.5, z, text: "THEATER", color: "#8c1f2b" });
  },
  // 21 wide: covers its own lot, the road beside it and the next lot
  mall(world, x, y, z, { roof, rand }) {
    fill(world, x, y, z, x + 20, y + 8, z + 7, CONCRETE);
    for (const f of [y, y + 4]) {
      fill(world, x + 1, f, z + 1, x + 19, f, z + 6, f === y ? CONCRETE : PLANKS);
      fill(world, x + 1, f + 1, z + 1, x + 19, f + 3, z + 6, 0);
      for (let i = 1; i < 20; i++) if (i % 5) fill(world, x + i, f + 1, z, x + i, f + 3, z, GLASS);
      for (const a of [3, 10, 17]) world.put(x + a, f + 4, z + 2, LAMP);
    }
    fill(world, x, y + 8, z, x + 20, y + 8, z + 7, roof);
    for (const a of [3, 10, 17]) world.put(x + a, y + 8, z + 2, LAMP);
    fill(world, x + 11, y + 1, z, x + 12, y + 2, z, 0); // front doors
    for (const a of [0, 20]) fill(world, x + a, y + 1, z + 2, x + a, y + 2, z + 2, 0);
    fill(world, x + 1, y + 4, z + 6, x + 3, y + 4, z + 6, 0); // stairs
    for (let i = 0; i < 3; i++) fill(world, x + 1 + i, y + 1, z + 6, x + 1 + i, y + 1 + i, z + 6, PLANKS);
    for (const a of [7, 14]) fill(world, x + a, y + 1, z + 4, x + a, y + 3, z + 6, BRICK); // three shops downstairs
    fill(world, x + 5, y + 1, z + 5, x + 6, y + 1, z + 5, COUNTER);
    fill(world, x + 9, y + 1, z + 5, x + 12, y + 1, z + 5, COUNTER);
    fill(world, x + 16, y + 1, z + 5, x + 18, y + 1, z + 5, COUNTER);
    fill(world, x + 15, y + 5, z + 6, x + 19, y + 5, z + 6, ARCADE); // games and tables upstairs
    for (const [a, snack] of [[7, POPCORN], [10, PRETZELS], [13, COOKIES]]) {
      world.put(x + a, y + 5, z + 4, TABLE);
      world.put(x + a, y + 6, z + 4, snack);
      for (const b of [-1, 1]) world.put(x + a + b, y + 5, z + 4, CHAIR);
    }
    fill(world, x + 9, y + 1, z + 6, x + 12, y + 1, z + 6, PLANKS); // snack shelves behind the middle counter
    [SALTINES, CORN, POTATO, PUFFS].forEach((snack, i) => world.put(x + 9 + i, y + 2, z + 6, snack));
    if (rand() < 0.8) world.put(x + 6, y + 5, z + 6, CHEST);
    world.put(x + 19, y + 1, z + 6, CHEST);
    world.signs.push({ x: x + 10.5, y: y + 4.5, z, text: "MALL", color: "#1c5c74" });
  },
  mallEnd() {},
};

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

  const shops = world.gen >= 3; // the two houses on the -x side become a store and a nurse's office
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    buildHouse(world, x + (sx < 0 ? -10 : 4), level, z + (sz < 0 ? -9 : 4), sz, biome, rand);
    if (shops && sx < 0) {
      const hx = x - 10, front = z + (sz < 0 ? -4 : 4), back = z + (sz < 0 ? -8 : 8), nurse = sz > 0;
      if (nurse) {
        world.put(hx + 4, level + 1, back, FIRST_AID);
        world.put(hx + 5, level + 1, back, FIRST_AID);
        fill(world, hx + 1, level + 1, back, hx + 2, level + 1, back, BED);
      } else fill(world, hx + 2, level + 1, back, hx + 5, level + 1, back, COUNTER);
      world.signs.push({ x: hx + 3.5, y: level + 3.5, z: nurse ? front : front + 1, text: nurse ? "NURSE" : "STORE", color: nurse ? "#c92a2a" : "#1c5c74", back: !nurse });
    } else cellars.push([x + (sx < 0 ? -8 : 6), z + (sz < 0 ? -7 : 6)]);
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
  if (world.gen < 3) return;
  const far = side < 0 ? z + 1 : z + 4, near = side < 0 ? z + 4 : z + 1; // along the back wall, and beside the door
  [FRIDGE, OVEN, SINK, DRAWERS].forEach((item, i) => world.put(x + 2 + i, y + 1, far, item));
  world.put(x + 1, y + 1, near, BED);
  world.put(x + 5, y + 1, near, TABLE);
  world.put(x + 5, y + 2, near, rand() < 0.5 ? PHONE : LANTERN);
  world.put(x + 3, y + 3, z + 2, CHANDELIER);
}
