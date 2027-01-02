// Building blocks: woods, stones, colors, metals, and things from nature. Most of them are one pattern, dyed in many colors.
// Saved worlds store the numbers of these blocks, so new ones go at the very end of the list.

import { GROUND_TILES, FLOORS } from "./grounds.js";

// ---------- Patterns: 16 x 16 pictures in shades of gray, or in color. x goes right and y goes down. ----------
const g = v => [v, v, v];
const spot = (x, y, k = 0) => { const n = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); }; // the same "random" number each time
const rim = (x, y, n = 0) => x <= n || y <= n || x >= 15 - n || y >= 15 - n;
const mid = (x, y) => Math.hypot(x - 7.5, y - 7.5);
const near = (x, y, points) => { // which point is the nearest, and how close the next one is
  const d = points.flatMap(([a, b], i) => [-16, 0, 16].flatMap(u => [-16, 0, 16].map(v => [Math.hypot(x - a - u, y - b - v), i]))).sort((p, q) => p[0] - q[0]);
  return [d[0][1], d.find(e => e[1] !== d[0][1])[0] - d[0][0]];
};
const STONES = [[2, 3], [8, 1], [13, 5], [5, 8], [11, 11], [2, 13], [7, 14]];
const mossy = base => (x, y) => (spot(x >> 1, y >> 1, 9) + spot(x, y, 4) * 0.4 > 0.95 ? [92, 140, 62] : base(x, y));
const cobble = (x, y) => { const [i, gap] = near(x, y, STONES); return gap < 1.3 ? g(120) : g(196 + i * 9); };
const bricks = (x, y) => (y % 5 === 4 || (x + (Math.floor(y / 5) % 2) * 5) % 10 === 9 || y === 15 ? g(128) : y % 5 === 0 ? g(244) : g(216));
const fruit = (x, dark, light) => (x % 5 === 0 ? dark : light);

