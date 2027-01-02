// Everything you can drive, fly or sail: where they're parked and how they move.

import { WATER_TOP } from "./world.js";
import { BLOCKS, WATER, LAVA, GRASS, DIRT, SAND, SNOW } from "./blocks.js";
import { blocked, moveAxis } from "./physics.js";

// half and tall are the size used for bumping into things. burn: seconds of driving per piece of coal in Survival.
// air: can fly. hover: flies without needing speed. sea: floats. dives: can go under water, and keeps you dry.
export const KINDS = {
  car: { name: "car", speed: 14, power: 9, turn: 2.2, half: 0.85, tall: 1.4, seat: 0.3, back: 6.5, burn: 40 },
  bus: { name: "bus", speed: 10, power: 5, turn: 1.5, half: 0.95, tall: 2.6, seat: 0.7, back: 9.5, burn: 50 },
  truck: { name: "truck", speed: 11, power: 6, turn: 1.6, half: 0.95, tall: 2.3, seat: 0.7, back: 9, burn: 40 },
  plane: { name: "plane", speed: 22, power: 8, turn: 1.3, half: 0.9, tall: 1.6, seat: 0.4, back: 10, burn: 20, air: true, wings: true },
  helicopter: { name: "helicopter", speed: 14, power: 9, turn: 1.8, half: 0.9, tall: 2.2, seat: 0.4, back: 9, burn: 20, air: true, hover: true },
  boat: { name: "boat", speed: 11, power: 6, turn: 1.7, half: 0.9, tall: 1, seat: 0.1, back: 7, sea: true }, // rowed, so it needs no coal
  racecar: { name: "race car", speed: 23, power: 15, turn: 2.4, half: 0.85, tall: 1.1, seat: 0.1, back: 6.5, burn: 24 },
  motorbike: { name: "motorbike", speed: 17, power: 13, turn: 2.8, half: 0.4, tall: 1.4, seat: 0.4, back: 5, burn: 60 },
  police: { name: "police car", speed: 17, power: 11, turn: 2.3, half: 0.85, tall: 1.5, seat: 0.3, back: 6.5, burn: 40 },
  firetruck: { name: "fire truck", speed: 13, power: 7, turn: 1.6, half: 0.95, tall: 2.4, seat: 0.7, back: 9.5, burn: 40 },
  ambulance: { name: "ambulance", speed: 14, power: 8, turn: 1.8, half: 0.95, tall: 2.3, seat: 0.6, back: 8, burn: 40 },
  balloon: { name: "hot-air balloon", speed: 5, power: 3, turn: 1, half: 0.8, tall: 1.1, seat: 0.1, back: 14, burn: 40, air: true, hover: true },
  cruise: { name: "cruise ship", speed: 9, power: 3, turn: 0.7, half: 2.4, tall: 4.5, seat: 3, back: 19, burn: 30, sea: true },
  // War machines. gun: what it fires (see SHOTS in weapons.js), seconds between shots, and how high and far forward the gun is.
  // armor: how many times stronger it is than a car.
  tank: { name: "tank", speed: 8, power: 6, turn: 1.6, half: 0.95, tall: 1.9, seat: 0.3, back: 9, burn: 30, armor: 5, gun: { fires: "shell", wait: 1.2, up: 1.4, ahead: 2.9 } },
  buggy: { name: "war buggy", speed: 17, power: 11, turn: 2.3, half: 0.85, tall: 1.7, seat: 0.3, back: 7, burn: 40, armor: 2, gun: { fires: "bullet", wait: 0.1, up: 1.8, ahead: 1.2 } },
  rockettruck: { name: "rocket truck", speed: 11, power: 6, turn: 1.6, half: 0.95, tall: 2.4, seat: 0.7, back: 10, burn: 36, armor: 2, gun: { fires: "missile", wait: 0.5, up: 2.3, ahead: 1.6 } },
  jet: { name: "fighter jet", speed: 30, power: 12, turn: 1.5, half: 0.95, tall: 1.8, seat: 0.4, back: 11, burn: 16, air: true, wings: true, armor: 1.5, gun: { fires: "missile", wait: 0.45, up: 0.8, ahead: 3.6 } },
  bomber: { name: "bomber plane", speed: 19, power: 8, turn: 1.1, half: 0.95, tall: 2, seat: 0.5, back: 13, burn: 20, air: true, wings: true, armor: 2, gun: { fires: "bigbomb", wait: 0.6, up: -0.7, ahead: 0, drops: true } },
  gunship: { name: "attack helicopter", speed: 16, power: 10, turn: 1.8, half: 0.95, tall: 2.4, seat: 0.5, back: 11, burn: 20, air: true, hover: true, armor: 2, gun: { fires: "rocket", wait: 0.35, up: 0.8, ahead: 2.4 } },
  battleship: { name: "battleship", speed: 9, power: 3, turn: 0.8, half: 2, tall: 4, seat: 2.4, back: 18, burn: 30, sea: true, armor: 6, gun: { fires: "shell", wait: 0.8, up: 2.1, ahead: 6.8 } },
  robot: { name: "battle robot", speed: 16, power: 20, turn: 2.8, half: 0.9, tall: 3.4, seat: 1.8, back: 9, burn: 30, armor: 4, gun: { fires: "plasma", wait: 0.25, up: 2.2, ahead: 1.8 } },
  catapult: { name: "catapult", speed: 5, power: 4, turn: 1.8, half: 0.9, tall: 1.9, seat: 0.4, back: 8, gun: { fires: "boulder", wait: 1.4, up: 2.2, ahead: 0.4 } },
  submarine: { name: "submarine", speed: 9, power: 5, turn: 1.5, half: 0.95, tall: 1.7, seat: 0, back: 9, burn: 40, sea: true, dives: true },
};
// How many things fit in the storage of each kind.
const ROOM = { car: 100, bus: 300, truck: 600, plane: 150, helicopter: 100, boat: 60, racecar: 30, motorbike: 20, police: 100, firetruck: 300, ambulance: 200, balloon: 40, submarine: 200, cruise: 2000, tank: 80, buggy: 60, rockettruck: 200, jet: 30, bomber: 200, gunship: 100, battleship: 1500, robot: 60, catapult: 60 };
export const roomIn = v => (v.room ?? ROOM[v.kind]) - Object.values(v.cargo).reduce((a, b) => a + b, 0);

