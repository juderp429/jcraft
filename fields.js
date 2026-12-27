// Sports fields beside the towns. Like schools and shops, they were added to a map that people had already built on, so each
// one goes into region.schools with everything it changes, and World leaves it out where the player has built: see putSchool.

import { hash, H, WATER_TOP } from "./world.js";
import { BLOCKS, named, GRASS, DIRT, STONE, SAND, WOOD, LEAVES, CONCRETE, LAMP, LAVA, WATER, SNOW, BEDROCK, COAL_ORE, IRON_ORE, RED, BIRCH, PINE, CHERRY, MAPLE, ASPEN, RED_ROCK, BLACK_ROCK, MUD } from "./blocks.js";

const MARGIN = 6; // how far the ground slopes back to what it was
const SOIL = new Set([GRASS, DIRT, STONE, SAND, SNOW, BEDROCK, COAL_ORE, IRON_ORE, RED_ROCK, BLACK_ROCK, MUD]), LEAFY = new Set([LEAVES, PINE, CHERRY, MAPLE, ASPEN]), TRUNK = new Set([WOOD, BIRCH]);

// Each draws itself with put(across, up, along, block, way), where way 0 faces the start and 1 faces the far end.
const helpers = put => ({
  put,
  area: (a, b, c, d, block) => { for (let x = a; x <= c; x++) for (let z = b; z <= d; z++) put(x, 0, z, typeof block === "function" ? block(x, z) : block); },
  box: (a, b, c, d, block = "White line") => { for (let x = a; x <= c; x++) for (let z = b; z <= d; z++) if (x === a || x === c || z === b || z === d) put(x, 0, z, block); },
  ring: (x, z, r, block = "White line") => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.abs(Math.hypot(a, b) - r) < 0.5) put(x + a, 0, z + b, block); },
});
const mown = (x, z) => (Math.floor(z / 3) % 2 ? "Field grass" : "Striped field grass");
export const SPORT = {
  soccer: { wide: 17, long: 27, team: ["Red flag", "Blue flag"], draw({ put, area, box, ring }) {
    area(0, 0, 16, 26, mown);
    box(1, 1, 15, 25); area(1, 13, 15, 13, "White line"); ring(8, 13, 3);
    box(4, 1, 12, 5); box(4, 21, 12, 25);
    put(8, 1, 1, "Soccer goal", 1); put(8, 1, 25, "Soccer goal", 0); put(8, 1, 13, "Soccer ball"); put(5, 1, 18, "Soccer ball");
    for (const x of [1, 15]) for (const z of [1, 25]) put(x, 1, z, "Corner flag");
  } },
  football: { wide: 17, long: 31, team: ["Yellow flag", "Green flag"], draw({ put, area, box }) {
    area(0, 0, 16, 30, mown);
    area(1, 1, 15, 4, "Red line"); area(1, 26, 15, 29, "Blue line");
    for (let z = 5; z <= 25; z += 4) area(1, z, 15, z, "White line");
    box(1, 1, 15, 29);
    put(8, 1, 1, "Football goalpost"); put(8, 1, 29, "Football goalpost"); put(8, 1, 15, "Football"); put(4, 1, 11, "Football"); put(0, 1, 15, "Football helmet");
  } },
  hockey: { wide: 15, long: 27, team: ["Blue flag", "White flag"], draw({ put, area, ring }) {
    area(0, 0, 14, 26, "Ice rink");
    area(1, 13, 13, 13, "Red line"); for (const z of [9, 17]) area(1, z, 13, z, "Blue line");
    for (const z of [3, 23]) area(1, z, 13, z, "Red line");
    ring(7, 13, 3, "Blue line");
    for (let x = 0; x < 15; x++) for (let z = 0; z < 27; z++) if ((x === 0 || x === 14 || z === 0 || z === 26) && !(x === 14 && z > 11 && z < 15)) put(x, 1, z, SNOW); // boards, with a way in
    put(7, 1, 3, "Soccer goal", 1); put(7, 1, 23, "Soccer goal", 0); put(7, 1, 13, "Hockey puck"); put(4, 1, 8, "Hockey puck"); put(1, 1, 12, "Hockey stick", 3); put(1, 1, 14, "Hockey stick", 3); put(13, 1, 10, "Ice skates", 2);
  } },
  baseball: { wide: 23, long: 23, team: ["Red flag", "White flag"], draw({ put, area }) {
    area(0, 0, 22, 22, (x, z) => (x + z > 36 ? "Baseball clay" : mown(x, z)));
    area(3, 3, 14, 14, "Baseball clay"); area(5, 5, 12, 12, "Field grass"); area(8, 8, 9, 9, "Baseball clay");
    for (let n = 3; n < 21; n++) { put(3, 0, n, "White line"); put(n, 0, 3, "White line"); }
    put(3, 1, 3, "Home plate", 1); put(13, 1, 3, "Base"); put(13, 1, 13, "Base"); put(3, 1, 13, "Base");
    put(2, 1, 2, "Baseball bat"); put(1, 1, 3, "Baseball glove"); put(8, 1, 8, "Baseball"); put(16, 1, 9, "Baseball");
  } },
  basketball: { wide: 13, long: 21, team: ["Rainbow flag", "Star flag"], draw({ put, area, box, ring }) {
    area(0, 0, 12, 20, "Court floor");
    area(5, 2, 7, 5, "Blue line"); area(5, 15, 7, 18, "Blue line");
    box(0, 0, 12, 20); area(1, 10, 11, 10, "White line"); ring(6, 10, 2);
    box(4, 1, 8, 6); box(4, 14, 8, 19);
    put(6, 1, 1, "Basketball hoop", 1); put(6, 1, 19, "Blue basketball hoop", 0); put(1, 1, 5, "Mini basketball hoop", 3);
    for (const [x, z] of [[6, 10], [3, 6], [9, 15]]) put(x, 1, z, "Basketball");
    put(0, 1, 10, "Ball rack", 3);
  } },
  tennis: { wide: 13, long: 23, team: ["Green flag", "Yellow flag"], draw({ put, area, box }) {
    area(0, 0, 12, 22, "Putting green"); area(2, 1, 10, 21, "Blue court");
    box(2, 1, 10, 21); area(2, 6, 10, 6, "White line"); area(2, 16, 10, 16, "White line"); area(6, 6, 6, 16, "White line");
    for (let x = 1; x < 12; x++) put(x, 1, 11, "Sports net");
    put(4, 1, 4, "Tennis ball"); put(8, 1, 18, "Tennis ball"); put(0, 1, 5, "Tennis racket"); put(0, 1, 17, "Tennis racket");
  } },
  volleyball: { wide: 13, long: 21, team: ["Yellow flag", "Blue flag"], draw({ put, area, box }) {
    area(0, 0, 12, 20, SAND); box(2, 2, 10, 18);
    for (let x = 1; x < 12; x++) { put(x, 1, 10, "Sports net"); put(x, 2, 10, "Sports net"); }
    put(6, 1, 6, "Volleyball"); put(4, 1, 14, "Beach ball"); put(1, 1, 1, "Surfboard"); put(11, 1, 1, "Surfboard");
  } },
  golf: { wide: 23, long: 31, team: ["Checkered flag", "Green flag"], draw({ put, area }) {
    area(0, 0, 22, 30, mown);
    const round = (x, z, r, block) => area(x - r, z - r, x + r, z + r, (a, b) => (Math.hypot(a - x, b - z) <= r + 0.3 ? block : mown(a, b)));
    round(5, 25, 3, "Putting green"); round(17, 24, 4, "Putting green"); round(5, 14, 3, "Putting green"); round(17, 11, 3, "Putting green");
    round(11, 19, 2, SAND); round(11, 8, 2, SAND); round(12, 13, 1, WATER);
    put(5, 1, 26, "Golf hole"); put(17, 1, 25, "Golf hole with a blue flag"); put(5, 1, 15, "Golf hole with a yellow flag"); put(17, 1, 12, "Windmill golf hole");
    for (const x of [5, 17]) { put(x, 0, 2, "Putting green"); put(x, 0, 3, "Putting green"); put(x, 1, 2, "Golf tee"); put(x, 1, 3, "Golf ball"); }
    put(17, 1, 20, "Golf ball"); put(5, 1, 20, "Golf ball"); put(17, 1, 8, "Golf ball"); put(3, 1, 2, "Golf bag"); put(19, 1, 2, "Golf club");
  } },
};
// The rest are only built by the player.
const rink = (put, wide, long) => { for (let x = 0; x < wide; x++) for (let z = 0; z < long; z++) if ((x === 0 || x === wide - 1 || z === 0 || z === long - 1) && !(x === wide - 1 && Math.abs(z - (long >> 1)) < 2)) put(x, 1, z, SNOW); }; // boards, with a way in
Object.assign(SPORT, {
  skating: { wide: 17, long: 23, team: ["Star flag", "Heart flag"], draw({ put, area, ring }) {
    area(0, 0, 16, 22, "Ice rink"); ring(8, 11, 5, "Blue line"); ring(8, 11, 2, "Red line");
    rink(put, 17, 23);
    for (const z of [3, 5, 7]) put(15, 1, z, "Ice skates", 2);
  } },
  roller: { wide: 17, long: 23, team: ["Rainbow flag", "Heart flag"], draw({ put, area, ring }) {
    area(0, 0, 16, 22, (x, z) => ((x >> 1) + (z >> 1)) % 2 ? "Court floor" : "Purple block"); ring(8, 11, 5, "Blue court"); area(7, 10, 9, 12, LAMP);
    rink(put, 17, 23);
    for (const z of [3, 5, 7]) put(15, 1, z, "Roller skates", 2);
  } },
  soccerArena: { ...SPORT.soccer, arena: { wall: CONCRETE, seat: "Blue line" } },
  basketballArena: { ...SPORT.basketball, arena: { wall: "Brick", seat: "Purple block" } },
  hockeyArena: { ...SPORT.hockey, arena: { wall: CONCRETE, seat: RED } },
  boxingArena: { wide: 15, long: 15, team: ["Red flag", "Blue flag"], arena: { wall: "Purple block", seat: RED }, draw({ put, area }) {
    area(0, 0, 14, 14, CONCRETE);
    for (let x = 2; x < 13; x++) for (let z = 2; z < 13; z++) put(x, 1, z, x === 2 || z === 2 || x === 12 || z === 12 ? "Blue court" : "White line");
    for (let n = 3; n < 12; n++) { put(n, 2, 2, "Sports net"); put(n, 2, 12, "Sports net"); if (n !== 7) { put(2, 2, n, "Sports net", 2); put(12, 2, n, "Sports net", 2); } }
    for (const x of [2, 12]) for (const z of [2, 12]) put(x, 2, z, x === z ? RED : "Blue line");
    put(0, 1, 0, "Punching bag"); put(14, 1, 14, "Punching bag"); put(0, 1, 13, "Boxing gloves"); put(14, 1, 1, "Boxing gloves");
  } },
  battleArena: { wide: 21, long: 21, team: ["Pirate flag", "Red flag"], arena: { wall: "Red rock", seat: SAND }, draw({ put, area, ring }) {
    area(0, 0, 20, 20, SAND); ring(10, 10, 7, "Red rock"); ring(10, 10, 3, "Red rock");
    for (const x of [4, 16]) for (const z of [4, 16]) { for (let up = 1; up < 5; up++) put(x, up, z, "Stone"); put(x, 5, z, LAMP); }
  } },
});
const AROUND = 6; // how much seats and a wall add on each side of an arena
function arena({ wide, long, team, draw, arena: { wall, seat } }) {
  const cells = new Map(), all = wide + AROUND * 2, deep = long + AROUND * 2, mid = all >> 1;
  const put = (a, up, b, block, way = 0) => cells.set([a, up, b].join(), [a, up, b, typeof block === "string" ? named(block) : block, way]);
  for (let a = 0; a < all; a++) for (let b = 0; b < deep; b++) {
    const out = Math.max(AROUND - a, a - AROUND - wide + 1, AROUND - b, b - AROUND - long + 1), gate = Math.abs(a - mid) < 2; // out: 1 is a path, 2 to 5 are seats and 6 is the wall
    if (out < 1) continue;
    put(a, 0, b, CONCRETE);
    if (out === AROUND) for (let up = gate ? 4 : 1; up < 8; up++) put(a, up, b, up === 7 && (a + b) % 5 === 0 ? LAMP : wall);
    else if (out > 1 && !gate) for (let up = 1; up < out; up++) put(a, up, b, up === out - 1 && (a + b) % 2 ? seat : CONCRETE);
  }
  draw(helpers((a, up, b, ...rest) => put(a + AROUND, up, b + AROUND, ...rest)));
  put(mid, 5, 1, "Scoreboard", 1); put(mid, 5, deep - 2, "Scoreboard");
  for (const [n, a] of [0, all - 1].entries()) for (const b of [0, deep - 1]) put(a, 8, b, team[n]);
  return { wide: all, long: deep, play: [AROUND, AROUND, wide, long], cells: [...cells.values()] };
}
const STAND = 4; // the seats take this much more, on one side