const PATTERNS = {
  bark: [(x, y) => (x + (spot(x >> 1, y >> 2) > 0.6 ? 1 : 0)) % 5 === 0 ? g(130) : g(212), 34],
  rings: [(x, y) => (rim(x, y) ? g(130) : Math.floor(mid(x, y) * 0.9) % 2 ? g(204) : g(240)), 10],
  boards: [(x, y) => (y % 5 === 4 || y === 15 ? g(140) : x === [3, 11, 7][Math.floor(y / 5) % 3] ? g(158) : (x + y * 7) % 11 === 0 ? g(206) : g(234)), 14],
  smoothwood: [(x, y) => (x % 7 === 2 ? g(206) : g(234)), 14],
  foliage: [(x, y) => (spot(x, y, 2) < 0.17 ? null : spot(x, y, 3) < 0.3 ? g(166) : g(226)), 34],
  rough: [(x, y) => (spot(x >> 1, y >> 1, 1) < 0.2 ? g(184) : spot(x, y, 5) < 0.12 ? g(250) : g(220)), 16],
  speckled: [(x, y) => (spot(x, y, 6) < 0.2 ? g(140) : spot(x, y, 7) < 0.25 ? g(254) : g(214)), 12],
  veins: [(x, y) => { const v = Math.sin(x * 0.55 + Math.sin(y * 0.6) * 2 + y * 0.35); return Math.abs(v) < 0.16 ? g(176) : g(240); }, 8],
  layers: [(x, y) => (y % 4 === 3 ? g(186) : y % 8 < 4 ? g(236) : g(216)), 12],
  cobble: [cobble, 14],
  polished: [(x, y) => (x === 15 || y === 15 ? g(150) : x === 0 || y === 0 ? g(252) : g(226)), 6],
  bricks: [bricks, 10],
  carved: [(x, y) => (rim(x, y) ? g(150) : rim(x, y, 2) ? g(236) : Math.abs(x - 7.5) + Math.abs(y - 7.5) < 3.2 ? g(250) : Math.abs(x - 7.5) + Math.abs(y - 7.5) < 5 ? g(150) : g(206)), 6],
  pillar: [(x, y) => (y < 2 || y > 13 ? g(238) : y === 2 || y === 13 ? g(150) : x % 4 === 0 ? g(158) : x % 4 === 1 ? g(250) : g(220)), 6],
  wool: [(x, y) => ((x >> 1) + (y >> 1)) % 2 ? g(206) : g(238), 20],
  smooth: [() => g(238), 5],
  powder: [() => g(232), 26],
  clay: [(x, y) => (y % 6 === 5 ? g(204) : g(232)), 10],
  mosaic: [(x, y) => { const a = x < 8 ? x : 15 - x, b = y < 8 ? y : 15 - y; return rim(x, y) ? g(150) : a + b === 7 || a + b === 8 ? g(255) : a + b > 11 ? g(170) : (a - b) % 4 === 0 ? g(190) : g(228); }, 6],
  glass: [(x, y) => (rim(x, y) ? g(255) : x + y === 9 || x + y === 10 || x + y === 21 ? g(255) : g(214)), 4],
  light: [(x, y) => (rim(x, y) ? g(176) : mid(x, y) < 5 ? g(255) : g(236)), 6],
  checks: [(x, y) => ((x >> 2) + (y >> 2)) % 2 ? g(120) : g(250), 6],
  stripes: [x => ((x >> 1) % 2 ? g(130) : g(250)), 6],
  dots: [(x, y) => (Math.hypot(x % 8 - 3.5, y % 8 - 3.5) < 2.3 ? g(255) : g(170)), 6],
  plates: [(x, y) => (x % 8 === 7 || y % 8 === 7 ? g(130) : x % 8 === 0 || y % 8 === 0 ? g(252) : (x % 8 === 1 || x % 8 === 6) && (y % 8 === 1 || y % 8 === 6) ? g(150) : g(214)), 6],
  grate: [(x, y) => (x % 4 === 0 || y % 4 === 0 ? g(x % 4 === 0 && y % 4 === 0 ? 250 : 206) : null), 8],
  ripples: [(x, y) => ((y + Math.round(Math.sin(x * 0.8) * 1.4) + 16) % 4 === 0 ? g(188) : g(232)), 10],
  shingles: [(x, y) => { const row = y >> 2, a = (x + (row % 2) * 4) % 8; return y % 4 === 3 || a === 0 ? g(140) : y % 4 === 0 ? g(248) : g(212); }, 12],
  weave: [(x, y) => ((x >> 2) + (y >> 2)) % 2 ? (y % 4 === 3 ? g(150) : g(236)) : (x % 4 === 3 ? g(150) : g(206)), 10],
  parquet: [(x, y) => { const flip = ((x >> 3) + (y >> 3)) % 2, a = flip ? x : y; return a % 4 === 3 ? g(146) : flip ? g(232) : g(206); }, 12],
  pebbles: [(x, y) => { const [i, gap] = near(x, y, [[1, 2], [5, 1], [9, 3], [14, 1], [3, 6], [7, 7], [12, 7], [1, 10], [5, 11], [10, 11], [14, 12], [3, 15], [8, 15]]); return gap < 0.9 ? g(130) : g(180 + i * 37 % 70); }, 14],
  cracked: [(x, y) => { const [, gap] = near(x, y, [[3, 3], [11, 2], [6, 10], [14, 11]]); return gap < 0.9 ? g(110) : g(226); }, 14],
  crystal: [(x, y) => { const v = (x + y) % 8, w = (x - y + 16) % 8; return v === 0 || w === 0 ? g(255) : v < 4 ? g(196) : g(226); }, 6],
  puffs: [(x, y) => { const [, gap] = near(x, y, [[3, 4], [11, 3], [7, 10], [15, 12]]); return gap < 1.6 ? g(216) : g(250); }, 6],
  flecks: [(x, y) => (spot(x, y, 11) < 0.07 ? [255, 236, 150] : spot(x, y, 12) < 0.06 ? [180, 220, 255] : g(150)), 14],
  spots: [(x, y) => ([[3, 3, 2.4], [11, 5, 3], [5, 11, 2.8], [13, 13, 1.8]].some(([a, b, r]) => Math.hypot(x - a, y - b) < r) ? [250, 246, 236] : g(220)), 8],
  dispenser: [(x, y) => (mid(x, y) < 2.6 ? g(40) : mid(x, y) < 4.2 ? g(255) : rim(x, y) ? g(130) : (x < 3 || x > 12) && (y < 3 || y > 12) ? g(90) : g(206)), 8],
  hazard: [(x, y) => (y > 3 && y < 12 ? g(120) : (x + y) % 8 < 4 ? [44, 44, 50] : [250, 200, 50]), 8],
  // In color
  mossycobble: [mossy((x, y) => cobble(x, y).map(v => v * 0.62)), 14],
  mossybricks: [mossy((x, y) => bricks(x, y).map(v => v * 0.62)), 12],
  pumpkin: [x => fruit(x, [196, 96, 20], [236, 132, 36]), 14],
  pumpkintop: [(x, y) => (mid(x, y) < 2 ? [92, 116, 48] : Math.abs(Math.atan2(y - 7.5, x - 7.5) * 1.6 % 1) < 0.16 ? [196, 96, 20] : [236, 132, 36]), 12],
  lantern: [(x, y) => ((y > 3 && y < 7 && (x > 2 && x < 6 || x > 9 && x < 13)) || (y === 9 || y === 10) && x > 2 && x < 13 || y === 11 && x > 4 && x < 11 || y === 8 && (x === 2 || x === 13) ? [255, 226, 110] : fruit(x, [196, 96, 20], [236, 132, 36])), 10],
  melon: [(x, y) => ((x + (spot(x >> 2, y >> 1) > 0.5 ? 1 : 0)) % 6 < 2 ? [42, 104, 44] : [120, 180, 72]), 12],
  hay: [(x, y) => (y === 3 || y === 12 ? [170, 60, 44] : (x + y * 3) % 5 === 0 ? [176, 138, 44] : [222, 186, 76]), 24],
  honeycomb: [(x, y) => { const row = Math.floor(y / 4), a = (x + (row % 2) * 4) % 8; return y % 4 === 0 || a === 0 ? [250, 206, 90] : a > 2 && a < 6 && y % 4 === 2 ? [186, 106, 20] : [222, 146, 36]; }, 10],
  candycane: [(x, y) => ((x + y) % 8 < 4 ? [226, 48, 62] : [252, 248, 244]), 6],
  chocolate: [(x, y) => (x % 8 === 0 || y % 8 === 0 ? [72, 40, 24] : x % 8 === 1 || y % 8 === 1 ? [148, 92, 58] : [112, 66, 40]), 8],
  rainbow: [(x, y) => [[226, 60, 60], [240, 140, 44], [246, 214, 62], [84, 182, 84], [70, 130, 220], [142, 84, 200]][Math.min(5, Math.floor(y / 2.7))], 8],
};
export const BUILD_TILES = GROUND_TILES + FLOORS.length, PICTURES = Object.values(PATTERNS);
const tile = name => { const i = Object.keys(PATTERNS).indexOf(name); if (i < 0) throw new Error(`No pattern: ${name}`); return BUILD_TILES + i; };

// ---------- Making the blocks ----------
const LIST = [];
const block = (group, name, look, tint, cost, more = {}) => { // look: a pattern, or [top, side, bottom]. tint: a color, or one for each
  const looks = [look].flat(), tints = [tint].flat(), three = a => (a.length === 1 ? [a[0], a[0], a[0]] : [a[0], a[1], a[2] ?? a[0]]);
  LIST.push({ name, use: "For building", cost, group, tiles: three(looks.map(tile)), tints: three(tints), ...more });
};
const shape = (group, name, boxes, look, tint, cost, more = {}) => LIST.push({ name, use: "For building", cost, group, shape: boxes.map(b => [...b, tile(look), tint]), look: more.side?.map(b => [...b, tile(look), tint]), ...more });
const SLAB = [[0, 8, 0, 16, 16, 16]], CARPET = [[0, 0, 0, 16, 1, 16]];
const STAIRS = [[0, 0, 0, 16, 8, 16], [0, 8, 8, 16, 16, 16]], STAIRS_SIDE = [[0, 0, 0, 16, 8, 1], [8, 8, 0, 16, 16, 1]];
const FENCE = [[6, 0, 6, 10, 16, 10], [0, 4, 7, 6, 7, 9], [10, 4, 7, 16, 7, 9], [0, 10, 7, 6, 13, 9], [10, 10, 7, 16, 13, 9]];
const WALL = [[4, 0, 4, 12, 16, 12], [0, 0, 5, 4, 13, 11], [12, 0, 5, 16, 13, 11]];
const slab = (group, name, ...rest) => shape(group, `${name} slab`, SLAB, ...rest, { makes: 8, still: true, use: "Half as thick, flat on top" });
const stairs = (group, name, ...rest) => shape(group, `${name} stairs`, STAIRS, ...rest, { makes: 4, side: STAIRS_SIDE, use: "Jump up them, or make a roof" });