const TAKEOFF = 10, CEILING = 70, START_FUEL = 90;
export const STRONG = 100;    // condition of a vehicle in perfect shape
const REPLACE_TIME = 20;      // seconds until a wrecked vehicle is back at its parking spot
const ABANDON_TIME = 60;      // the same, for one left behind with no fuel

function make(kind, pos, yaw, fuel = START_FUEL, home = { pos: [...pos], yaw }, condition = STRONG, gone = 0) {
  const { half, tall } = KINDS[kind];
  return { kind, pos, yaw, fuel, home, condition, gone, empty: 0, half, tall, vel: [0, 0, 0], speed: 0, grounded: false, spin: 0, steer: 0, cargo: {}, showY: pos[1] };
}

// A new vehicle that someone is carrying: it goes where they put it down.
export const carriedVehicle = (kind, pos) => Object.assign(make(kind, [...pos], 0), { carried: true });

export function loadVehicles(world) {
  const list = [];
  if (Array.isArray(world.savedVehicles)) {
    for (const v of world.savedVehicles)
      if (KINDS[v?.kind] && v.pos?.length === 3 && [...v.pos, v.yaw, v.fuel].every(Number.isFinite)) {
        const vehicle = make(v.kind, v.pos, v.yaw, v.fuel, v.home?.pos?.length === 3 ? v.home : undefined, v.condition ?? STRONG, v.gone ?? 0);
        for (const [key, n] of Object.entries(v.cargo ?? {})) if (Number.isInteger(n) && n > 0) vehicle.cargo[key] = n;
        vehicle.carried = !!v.carried;
        const changes = Object.entries(v.cabin ?? {}).filter(([n, b]) => Number.isInteger(Number(n)) && (b === 0 || BLOCKS[b]));
        if (changes.length) vehicle.cabin = Object.fromEntries(changes);
        if (v.words && typeof v.words === "object") vehicle.words = v.words; // on signs inside
        if (v.bags && typeof v.bags === "object") vehicle.bags = Object.fromEntries(Object.entries(v.bags).filter(([, b]) => b && typeof b === "object")); // what's in the bags inside
        if (Array.isArray(v.turned)) vehicle.turned = new Map(v.turned.filter(t => Number.isInteger(t?.[0]) && [0, 1, 2, 3].includes(t[1])));
        list.push(vehicle);
      }
  }
  return list;
}