function design(sport) {
  if (SPORT[sport].arena) return arena(SPORT[sport]);
  const { wide, long, team, draw } = SPORT[sport], cells = new Map();
  const put = (a, up, b, block, way = 0) => cells.set([a, up, b].join(), [a, up, b, typeof block === "string" ? named(block) : block, way]);
  for (let a = 0; a < wide + STAND; a++) for (let b = 0; b < long; b++) put(a, 0, b, "Field grass");
  draw(helpers(put));
  for (let b = 5; b < long - 5; b++) for (let i = 0; i < 3; i++) for (let up = 1; up <= i + 1; up++) put(wide + 1 + i, up, b, up === i + 1 && b % 4 < 2 ? RED : CONCRETE);
  put(wide + 3, 4, long >> 1, "Scoreboard", 2);
  put(wide + 2, 1, 3, team[0], 2); put(wide + 2, 1, long - 4, team[1], 2);
  for (const b of [0, long - 1]) { for (let up = 1; up < 6; up++) put(wide + 2, up, b, CONCRETE); put(wide + 2, 6, b, LAMP); }
  return { wide: wide + STAND, long, play: [0, 0, wide, long], cells: [...cells.values()] };
}

// Works out everything that changes when a field goes here, with its corner at x, z. land: get(x, y, z), ground(x, z) and wet(x, z).
function lay({ get, ground, wet }, plan, x, z, level) {
  const wide = plan.wide + MARGIN * 2, long = plan.long + MARGIN * 2, cells = [], turned = [], boards = [], put = (a, y, b, block) => { if (get(a, y, b) !== block) cells.push([a, y, b, block]); };
  for (let a = x; a < x + wide; a++) for (let b = z; b < z + long; b++) {
    const was = ground(a, b), sea = wet(a, b), out = Math.max(x + MARGIN - a, a - (x + wide - MARGIN - 1), z + MARGIN - b, b - (z + long - MARGIN - 1), 0), t = out / (MARGIN + 1);
    const h = Math.round(level + (was - level) * t * t * (3 - 2 * t)), top = sea ? SAND : get(a, was, b), under = top === SAND || top === RED_ROCK || top === BLACK_ROCK ? top : DIRT;
    if (h !== was) {
      for (let y = Math.min(was, h - 1); y < h; y++) put(a, y, b, under);
      put(a, h, b, top);
    }
    for (let y = h + 1; y < H; y++) if (out === 0 || h !== was || y > h + 1 || TRUNK.has(get(a, y, b))) put(a, y, b, sea && y <= WATER_TOP ? WATER : 0); // small plants on the slopes may stay
  }
  // The leaves of trees that stood here
  const inside = (a, b) => a >= x && b >= z && a < x + wide && b < z + long;
  for (let a = x - 3; a < x + wide + 3; a++) for (let b = z - 3; b < z + long + 3; b++) if (!inside(a, b)) {
    let kept = false;
    for (let i = -3; i <= 3 && !kept; i++) for (let k = -3; k <= 3 && !kept; k++) if (!inside(a + i, b + k)) for (let y = ground(a + i, b + k) + 1; y < H; y++) if (TRUNK.has(get(a + i, y, b + k))) { kept = true; break; }
    if (!kept) for (let y = WATER_TOP; y < H; y++) if (LEAFY.has(get(a, y, b))) put(a, y, b, 0);
  }
  for (const [a, up, b, block, way] of plan.cells) {
    const at = [x + MARGIN + a, level + up, z + MARGIN + b];
    cells.push([...at, block]);
    if (way) turned.push([...at, way]);
    if (BLOCKS[block]?.sign) boards.push(at);
  }
  return { cells, turned, boards };
}