// ---------- Woods: bark, inside, leaves ----------
const WOODS = [
  ["Oak", 0x7a5c3a, 0xc49a5e, 0x4e9a3c], ["Birch", 0xe4e0d2, 0xe6d3a0, 0x86b450], ["Spruce", 0x4c3828, 0x8c6640, 0x33684a], ["Walnut", 0x54402e, 0x6e4c32, 0x5c8a34], ["Maple", 0x8c7864, 0xdeb27c, 0xd8642c],
  ["Cherry", 0x6c3a34, 0xd68c80, 0xf2a4c4], ["Acacia", 0x868074, 0xca7440, 0x90a838], ["Mahogany", 0x5e3c30, 0x9a4632, 0x2e7e36], ["Teak", 0x907858, 0xb88448, 0x5a9e48], ["Ebony", 0x36302e, 0x443a38, 0x2c5834],
  ["Redwood", 0x8e4a32, 0xb4583e, 0x3a7044], ["Willow", 0x6e6a50, 0xbcb27a, 0x9cc060], ["Palm", 0xa88c60, 0xdcbc84, 0x58b048], ["Ash", 0xa8a294, 0xeadcc0, 0x74aa4c], ["Olive", 0x7c786a, 0xb6a05a, 0x8a9a62],
  ["Bamboo", 0x9ab84c, 0xdccc74, 0x72bc48],
];
for (const [name, bark, inside, leaves] of WOODS) {
  const G = "Wood blocks";
  block(G, name === "Birch" ? "Pale birch wood" : `${name} wood`, ["rings", "bark"], [inside, bark], { 5: 1 }, { mine: 1.2 });
  block(G, `Smooth ${name.toLowerCase()} wood`, ["rings", "smoothwood"], inside, { 5: 1 }, { mine: 1.2 });
  block(G, `${name} planks`, "boards", inside, { 7: 1 }, { mine: 1 });
  block(G, `${name} parquet`, "parquet", inside, { 7: 1 }, { mine: 1 });
  slab(G, name, "boards", inside, { 7: 4 });
  stairs(G, name, "boards", inside, { 7: 4 });
  shape(G, `${name} fence`, FENCE, "smoothwood", inside, { 7: 3 }, { makes: 3 });
  block(G, `${name} leaves`, "foliage", leaves, { 6: 1 }, { clear: true, mine: 0.4 });
}

// ---------- Stones ----------
const ROCKS = [
  ["Gray stone", 0x9a9ca0, "rough"], ["Granite", 0xc08c78, "speckled"], ["Diorite", 0xe4e4e4, "speckled"], ["Andesite", 0xa0a49e, "speckled"], ["Marble", 0xf6f4f0, "veins"], ["Black marble", 0x4a4a54, "veins"], ["Green marble", 0x62987a, "veins"],
  ["Slate", 0x586470, "layers"], ["Limestone", 0xded6bc, "rough"], ["Basalt", 0x54545c, "pillar"], ["Sandstone", 0xe8d296, "layers"], ["Red sandstone", 0xd08048, "layers"], ["Quartzite", 0xf0dcd8, "crystal"], ["Obsidian", 0x382c50, "crystal"],
  ["Travertine", 0xe6ccaa, "ripples"], ["Soapstone", 0x92a494, "rough"], ["Moon rock", 0xc4c8d0, "pebbles"], ["Mars rock", 0xc05a3a, "cracked"],
];
for (const [name, color, look] of ROCKS) {
  const G = "Stone blocks", rock = { pick: 1, mine: 1.6 };
  block(G, name, look, color, { 3: 1 }, rock);
  block(G, `${name} cobbles`, "cobble", color, { 3: 1 }, rock);
  block(G, `Polished ${name.toLowerCase()}`, "polished", color, { 3: 1 }, rock);
  block(G, `${name} bricks`, "bricks", color, { 3: 1 }, rock);
  block(G, `Carved ${name.toLowerCase()}`, "carved", color, { 3: 1 }, rock);
  block(G, `${name} pillar`, ["polished", "pillar"], color, { 3: 1 }, rock);
  slab(G, name, "bricks", color, { 3: 4 });
  stairs(G, name, "bricks", color, { 3: 4 });
  shape(G, `${name} wall`, WALL, "cobble", color, { 3: 3 }, { makes: 3 });
}
block("Stone blocks", "Mossy cobbles", "mossycobble", 0xffffff, { 3: 1, 6: 1 }, { pick: 1, mine: 1.6 });
block("Stone blocks", "Mossy bricks", "mossybricks", 0xffffff, { 3: 1, 6: 1 }, { pick: 1, mine: 1.6 });