// The vehicles waiting in a region when it's visited for the first time.
export function parkVehicles(world, region, wide) {
  const list = [], { x0, z0, settlements } = region;
  const park = (kind, x, z, yaw = 0) => {
    let y = 0;
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) y = Math.max(y, world.surface(x + a, z + b));
    list.push(make(kind, [x + 0.5, y + 0.01, z + 0.5], yaw));
  };
  const mid = world.w / 2, side = Math.PI / 2;
  if (mid > x0 && mid < x0 + wide && mid > z0 && mid < z0 + wide) { // where everyone starts
    park("car", mid + 3, mid);
    if (!settlements.length) {
      park("helicopter", mid - 4, mid);
      park("racecar", mid, mid + 5);
    }
  }
  for (const { x, z, city, biome, half } of settlements) {
    if (!city) {
      park("car", x + 11, z, side);
      park("motorbike", x - 11, z, -side);
      park("balloon", x, z + 14);
    }
    else if (biome === "ocean") {
      const float = (kind, a, b, down = 0) => list.push(make(kind, [a + 0.5, WATER_TOP + 0.8 - down, b + 0.5], 0));
      for (const b of [-8, 8]) float("boat", x, z + b);
      for (const b of [-18, 18]) float("submarine", x, z + b, 0.7);
      const spot = openWater(world, x, z, 7, region, wide);
      if (spot) float("cruise", ...spot);
    } else {
      park("car", x - 9, z, side);
      park("bus", x + 9, z, -side);
      park("truck", x, z + 10);
      park("helicopter", x, z - 10);
      park("racecar", x - 18, z, side);
      park("police", x + 18, z, -side);
      park("firetruck", x, z + 19);
      park("ambulance", x, z - 20);
      park("plane", x - half + 1, z + half - 4); // at the end of a long straight road
    }
  }
  return list;
}

// War machines, put out once in every region. Old worlds get theirs too, on empty ground.
export function armRegion(world, { x0, z0, settlements }, wide, taken) {
  const list = [], mid = world.w / 2;
  const free = (x, z, r) => {
    const y = world.surface(x, z);
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (world.surface(x + a, z + b) !== y || ![GRASS, DIRT, SAND, SNOW].includes(world.get(x + a, y - 1, z + b))) return false;
    return ![...taken, ...list].some(v => Math.hypot(v.pos[0] - x, v.pos[2] - z) < v.half + r + 1);
  };
  const park = (kind, x, z, near = 0) => { // on the first flat, empty spot, going outwards
    for (const room of [2, 1]) for (let far = near; far < 60; far += 2) for (let turn = 0; turn < 12; turn++) {
      const a = Math.floor(x + Math.cos(turn * Math.PI / 6) * far), b = Math.floor(z + Math.sin(turn * Math.PI / 6) * far);
      if (a < x0 + 4 || b < z0 + 4 || a > x0 + wide - 5 || b > z0 + wide - 5 || !free(a, b, room)) continue;
      return list.push(make(kind, [a + 0.5, world.surface(a, b) + 0.01, b + 0.5], 0));
    }
  };
  if (mid > x0 && mid < x0 + wide && mid > z0 && mid < z0 + wide) {
    park("tank", mid, mid, 6);
    park("robot", mid, mid, 6);
  }
  const SETS = { plains: ["tank", "buggy", "catapult"], desert: ["jet", "bomber", "gunship"], snow: ["robot", "rockettruck"] };
  for (const { x, z, city, biome, half } of settlements) {
    if (!city) continue;
    if (biome === "ocean") {
      const spot = openWater(world, x + 40 * Math.sign(x0 + wide / 2 - x), z, 6, { x0, z0 }, wide, [...taken, ...list]);
      if (spot) list.push(make("battleship", [spot[0] + 0.5, WATER_TOP + 0.8, spot[1] + 0.5], 0));
    } else for (const kind of SETS[biome] ?? []) park(kind, x, z, half + 4);
  }
  return list;
}

// The nearest stretch of open sea with `room` clear blocks all around.
function openWater(world, x, z, room, { x0, z0 }, wide, others = []) {
  let best = null, least = Infinity;
  for (let a = x0 + room; a < x0 + wide - room; a += 3) for (let b = z0 + room; b < z0 + wide - room; b += 3) {
    const away = Math.hypot(a - x, b - z);
    if (away >= least || others.some(v => Math.hypot(v.pos[0] - a, v.pos[2] - b) < v.half * 4 + 12)) continue;
    let open = true;
    for (let i = -room; i <= room && open; i++) for (let j = -room; j <= room && open; j++) open = world.surface(a + i, b + j) === WATER_TOP + 1;
    if (open) { best = [a, b]; least = away; }
  }
  return best;
}