const SLIDE = 36; // how far it may move over to find room
// Builds a field in front of the player, who faces the way [dx, dz]. Returns { court, before } or { problem }.
// before: what was there, to undo it: see removeCourt.
export function buildCourt(world, sport, [px, pz], [dx, dz]) {
  const plan = design(sport), wide = plan.wide + MARGIN * 2, long = plan.long + MARGIN * 2, near = MARGIN - 2; // you end up on the edge of it, looking at it
  const x0 = dx > 0 ? px - near : dx < 0 ? px + near - wide + 1 : px - (wide >> 1), z0 = dz > 0 ? pz - near : dz < 0 ? pz + near - long + 1 : pz - (long >> 1);
  // Everything that has to stay: [x, z, how wide, how long, what to say about it]
  const keep = [...world.settlements.map(s => [s.x - s.half, s.z - s.half, s.half * 2 + 1, s.half * 2 + 1, "There's a town in the way."]),
    ...world.schools.filter(s => s.field).map(s => [s.x + MARGIN, s.z + MARGIN, s.wide - MARGIN * 2, s.deep - MARGIN * 2, "There's a sports field here already."]),
    ...world.courts.map(c => [c.x, c.z, c.wide, c.deep, "There's a sports field here already."]), ...world.lakes.map(l => [l.mouth[0] - 3, l.mouth[2] - 3, 7, 7, "There's a cave in the way."])];
  for (const [n, block] of world.edits) if (block && !world.piled.has(n) && ![WATER, GRASS, DIRT, SAND, SNOW].includes(block)) keep.push([n % world.w, Math.floor(n / world.w) % world.d, 1, 1, "Something you built is in the way, and I don't want to break it."]);
  const wrong = (x, z) => {
    if (x < 10 || z < 10 || x + wide > world.w - 10 || z + long > world.d - 10) return "That's too close to the edge of the world.";
    for (const a of [x - 7, x + wide + 6]) for (const b of [z - 7, z + long + 6]) if (!world.loaded(a, b)) return "The land over there isn't ready yet. Try again in a moment.";
    return keep.find(([a, b, w2, l2]) => x < a + w2 && a < x + wide && z < b + l2 && b < z + long)?.[4];
  };
  // The nearest place with room. If it's far off, say which way to go.
  let best = null;
  const problem = wrong(x0, z0);
  if (problem) for (let a = -160; a <= 160; a += 4) for (let b = -160; b <= 160; b += 4) { const away = Math.hypot(a, b); if (away <= 160 && (!best || away < best.away) && !wrong(x0 + a, z0 + b)) best = { a, b, away }; }
  if (problem && (!best || best.away > SLIDE)) {
    if (!best) return { problem: `${problem} Go farther out, to open ground.` };
    const ahead = best.a * dx + best.b * dz, right = best.b * dx - best.a * dz, way = Math.abs(ahead) > Math.abs(right) ? (ahead > 0 ? "straight ahead" : "behind you") : right > 0 ? "to your right" : "to your left";
    return { problem: `${problem} There's room about ${Math.round(best.away / 10) * 10} blocks ${way}.` };
  }
  const x = x0 + (best?.a ?? 0), z = z0 + (best?.b ?? 0);
  const tops = new Map(), key = (a, b) => a + world.w * b, get = (a, y, b) => world.get(a, y, b);
  const ground = (a, b) => { const k = key(a, b); if (!tops.has(k)) { let y = H - 1; while (y > 0 && !SOIL.has(get(a, y, b))) y--; tops.set(k, y); } return tops.get(k); };
  const heights = [];
  for (let a = MARGIN; a < wide - MARGIN; a += 2) for (let b = MARGIN; b < long - MARGIN; b += 2) heights.push(ground(x + a, z + b));
  const level = Math.max(WATER_TOP + 2, Math.min(H - 12, heights.sort((a, b) => a - b)[heights.length >> 1]));
  const { cells, turned, boards } = lay({ get, ground, wet: (a, b) => get(a, WATER_TOP, b) === WATER }, plan, x, z, level), before = new Map();
  for (const [a, y, b, block] of cells) {
    const n = world.index(a, y, b);
    if (!before.has(n)) before.set(n, [a, y, b, get(a, y, b), world.edits.get(n)]);
    world.set(a, y, b, block, true);
  }
  for (const [a, y, b, way] of turned) world.turned.set(world.index(a, y, b), way);
  const court = { field: sport, y: level, wide: plan.wide, deep: plan.long, pitch: pitchOf(plan, x, z), x: x + MARGIN, z: z + MARGIN };
  world.courts.push(court);
  return { court, moved: !!best, before: [...before.values()], area: [x - 3, z - 3, x + wide + 3, z + long + 3] };
}
// Puts back what was there.
export function removeCourt(world, { court, before }) {
  for (const [a, y, b, block, edit] of before) {
    world.set(a, y, b, block, true);
    if (edit === undefined) world.edits.delete(world.index(a, y, b));
    world.turned.delete(world.index(a, y, b));
  }
  world.courts.splice(world.courts.indexOf(court), 1);
}