// ---------- Sixteen colors ----------
const COLORS = [
  ["White", 0xf8f8f4], ["Light gray", 0xb4b8bc], ["Gray", 0x6a6e76], ["Black", 0x2a2a32], ["Brown", 0x84583a], ["Red", 0xd03a3c], ["Orange", 0xf08832], ["Yellow", 0xf8d44a],
  ["Lime", 0x9cd83e], ["Green", 0x3e9a48], ["Teal", 0x2aa49c], ["Sky blue", 0x7ac6f2], ["Blue", 0x3a62cc], ["Purple", 0x7c48b8], ["Magenta", 0xce4ab2], ["Pink", 0xf6a2c0],
];
for (const [name, color] of COLORS) {
  const G = "Colorful blocks", make = (kind, look, cost, more) => block(G, `${name} ${kind}`, look, color, cost, { makes: 4, ...more });
  make("wool", "wool", { 6: 4 }, { mine: 0.7 });
  shape(G, `${name} wool carpet`, CARPET, "wool", color, { 6: 2 }, { makes: 4, thin: true, still: true, use: "Soft on your feet" });
  make("concrete", "smooth", { 3: 2, 4: 2 }, { pick: 1, mine: 1.4 });
  make("concrete powder", "powder", { 4: 4 }, { mine: 0.6 });
  make("clay", "clay", { 2: 4 }, { mine: 1 });
  make("mosaic", "mosaic", { 3: 2, 4: 2 }, { pick: 1, mine: 1.4 });
  make("stained glass", "glass", { 4: 4, coal: 1 }, { clear: true, glassy: true, mine: 0.4 });
  make("light", "light", { 4: 2, coal: 1 }, { glow: true, mine: 0.6, use: "Bright at night" });
  make("roof tiles", "shingles", { 2: 4 }, { mine: 1 });
  make("checkered tiles", "checks", { 3: 4 }, { pick: 1, mine: 1.4 });
}
block("Colorful blocks", "Rainbow block", "rainbow", 0xffffff, { 6: 4 }, { makes: 4 });

// ---------- Metals ----------
const METALS = [["Iron", 0xdcdcd8], ["Steel", 0x98a4b0], ["Gold", 0xf6c838], ["Copper", 0xd8845a], ["Old copper", 0x68b498], ["Bronze", 0xb0803c], ["Titanium", 0xb8c0d8], ["Black iron", 0x44464e], ["Rusty", 0xa85c34]];
for (const [name, color] of METALS) {
  const G = "Metal blocks", hard = { pick: 2, mine: 2, makes: 4 };
  block(G, `${name} plates`, "plates", color, { iron: 1 }, hard);
  block(G, `${name} sheet`, "ripples", color, { iron: 1 }, hard);
  block(G, `${name} grate`, "grate", color, { iron: 1 }, { ...hard, clear: true });
  block(G, `Polished ${name.toLowerCase()}`, "polished", color, { iron: 1 }, hard);
  stairs(G, `${name} metal`, "plates", color, { iron: 1 });
  shape(G, `${name} bars`, [1, 5, 9, 13].map(x => [x, 0, 7, x + 2, 16, 9]), "smooth", color, { iron: 1 }, { makes: 4, use: "You can see through them" });
}

// ---------- Nature, weather and sweets ----------
const N = "Nature blocks", nature = (name, look, tint, cost, more = {}) => block(N, name, look, tint, cost, { makes: 2, mine: 0.8, ...more });
nature("Gravel", "pebbles", 0xa09c98, { 3: 1 });
nature("River pebbles", "pebbles", 0x90a8b8, { 3: 1 });
nature("Rich soil", "powder", 0x553c2a, { 2: 1 });
nature("Rocky dirt", "pebbles", 0x8c6848, { 2: 1 });
nature("Dry mud", "cracked", 0xb08c64, { 2: 1 });
nature("Clay dirt", "smooth", 0xa8b0bc, { 2: 1 });
nature("White sand", "powder", 0xf8f2e2, { 4: 1 });
nature("Red sand", "powder", 0xd07c48, { 4: 1 });
nature("Black sand", "powder", 0x46444c, { 4: 1 });
nature("Pink sand", "powder", 0xf4c4bc, { 4: 1 });
nature("Rippled sand", "ripples", 0xe8d69e, { 4: 1 });
nature("Volcano ash", "powder", 0x86848a, { 3: 1 });
nature("Moss block", "wool", 0x6c9a3c, { 6: 1 });
nature("Autumn grass", "powder", 0xd49a3c, { 1: 1 });
nature("Dry grass", "powder", 0xc4b45e, { 1: 1 });
nature("Jungle grass", "powder", 0x3c9c34, { 1: 1 });
nature("Snow bricks", "bricks", 0xf4faff, { 14: 1 });
nature("Packed snow", "puffs", 0xf0f8ff, { 14: 1 });
nature("Clear ice", "crystal", 0xb4e2fa, { 14: 1 }, { clear: true, glassy: true, slip: true, use: "Slippery!" });
nature("Blue ice", "crystal", 0x78b8f4, { 14: 1 }, { slip: true, use: "Slippery!" });
nature("Frosty ice", "cracked", 0xd4eefa, { 14: 1 }, { slip: true, use: "Slippery!" });
nature("Red mushroom cap", "spots", 0xdc4440, { 6: 1 });
nature("Brown mushroom cap", "smooth", 0xa87c58, { 6: 1 });
nature("Purple mushroom cap", "spots", 0x9c60cc, { 6: 1 });
nature("Mushroom stem", ["rings", "smoothwood"], 0xf2e8d4, { 6: 1 });
nature("Pumpkin block", ["pumpkintop", "pumpkin"], 0xffffff, { 6: 2 });
nature("Smiling pumpkin", ["pumpkintop", "lantern"], 0xffffff, { 6: 2 });
nature("Glowing pumpkin", ["pumpkintop", "lantern"], 0xffffff, { 6: 2, coal: 1 }, { glow: true, use: "Bright at night" });
nature("Melon block", "melon", 0xffffff, { 6: 2 });
nature("Hay bale", ["wool", "hay"], [0xdebc50, 0xffffff], { 6: 2 });
nature("Straw", "weave", 0xe2c264, { 6: 1 });
nature("Honeycomb", "honeycomb", 0xffffff, { 6: 2 });
nature("Sponge", "dots", 0xe8cc58, { 6: 1 });
for (const [name, color] of [["Pink", 0xf07ca4], ["Orange", 0xf4904c], ["Yellow", 0xf2d450], ["Purple", 0xa464d0], ["Blue", 0x4c7ce0], ["White", 0xf4ece4]]) nature(`${name} coral block`, "dots", color, { 4: 1 });
nature("Cactus block", ["rings", "stripes"], 0x62a848, { 6: 2 });
nature("Glow stone", "crystal", 0xffd470, { 3: 1, coal: 1 }, { glow: true, use: "Bright at night" });
nature("Hot coals", "cracked", 0xff7030, { 3: 1, coal: 1 }, { glow: true, use: "Looks hot, but it won't burn you" });
nature("Starry block", "flecks", 0x5058a8, { 3: 1, coal: 1 }, { use: "A piece of the night sky" });
nature("Cloud", "puffs", 0xffffff, { 14: 1 }, { spring: true, use: "Bouncy! Jump on it" });
nature("Storm cloud", "puffs", 0x8a92a4, { 14: 1 }, { spring: true, use: "Bouncy! Jump on it" });
for (const [name, color] of [["Strawberry", 0xf4485c], ["Lime", 0x90e044], ["Blueberry", 0x5470f0], ["Grape", 0xa450d8], ["Orange", 0xff9a30]]) nature(`${name} jelly`, "smooth", color, { 6: 2 }, { clear: true, glassy: true, spring: true, use: "Wobbly and bouncy! Jump on it" });
nature("Candy cane block", "candycane", 0xffffff, { 6: 1 });
nature("Chocolate block", "chocolate", 0xffffff, { 2: 2 });
nature("White chocolate block", "polished", 0xf6e8c8, { 2: 2 });
nature("Gingerbread", "dots", 0xb87238, { 2: 2 });
nature("Cookie block", "speckled", 0xd8a05c, { 2: 2 });
nature("Bubblegum", "smooth", 0xff8cc4, { 6: 2 }, { spring: true, use: "Bouncy! Jump on it" });
nature("Cotton candy block", "puffs", 0xffb8dc, { 6: 2 });
nature("Frosting", "ripples", 0xfff0f4, { 14: 1 });