export const packVehicles = list => list.map(({ kind, pos, yaw, fuel, home, condition, gone, cargo, carried, cabin, words, bags, turned }) => ({ kind, pos, yaw, fuel, home, condition, gone, cargo, carried, cabin, words, bags, turned: turned && [...turned] }));

export function damageVehicle(v, amount) {
  v.condition = Math.max(0, v.condition - amount / (KINDS[v.kind].armor ?? 1));
  v.flash = 0.2;
}

// Counts down while a wreck is gone, then parks a new one where the old one started. Call for every vehicle nobody is driving.
export function replaceVehicle(world, v, burnsFuel, dt) {
  if (!v.gone) {
    v.empty = burnsFuel && KINDS[v.kind].burn && v.fuel <= 0 ? v.empty + dt : 0;
    if (v.condition <= 0) v.gone = REPLACE_TIME;
    else if (v.empty > ABANDON_TIME) v.gone = dt;
    else return;
  }
  v.gone -= dt;
  if (v.gone > 0) return;
  if (!world.loaded(v.home.pos[0], v.home.pos[2])) return v.gone = 0.01; // nobody is near its parking spot
  Object.assign(v, make(v.kind, [...v.home.pos], v.home.yaw, START_FUEL, v.home), { cargo: v.cargo }); // whatever was stored in it is safe
  while (blocked(world, v) && v.pos[1] < CEILING) v.pos[1]++; // something was built there
  v.showY = v.pos[1];
}

export const inWater = (world, body, up) => world.get(Math.floor(body.pos[0]), Math.floor(body.pos[1] + up), Math.floor(body.pos[2])) === WATER;

// controls: { go, steer, lift } from -1 to 1, or null when nobody is driving. Returns how far it turned.
export function stepVehicle(world, v, controls, dt) {
  const kind = KINDS[v.kind], wet = inWater(world, v, 0.4);
  const { go = 0, steer = 0, lift = 0 } = controls ?? {};
  const flying = kind.air && !v.grounded;

  let top = kind.speed;
  if (kind.sea ? !inWater(world, v, -0.3) : wet) top *= 0.2; // cars crawl in water, boats on land
  const want = go > 0 ? top : go < 0 ? (kind.wings && flying ? TAKEOFF : -top * 0.4) : kind.wings && flying && controls ? Math.max(v.speed, 0) : 0;
  const change = kind.power * (go ? 1 : 0.8) * (Math.abs(v.speed) > top ? 4 : 1) * dt;
  v.speed += Math.max(-change, Math.min(change, want - v.speed));

  // Turning needs some speed, except in a hovering helicopter.
  const grip = kind.hover && flying ? 1 : Math.max(-1, Math.min(1, v.speed / 4));
  const turned = -steer * kind.turn * grip * dt;
  v.yaw += turned;
  v.vel[0] = -Math.sin(v.yaw) * v.speed;
  v.vel[2] = -Math.cos(v.yaw) * v.speed;

  const ease = 1 - Math.exp(-dt * 4);
  if (kind.dives && inWater(world, v, 0)) {
    const want = !controls || (lift > 0 && !inWater(world, v, 1)) ? 0 : lift * 4; // stops with its top just above the sea
    v.vel[1] += (want - v.vel[1]) * ease;
    if (v.vel[1] > 0 && !inWater(world, v, 1)) v.vel[1] = 0;
  } else if (kind.sea && inWater(world, v, -0.3)) v.vel[1] = inWater(world, v, 0.35) ? 2 : 0;
  else if (kind.hover && controls) v.vel[1] += ((flying || lift > 0 ? lift * (v.kind === "balloon" ? 4 : 7) : -6) - v.vel[1]) * ease;
  else if (kind.wings && controls && v.speed >= TAKEOFF - 0.5) v.vel[1] += ((flying || lift > 0 ? lift * 7 : -6) - v.vel[1]) * ease;
  else if (kind.air) v.vel[1] += (-6 - v.vel[1]) * ease; // drifts down gently without power
  else v.vel[1] = Math.max(v.vel[1] - 26 * dt, wet ? -3 : -30);
  if (v.pos[1] > CEILING && v.vel[1] > 0) v.vel[1] = 0;

  v.grounded = false;
  moveAxis(world, v, 1, v.vel[1] * dt);
  for (const axis of [0, 2]) {
    const from = v.pos[axis], amount = v.vel[axis] * dt;
    if (!amount || !moveAxis(world, v, axis, amount)) continue;
    // Roll up onto a single block.
    const flat = v.pos[axis], y = v.pos[1];
    v.pos[axis] = from + amount;
    v.pos[1] = Math.floor(y + 0.01) + 1.01;
    if (kind.air && flying || kind.sea || blocked(world, v)) {
      v.pos[axis] = flat;
      v.pos[1] = y;
      if (Math.abs(v.speed) > 9) { // a crash
        damageVehicle(v, (Math.abs(v.speed) - 7) * 4);
        v.speed *= -0.2;
      } else v.speed *= Math.exp(-dt * 6);
    }
  }
  v.flash = Math.max(0, (v.flash ?? 0) - dt);
  if (world.get(...v.pos.map((a, i) => Math.floor(a + (i === 1 ? 0.2 : 0)))) === LAVA) damageVehicle(v, 30 * dt);
  const gap = v.pos[1] - v.showY;
  v.showY = Math.abs(gap) > 3 ? v.pos[1] : v.showY + gap * (1 - Math.exp(-dt * 14));
  v.steer += (steer - v.steer) * (1 - Math.exp(-dt * 8)); // the steering wheel
  v.spin += dt * (controls ? 25 : 0);
  v.walked = (v.walked ?? 0) + v.speed * dt * 1.3; // for legs
  return turned;
}