const pitchOf = ({ play: [a, b, wide, long] }, x, z) => [x + MARGIN + a, z + MARGIN + b, wide, long]; // where the players go

// Which sport each town plays
function share(towns, seed) {
  const villages = ["basketball", "golf", "football", "tennis"], turn = Math.floor(hash(3, 4, seed + 81) * 4);
  let n = 0;
  return towns.map(t => (t.city ? { plains: "soccer", snow: "hockey", desert: "baseball", ocean: "volleyball" }[t.biome] : villages[(turn + n++) % 4]));
}

// region: from makeRegion, w wide. All in its own coordinates, counted from its corner.
export function planFields(region, w) {
  const { settlements, seed } = region, fields = [], get = (x, y, z) => region.cells[x + w * (z + w * y)];
  if (!settlements?.length) return fields;
  const ground = new Uint8Array(w * w), wet = new Uint8Array(w * w);
  for (let z = 0; z < w; z++) for (let x = 0; x < w; x++) {
    let y = H - 1;
    while (y > 0 && !SOIL.has(get(x, y, z))) y--;
    ground[x + w * z] = y;
    wet[x + w * z] = get(x, WATER_TOP, z) === WATER ? 1 : 0;
  }
  const taken = [{ x: w / 2 - 14, z: w / 2 - 14, wide: 28, long: 28 }, ...settlements.map(s => ({ x: s.x - s.half - 2, z: s.z - s.half - 2, wide: s.half * 2 + 5, long: s.half * 2 + 5 })),
    ...(region.lakes ?? []).map(l => ({ x: l.mouth[0] - 5, z: l.mouth[2] - 5, wide: 11, long: 11 }))];
  const clash = (x, z, wide, long) => x < 4 || z < 4 || x + wide > w - 4 || z + long > w - 4 || taken.some(t => x < t.x + t.wide && t.x < x + wide && z < t.z + t.long && t.z < z + long);

  share(settlements, seed).forEach((sport, n) => {
    const town = settlements[n], plan = design(sport), wide = plan.wide + MARGIN * 2, long = plan.long + MARGIN * 2, sites = [];
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const away of [3, 9, 16]) for (let slide = -30; slide <= 30; slide += 6) {
      const x = dx > 0 ? town.x + town.half + away : dx < 0 ? town.x - town.half - away - wide : town.x + slide - (wide >> 1);
      const z = dz > 0 ? town.z + town.half + away : dz < 0 ? town.z - town.half - away - long : town.z + slide - (long >> 1);
      if (clash(x, z, wide, long)) continue;
      const heights = [];
      let sea = 0, wild = 0;
      for (let a = 1; a < wide; a += 3) for (let b = 1; b < long; b += 3) { const i = x + a + w * (z + b); heights.push(ground[i]); sea += wet[i]; wild += region.zone?.[i] ? 1 : 0; }
      heights.sort((a, b) => a - b);
      const level = Math.max(WATER_TOP + 2, Math.min(32, heights[heights.length >> 1])), off = heights.reduce((s, h) => s + Math.abs(h - level), 0) / heights.length;
      if (Math.max(level - heights[0], heights.at(-1) - level) > 15) continue;
      sites.push({ x, z, level, cost: off + (sea * 3 + wild * 4) / heights.length + (away + Math.abs(slide)) * 0.04 });
    }
    const site = sites.sort((a, b) => a.cost - b.cost).find(({ x, z, level }) => { // no caves, tunnels or lava just below
      for (let a = 0; a < wide; a++) for (let b = 0; b < long; b++) { const top = Math.min(level, ground[x + a + w * (z + b)]); for (let y = Math.max(1, top - 3); y <= top; y++) if (!get(x + a, y, z + b) || get(x + a, y, z + b) === LAVA) return false; }
      return true;
    });
    if (!site) return;
    const { x, z, level } = site, spot = { x, z, wide, long }, changes = [];
    const { cells, turned, boards } = lay({ get, ground: (a, b) => ground[a + w * b], wet: (a, b) => wet[a + w * b] }, plan, x, z, level);
    taken.push(spot);
    for (const [a, y, b, block] of cells) changes.push(a + w * (b + w * y), block);
    fields.push({ field: sport, newest: true, town: [town.x, town.z], x, y: level, z, wide, deep: long, cells: [], turned, boards, signs: [], changes: Int32Array.from(changes), pitch: pitchOf(plan, x, z) });
  });
  return fields;
}