// ---------- Useful ones ----------
const U = "Handy blocks", handy = (...rest) => block(U, ...rest);
handy("Wooden crate", "weave", 0xc09054, { 7: 4 }, { says: ["It's full of... another, smaller crate!", "Knock, knock. Nobody's in there."], use: "Press T to peek inside" });
handy("Barrel", ["rings", "stripes"], 0xb07a44, { 7: 4 }, { says: ["It smells like pickles!", "Slosh, slosh! Apple juice."], use: "Press T to look inside" });
handy("Furnace", ["polished", "cobble"], 0xa09a94, { 3: 6 }, { says: ["Mmm, warm bread!", "Ding! The pizza is ready."], use: "Press T to check on dinner" });
handy("Beehive", "honeycomb", 0xf0c878, { 7: 3 }, { says: ["Bzzzz! The bees say hello.", "Bzz! They're busy making honey."], use: "Press T to say hi to the bees" });
handy("Mystery block", "carved", 0x8c5cd8, { 7: 2, coal: 1 }, { says: ["It hums a little tune.", "It says: not today!", "You hear a tiny giggle."], use: "Press T to find out", glow: true });
handy("Dispenser", ["polished", "dispenser"], 0x9ab0c4, { 3: 4, iron: 1 }, { does: "dispense", use: "Press T to pop out a surprise ball" });
handy("Workbench", ["parquet", "boards"], 0xc88c50, { 7: 4 }, { does: "workbench", use: "Press T to craft things" });
handy("Basket block", "weave", 0xd6a868, { 7: 2 });
const rung = y => [2, y, 14, 14, y + 2, 15];
for (const [name, look, color, cost] of [["Wooden ladder", "smoothwood", 0xb88850, { 7: 2 }], ["Iron ladder", "smooth", 0xb8c0c8, { iron: 1 }], ["Rainbow ladder", "rainbow", 0xffffff, { 7: 2 }]])
  shape(U, name, [[1, 0, 13.6, 3, 16, 15.4], [13, 0, 13.6, 15, 16, 15.4], ...[1, 5, 9, 13].map(rung)], look, color, cost, { makes: 4, thin: true, climb: true, use: "Put it on a wall. Hold Space to climb" });