// The vehicle being pointed at, or null.
export function vehicleAt(world, list, origin, dir, reach) {
  let best = null, least = reach;
  for (const v of list) {
    if (v.gone || v.carried) continue;
    let near = 0, far = least;
    for (let i = 0; i < 3; i++) {
      const side = v.half + 0.3, a = (v.pos[i] - (i === 1 ? 0 : side) - origin[i]) / (dir[i] || 1e-9), b = (v.pos[i] + (i === 1 ? v.tall + 0.2 : side) - origin[i]) / (dir[i] || 1e-9);
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
    }
    if (near <= far && !world.raycast(origin, dir, near, true)) { best = v; least = near; }
  }
  return best;
}

// Puts a carried vehicle down in front of someone. Returns false if there's no room.
export function putDown(world, v, person, list) {
  const sin = Math.sin(person.yaw), cos = Math.cos(person.yaw), old = v.pos;
  for (let far = v.half + 1.2; far < v.half + 5; far += 0.5) {
    const x = person.pos[0] - sin * far, z = person.pos[2] - cos * far, cell = [Math.floor(x), 0, Math.floor(z)];
    if (list.some(o => o !== v && !o.gone && !o.carried && Math.hypot(o.pos[0] - x, o.pos[2] - z) < o.half + v.half + 0.3 && Math.abs(o.pos[1] - person.pos[1]) < 4)) continue;
    for (let y = Math.floor(person.pos[1] + 0.01) + 2, down = 0; down < 14; y--, down++) {
      const below = world.get(cell[0], y - 1, cell[2]), floats = below === WATER && world.get(cell[0], y, cell[2]) !== WATER;
      if (!floats && !world.solid(cell[0], y - 1, cell[2])) continue; // look for the ground, or the top of the sea
      for (let up = 0; up < 3; up++) { // bigger ones may need to rest on a bump
        v.pos = [x, y + up + (floats ? -0.2 : 0.01), z];
        if (blocked(world, v)) continue;
        Object.assign(v, { carried: false, yaw: person.yaw, showY: v.pos[1], speed: 0, vel: [0, 0, 0], grounded: false, steer: 0 });
        return true;
      }
      break;
    }
  }
  v.pos = old;
  return false;
}

// A free spot beside the vehicle to step out onto, or null.
export function wayOut(world, v, person) {
  for (const [side, along, up] of [[-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 0], [-1, 0, 1], [1, 0, 1], [0, 0, 2]]) {
    const far = up === 2 ? 0 : v.half + 0.6, sin = Math.sin(v.yaw), cos = Math.cos(v.yaw);
    const pos = [v.pos[0] + (cos * side + sin * along) * far, v.pos[1] + (up === 2 ? v.tall : up) + 0.02, v.pos[2] + (-sin * side + cos * along) * far];
    if (!blocked(world, { ...person, pos })) return pos;
  }
  return null;
}
