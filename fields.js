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
const SPORT = {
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
const STAND = 4; // the seats take this much more, on one side

function design(sport) {
  const { wide, long, team, draw } = SPORT[sport], cells = new Map();
  const put = (a, up, b, block, way = 0) => cells.set([a, up, b].join(), [a, up, b, typeof block === "string" ? named(block) : block, way]);
  for (let a = 0; a < wide + STAND; a++) for (let b = 0; b < long; b++) put(a, 0, b, "Field grass");
  draw(helpers(put));
  for (let b = 5; b < long - 5; b++) for (let i = 0; i < 3; i++) for (let up = 1; up <= i + 1; up++) put(wide + 1 + i, up, b, up === i + 1 && b % 4 < 2 ? RED : CONCRETE);
  put(wide + 3, 4, long >> 1, "Scoreboard", 2);
  put(wide + 2, 1, 3, team[0], 2); put(wide + 2, 1, long - 4, team[1], 2);
  for (const b of [0, long - 1]) { for (let up = 1; up < 6; up++) put(wide + 2, up, b, CONCRETE); put(wide + 2, 6, b, LAMP); }
  return { wide: wide + STAND, long, play: wide, cells: [...cells.values()] };
}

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
    const { x, z, level } = site, changes = [], turned = [], boards = [], put = (a, y, b, block) => { if (get(a, y, b) !== block) changes.push(a + w * (b + w * y), block); };
    taken.push({ x, z, wide, long });
    for (let a = x; a < x + wide; a++) for (let b = z; b < z + long; b++) {
      const i = a + w * b, was = ground[i], out = Math.max(x + MARGIN - a, a - (x + wide - MARGIN - 1), z + MARGIN - b, b - (z + long - MARGIN - 1), 0), t = out / (MARGIN + 1);
      const h = Math.round(level + (was - level) * t * t * (3 - 2 * t)), top = wet[i] ? SAND : get(a, was, b), under = top === SAND || top === RED_ROCK || top === BLACK_ROCK ? top : DIRT;
      if (h !== was) {
        for (let y = Math.min(was, h - 1); y < h; y++) put(a, y, b, under);
        put(a, h, b, top);
      }
      for (let y = h + 1; y < H; y++) if (out === 0 || h !== was || y > h + 1 || TRUNK.has(get(a, y, b))) put(a, y, b, wet[i] && y <= WATER_TOP ? WATER : 0); // small plants on the slopes may stay
    }
    // The leaves of trees that stood here
    const inside = (a, b) => a >= x && b >= z && a < x + wide && b < z + long;
    for (let a = x - 3; a < x + wide + 3; a++) for (let b = z - 3; b < z + long + 3; b++) if (!inside(a, b)) {
      let kept = false;
      for (let i = -3; i <= 3 && !kept; i++) for (let k = -3; k <= 3 && !kept; k++) if (!inside(a + i, b + k)) for (let y = ground[a + i + w * (b + k)] + 1; y < H; y++) if (TRUNK.has(get(a + i, y, b + k))) { kept = true; break; }
      if (!kept) for (let y = WATER_TOP; y < H; y++) if (LEAFY.has(get(a, y, b))) put(a, y, b, 0);
    }
    for (const [a, up, b, block, way] of plan.cells) {
      const at = [x + MARGIN + a, level + up, z + MARGIN + b];
      changes.push(at[0] + w * (at[2] + w * at[1]), block);
      if (way) turned.push([...at, way]);
      if (BLOCKS[block]?.sign) boards.push(at);
    }
    fields.push({ field: sport, newest: true, town: [town.x, town.z], x, y: level, z, wide, deep: long, cells: [], turned, boards, signs: [], changes: Int32Array.from(changes), pitch: [x + MARGIN, z + MARGIN, plan.play, plan.long] });
  });
  return fields;
}