shape(U, "Vines", [[0, 0, 15, 16, 16, 15.4]], "foliage", 0x4c9a3c, { 6: 2 }, { makes: 4, thin: true, climb: true, use: "Put them on a wall. Hold Space to climb" });
shape(U, "Rope", [[7, 0, 7, 9, 16, 9]], "stripes", 0xd8b878, { 6: 2 }, { makes: 4, thin: true, climb: true, use: "Hold Space to climb" });
shape(U, "Scaffolding", [[0, 14, 0, 16, 16, 16], ...[[0, 0], [14, 0], [0, 14], [14, 14]].map(([x, z]) => [x, 0, z, x + 2, 14, z + 2])], "smoothwood", 0xd8b468, { 7: 2 }, { makes: 4, thin: true, climb: true, still: true, use: "Hold Space to climb up through it" });
shape(U, "Anvil", [[2, 0, 4, 14, 3, 12], [5, 3, 6, 11, 8, 10], [0, 8, 4, 16, 14, 12]], "smooth", 0x50545e, { iron: 4 }, { says: ["CLANG! CLANG!", "Bonk! That's heavy."], use: "Press T to hit it" });
shape(U, "Cauldron", [[0, 2, 0, 16, 5, 16], [0, 5, 0, 2, 16, 16], [14, 5, 0, 16, 16, 16], [2, 5, 0, 14, 16, 2], [2, 5, 14, 14, 16, 16], [1, 0, 1, 4, 2, 4], [12, 0, 1, 15, 2, 4], [1, 0, 12, 4, 2, 15], [12, 0, 12, 15, 2, 15]], "smooth", 0x44464e, { iron: 3 }, { says: ["Bubble, bubble! It's soup.", "Glub, glub!"], use: "Press T to stir it" });
shape(U, "Drill", [[1, 2, 6, 15, 13, 16], [6, 13, 9, 10, 15, 13], [0, 0, 7, 4, 3, 15], [12, 0, 7, 16, 3, 15]], "hazard", 0xffffff, { iron: 4, coal: 2 }, { does: "drill", use: "Press T to dig a tunnel" });
LIST.at(-1).shape.push(...[[4, 4, 4, 12, 12, 6], [5, 5, 2, 11, 11, 4], [6, 6, 0, 10, 10, 2], [7, 7, -2, 9, 9, 0]].map(b => [...b, tile("ripples"), 0xc4ccd4])); // the pointy end
shape(U, "Blaster box", [[1, 2, 0, 15, 13, 11], [3, 13, 1, 13, 16, 10], [0, 0, 1, 4, 2, 11], [12, 0, 1, 16, 2, 11]], "polished", 0x5a8ad8, { 3: 6, iron: 3 }, { bag: 200, blasts: true, faces: true, use: "Press T to load it. It shoots or pours out what's inside" });
LIST.at(-1).shape.push(...[[4, 4, 11, 12, 12, 14], [3, 3, 14, 13, 13, 16]].map(b => [...b, tile("polished"), 0xf0a030]), [5, 5, 15.8, 11, 11, 16.1, tile("smooth"), 0x24262c]); // the end things come out of
shape(U, "Boss bell", [[1, 0, 6, 3, 16, 10], [13, 0, 6, 15, 16, 10], [1, 14, 6, 15, 16, 10], [0, 0, 4, 4, 1, 12], [12, 0, 4, 16, 1, 12]], "polished", 0x3a2a5a, { iron: 20, coal: 10, 3: 20 }, { does: "boss", still: true, use: "Press T to call the final boss" });
LIST.at(-1).shape.push(...[[7, 12, 7, 9, 14, 9], [5.5, 10, 5.5, 10.5, 12, 10.5], [4.5, 6, 4.5, 11.5, 10, 11.5], [3.8, 5, 3.8, 12.2, 6, 12.2]].map(b => [...b, tile("smooth"), 0xf0c030]), [7.2, 3.6, 7.2, 8.8, 5, 8.8, tile("smooth"), 0xff4020]);
shape(U, "Doomzolt trophy", [[3, 0, 3, 13, 3, 13], [5, 3, 5, 11, 5, 11]], "polished", 0x3a2a5a, null, { glow: true, says: ["You beat Doomzolt! Champion of jcraft!", "It still growls a little.", "So shiny!"], use: "You get it for beating the final boss. Press T to admire it" });
LIST.at(-1).shape.push(...[[5, 5, 5.5, 11, 10, 10.5], [5.5, 6, 3.5, 10.5, 8, 5.5], [3, 9, 7, 5, 13, 9], [11, 9, 7, 13, 13, 9], [5, 10, 5.5, 11, 11.4, 10.5], [5, 11.4, 5.5, 6.4, 13, 7], [7.3, 11.4, 5.5, 8.7, 13.6, 7], [9.6, 11.4, 5.5, 11, 13, 7]].map(b => [...b, tile("smooth"), 0xf0c030]), ...[5.8, 8.6].map(x => [x, 8.2, 5.2, x + 1.6, 9.2, 5.6, tile("smooth"), 0xff3050]));
shape(U, "Chicken egg", [[6.2, 0.4, 6.2, 9.8, 4.2, 9.8], [6.8, 0, 6.8, 9.2, 5, 9.2], [7.2, 5, 7.2, 8.8, 5.5, 8.8]], "smooth", 0xf6ead6, null, { thin: true, food: 4, meal: "Egg", still: true, use: "Hens lay them. Press T to eat it" });

// The Antenna of Story mode: a lattice mast on a control box, with a dish facing -z.
shape(U, "Antenna", [...[[4.5, 8], [10.5, 8], [4.5, 13], [10.5, 13]].map(([x, z]) => [x, 2, z, x + 1, 22, z + 1]), ...[7, 12, 17, 21].flatMap(y => [[5.5, y, 8.2, 10.5, y + 0.8, 8.8], [5.5, y, 13.2, 10.5, y + 0.8, 13.8], [4.7, y, 9, 5.3, y + 0.8, 13], [10.7, y, 9, 11.3, y + 0.8, 13]]), [7, 20, 10, 9, 28, 12]], "smooth", 0xb8c0c8, null, { does: "antenna", still: true, use: "Press T to listen for signals from far away" });
LIST.at(-1).shape.push(
  // Base, control box with a screen and lights, and two cross aerials up top
  ...[[0, 0, 0, 16, 2, 16]].map(b => [...b, tile("plates"), 0x8a929c]),
  ...[[1, 2, 1, 10, 9, 6]].map(b => [...b, tile("polished"), 0x4a6a9a]),
  [2, 4.5, 0.6, 7, 8, 1, tile("smooth"), 0x50f090], [8, 6.5, 0.6, 9, 7.5, 1, tile("smooth"), 0xff4030], [8, 4.5, 0.6, 9, 5.5, 1, tile("smooth"), 0xffc830], [2, 2.8, 0.6, 7, 3.6, 1, tile("smooth"), 0x202830],
  ...[[3, 25, 10.5, 13, 26, 11.5], [5, 28, 10.5, 11, 29, 11.5], [3, 24, 10.5, 4, 27, 11.5], [12, 24, 10.5, 13, 27, 11.5]].map(b => [...b, tile("smooth"), 0x707884]),
  // The dish: a round bowl drawn in rows, deeper in the middle and leaning back to look at the sky
  ...[[3, 5], [5, 7], [7, 8], [8, 9], [9, 9], [8, 9], [7, 8], [5, 7], [3, 5]].flatMap(([, w], i) => {
    const y = 9 + i * 2, out = [];
    for (let x = 8 - w; x < 8 + w; x++) {
      const r = Math.hypot(x + 0.5 - 8, y + 1 - 18), [depth, color] = r > 7 ? [4.5, 0xf6f9fd] : r > 4.5 ? [5.5, 0xc4cedc] : [6.5, 0x8e9bb0];
      const z = depth + i * 0.25, last = out.at(-1);
      if (last && last[7] === color) last[3] = x + 1; else out.push([x, y, z, x + 1, y + 2, z + 1.5, tile("smooth"), color]);
    }
    return out;
  }),
  // Feed arm and horn in front of the dish, and the red tip
  ...[[7.5, 11.5, 0.5, 8.5, 12.5, 5], [7.5, 12.5, 0.5, 8.5, 17, 1.5]].map(b => [...b, tile("smooth"), 0x50565e]),
  [6.5, 16.5, 0, 9.5, 19.5, 2, tile("smooth"), 0xf09020], [7.3, 28, 10.3, 8.7, 31, 11.7, tile("smooth"), 0xff2818]);

// The Forge of Story mode: a brick oven with a glowing mouth, bellows and a chimney.
shape(U, "Forge", [[0, 0, 0, 16, 3, 16], [1, 3, 1, 15, 12, 15], [0, 12, 0, 16, 14, 16], [5, 14, 5, 11, 22, 11], [4, 22, 4, 12, 24, 12]], "bricks", 0x9a5a48, null, { does: "forge", still: true, use: "Press T to make steel" });
LIST.at(-1).shape.push(...[[4, 3, 0.4, 12, 9, 1.2], [5, 9, 0.4, 11, 10.4, 1.2]].map(b => [...b, tile("smooth"), 0x24201e]), [5, 3.4, 0.2, 11, 8, 0.8, tile("smooth"), 0xff8a20], [6, 3.4, 0, 10, 6, 0.5, tile("smooth"), 0xffe060], [6.4, 24, 6.4, 9.6, 24.6, 9.6, tile("smooth"), 0x24201e], [15, 4, 5, 18, 9, 11, tile("smoothwood"), 0xb07a44], [14.6, 5.6, 7.2, 15.2, 7.4, 8.8, tile("smooth"), 0x50545e]);

// The launch pad and the Moon rocket of Story mode. They're far bigger than one block: the rocket is 3 blocks wide and 15 tall.
const round = (x, y, z, r, tall, color, look = "smooth") => [[x - r, y, z - r * 0.55, x + r, y + tall, z + r * 0.55], [x - r * 0.55, y, z - r, x + r * 0.55, y + tall, z + r], [x - r * 0.8, y, z - r * 0.8, x + r * 0.8, y + tall, z + r * 0.8]].map(b => [...b, tile(look), color]);
const painted = (boxes, color, look = "smooth") => boxes.map(b => [...b, tile(look), color]);
shape(U, "Launch pad", [[-32, 0, -32, 48, 3, 48]], "plates", 0x8a8e96, null, { does: "launch", still: true, use: "Where the Moon rocket stands. Press T for a countdown" });
LIST.at(-1).shape.push(
  ...painted([[-32, 3, -32, 48, 3.4, -26], [-32, 3, 42, 48, 3.4, 48], [-32, 3, -26, -26, 3.4, 42], [42, 3, -26, 48, 3.4, 42]], 0xffffff, "hazard"), // a striped edge
  ...round(8, 3, 8, 20, 1.2, 0x3a3e46), // the scorched ring in the middle
  ...painted([[-30, 3, 36, -24, 150, 38], [-30, 3, 44, -24, 150, 46], [-30, 3, 36, -28, 150, 46], [-26, 3, 36, -24, 150, 46]], 0xd83a30), // the tower
  ...painted([20, 40, 60, 80, 100, 120, 140].map(y => [-31, y, 35, -23, y + 3, 47]), 0xf4f4f0),
  ...painted([[-24, 96, 39, -2, 99, 43], [-24, 140, 39, -8, 143, 43]], 0xd83a30), // arms that hold the rocket
  [-29, 150, 39, -25, 162, 43, tile("smooth"), 0x50545e], [-28.5, 162, 39.5, -25.5, 165, 42.5, tile("smooth"), 0xff4030],
);
shape(U, "Moon rocket", [], "smooth", 0xf4f4f0, null, { does: "rocket-ship", still: true, use: "It flies to the Moon, when every part is ready" });
LIST.at(-1).shape.push(
  ...[[-10, -10], [26, -10], [-10, 26], [26, 26]].flatMap(([x, z]) => [...round(x, 0, z, 7, 8, 0x3a3e46), ...round(x, 8, z, 8, 58, 0xf4f4f0), ...round(x, 66, z, 6, 6, 0xd83a30), ...round(x, 72, z, 3.5, 6, 0xd83a30)]), // four boosters
  ...round(8, 0, 8, 12, 10, 0x3a3e46), ...round(8, 10, 8, 24, 6, 0x50545e), // the engine
  ...round(8, 16, 8, 24, 44, 0xf4f4f0), ...round(8, 60, 8, 24.4, 8, 0xd83a30), ...round(8, 68, 8, 24, 50, 0xf4f4f0), ...round(8, 118, 8, 24.4, 5, 0x2a2c32), ...round(8, 123, 8, 24, 37, 0xf4f4f0), ...round(8, 160, 8, 24.4, 8, 0xd83a30),
  ...round(8, 168, 8, 21, 14, 0xd83a30), ...round(8, 182, 8, 17, 14, 0xd83a30), ...round(8, 196, 8, 12, 14, 0xd83a30), ...round(8, 210, 8, 7, 14, 0xd83a30), ...round(8, 224, 8, 3, 12, 0xc0c8d2), // the nose
  ...painted([[7, 16, -34, 9, 56, -16], [7, 16, 32, 9, 56, 50], [-34, 16, 7, -16, 56, 9], [32, 16, 7, 50, 56, 9]], 0xd83a30), // fins
  ...[b => b, ([x0, y0, z0, x1, y1, z1, ...rest]) => [x0, y0, 16 - z1, x1, y1, 16 - z0, ...rest]].flatMap(side => [ // the same on the front and the back
    ...painted([[2, 134, -16.6, 14, 150, -15], [0, 132, -16.4, 16, 152, -15.6]], 0x50545e), [3, 135, -17, 13, 149, -16, tile("glass"), 0x7ac8f0], // the window
    ...painted([[3, 78, -16.4, 13, 80, -15.8], [3, 84, -16.4, 13, 86, -15.8], [3, 90, -16.4, 13, 92, -15.8]], 0x2a60c0), [2, 20, -16.4, 14, 44, -15.8, tile("plates"), 0x8a8e96], // stripes and the door
  ].map(side)),
);

// More machines of Story mode.
shape(U, "Generator", [[0, 0, 0, 16, 2, 16], [1, 2, 2, 15, 12, 14], [3, 12, 4, 13, 14, 12]], "plates", 0x5a7a9a, null, { does: "machine", still: true, use: "Makes electricity. Press T to make batteries" });
LIST.at(-1).shape.push(...painted([[2, 14, 6, 5, 20, 10], [11, 14, 6, 14, 20, 10]], 0xd07a48), ...painted([[2.5, 20, 6.5, 4.5, 21, 9.5], [11.5, 20, 6.5, 13.5, 21, 9.5]], 0xffe060), [4, 4, 1.4, 12, 10, 2, tile("smooth"), 0x24262c], [5, 5, 1.2, 8, 7, 1.6, tile("smooth"), 0x40e070], [9, 5, 1.2, 11, 9, 1.6, tile("smooth"), 0xffe060]);
shape(U, "Circuit bench", [[0, 10, 0, 16, 12, 16], [1, 0, 1, 3, 10, 3], [13, 0, 1, 15, 10, 3], [1, 0, 13, 3, 10, 15], [13, 0, 13, 15, 10, 15]], "smoothwood", 0xc09054, null, { does: "machine", still: true, use: "For tiny, clever parts. Press T to make circuits" });
LIST.at(-1).shape.push([2, 12, 6, 9, 12.6, 13, tile("smooth"), 0x1c8a50], ...painted([[3, 12.6, 7, 4.4, 13.2, 8.4], [6, 12.6, 10, 8, 13.2, 11.4]], 0x24262c), [11, 12, 9, 14, 19, 12, tile("smooth"), 0x50545e], [10, 18, 4, 14, 19, 10, tile("smooth"), 0x50545e], [11, 16.6, 4, 13, 18, 6, tile("smooth"), 0xfff4c0], [11, 12, 2, 12, 12.8, 7, tile("smooth"), 0xc0c8d2]);
shape(U, "Deep drill", [[0, 0, 0, 16, 3, 16], [2, 3, 2, 14, 14, 14], [5, 14, 5, 11, 26, 11]], "hazard", 0xffffff, null, { does: "deepdrill", still: true, use: "Drills right through the bedrock. Put it down at the very bottom of the world and press T" });
LIST.at(-1).shape.push(...painted([[0, 3, 0, 2, 20, 2], [14, 3, 0, 16, 20, 2], [0, 3, 14, 2, 20, 16], [14, 3, 14, 16, 20, 16], [0, 20, 0, 16, 22, 16]], 0x50545e), [6, 26, 6, 10, 30, 10, tile("smooth"), 0xd83a30], [6, -4, 6, 10, 0, 10, tile("ripples"), 0xc4ccd4], [4, 6, 1.4, 12, 11, 2, tile("smooth"), 0x8ae8f0]);

shape(U, "Pearl clam", [[2, 0, 3, 14, 3, 13], [3, 3, 4, 13, 4, 12]], "ripples", 0xd8a8c8, null, { thin: true, still: true, mine: 1.2, use: "It lives on the sea floor, and has a pearl inside" });
LIST.at(-1).shape.push(...painted([[2, 5, 11, 14, 8, 13], [3, 8, 12, 13, 10, 13.6], [4, 10, 12.6, 12, 11.4, 14]], 0xe8b8d8, "ripples"), [6.5, 4, 6.5, 9.5, 7, 9.5, tile("smooth"), 0xfff8f0], [7.2, 6.2, 6.2, 8.2, 6.8, 6.8, tile("smooth"), 0xffffff]);
shape(U, "Fuel refinery", [[0, 0, 0, 16, 2, 16], [1, 2, 1, 9, 14, 9], [2, 14, 2, 8, 16, 8]], "plates", 0x8a9aa8, null, { does: "machine", still: true, use: "Turns deep crystals into rocket fuel" });
LIST.at(-1).shape.push(...round(12, 2, 11, 3.4, 16, 0xe0a030), ...round(12, 18, 11, 2.4, 2, 0x50545e), ...painted([[9, 10, 4, 11, 11.4, 6], [11, 10, 4, 12.4, 18, 6], [4, 16, 4, 6, 24, 6]], 0xc0c8d2), [3, 5, 0.4, 7, 9, 1, tile("smooth"), 0x60e0ff], [4.4, 24, 4.4, 5.6, 26, 5.6, tile("smooth"), 0xff8a20]);

// Things of the Moon, in Story mode.
block(U, "Moonstone ore", "crystal", 0x7ab8ff, null, { glow: true, mine: 2.4, use: "Glowing blue stone from the Moon" });
shape(U, "Moon beacon", [[2, 0, 2, 14, 3, 14], [6, 3, 6, 10, 20, 10]], "plates", 0xc0c8d2, null, { still: true, does: "beacon", use: "Marks your Moon base. Its light can be seen from far away" });
LIST.at(-1).shape.push(...round(8, 20, 8, 5, 5, 0x7ab8ff, "crystal"), ...round(8, 25, 8, 3, 3, 0xd0e8ff, "crystal"), ...painted([[4, 8, 7, 12, 9, 9], [7, 12, 4, 9, 13, 12]], 0x50545e));
shape(U, "Sun Blocker", [[-8, 0, -8, 24, 6, 24], [-4, 6, -4, 20, 30, 20], [0, 30, 0, 16, 44, 16]], "plates", 0x3a2a5a, null, { still: true, does: "sunblocker", use: "Doomzolt's machine for blocking out the sun" });
LIST.at(-1).shape.push(...round(8, 44, 8, 14, 4, 0x24202c), ...round(8, 48, 8, 18, 3, 0x24202c), ...round(8, 51, 8, 22, 3, 0x3a2a5a), ...round(8, 54, 8, 9, 10, 0xb040f0, "crystal"), ...painted([[-5, 10, -5, 21, 12, 21], [-5, 22, -5, 21, 24, 21]], 0xb040f0, "light"), [2, 12, -4.6, 14, 20, -4, tile("smooth"), 0xff3050], [2, 12, 20, 14, 20, 20.6, tile("smooth"), 0xff3050]);
LIST.at(-1).shape = LIST.at(-1).shape.map(([x0, y0, z0, x1, y1, z1, ...rest]) => [x0 * 2 - 8, y0 * 2, z0 * 2 - 8, x1 * 2 - 8, y1 * 2, z1 * 2 - 8, ...rest]); // twice as big: it's 8 blocks tall

export const BUILDING = LIST;
