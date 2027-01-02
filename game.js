import * as THREE from "./vendor/three.module.min.js";
import { H, REGION, WATER_TOP, World } from "./world.js";
import { BLOCKS, LEAVES, WATER, LAVA, SNOW, GLASS, LAMP, CONCRETE, ROAD, ARCADE, FIRST_AID, CHEST, COUNTER, SCREEN, RED, PURPLE, FRIDGE, OVEN, DRAWERS, BED, PHONE, SPIN_CHAIR, POT, PLANT, FLOWER, CACTUS, CLOCK, HEADPHONES, EARBUDS, PIANO, GUITAR, RADIO, ROCKING_CHAIR, CONSOLE, MICROWAVE, DUST, DUST_ON, LEVER, LEVER_ON, BUTTON, RED_LAMP_ON, GATE, TNT, TARGET, HEROES_FROM, BLACK_ROCK, TRAMPOLINE, DISHWASHER, COFFEE, BEDS, extra, MORE, SPACE_FROM, DOOR_TOP, INSTRUMENTS_FROM, THINGS_FROM, HELIPAD } from "./blocks.js";
import { STUFFED, STUFFED_FROM } from "./stuffed.js";
import { PAD_AREA } from "./things.js";
import { INSTRUMENTS, OLD_PIANO, OLD_GUITAR, titleOf } from "./instruments.js";
import { dustShape, HEROES, BUCKETS } from "./gadgets.js";
import { Redstone, joins } from "./redstone.js";
import { WEAPONS, Battle, SHOTS } from "./weapons.js";
import { Cabin, hasCabin } from "./cabin.js";
import { Effects, modelOf } from "./effects.js";
import { Balls } from "./balls.js";
import { PAGE_NAMES } from "./printers.js";
import * as ids from "./blocks.js";
import { buildCourt, removeCourt } from "./fields.js";
import { HAIRDOS } from "./hairdos.js";
import { listWorlds, addWorld, updateWorld, removeWorld, whenPlayed } from "./worlds.js";
import { blocked, moveAxis } from "./physics.js";
import { inFacility } from "./moon.js";
import { CHAPTERS, BLUEPRINTS, FURNACE, ANVIL, FORGE, GENERATOR, BENCH, REFINERY, PAD as LAUNCH_PAD } from "./story.js";
import { Survival, Practice, GROUPS, FOES, DOOMZOLT, GLOOMOTH, RECIPES, TRADES, ITEMS, FULL, HITS, LIVES } from "./survival.js";
import { KINDS, loadVehicles, packVehicles, stepVehicle, damageVehicle, replaceVehicle, STRONG, parkVehicles, armRegion, wayOut, inWater, roomIn, vehicleAt, putDown, carriedVehicle } from "./vehicles.js";
import { Music } from "./music.js";
import { Animals, SPECIES, TYPE_COUNT, INVASIVE, MADE_UP, madeUp, anyNumber } from "./animals.js";
import { animalModel, animalMaterial, moveLimbs, seatOf } from "./creatures.js";
import { getAudio, tunePlaying, playTune, playInstrument, startArcade, stopArcade } from "./fun.js";
import { Theater, MOVIES } from "./movies.js";
import { Villagers } from "./villagers.js";
import { makeGuards, stepGuard } from "./guards.js";
import { thornsModel, screamRing, shadowRing, diveLane } from "./foes.js";
import { enemyModel, guardModel, vehicleModel, tint, dispose, cockpitModel, villagerModel, merModel, diverModel, heldModel } from "./models.js";
import { TILE, PAD, CELL, TILES, drawSheet, tileImage, shapeImage, partsImage, eggImage } from "./textures.js";

const $ = id => document.getElementById(id);
const CHUNK = 16;              // the world is drawn in 16x16 columns
const REACH = 6;               // how far away blocks can be touched
const WALK = 4.6, RUN = 7.5, JUMP = 8.6, GRAVITY = 26, MAX_FALL = 40;
const EYE = 1.62;              // height of the player's eyes
const REPEAT = 0.22;           // seconds between actions while a button is held
const SKY = 0x8fc7ea;
const VIEW = 90;               // how far you can see, in blocks

// ---------- Graphics ----------
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
} catch (err) {
  $("worlds-note").textContent = "Your browser couldn't start 3D graphics. Try turning on hardware acceleration, or use another browser.";
  $("play").hidden = $("new-world").hidden = true;
  throw err;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, VIEW * 0.45, VIEW);
const camera = new THREE.PerspectiveCamera(75, 1, 0.05, 120);
camera.rotation.order = "YXZ";

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

const sheet = drawSheet();
const texture = new THREE.CanvasTexture(sheet);
texture.colorSpace = THREE.SRGBColorSpace;
texture.magFilter = texture.minFilter = THREE.NearestFilter;
texture.generateMipmaps = false;
const material = new THREE.MeshBasicMaterial({ map: texture, vertexColors: true, alphaTest: 0.5 });
const waterMaterial = new THREE.MeshBasicMaterial({ map: texture, vertexColors: true, transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false });
const lampMaterial = new THREE.MeshBasicMaterial({ map: texture, vertexColors: true }); // stays bright at night

const outline = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)),
  new THREE.LineBasicMaterial({ color: 0x111111 }),
);
outline.visible = false;
scene.add(outline);

// The inside of a vehicle is drawn over the outside, which shows through its windows.
const cabinScene = new THREE.Scene(), cabinCamera = new THREE.PerspectiveCamera(75, 1, 0.05, 60);
cabinScene.fog = scene.fog;
cabinCamera.rotation.order = "YXZ";

// ---------- Turning blocks into triangles ----------
let world; // set by loadWorld, below
const OPAQUE = BLOCKS.map((b, i) => (b && ![LEAVES, GLASS, WATER].includes(i) && !b.stuffed && !b.shape && !b.clear ? 1 : 0));
const LAMP_TILE = 17, GLOWING = BLOCKS.map((b, i) => [LAMP, LAVA, SCREEN, RED_LAMP_ON].includes(i) || !!b?.glow);
const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]];
const FACE_LIGHT = [[0.72, 0.72], [0.5, 1], [0.84, 0.84]]; // [negative, positive] side of x, y, z
const CORNER_LIGHT = [0.5, 0.68, 0.84, 1];                 // darker where blocks meet

// Furniture is made of small boxes, measured in sixteenths of a block.
// They are drawn with their back (z = 16) to a wall.
const TURNS = [
  [0, 1, b => b],
  [0, -1, ([a, b, c, d, e, f, t]) => [16 - d, b, 16 - f, 16 - a, e, 16 - c, t]],
  [1, 0, ([a, b, c, d, e, f, t]) => [c, b, 16 - d, f, e, 16 - a, t]],
  [-1, 0, ([a, b, c, d, e, f, t]) => [16 - f, b, a, 16 - c, e, d, t]],
];
// Which of the TURNS a block has: its back goes to a wall. In the open, it faces whoever put it there.
function turnAt(place, x, y, z) {
  if (BLOCKS[place.get(x, y, z)]?.faces) return place.turned?.get(place.index(x, y, z)) ?? 0; // points the way you put it, whatever is next to it
  const way = TURNS.findIndex(([a, b]) => OPAQUE[place.get(x + a, y, z + b)]);
  return way >= 0 ? way : (place.turned ?? place.v?.turned)?.get(place.index(x, y, z)) ?? 0;
}
function faceMe(place, cell, block) {
  if (!BLOCKS[block].shape || BLOCKS[block].still) return;
  const dots = TURNS.map(([a, b]) => -Math.sin(player.yaw) * a - Math.cos(player.yaw) * b), way = dots.indexOf(Math.max(...dots));
  (place.turned ?? (place.v.turned ??= new Map())).set(place.index(...cell), way);
}
// Where a little thing stands on the furniture below it, in sixteenths of a block: how far to move it.
function surface(x, y, z) {
  const below = BLOCKS[world.get(x, y, z)];
  if (!below?.shape || below.mini || below.plant) return null;
  const [, , turn] = TURNS[below.still ? 0 : turnAt(world, x, y, z)], boxes = below.shape.map(turn);
  for (const [a, b] of [[0, 0], [0, 4.5], [0, -4.5], [4.5, 0], [-4.5, 0]]) { // in the middle, or else at the side, like on a wall shelf
    const tops = boxes.filter(s => s[0] < 8 + a && s[3] > 8 + a && s[2] < 8 + b && s[5] > 8 + b).map(s => s[4]);
    if (tops.length) return [a, Math.max(...tops) - 16, b];
  }
  return null;
}
const WHITE_DYE = new THREE.Color(1, 1, 1), dyes = {}; // plants are dyed
function addShape(layers, shape, x, y, z) {
  const at = [x, y, z], block = world.get(x, y, z);
  let [, , turn] = TURNS[turnAt(world, x, y, z)];
  if (BLOCKS[block].still) [, , turn] = TURNS[0];
  if (block === GATE || block === GATE + 1 || BLOCKS[block].door) { // gates and doors fill the gap between two walls
    const wall = (a, b) => { const next = world.get(x + a, y, z + b); return OPAQUE[next] || next === GATE || next === GATE + 1 || BLOCKS[next]?.door || next === GLASS; };
    [, , turn] = !wall(1, 0) && !wall(-1, 0) && (wall(0, 1) || wall(0, -1)) ? TURNS[2] : TURNS[0];
  }
  if (block === DUST || block === DUST_ON) { // dust reaches out to what's around it
    [, , turn] = TURNS[0];
    const ways = [[-1, 0], [1, 0], [0, -1], [0, 1]], dust = b => b === DUST || b === DUST_ON, covered = world.solid(x, y + 1, z);
    const up = ways.map(([a, b]) => !covered && dust(world.get(x + a, y + 1, z + b)));
    shape = dustShape(block === DUST_ON, ways.map(([a, b], i) => up[i] || joins(world.get(x + a, y, z + b)) || (!world.solid(x + a, y, z + b) && dust(world.get(x + a, y - 1, z + b)))), up);
  }
  const sits = BLOCKS[block].mini ? surface(x, y - 1, z) : null;
  for (const part of shape) {
    const box = turn(part), dye = part[7] === undefined ? WHITE_DYE : dyes[part[7]] ??= new THREE.Color(part[7]);
    const tile = box[6], glows = tile === LAMP_TILE || part[8], { pos, uv, color, index } = layers[glows ? 2 : 0];
    for (let axis = 0; axis < 3; axis++) for (let side = 0; side < 2; side++) {
      const u = (axis + 1) % 3, v = (axis + 2) % 3, base = pos.length / 3, light = glows ? 1 : FACE_LIGHT[axis][side];
      for (const [cu, cv] of side ? CORNERS : [...CORNERS].reverse()) {
        const c = [0, 0, 0];
        c[axis] = box[axis + side * 3];
        c[u] = box[u + cu * 3];
        c[v] = box[v + cv * 3];
        const [mx, my, mz] = sits ?? [0, 0, 0];
        pos.push(at[0] + (c[0] + mx) / 16, at[1] + (c[1] + my) / 16, at[2] + (c[2] + mz) / 16);
        const s = axis === 0 ? c[2] : axis === 1 ? c[2] : 16 - c[0], t = axis === 1 ? c[0] : Math.min(16, c[1]); // wide things stay on their own tile
        uv.push((tile * CELL + PAD + Math.max(1 - PAD, Math.min(31, s))) / (CELL * TILES), t / 16);
        color.push(light * dye.r, light * dye.g, light * dye.b);
      }
      index.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
}

// Returns the shapes for normal blocks, water and lamps, in the same order as MATERIALS.
const MATERIALS = [material, waterMaterial, lampMaterial];
function buildGeometry(cx, cz) {
  const layers = MATERIALS.map(() => ({ pos: [], uv: [], color: [], index: [] }));
  const p = [0, 0, 0], q = [0, 0, 0];
  const filled = (axisU, axisV, du, dv) => {
    const n = [q[0], q[1], q[2]];
    n[axisU] += du;
    n[axisV] += dv;
    return OPAQUE[world.get(...n)];
  };

  for (let y = 0; y < H; y++)
    for (let z = cz * CHUNK; z < (cz + 1) * CHUNK; z++)
      for (let x = cx * CHUNK; x < (cx + 1) * CHUNK; x++) {
        const block = world.get(x, y, z);
        if (!block) continue;
        if (BLOCKS[block].shape) {
          addShape(layers, BLOCKS[block].shape, x, y, z);
          continue;
        }
        const { pos, uv, color, index } = layers[block === WATER || BLOCKS[block].glassy ? 1 : GLOWING[block] ? 2 : 0], bright = GLOWING[block], { tints } = BLOCKS[block];
        p[0] = x; p[1] = y; p[2] = z;
        for (let axis = 0; axis < 3; axis++) for (let side = 0; side < 2; side++) {
          q[0] = x; q[1] = y; q[2] = z;
          q[axis] += side ? 1 : -1;
          // Skip faces that can never be seen.
          if (q[1] < 0 || q[0] < 0 || q[2] < 0 || q[0] >= world.w || q[2] >= world.d) continue;
          const other = world.get(...q);
          if (OPAQUE[other] || other === block || (block === WATER && other)) continue;

          const face = axis === 1 ? (side ? 0 : 2) : 1, tile = BLOCKS[block].tiles[face], dye = tints ? dyes[tints[face]] ??= new THREE.Color(tints[face]) : WHITE_DYE;
          const u = (axis + 1) % 3, v = (axis + 2) % 3;
          const base = pos.length / 3, shade = [];
          for (const [cu, cv] of side ? CORNERS : [...CORNERS].reverse()) {
            const c = [p[0], p[1], p[2]];
            c[axis] += side; c[u] += cu; c[v] += cv;
            pos.push(...c);
            const s = axis === 0 ? cv : cu, t = axis === 0 ? cu : cv; // keep side pictures upright
            uv.push((tile * CELL + PAD + s * TILE) / (CELL * TILES), t);
            const du = cu ? 1 : -1, dv = cv ? 1 : -1;
            const a = filled(u, v, du, 0), b = filled(u, v, 0, dv);
            const open = a && b ? 0 : 3 - a - b - filled(u, v, du, dv);
            const light = bright ? 1 : FACE_LIGHT[axis][side] * CORNER_LIGHT[open];
            shade.push(light);
            color.push(light * dye.r, light * dye.g, light * dye.b);
          }
          // Split along the brighter diagonal so corner shadows look smooth.
          if (shade[0] + shade[2] >= shade[1] + shade[3]) index.push(base, base + 1, base + 2, base, base + 2, base + 3);
          else index.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
        }
      }

  return layers.map(({ pos, uv, color, index }) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
    geometry.setIndex(index);
    geometry.computeBoundingSphere();
    return geometry;
  });
}

const chunks = new Map();  // "cx,cz" -> meshes, one per material
const waiting = new Map(); // chunks that need drawing again: "cx,cz" -> [cx, cz]
function buildChunk(cx, cz) {
  const key = `${cx},${cz}`, shapes = buildGeometry(cx, cz);
  waiting.delete(key);
  if (!chunks.has(key)) {
    const meshes = MATERIALS.map(m => new THREE.Mesh(undefined, m));
    meshes[1].renderOrder = 1;
    chunks.set(key, meshes);
    scene.add(...meshes);
  }
  chunks.get(key).forEach((mesh, i) => {
    mesh.geometry.dispose();
    mesh.geometry = shapes[i];
    mesh.visible = shapes[i].index.count > 0;
  });
}

function redraw(cx, cz) {
  if (cx >= 0 && cz >= 0 && cx < world.w / CHUNK && cz < world.d / CHUNK) waiting.set(`${cx},${cz}`, [cx, cz]);
}
function redrawAll() {
  for (const meshes of chunks.values()) for (const mesh of meshes) {
    scene.remove(mesh);
    mesh.geometry.dispose();
  }
  chunks.clear();
  waiting.clear();
}
function forget(key) { // takes a chunk out of the picture
  for (const mesh of chunks.get(key) ?? []) {
    scene.remove(mesh);
    mesh.geometry.dispose();
  }
  chunks.delete(key);
}
// Puts away chunks that are far behind. They wait to be drawn again in case the player comes back.
function tidyChunks() {
  for (const key of chunks.keys()) {
    const [cx, cz] = key.split(",").map(Number);
    if (Math.hypot((cx + 0.5) * CHUNK - player.pos[0], (cz + 0.5) * CHUNK - player.pos[2]) < VIEW + 70) continue;
    forget(key);
    waiting.set(key, [cx, cz]);
  }
}

// Picks up regions of the map that have just been made, or let go.
function meetRegions() {
  for (const { region, gone } of world.changes.splice(0)) {
    const { x0, z0, settlements, i, j } = region, wide = REGION / CHUNK, c0 = x0 / CHUNK, k0 = z0 / CHUNK;
    if (gone) {
      for (let a = 0; a < wide; a++) for (let b = 0; b < wide; b++) {
        forget(`${c0 + a},${k0 + b}`);
        waiting.delete(`${c0 + a},${k0 + b}`);
      }
      villagers.leave(settlements);
      for (let n = guards.length - 1; n >= 0; n--) if (settlements.includes(guards[n].town)) guards.splice(n, 1);
      unhang(region);
      continue;
    }
    // One chunk more all around, because the neighbours' edges look different now.
    for (let a = -1; a <= wide; a++) for (let b = -1; b <= wide; b++) if (world.loaded((c0 + a) * CHUNK, (k0 + b) * CHUNK)) redraw(c0 + a, k0 + b);
    guards.push(...makeGuards(settlements));
    villagers.arrive(settlements);
    redstone.wake(region, REGION);
    hangBoards(region);
    if (region.schools.length || world.moon) findSigns();
    if (world.moon) continue; // no cars parked on the Moon
    const key = i + j * (world.w / REGION);
    if (world.parked.has(key)) continue; // its vehicles are out already
    world.parked.add(key);
    vehicles.push(...parkVehicles(world, region, REGION));
  }
  for (const [key, region] of world.regions) if (!world.armed.has(key) && !world.moon) {
    world.armed.add(key);
    vehicles.push(...armRegion(world, region, REGION, vehicles));
  }
}

// Builds waiting chunks, nearest first, until the time is used up. Far away ones wait until you get closer.
function buildWaiting(milliseconds) {
  const end = performance.now() + milliseconds;
  while (waiting.size) {
    let best = null, least = VIEW + CHUNK;
    for (const chunk of waiting.values()) {
      const away = Math.hypot((chunk[0] + 0.5) * CHUNK - player.pos[0], (chunk[1] + 0.5) * CHUNK - player.pos[2]);
      if (away < least) { least = away; best = chunk; }
    }
    if (!best) return;
    buildChunk(...best);
    if (performance.now() > end) return;
  }
}

// Redstone switching something on or off: the same shape and size, so nothing else needs drawing again.
function swapBlock([x, y, z], block) {
  world.set(x, y, z, block);
  redraw(Math.floor(x / CHUNK), Math.floor(z / CHUNK));
}
function blowUp(cells) {
  for (const cell of cells) changeBlock(cell, 0);
}
// Some things take up more than one block. Gives the other parts, which go when this one goes.
function otherParts(place, [x, y, z], old, block) {
  const was = BLOCKS[old], now = BLOCKS[block], list = [];
  if (was?.door && !now?.door) list.push([[x, y + 1, z], b => BLOCKS[b]?.doorTop]);
  if (was?.doorTop && !now?.doorTop) list.push([[x, y - 1, z], b => BLOCKS[b]?.door]);
  if (was?.pad && !now?.pad) PAD_AREA.forEach(([i, j], n) => list.push([[x + i - was.pad[0], y, z + j - was.pad[1]], b => b === HELIPAD - 12 + n]));
  return list.filter(([cell, fits]) => fits(place.get(...cell))).map(([cell]) => cell);
}
// A bag that's taken down gives back whatever was in it. v: the vehicle that the bag is in
function emptyBag(old, n, v) {
  const things = v ? v.bags?.[n] : world.bags.get(n);
  if (!things) return;
  if (v) delete v.bags[n]; else world.bags.delete(n);
  if (!BLOCKS[old]?.bag || !Object.keys(things).length || !survival) return;
  for (const [key, count] of Object.entries(things)) survival.give(key, count);
  say("You got back everything that was inside.");
}
function changeBlock([x, y, z], block, dry = false) { // dry: water next to it doesn't flow in
  const old = world.get(x, y, z);
  world.set(x, y, z, block, dry);
  if (block !== old) emptyBag(old, world.index(x, y, z));
  if (!block && BLOCKS[old]?.pops) pop([x, y, z], BLOCKS[old].pops);
  for (const cell of otherParts(world, [x, y, z], old, block)) changeBlock(cell, 0);
  if (BLOCKS[block]?.sign) signs.add(world.index(x, y, z));
  wordsDirty = true;
  redstone.touch([x, y, z]);
  // Neighbouring columns share faces and corner shadows at their borders.
  for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) redraw(Math.floor((x + dx) / CHUNK), Math.floor((z + dz) / CHUNK));
  save();
}

function pop(cell, color) {
  sound("pop", player.pos);
  effects.puff([cell[0] + 0.5, cell[1] + 1, cell[2] + 0.5], color, 16, 4, 0.09, 0.6, true);
}

// ---------- Inside vehicles ----------
let cabin = null, cabinMeshes = []; // the room you're walking around in
const riding = () => driving ?? cabin?.v ?? null; // the vehicle you're in, driving or not
function drawCabin() {
  for (const mesh of cabinMeshes) {
    cabinScene.remove(mesh);
    mesh.geometry.dispose();
  }
  cabinMeshes = [];
  if (!cabin) return;
  const outside = world;
  world = cabin; // the same drawing code works for both
  try {
    for (let cz = 0; cz * CHUNK < cabin.size[1] + 2; cz++) buildGeometry(0, cz).forEach((geometry, i) => {
      const mesh = new THREE.Mesh(geometry, MATERIALS[i]);
      mesh.visible = geometry.index.count > 0;
      cabinMeshes.push(mesh);
    });
  } finally { world = outside; }
  cabinScene.add(...cabinMeshes);
}
function enterCabin(v) {
  if (!hasCabin(v.kind)) return say(`The ${KINDS[v.kind].name} is too small to walk around in. Press F to drive it, or T for its storage.`);
  if (v === driving && KINDS[v.kind].air && !v.grounded && !inWater(world, v, 0)) return say("Land before you leave the controls.");
  const fromSeat = v === driving;
  driving = null;
  v.speed = 0;
  flying = false;
  held = null;
  if (survival) survival.mining = null;
  cabin = new Cabin(v);
  player.yaw = fromSeat ? Math.PI : 0;
  player.pitch = -0.1;
  if (fromSeat) {
    const [x, y, z] = cabin.seat;
    if (!cabin.solid(x, y, z + 1) && !cabin.solid(x, y + 1, z + 1)) cabin.body.pos = [x + 0.5, y + 0.01, z + 1.5];
  }
  cabinScene.add(outline);
  drawCabin();
  say(`You're inside the ${KINDS[v.kind].name}. Press S to add things, and G to get out.`);
}
function closeCabin() {
  if (!cabin) return;
  cabin = null;
  drawCabin();
  scene.add(outline);
}
function leaveCabin() {
  const { v } = cabin, spot = wayOut(world, v, player);
  if (KINDS[v.kind].air && !v.grounded && !inWater(world, v, 0)) return say("Wait until it has landed.");
  if (!spot) return say("There's no room to get out here.");
  closeCabin();
  player.pos = spot;
  player.vel = [0, 0, 0];
  player.yaw += v.yaw;
  held = null;
}
function driveFromCabin() {
  const { v } = cabin;
  closeCabin();
  driving = v;
  player.yaw = v.yaw;
  player.pitch = -0.3;
  held = null;
}
function stepCabin(dt) {
  const { body, v } = cabin, forward = keys.has("KeyW") - back(), right = keys.has("KeyD") - keys.has("KeyA");
  const speed = (running() ? RUN : WALK) * 0.8 / (Math.hypot(forward, right) || 1), sin = Math.sin(player.yaw), cos = Math.cos(player.yaw), ease = 1 - Math.exp(-dt * 14);
  body.vel[0] += ((right * cos - forward * sin) * speed - body.vel[0]) * ease;
  body.vel[2] += ((-right * sin - forward * cos) * speed - body.vel[2]) * ease;
  if (keys.has("Space") && body.grounded) body.vel[1] = JUMP;
  body.vel[1] = Math.max(body.vel[1] - GRAVITY * dt, -MAX_FALL);
  body.grounded = false;
  for (const axis of [1, 0, 2]) moveAxis(cabin, body, axis, body.vel[axis] * dt);
  player.pos = [v.pos[0], v.pos[1] + KINDS[v.kind].seat, v.pos[2]]; // where you are in the big world
  player.vel = [0, 0, 0];
  if (v.condition <= 0) wreck();
}
// Changes a block wherever you are: in a vehicle, or in the world.
function edit(cell, block) {
  if (!cabin) return changeBlock(cell, block);
  const old = cabin.get(...cell);
  if (!cabin.set(cell, block)) return;
  if (block !== old) emptyBag(old, cabin.index(...cell), cabin.v);
  if (!block && BLOCKS[old]?.pops) sound("pop", player.pos);
  for (const part of otherParts(cabin, cell, old, block)) edit(part, 0);
  wordsDirty = true;
  drawCabin();
  save();
}
function placeInside(block) {
  if (BUCKETS[block]) return say("That would make a terrible mess in here!");
  if (RIDES[block] || EGGS.has(block)) return say("That won't fit in here.");
  if (block >= DUST && block < HEROES_FROM && block !== TARGET) return say("Redstone and TNT only work outside.");
  if (BLOCKS[block].pad) return say("A helipad won't fit in here.");
  if (!target) return;
  const cell = target.cell.map((c, i) => c + target.normal[i]), { pos: [x, y, z], half, tall } = cabin.body;
  if (!cabin.can(cell) || cabin.get(...cell)) return;
  const above = [cell[0], cell[1] + 1, cell[2]];
  if (BLOCKS[block].door && (!cabin.can(above) || cabin.get(...above))) return say("A door needs two empty blocks, one on top of the other.");
  if (!BLOCKS[block].thin && cell[0] < x + half && cell[0] + 1 > x - half && cell[1] < y + tall && cell[1] + 1 > y && cell[2] < z + half && cell[2] + 1 > z - half) return;
  if (survival) {
    if (!survival.count(block)) return say(`You have no ${BLOCKS[block].name.toLowerCase()}.`);
    survival.items[block]--;
  }
  faceMe(cabin, cell, block);
  edit(cell, block);
  if (BLOCKS[block].door) edit(above, DOOR_TOP);
}
// Pointing at the top of a door is the same as pointing at the door.
function wholeDoor(place) {
  if (!BLOCKS[target?.block]?.doorTop) return;
  const cell = [target.cell[0], target.cell[1] - 1, target.cell[2]], block = place.get(...cell);
  if (BLOCKS[block]?.door) Object.assign(target, { cell, block });
}
function aimInside() {
  const { body, v, size } = cabin, small = v.half * 2 / (size[0] + 2), sin = Math.sin(v.yaw), cos = Math.cos(v.yaw);
  cabinCamera.position.set(body.pos[0], body.pos[1] + EYE - 0.02, body.pos[2]);
  cabinCamera.rotation.set(player.pitch, player.yaw, 0);
  cabinCamera.aspect = camera.aspect;
  cabinCamera.updateProjectionMatrix();
  // The same spot in the real vehicle, which is smaller
  const x = (body.pos[0] - 1 - size[0] / 2) * small, z = (body.pos[2] - 1 - size[1] / 2) * small;
  camera.position.set(v.pos[0] + x * cos + z * sin, v.showY + 0.5 + (body.pos[1] + EYE) * small, v.pos[2] - x * sin + z * cos);
  camera.rotation.set(player.pitch, player.yaw + v.yaw, 0);
  camera.getWorldDirection(look);
  foe = pet = person = beast = lifting = null;
  target = cabin.raycast(cabinCamera.position.toArray(), cabinCamera.getWorldDirection(new THREE.Vector3()).toArray(), REACH);
  if (target) target.edit = edit;
  wholeDoor(cabin);
  outline.visible = !!target && (cabin.can(target.cell) || cabin.isSeat(target.cell) || cabin.isDoor(target.cell));
  if (target) outline.position.set(...target.cell.map(c => c + 0.5));
}
function renderCabin(light) {
  const colors = MATERIALS.map(m => m.color.clone());
  for (const m of MATERIALS) m.color.setScalar(Math.max(light, 0.85)); // the lights are on
  renderer.autoClear = false;
  renderer.clearDepth();
  renderer.render(cabinScene, cabinCamera);
  renderer.autoClear = true;
  MATERIALS.forEach((m, i) => m.color.copy(colors[i]));
}

// ---------- Player ----------
const player = { pos: [0, 0, 0], vel: [0, 0, 0], half: 0.3, tall: 1.8, yaw: 0, pitch: 0, grounded: false };
let mode, survival = null; // survival is null in Creative
let army = null;           // looks after the enemies in every mode: the same as survival, or a Practice in Creative
let redstone = null, battle = null;
let pep = 0;               // seconds of extra speed left, from coffee
let vehicles = [], guards = [], driving = null, animals = null, villagers = null;
let lifting = null; // the vehicle you could pick up
// Vehicles you've picked up are in your inventory. On the bar they're "ride:car" and so on.
const RIDES = Object.fromEntries(Object.entries(KINDS).map(([kind, { name }]) => [`ride:${kind}`, { kind, name: name[0].toUpperCase() + name.slice(1) }]));
const ridesOf = key => vehicles.filter(v => v.carried && v.kind === RIDES[key].kind);
const inHand = () => (!riding() && RIDES[bar[selected]] && ridesOf(bar[selected])[0]) || null; // the vehicle in the selected slot
let inside = false; // looking out from the driver's seat

function respawn() {
  if (mount) hopOff(true);
  driving = null;
  closeCabin();
  const x = world.w / 2, z = world.d / 2;
  world.need(x, z);
  player.pos = [x + 0.5, world.surface(x, z) + 0.01, z + 0.5];
  player.vel = [0, 0, 0];
}

const blockAt = up => world.get(Math.floor(player.pos[0]), Math.floor(player.pos[1] + up), Math.floor(player.pos[2]));
const waterAt = up => blockAt(up) === WATER;
const liquidAt = up => waterAt(up) || blockAt(up) === LAVA;
const keys = new Set();
const back = () => keys.has("KeyX") || keys.has("ArrowDown"); // S places blocks
const running = () => keys.has("ShiftLeft") || keys.has("ShiftRight");
// Things are light on the Moon: you jump high and fall slowly. Doomzolt's facility makes its own gravity.
const gravity = () => (world.moon && !inFacility(player.pos[0], player.pos[2]) ? GRAVITY * 0.3 : GRAVITY);

// Flying, in Creative: Space twice starts and stops it. In Story, it's the prize for finishing.
const FLY = 11, FLY_TOP = 70;
let flying = false, lastSpace = -Infinity;
function tapSpace(now) { // now: when the key was pressed, which is right even if the game is running slowly
  const twice = now - lastSpace < 400;
  lastSpace = twice ? -Infinity : now;
  if (!twice || survival && !survival.story?.done || riding() || mount) return;
  flying = !flying;
  if (flying) player.vel[1] = 0;
  say(flying ? "You're flying! Space goes up, Shift goes down. Press Space twice to stop." : "You stopped flying.");
}
// ---------- Riding animals ----------
let mount = null, outsideView = true; // the animal you're riding, and whether you see it from behind
const rideWords = { fly: "Space up · Shift down", swim: "Space up · Shift down", walk: "Space jump · Shift run" };
const grown = type => Math.max(1, 0.95 / type.size); // little animals grow while you ride them
const seatUp = type => seatOf(type) * grown(type);
const eyeUp = () => (mount ? seatUp(mount.type) + 0.95 : EYE);
function rideable() { // the animal you're looking at, or the closest one
  const close = a => Math.hypot(a.pos[0] - player.pos[0], a.pos[2] - player.pos[2]) - a.half < 3 && Math.abs(a.pos[1] - player.pos[1]) < 3.5;
  if (pet && close(pet.animal)) return pet.animal;
  return null;
}
function hopOn(a) {
  mount = a;
  Object.assign(a, { ridden: true, mad: false, stunned: 0, happy: 0.6, lean: 0 });
  player.pos = [a.pos[0], a.pos[1] + 0.02, a.pos[2]];
  if (blocked(world, player)) player.pos[1] += 1;
  player.vel = [0, 0, 0];
  player.yaw = a.yaw;
  player.pitch = -0.2;
  flying = a.move === "fly";
  held = null;
  if (survival) survival.mining = null;
  sound(a.type.size > 1.1 && /Dinosaur|Lion|Tiger|Bear|Prehistoric/.test(a.type.kin) ? "roar" : "boing", player.pos);
  say(`${grown(a.type) > 1.4 ? "Wow, it grew! " : ""}You're riding the ${a.type.name}! W goes, ${rideWords[a.move] ?? rideWords.walk}, V changes the view, F gets off.`);
}
function hopOff(force = false) {
  if (!mount) return true;
  if (!force && flying) {
    let low = 0;
    while (low < 4 && !world.solid(Math.floor(player.pos[0]), Math.floor(player.pos[1] - 0.05) - low, Math.floor(player.pos[2])) && !waterAt(-low)) low++;
    if (low > 3) { say("You're too high up! Fly lower first."); return false; }
  }
  const a = mount;
  mount = null;
  flying = false;
  a.ridden = false;
  a.pos = [...player.pos];
  if (a.move === "fly") a.pos[1] += 0.5;
  a.vel = [0, 0, 0];
  animals.calm(a, 25);
  const side = [Math.cos(player.yaw), -Math.sin(player.yaw)];
  for (const far of [a.half + 0.7, -a.half - 0.7]) { // next to it, if there's room
    const spot = [player.pos[0] + side[0] * far, player.pos[1] + 0.05, player.pos[2] + side[1] * far];
    if (!blocked(world, { ...player, pos: spot })) { player.pos = spot; break; }
  }
  player.vel = [0, 0, 0];
  return true;
}
const rideSpeed = ({ type, move }) => (type.traits.has("slow") ? 2.6 : Math.min(11, (move === "fly" ? 9 : 5.2) + type.size * 2.2 + (/Horse|Zebra|Cheetah|Ostrich|raptors|Antelope/.test(`${type.kin} ${type.name}`) ? 2.5 : 0)));
function mountBite() { // click: it fights whatever is in front of it. Returns false if there's nothing there.
  const { type } = mount, reach = 2.4 + type.size * 1.3, ahead = [-Math.sin(player.yaw), -Math.cos(player.yaw)];
  let best = null, least = reach;
  for (const f of battle.hooks.foes()) {
    if (f === mount) continue;
    const dx = f.pos[0] - player.pos[0], dz = f.pos[2] - player.pos[2], far = Math.hypot(dx, dz) - f.half;
    if (far < least && (far < 1 || (dx * ahead[0] + dz * ahead[1]) / (Math.hypot(dx, dz) || 1) > 0.3) && Math.abs(f.pos[1] - player.pos[1]) < 2.5 + type.size) { best = f; least = far; }
  }
  if (!best && !outsideView) return false;
  if (mount.lunge > 0 || performance.now() < (mount.ready ?? 0)) return true;
  mount.lunge = 0.3;
  mount.ready = performance.now() + 550;
  sound(type.size > 1.1 ? "stomp" : "whoosh", player.pos);
  if (best) {
    battle.hooks.harm(best, Math.round(2 + Math.min(5, type.size) * 3.5), player.pos, 1);
    sound("hit", best.pos);
  }
  return true;
}
let rider = null; // you, sitting on it
function drawRider(light) {
  rider ??= Object.assign(villagerModel({ shirt: 0xd8402c, trim: 0xf8d040, trousers: 0x2a4a8a, skin: 0xe0b088, hair: 0x4a2c18 }), { name: "rider" });
  if (!rider.parent) scene.add(rider);
  rider.visible = !!mount && outsideView;
  if (!rider.visible) return;
  const { legs, arms } = rider.userData, bob = Math.abs(Math.sin(mount.walked)) * 0.05 * Math.min(2, mount.type.size) * (mount.speed > 0.3 ? 1 : 0);
  rider.position.set(mount.pos[0], mount.pos[1] + seatUp(mount.type) - 0.66 + bob, mount.pos[2]);
  rider.rotation.y = mount.yaw;
  const wide = Math.min(0.9, 0.25 + mount.type.size * 0.35);
  legs.forEach((leg, i) => { leg.rotation.set(0.9, 0, (i ? 1 : -1) * wide); });
  arms.forEach((arm, i) => { arm.rotation.set(0.95 + Math.sin(mount.walked + i) * 0.08, 0, 0); });
  tint(rider, Math.max(light, 0.45), false);
}
// Hens lay eggs now and then
const EGG = SPACE_FROM + MORE.findIndex(b => b.name === "Chicken egg");
let laying = 20, laid = [];
function layEggs(dt) {
  if ((laying -= dt) > 0) return;
  laying = 18 + Math.random() * 25;
  laid = laid.filter(cell => world.get(...cell) === EGG);
  const hens = animals.list.filter(a => /hen$|leghorn|Orpington|Silkie/.test(a.type.name) && !a.ridden && Math.hypot(a.pos[0] - player.pos[0], a.pos[2] - player.pos[2]) < 32);
  if (!hens.length || laid.length > 9) return;
  const hen = hens[Math.floor(Math.random() * hens.length)], cell = hen.pos.map(Math.floor);
  if (world.get(...cell) || !OPAQUE[world.get(cell[0], cell[1] - 1, cell[2])]) return;
  changeBlock(cell, EGG);
  laid.push(cell);
  sound("pop", hen.pos);
}
const springy = block => block === TRAMPOLINE || !!BLOCKS[block]?.spring;
function stepPlayer(dt) {
  const { vel } = player;
  const forward = keys.has("KeyW") - back(), right = keys.has("KeyD") - keys.has("KeyA");
  const swimming = liquidAt(0.4);
  pep = Math.max(0, pep - dt);
  player.slowed = Math.max(0, (player.slowed ?? 0) - dt); // by ice, webs and thorns
  const steed = mount && rideSpeed(mount) * (mount.move === "swim" ? (swimming ? 1.5 : 0.25) : flying ? (keys.has("KeyW") ? 1.3 : 1) : running() ? 1.5 : 1) / (swimming && !flying ? 0.75 : 1);
  const speed = (steed || (flying ? FLY : running() ? RUN : WALK)) * (pep ? 1.6 : 1) * (player.slowed ? 0.4 : 1) * (swimming && !flying ? 0.75 : 1) / (Math.hypot(forward, right) || 1);
  const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
  player.dazzled = Math.max(0, (player.dazzled ?? 0) - dt); // by a Glow Manta
  player.trance = Math.max(0, (player.trance ?? 0) - dt); // a Hypno Cobra has caught your eye
  let pullX = 0, pullZ = 0, will = 1;
  if (player.trance) {
    const dx = player.lure[0] - player.pos[0], dz = player.lure[2] - player.pos[2], far = Math.hypot(dx, dz) || 1, turn = Math.atan2(-dx, -dz) - player.yaw;
    player.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 1.6); // gently, so you can still turn away
    will = 0.25;
    if (far > 1.5) { pullX = dx / far * 1.6; pullZ = dz / far * 1.6; }
  }
  const ease = 1 - Math.exp(-dt * (player.grounded ? (BLOCKS[blockAt(-0.1)]?.slip ? 1.6 : 14) : 5));
  vel[0] += ((right * cos - forward * sin) * speed * will + pullX - vel[0]) * ease;
  vel[2] += ((-right * sin - forward * cos) * speed * will + pullZ - vel[2]) * ease;
  if (flying) {
    const lift = keys.has("Space") - running();
    vel[1] += (lift * 9 - vel[1]) * (1 - Math.exp(-dt * 10));
    if (player.pos[1] > FLY_TOP) vel[1] = Math.min(vel[1], 0);
  } else if (swimming) {
    const up = keys.has("Space");
    if (mount?.move === "swim") vel[1] += (((up && liquidAt(1.1)) * 6 - running() * 6) - vel[1]) * (1 - Math.exp(-dt * 6));
    else if (up && player.wall && !liquidAt(1.2)) vel[1] = JUMP; // climb out at the shore
    else vel[1] += ((up ? 4.5 : -1.8) - vel[1]) * (1 - Math.exp(-dt * 6));
  } else if (BLOCKS[blockAt(0.1)]?.climb || BLOCKS[blockAt(0.9)]?.climb) { // a ladder: Space goes up, and without it you slide down slowly
    vel[1] = keys.has("Space") ? 4.6 : Math.max(vel[1] - gravity() * dt, running() ? -5 : -2);
  } else {
    if (keys.has("Space") && player.grounded) vel[1] = JUMP * (mount ? (mount.type.traits.has("hop") ? 1.45 : 1.15) : 1);
    else if (mount && player.wall && player.grounded && (forward || right)) vel[1] = JUMP * 0.95; // steps up by itself
    vel[1] = Math.max(vel[1] - gravity() * dt, -MAX_FALL);
  }
  if (floating && (flying || swimming)) floating = 0;
  if (floating) { // holding on to a bunch of balloons
    floating = Math.max(0.01, floating - dt);
    vel[1] = floating > 1 ? 4.5 : Math.max(vel[1], -2.6);
  }
  player.grounded = false;
  const down = -vel[1];
  moveAxis(world, player, 1, vel[1] * dt);
  if (flying && player.grounded && running()) flying = false; // landed
  if (!flying && player.grounded && down > 4 && [-1, 1].some(a => [-1, 1].some(b => springy(world.get(Math.floor(player.pos[0] + a * 0.28), Math.floor(player.pos[1] - 0.1), Math.floor(player.pos[2] + b * 0.28)))))) {
    vel[1] = Math.min(24, Math.max(keys.has("Space") ? down * 1.12 + 2 : down * 0.8, 6)); // boing!
    player.grounded = false;
    sound("boing", player.pos);
  }
  if (player.grounded && floating < 1) floating = 0;
  if (player.grounded && !swimming && !mount) survival?.fall(down, gravity());
  const hitX = moveAxis(world, player, 0, vel[0] * dt), hitZ = moveAxis(world, player, 2, vel[2] * dt);
  player.wall = hitX || hitZ;
  if (mount) {
    const far = Math.hypot(vel[0], vel[2]), gap = player.yaw - mount.yaw;
    mount.yaw += Math.atan2(Math.sin(gap), Math.cos(gap)) * Math.min(1, dt * 9);
    mount.pos = [...player.pos];
    mount.speed = far;
    mount.walked += (flying ? 9 : far * 2.4 / Math.sqrt(mount.type.size * grown(mount.type))) * dt;
  }
}

// ---------- Driving ----------
let noFuel = 0;
function nearbyVehicle() {
  let best = null, least = 2.7;
  for (const v of vehicles) {
    if (v.gone || v.carried) continue;
    const away = Math.hypot(v.pos[0] - player.pos[0], v.pos[1] - player.pos[1], v.pos[2] - player.pos[2]) - v.half; // distance from its side
    if (away < least) { least = away; best = v; }
  }
  return best;
}
function pickUpVehicle() {
  const v = lifting, key = `ride:${v.kind}`;
  v.carried = true;
  lifting = null;
  held = null;
  if (survival) survival.mining = null;
  let slot = bar.indexOf(key);
  if (slot < 0) { // an empty slot, or else the last one with a block in it
    slot = survival ? bar.findIndex(b => !owned(b)) : -1;
    if (slot < 0) slot = bar.findLastIndex(b => BLOCKS[b]);
    if (slot >= 0) {
      covered.set(slot, bar[slot]);
      setSlot(slot, key);
      select(selected);
      saveBar();
    }
  }
  say(`The ${KINDS[v.kind].name} is in your inventory${slot < 0 ? ". Press B to find it." : `, in slot ${(slot + 1) % 10}. Keep it as long as you like!`}`);
  save();
}
function dropVehicle() {
  const v = inHand(), key = bar[selected];
  if (!putDown(world, v, player, vehicles)) {
    say(`There's no room for the ${KINDS[v.kind].name} here.`);
    return false;
  }
  held = null; // so that holding S doesn't go on to place blocks
  if (!ridesOf(key).length) { // that was the last one, so its slot gets the old block back
    bar.forEach((b, i) => {
      if (b !== key) return;
      setSlot(i, covered.get(i) ?? PLACEABLE.find(b => !bar.includes(b)));
      covered.delete(i);
    });
    select(selected);
    saveBar();
  }
  save();
  return true;
}
function useVehicle() {
  if (mount) return hopOff();
  if (cabin) return driveFromCabin();
  if (!driving) {
    const inHands = inHand();
    if (inHands && !dropVehicle()) return;
    const animal = !inHands && rideable();
    if (animal) return hopOn(animal);
    driving = inHands ?? nearbyVehicle();
    if (!driving) return;
    flying = false;
    player.yaw = driving.yaw;
    player.pitch = -0.3;
    held = null;
    if (survival) survival.mining = null;
    return;
  }
  if (KINDS[driving.kind].air && !driving.grounded && !inWater(world, driving, 0)) return say("Land before you get out.");
  const spot = wayOut(world, driving, player);
  if (!spot) return say("There's no room to get out here.");
  driving.speed = 0;
  player.pos = spot;
  player.vel = [0, 0, 0];
  player.pitch = 0;
  driving = null;
}
function wreck() {
  const v = riding();
  closeCabin();
  say(`The ${KINDS[v.kind].name} broke down! A new one will be waiting where you found it.`);
  player.pos = wayOut(world, v, player) ?? [...v.pos];
  player.vel = [0, 0, 0];
  if (blocked(world, player)) respawn();
  driving = null;
}
function shield() {
  if (!riding()) return false;
  damageVehicle(riding(), 6);
  return true;
}
function drive(dt) {
  const v = driving, kind = KINDS[v.kind];
  const controls = {
    go: keys.has("KeyW") - (keys.has("KeyS") || back()), steer: keys.has("KeyD") - keys.has("KeyA"),
    lift: keys.has("Space") - running(),
  };
  if (survival && kind.burn) { // vehicles run on coal in Survival
    if (controls.go || (kind.air && !v.grounded) || ((kind.hover || kind.dives) && controls.lift)) v.fuel -= dt;
    if (v.fuel <= 0) {
      if (survival.count("coal")) {
        survival.items.coal--;
        v.fuel += kind.burn;
      } else {
        v.fuel = controls.go = 0;
        controls.lift = kind.dives ? 1 : -1;
        if (performance.now() - noFuel > 5000) {
          noFuel = performance.now();
          say(`The ${kind.name} is out of fuel. Find some coal to keep going.`);
        }
      }
    }
  }
  player.yaw += stepVehicle(world, v, controls, dt);
  player.pos = [v.pos[0], v.pos[1] + kind.seat, v.pos[2]];
  if (Math.abs(v.speed) > 5) for (const e of [...army.enemies]) {
    const close = Math.hypot(e.pos[0] - v.pos[0], e.pos[2] - v.pos[2]) < v.half + 0.9 && Math.abs(e.pos[1] - v.pos[1]) < 1.8;
    if (close && !e.stunned) {
      army.hit(e, Math.abs(v.speed), v);
      damageVehicle(v, 3);
    }
  }
  if (v.condition <= 0) wreck();
}

// ---------- Breaking, placing and fighting ----------
let target = null, foe = null, pet = null, person = null, beast = null; // beast: a prehistoric animal close enough to hit
const look = new THREE.Vector3();
function aim() {
  if (cabin) return aimInside();
  camera.position.set(player.pos[0], player.pos[1] + eyeUp(), player.pos[2]);
  camera.rotation.set(player.pitch, player.yaw, 0);
  camera.getWorldDirection(look);
  if (driving && inside) {
    camera.position.set(driving.pos[0], driving.showY + Math.max(1.1, driving.tall * 0.8), driving.pos[2]);
    target = foe = pet = person = beast = lifting = null;
    outline.visible = false;
    return;
  }
  if (driving) { // follow from behind, but stay in front of walls
    const { back } = KINDS[driving.kind], from = [driving.pos[0], driving.showY + driving.tall + 0.4, driving.pos[2]];
    const away = look.toArray().map(v => -v);
    let room = 0;
    while (room < back && !world.solid(...from.map((v, i) => Math.floor(v + away[i] * (room + 0.5))))) room += 0.1;
    camera.position.set(...from.map((v, i) => v + away[i] * room));
    target = foe = pet = person = beast = lifting = null;
    outline.visible = false;
    return;
  }
  if (mount && outsideView) { // from behind, like a vehicle
    const from = [player.pos[0], player.pos[1] + seatUp(mount.type) + 1, player.pos[2]], back = 3 + mount.type.size * grown(mount.type) * 2.4, away = look.toArray().map(v => -v);
    let room = 0;
    while (room < back && !world.solid(...from.map((v, i) => Math.floor(v + away[i] * (room + 0.5))))) room += 0.1;
    camera.position.set(...from.map((v, i) => v + away[i] * room));
    target = foe = pet = person = beast = lifting = null;
    outline.visible = false;
    return;
  }
  const eyes = camera.position.toArray(), dir = look.toArray();
  lifting = vehicleAt(world, vehicles, eyes, dir, 5);
  target = world.raycast(eyes, dir, REACH);
  const armed = weaponInHand();
  foe = army.enemyAt(eyes, dir, Math.max(3.5, armed?.reach ?? 0));
  if (foe && world.raycast(eyes, dir, foe.distance)) foe = null; // hidden behind a block
  if (foe) target = null;
  pet = foe ? null : animals.at(eyes, dir, 7);
  if (pet && world.raycast(eyes, dir, Math.max(0.1, pet.distance - 0.3))) pet = null;
  person = foe ? null : villagers.at(eyes, dir, 4);
  if (person && world.raycast(eyes, dir, Math.max(0.1, person.distance - 0.4))) person = null;
  if (person && (!pet || person.distance < pet.distance)) pet = null; else person = null;
  if (pet || person) target = null;
  wholeDoor(world);
  beast = pet && (survival || armed && pet.animal.wild) && pet.distance < Math.max(3.4, armed?.reach ?? 0) + pet.animal.half ? pet.animal : null;
  outline.visible = !!target;
  if (target) outline.position.set(...target.cell.map(c => c + 0.5));
}

// Things you can use with T
const USES = { [ARCADE]: "play", [COUNTER]: "shop", [FIRST_AID]: "heal", [CHEST]: "open the chest", [BED]: "sleep", [OVEN]: "craft", [PHONE]: "call", [SPIN_CHAIR]: "spin", [CLOCK]: "see the time",
  [POT]: "add a plant", [PLANT]: "change the plant", [FLOWER]: "change the plant", [CACTUS]: "empty the pot" };
BLOCKS.forEach((b, i) => { if (b?.food) USES[i] = b.meal ? `eat the ${b.meal.toLowerCase()}` : "eat"; });
const NEXT_PLANT = { [POT]: PLANT, [PLANT]: FLOWER, [FLOWER]: CACTUS, [CACTUS]: POT };
Object.assign(USES, { [SCREEN]: "change the movie", [ROCKING_CHAIR]: "rock", [CONSOLE]: "play", [HEADPHONES]: "listen", [EARBUDS]: "listen", [RADIO]: "listen", [PIANO]: "play its tune", [GUITAR]: "play its tune" });
const TUNES = { [HEADPHONES]: "square", [EARBUDS]: "square", [RADIO]: "square" };
const PLAYS = { [PIANO]: OLD_PIANO, [GUITAR]: OLD_GUITAR }; // block -> the number of an instrument
INSTRUMENTS.forEach((_, i) => { PLAYS[INSTRUMENTS_FROM + i] = i; USES[INSTRUMENTS_FROM + i] = "play its tune"; });
STUFFED.forEach((_, i) => { USES[STUFFED_FROM + i] = "hug it"; });
MORE.forEach((b, i) => {
  const [, verb] = /^Press T to ([^.]+)/.exec(b.use) ?? [];
  if (b.door) USES[SPACE_FROM + i] = b.door === 1 ? "open the door" : "shut the door";
  else if (b.space) USES[SPACE_FROM + i] = "learn about it";
  else if (b.blasts) USES[SPACE_FROM + i] = "load it";
  else if (b.bag) USES[SPACE_FROM + i] = `open the ${b.name.toLowerCase()}`;
  else if (b.kick) USES[SPACE_FROM + i] = b.verb ?? "kick it";
  else if (b.says || b.does) USES[SPACE_FROM + i] = verb ?? { splash: "drink" }[b.sound] ?? { flomp: "flop onto it", snow: "shake it", curtain: b.shut ? "open the curtains" : "shut the curtains", pins: "stand them up again", tumble: "poke it", launch: "start the countdown" }[b.does] ?? (b.says === MORE.find(m => m.name === "Tissue box").says ? "take a tissue" : "look closer");
});
Object.assign(USES, { [LEVER]: "flip the lever", [LEVER_ON]: "flip the lever", [BUTTON]: "press the button", [TNT]: "light it. Then run", [DISHWASHER]: "wash the dishes", [COFFEE]: "make a coffee", [MICROWAVE]: "heat something up" });
HEROES.forEach((_, i) => { USES[HEROES_FROM + i] = "hear them talk"; });
const CRIB = extra("Crib"), MUSIC_BOX = extra("Music box"), ALARM = extra("Alarm clock"), HORSE = extra("Rocking horse"), WARDROBE = extra("Wardrobe"), BEDROOM_FROM = extra("Blue bed");
Object.assign(USES, { [CRIB]: "rock the crib", [MUSIC_BOX]: "play a lullaby", [ALARM]: "see the time", [HORSE]: "ride", [WARDROBE]: "look inside" });
for (const b of BEDS) USES[b] = "sleep";
USES[ids.MIRROR] = "look at yourself";
for (const [b, thing] of BLOCKS.entries()) if (/pillow$/i.test(thing?.name)) USES[b] = "fluff it up";
let rocking = 0; // seconds left on a rocking chair
let spinning = 0; // seconds left on a spinning chair
const CREATIVE_NOTES = {
  [COUNTER]: "Everything is free in Creative. Stores trade in Survival.", [CHEST]: "In Survival, chests are full of coal, iron and other finds.", [FIRST_AID]: "You can't get hurt in Creative. This heals you in Survival.",
  [BED]: "There's no night in Creative. In Survival, sleeping skips to the morning.", [OVEN]: "You already have every block in Creative. This opens crafting in Survival.",
  [PHONE]: "Hello? All quiet in Creative!", [CLOCK]: "It's always midday in Creative.",
};
function use(block) {
  held = null;
  if (BEDS.includes(block)) block = BED;
  if (block === ALARM) block = CLOCK;
  if (block === ids.MIRROR) {
    const best = oneOf(Object.values(worn));
    say(best ? `Hello, you! Nice ${best.toLowerCase()}.` : "Hello, you!");
    return showMe();
  }
  if (block === SCREEN) {
    theater.start(theater.movie + 1);
    return say(`Now showing: ${theater.name}`);
  }
  if (!cabin && redstone.press(target.cell)) {
    sound("click", player.pos);
    return save();
  }
  if (block === TNT) {
    const { cell } = target;
    changeBlock(cell, 0);
    battle.light(cell, 3);
    return say("The fuse is lit. Run!");
  }
  if (block >= HEROES_FROM && block < HEROES_FROM + HEROES.length) {
    sound("tada", player.pos);
    const { hero, says } = HEROES[block - HEROES_FROM];
    return say(`${hero}: "${says}"`);
  }
  if (PLAYS[block] !== undefined) {
    const { name } = BLOCKS[block], tune = titleOf(PLAYS[block]);
    if (!playInstrument(PLAYS[block])) return say("Shh. The music stops.");
    return say(tune ? `♪ The ${name.toLowerCase()} plays ${tune}. ♫` : `♪ The ${name.toLowerCase()} plays a tune of its own. ♫`);
  }
  if (block >= SPACE_FROM && useMore(block)) return;
  if (block === DISHWASHER) {
    sound("splash", player.pos);
    return say("Swish, swoosh... The dishes are sparkling clean!");
  }
  if (block === MICROWAVE) {
    sound("beep", player.pos);
    return say("Beep! Your food is nice and hot.");
  }
  if (block === COFFEE) {
    pep = 20;
    return say("Mmm, coffee! You run faster for 20 seconds.");
  }
  if (block === ARCADE || block === CONSOLE) return leaveTo("arcade");
  const { name, food, meal = name } = BLOCKS[block];
  if (food) {
    if (survival && survival.food > FULL - 1) return say("You're full.");
    edit(target.cell, 0);
    if (survival) survival.snack({ name, meal, food });
    else say(`Crunch! You ate: ${meal}.`);
    return;
  }
  if (block === SPIN_CHAIR) {
    spinning = 2.5;
    return say("Wheee!");
  }
  if (block === HORSE) {
    rocking = Math.PI * 2;
    return say("Giddy up! Clip clop, clip clop...");
  }
  if (block === CRIB) {
    sound("lullaby", player.pos);
    return say("Hush, little one... Rock-a-bye, sleep tight.");
  }
  if (block === MUSIC_BOX) {
    sound("lullaby", player.pos);
    return say("♪ Twinkle, twinkle, little star... ♪");
  }
  if (block === WARDROBE) return say(["Shirts, socks and a very fancy hat.", "Boo! Oh, it's only a coat.", "No secret land in here. Just jumpers.", "So that's where the other sock went!"][Math.floor(Math.random() * 4)]);
  if (USES[block] === "fluff it up") {
    sound("whoosh", player.pos);
    if (!cabin) effects.puff(target.cell.map((c, i) => c + (i === 1 ? 0.4 : 0.5)), 0xffffff, 14, 1.5, 0.07, 1.2);
    return say("Poof! Feathers everywhere. It's extra fluffy now.");
  }
  if (block === ROCKING_CHAIR) {
    rocking = Math.PI * 2; // four gentle rocks
    return say("Creak... creak...");
  }
  if (TUNES[block]) {
    playTune(TUNES[block]);
    return say("♪ ♫ ♪");
  }
  if (NEXT_PLANT[block]) {
    if (survival && block === POT) {
      if (!survival.count(LEAVES)) return say("You need some leaves to plant.");
      survival.items[LEAVES]--;
    }
    return edit(target.cell, NEXT_PLANT[block]);
  }
  if (!survival) return say(CREATIVE_NOTES[block]);
  if (block === CLOCK) return say(`It's ${survival.night ? "night" : "day"} ${survival.day}, with ${clockText(survival.secondsLeft)} until ${survival.night ? "morning" : "dark"}.`);
  if (block === FIRST_AID) return survival.firstAid();
  if (block === CHEST) {
    survival.openChest();
    sound("tada", player.pos);
    return edit(target.cell, 0);
  }
  if (block === BED) return survival.sleep();
  if (block === PHONE) {
    const nights = survival.nextRaid - survival.day;
    return say(`"Hello, guardian here. ${nights ? `Expect an attack in ${nights} night${nights === 1 ? "" : "s"}.` : "They're coming tonight. Stay in town, I'll help!"}"`);
  }
  crafting = block === OVEN ? survival.recipes : TRADES;
  leaveTo("craft");
}

const oneOf = list => list[Math.floor(Math.random() * list.length)];
const toy = () => (Math.random() < 0.6 ? STUFFED_FROM + Math.floor(Math.random() * STUFFED.length) : oneOf(PRESENTS));
const PRESENTS = MORE.flatMap((b, i) => (!b.hidden && b.thin && (b.space || b.group === "Instruments" || b.food || /book|poster|Snow globe|Crown|Ring$/.test(b.name)) ? [SPACE_FROM + i] : []));
// The T key on the newest things. Returns false if there's nothing special to do.
function useMore(block) {
  const b = BLOCKS[block], { cell } = target, middle = cell.map(c => c + 0.5), puff = (...args) => { if (!cabin) effects.puff(...args); };
  if (b.food || b.bed) return false;
  if (b.stuffed) {
    sound("squeak", player.pos);
    say(`♥ You hug the stuffed ${b.name.slice(9)}. So soft!`);
    return true;
  }
  if (b.door) {
    const above = [cell[0], cell[1] + 1, cell[2]], place = cabin ?? world, body = cabin ? cabin.body : player, opens = b.door === 1;
    const inWay = ({ pos: [x, y, z], half, tall }) => cell[0] < x + half && cell[0] + 1 > x - half && cell[1] < y + tall && cell[1] + 2 > y && cell[2] < z + half && cell[2] + 1 > z - half;
    if (!opens && [body, ...(cabin ? [] : everybody())].some(inWay)) say("Something is in the way of the door.");
    else {
      edit(cell, block + (opens ? 1 : -1));
      if (BLOCKS[place.get(...above)]?.doorTop || !place.get(...above)) edit(above, DOOR_TOP + (opens ? 1 : 0));
      sound("click", player.pos);
    }
    return true;
  }
  if (b.sound) sound(b.sound, player.pos);
  if (b.space) {
    sound("beep", player.pos);
    say(b.says);
    return true;
  }
  if (b.does === "curtain") {
    edit(cell, block + (b.shut ? -1 : 1));
    sound("whoosh", player.pos);
    say(b.shut ? "Swish! Good morning, sunshine." : "Swish! Nice and cozy.");
    return true;
  }
  if (b.blasts && cabin) { say("Not in here! It would make a terrible mess. Put it outside."); return true; }
  if (b.bag) { openBag(cell, b); return true; }
  if (b.shoot) {
    edit(cell, 0);
    holdBall(block);
    return true;
  }
  if (b.kick) {
    const far = Math.hypot(look.x, look.z) || 1;
    if (cabin) say("Not in here! You'd break something. Try it outside.");
    else {
      balls.kick(cell, block, [look.x / far, look.z / far]);
      sound("hit", player.pos);
    }
    return true;
  }
  if (b.does === "pins") {
    edit(cell, block - 1);
    say("All ten pins are standing again.");
    return true;
  }
  if (b.does === "nuke") {
    if (cabin) say("Not in here! Put it outside.");
    else {
      changeBlock(cell, 0);
      battle.arm(cell, block, 7);
      sound("siren", player.pos);
      say("WARNING! 7 seconds. RUN!");
    }
    return true;
  }
  if (b.does === "geiger") {
    const near = cabin ? Infinity : radiation(12);
    [0, 1, 2, 3].slice(0, near < 3 ? 4 : near < 7 ? 2 : 1).forEach(i => setTimeout(() => sound("click", player.pos), i * 90));
    say(near < 3 ? "CLICK CLICK CLICK CLICK! Radiation very close!" : near < 7 ? "Click click. There's radiation nearby." : near < 13 ? "Click. A little radiation, further away." : "Click... All clear. No radiation here.");
    return true;
  }
  if (b.does === "saw") { sawUp(cell); return true; }
  if (b.does === "workbench") {
    if (!survival) say("In Creative you have everything already! Press B.");
    else { crafting = survival.recipes; leaveTo("craft"); }
    return true;
  }
  if (b.does === "dispense") {
    if (cabin) say("Not in here! It would bounce everywhere.");
    else if (balls.list.length > 12) say("Whoa, slow down! Wait for the balls to stop.");
    else {
      const far = Math.hypot(player.pos[0] - middle[0], player.pos[2] - middle[2]) || 1, dx = (player.pos[0] - middle[0]) / far, dz = (player.pos[2] - middle[2]) / far, size = Math.max(Math.abs(dx), Math.abs(dz));
      const ball = oneOf(BALLS), o = balls.throwFrom([middle[0] + dx / size * 0.85, cell[1] + 0.5, middle[2] + dz / size * 0.85], ball, [dx * 3 + Math.random() - 0.5, 5, dz * 3 + Math.random() - 0.5]);
      o.from = null; // nobody threw it, so it doesn't count
      sound("pop", player.pos);
      say(`Pop! Out came a ${BLOCKS[ball].name.toLowerCase()}.`);
    }
    return true;
  }
  if (b.does === "drill") { drill(cell); return true; }
  if (b.does === "boss") { if (survival?.story) say("It won't ring. Doomzolt is far away, on the Moon."); else ringBell(cell); return true; }
  if (b.does === "antenna") {
    sound("beep", player.pos);
    if (!survival?.story) say("Kssht... Just static. In Story mode, it picks up signals from the Moon.");
    else if (world.surface(cell[0], cell[2]) > cell[1] + 1) say("Kssht... The Antenna needs open sky above it.");
    else survival.story.event("antenna");
    return true;
  }
  if (survival?.story && [FURNACE, ANVIL, FORGE, GENERATOR, BENCH, REFINERY].includes(block)) { crafting = survival.recipes; leaveTo("craft"); return true; }
  if (b.does === "rocket-ship") { sound("beep", player.pos); say("The Moon rocket! It isn't ready to fly yet."); return true; }
  if (survival?.story && block === LAUNCH_PAD) { survival.story.pad(cell); return true; }
  if (survival?.story && b.does === "rocket-ship") { survival.story.launch(); return true; }
  if (b.does === "sunblocker") { if (survival?.story) survival.story.event("core"); else say("It hums. In Story mode, it's Doomzolt's machine for blocking out the sun."); return true; }
  if (b.does === "beacon") { sound("beep", player.pos); say("Beep... beep... Your Moon base is here."); return true; }
  if (b.does === "machine") { sound("beep", player.pos); say("Bzzz. It only works in Story mode."); return true; }
  if (b.does === "deepdrill") { if (survival?.story) survival.story.deepDrill(cell); else say("BRRRR! In Story mode, it drills through the bedrock."); return true; }
  if (b.does === "forge") { sound("fire", player.pos); say("Whoosh! It's hot enough to make steel, in Story mode."); return true; }
  if (b.does === "bop") {
    sound("whoosh", player.pos);
    puff([middle[0], cell[1] + 1.2, middle[2]], b.pops, 6, 1.2, 0.06, 0.8);
    say(oneOf(["Boop!", "Bop! It wobbles about on its string.", "Squeak! Careful, don't pop it.", "Boing, boing, boing."]));
    return true;
  }
  if (b.does === "lift") {
    if (cabin) say("You'd bump your head! Try it outside.");
    else {
      floating = 4;
      sound("whoosh", player.pos);
      say("Hold on tight! Up, up and away! They'll let you down gently.");
    }
    return true;
  }
  if (b.does === "wear") {
    const off = worn[slotOf(b)] === b.name;
    if (off) takeOff(slotOf(b)); else putOn(b);
    sound("whoosh", player.pos);
    say(off ? `You take off the ${b.name.toLowerCase()}.` : `You put on the ${b.name.toLowerCase()}. Looking good!`);
    showMe();
    return true;
  }
  if (b.does === "outfit") {
    for (const slot of Object.keys(worn)) takeOff(slot);
    const some = slot => putOn(oneOf(WEARABLE.filter(w => slotOf(w) === slot)));
    if (Math.random() < 0.35) some("dress"); else { some("shirt"); some("trousers"); }
    some("shoes");
    if (Math.random() < 0.7) some("topper");
    if (Math.random() < 0.3) some("glasses");
    if (!worn.dress && Math.random() < 0.3) some("jacket");
    sound("whoosh", player.pos);
    say(`Ta-da! You're wearing: ${Object.values(worn).join(", ").toLowerCase()}. Press T again for another outfit.`);
    showMe();
    return true;
  }
  if (b.does === "haircut") {
    const barber = cabin ? null : villagers.list.find(v => !v.mad && v.job?.every((n, i) => n === cell[i]));
    myHaircut(barber);
    return true;
  }
  if (b.does === "print") { print(cell, b); return true; }
  if (b.does === "write") {
    writing = { cell, block };
    $("sign-text").value = signText(cell, block);
    leaveTo("sign");
    return true;
  }
  if (b.does === "flomp") { sound("whoosh", player.pos); say("Flomp! You sink right in."); }
  else if (b.does === "rock") { rocking = Math.PI * 2; say("Swing... swing... so relaxing."); }
  else if (b.does === "spin") { spinning = 2.5; say("Wheee!"); }
  else if (b.does === "open") {
    const inside = toy();
    edit(cell, inside);
    puff(middle, 0xffd84a, 24, 3, 0.1, 0.9, true);
    sound("tada", player.pos);
    say(`Surprise! It's a present for you: ${BLOCKS[inside].name}.`);
  } else if (b.does === "tumble") {
    edit(cell, SPACE_FROM + MORE.findIndex(m => m.name === "Playing cards"));
    say("Oh no! It all fell down.");
  } else if (b.does === "rocket") {
    if (cabin) say("Not in here! Put it outside.");
    else {
      const from = [middle[0] + look.x * 0.9, cell[1] + 1.4, middle[2] + look.z * 0.9];
      battle.fire("rocket", from, look.y < -0.1 ? [look.x * 0.98, 0.2, look.z * 0.98] : look.toArray());
      say("Whoosh! Rocket away!");
    }
  } else if (b.does === "launch") {
    const here = world;
    ["3...", "2...", "1..."].forEach((text, i) => setTimeout(() => { say(text); sound("beep", player.pos); }, i * 800));
    setTimeout(() => {
      if (world !== here) return;
      say("Blast off!");
      sound("rocket", player.pos);
      if (cabin) return;
      puff([middle[0], cell[1] + 0.3, middle[2]], 0xd8d8d8, 50, 4, 0.35, 1.6);
      for (const side of [-0.3, 0, 0.3]) battle.fire("firework", [middle[0] + side, cell[1] + 2.4, middle[2]], [side * 0.3, 1, 0]);
    }, 2400);
  } else {
    if (b.does === "sparkle") { sound("lullaby", player.pos); puff([middle[0], cell[1] + 1, middle[2]], 0xffe060, 24, 2.5, 0.08, 1.2, true); }
    if (b.does === "steam") { sound("whoosh", player.pos); puff([middle[0], cell[1] + 3.2, middle[2]], 0xf4f8fa, 60, 3, 0.7, 3); }
    if (b.does === "beep") sound("beep", player.pos);
    if (b.does === "hum") sound("engine", player.pos);
    if (b.does === "flag") sound("whoosh", player.pos);
    if (b.does === "snow") puff([middle[0], cell[1] + 0.9, middle[2]], 0xffffff, 40, 2.5, 0.07, 1.6);
    if (b.does === "sparks") { sound("fire", player.pos); puff([middle[0], cell[1] + 0.9, middle[2]], 0xffa030, 18, 2, 0.06, 1, true); }
    if (!b.says) return false;
    say(oneOf(b.says));
  }
  return true;
}

// ---------- The final boss ----------
let rung = -Infinity; // when the bell was rung, because you have to ring it twice
function ringBell([x, y, z]) {
  if (cabin) return say("Not in here! Doomzolt is much too big.");
  if (army.doomzolt) return say("Doomzolt is already here!");
  sound("bell", [x, y, z]);
  if (performance.now() - rung > 9000) {
    rung = performance.now();
    return say(survival ? "DONG! This calls the FINAL BOSS. Got good weapons and food? Ring it again if you're ready!" : "DONG! Ring it again to call the final boss. He can't hurt you in Creative.");
  }
  rung = -Infinity;
  callBoss();
}
function callBoss() {
  const far = Math.hypot(look.x, look.z) || 1, a = Math.floor(player.pos[0] + look.x / far * 13), c = Math.floor(player.pos[2] + look.z / far * 13);
  let up = Math.floor(player.pos[1]) + 6;
  while (up > player.pos[1] - 8 && !world.solid(a, up - 1, c)) up--;
  army.arrive([a + 0.5, up + 0.01, c + 0.5], DOOMZOLT, true);
  effects.puff([a + 0.5, up + 0.5, c + 0.5], 0x8a5ae0, 60, 6, 0.4, 1.6);
}
function winGame(boss) {
  const here = world, [x, y, z] = boss.pos;
  sound("cheer", player.pos);
  sound("boom", boss.pos);
  effects.puff([x, y + 2.5, z], 0xffd84a, 90, 9, 0.25, 2, true);
  effects.puff([x, y + 2.5, z], 0x8a5ae0, 60, 7, 0.4, 1.6);
  say(survival?.story ? "YOU BEAT DOOMZOLT AND GLOOMOTH!!!" : "YOU BEAT DOOMZOLT!!!");
  for (let i = 0; i < 9; i++) setTimeout(() => { if (world === here) battle.fire("firework", [x + Math.random() * 12 - 6, y + 1, z + Math.random() * 12 - 6], [0, 1, 0]); }, i * 400);
  $("win-story").hidden = !!survival?.story;
  $("win-text").textContent = survival?.story ? `You beat Doomzolt and Gloomoth on day ${survival.day}, and saved the sun! You got the Doomzolt trophy and 30 iron. Now fly home: everybody is waiting for you.` : survival ? `You beat Doomzolt on day ${survival.day}${mode === "deathcore" ? `, in Deathcore, with ${survival.lives} ${survival.lives === 1 ? "life" : "lives"} left! Wow` : ""}! You got the Doomzolt trophy and 30 iron. Press B to find the trophy.` : "That was great practice! In Survival he fights back. Can you beat him there too?";
  saveNow();
  setTimeout(() => { if (world === here && playing) { held = null; leaveTo("win"); } }, 4500);
}

// ---------- The dispenser and the drill ----------
const BALLS = MORE.flatMap((b, i) => (b.kick && b.size > 0.1 ? [SPACE_FROM + i] : []));
let drilling = false;
function drill([x, y, z]) { // digs a tunnel, two blocks high, away from you
  if (cabin) return say("Not in here! You'd make a hole in the wall.");
  if (drilling) return say("It's still busy. Brrrrr!");
  const here = world, along = Math.abs(look.x) > Math.abs(look.z), dx = along ? Math.sign(look.x) : 0, dz = along ? 0 : Math.sign(look.z);
  drilling = true;
  say("BRRRRRRR! Digging a tunnel!");
  const dig = (n, found) => {
    const row = [0, 1].map(up => [x + dx * n, y + up, z + dz * n]), blocks = here.loaded(row[0][0], row[0][2]) ? row.map(c => here.get(...c)) : [];
    const stop = n > 16 || !blocks.length || blocks.some(b => b === WATER || b === LAVA || BLOCKS[b]?.unbreakable);
    if (stop || world !== here) {
      drilling = false;
      if (world === here) say(found ? `All done! The drill dug out ${found} blocks.${survival ? " They're in your inventory." : ""}` : "There's nothing to dig there. Put the drill in front of a hill.");
      return;
    }
    row.forEach((c, i) => {
      if (!blocks[i]) return;
      survival?.collect(blocks[i], here.edits.has(here.index(...c)));
      changeBlock(c, 0);
      found++;
      effects.puff(c.map(v => v + 0.5), 0x9a8a78, 8, 2.5, 0.1, 0.6, true);
    });
    if (n % 2) sound("saw", player.pos);
    setTimeout(() => dig(n + 1, found), 110);
  };
  dig(1, 0);
}

// ---------- What you look like ----------
// A little picture of you, for when you try on a jacket, get a haircut or look in a mirror.
const MY_OWN = { shirt: 0x3a80e0, trousers: 0x3a4a6a, skin: 0xd8a070, hair: 0x4a2c18, long: false, hat: null };
const myLooks = { ...MY_OWN }, worn = {}; // worn: slot -> the name of what's on there. See clothes.js
const WEARABLE = MORE.filter(b => b.does === "wear"), slotOf = b => b.slot ?? "jacket";
function takeOff(slot) {
  delete worn[slot];
  myLooks[slot] = MY_OWN[slot];
  if (slot === "shirt") myLooks.trim = undefined;
  if (slot === "dress") myLooks.dressTrim = undefined;
}
function putOn(b) {
  const slot = slotOf(b);
  if (slot === "dress") { takeOff("shirt"); takeOff("trousers"); }
  if (slot === "shirt" || slot === "trousers") takeOff("dress");
  worn[slot] = b.name;
  myLooks[slot] = b.wears;
  if (slot === "shirt") myLooks.trim = b.trim;
  if (slot === "dress") myLooks.dressTrim = b.trim;
}
try {
  const { style, hair, worn: names, wearing } = JSON.parse(localStorage.getItem("jcraft-looks")) ?? {};
  if (HAIRDOS.includes(style)) myLooks.style = style;
  if (Number.isInteger(hair)) myLooks.hair = hair;
  for (const name of Object.values(names ?? { jacket: wearing })) { const b = WEARABLE.find(w => w.name === name); if (b) putOn(b); }
} catch { /* the looks you start with */ }
const selfie = { left: 0, model: null, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(32, 0.8, 0.1, 10) };
selfie.scene.background = new THREE.Color(0xbfe3f5);
selfie.camera.position.set(0, 1.5, -3.1);
selfie.camera.lookAt(0, 1.32, 0);
let floating = 0; // seconds that a bunch of balloons keeps lifting you
function showMe() {
  if (selfie.model) { selfie.scene.remove(selfie.model); dispose(selfie.model); }
  selfie.model = villagerModel(myLooks);
  selfie.scene.add(selfie.model);
  selfie.left = 7;
  try { localStorage.setItem("jcraft-looks", JSON.stringify({ style: myLooks.style, hair: myLooks.hair, worn })); } catch { /* the looks just aren't remembered */ }
}
function drawSelfie(dt) {
  if (selfie.left <= 0) return;
  selfie.left -= dt;
  selfie.model.rotation.y = Math.sin(selfie.left * 1.3) * 1.1; // turns, to show the sides
  const w = Math.min(200, innerWidth * 0.3), h = w * 1.25, x = 16, y = (innerHeight - h) / 2;
  renderer.setScissorTest(true);
  renderer.setScissor(x, y, w, h);
  renderer.setViewport(x, y, w, h);
  renderer.render(selfie.scene, selfie.camera);
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
}
function myHaircut(barber) {
  if (barber?.customer) {
    barber.customer.left = Math.min(barber.customer.left, 3); // they hurry up
    return say(`${barber.name}: "Nearly done with ${barber.customer.name}! You're next."`);
  }
  takeOff("topper"); // so that the new hairdo shows
  const style = villagers.restyle({ looks: myLooks }, true);
  sound("snip", player.pos);
  say(barber ? `${barber.name}: "Snip, snip, snip... Ta-da! ${hairdo(style)}"` : `Snip, snip! You did it yourself. ${hairdo(style)}`);
  showMe();
}
const hairdo = style => (style === "shiny bald head" ? "A shiny bald head! Oops." : /s$/.test(style) ? `You have ${style} now!` : `You have ${/^[aeiou]/.test(style) ? "an" : "a"} ${style} now!`);

// ---------- Radiation ----------
// How far away the nearest radioactive block is, up to `most`.
function radiation(most) {
  const [x, y, z] = player.pos.map(Math.floor);
  let near = Infinity;
  for (let a = -most; a <= most; a++) for (let c = -Math.min(most, 6); c <= Math.min(most, 6); c++) for (let e = -most; e <= most; e++) if (BLOCKS[world.get(x + a, y + c, z + e)]?.radiates) near = Math.min(near, Math.hypot(a, c, e));
  return near;
}
let glowing = 0; // seconds until radiation is felt again
function feelRadiation(dt) {
  glowing -= dt;
  if (glowing > 0) return;
  glowing = 2;
  if (!survival || riding() || survival.tools.suit || survival.health <= 0 || radiation(2) > 2.3) return;
  sound("click", player.pos);
  say("Radiation! Step back, or make a hazmat suit.");
  survival.damage(0.5, "Too much radiation.");
}
// Green goo on the ground after a nuclear explosion
const GOO = SPACE_FROM + MORE.findIndex(b => b.name === "Radioactive goo");
function fallout(pos, size) {
  for (let i = 0; i < size * 1.6; i++) {
    const a = Math.random() * 6.3, far = Math.random() * size * 1.2, x = Math.floor(pos[0] + Math.cos(a) * far), z = Math.floor(pos[2] + Math.sin(a) * far);
    let y = Math.floor(pos[1] + size);
    while (y > pos[1] - size - 2 && y > 1 && !world.solid(x, y - 1, z)) y--;
    if (world.inside(x, y, z) && world.solid(x, y - 1, z) && !world.get(x, y, z)) changeBlock([x, y, z], GOO);
  }
}

// ---------- Printers ----------
// A page or a toy comes out in front of the printer if there's a place for it there, or else on top.
const PAGES = Object.fromEntries([["color", "Color"], ["gray", "Gray"]].map(([key, kind]) => [key, SPACE_FROM + MORE.findIndex(b => b.name === `${kind} page: ${PAGE_NAMES[0]}`)]));
const isPage = b => Object.values(PAGES).some(from => b >= from && b < from + PAGE_NAMES.length);
const MODELS = [...STUFFED.map((_, i) => STUFFED_FROM + i), ...MORE.flatMap((b, i) => (b.space && b.thin && !b.hidden ? [SPACE_FROM + i] : []))]; // for the 3D printer
function print(cell, b) {
  const place = cabin ?? world, way = turnAt(place, ...cell), [a, c] = TURNS[way], [x, y, z] = cell;
  const free = spot => (cabin ? cabin.can(spot) : true) && (!place.get(...spot) || isPage(place.get(...spot))), front = [x - a, y, z - c], top = [x, y + 1, z];
  const spot = free(front) && place.solid(x - a, y - 1, z - c) ? front : free(top) ? top : null;
  if (!spot) return say("Beep! There's no room for it to come out. Clear the space in front of the printer.");
  const which = Math.floor(Math.random() * PAGE_NAMES.length), what = b.prints === "toy" ? oneOf(MODELS) : PAGES[b.prints] + which;
  (place.turned ?? (place.v.turned ??= new Map())).set(place.index(...spot), way);
  edit(spot, what);
  sound("click", player.pos);
  if (!cabin) effects.puff([spot[0] + 0.5, spot[1] + 0.2, spot[2] + 0.5], 0xffffff, 10, 1.2, 0.05, 0.6);
  say(b.prints === "toy" ? `Bzzzzt, whirrr... It made you a toy: ${BLOCKS[what].name}!` : `Whirr, bzzt, whirr... It printed a picture: ${PAGE_NAMES[which]}!`);
}

// ---------- Balls ----------
const ballHooks = {
  put: (cell, block) => changeBlock(cell, block),
  parts: ({ shape, size }) => shape.map(([a, b, c, d, e, f, , color, glows]) => [(d - a) / 16, (e - b) / 16, (f - c) / 16, color, (a + d) / 32 - 0.5, (b + e) / 32 - size, (c + f) / 32 - 0.5, glows]),
  show(block) {
    const pivot = new THREE.Group(), axis = new THREE.Vector3();
    pivot.add(modelOf(ballHooks.parts(BLOCKS[block])));
    pivot.userData.spiral = (vel, angle) => {
      pivot.quaternion.setFromUnitVectors(axis.set(1, 0, 0), new THREE.Vector3(...vel).normalize());
      pivot.rotateX(angle);
    };
    pivot.userData.roll = (x, z, angle) => pivot.rotateOnWorldAxis(axis.set(x, 0, z), angle);
    scene.add(pivot);
    return pivot;
  },
  hide(model) { scene.remove(model); dispose(model); },
  score(text, [x, y, z]) {
    say(text);
    sound("cheer", player.pos);
    effects.puff([x + 0.5, y + 1.6, z + 0.5], 0xffd84a, 30, 3.5, 0.1, 1.1, true);
  },
  missed: text => say(text ?? oneOf(["So close! Try again!", "Ooh, just missed! Let go when the dots are green.", "Clank! Almost. Have another go!"])),
  bounce: pos => sound("pop", pos),
  place([x, y, z], box) {
    const [a, b, c, d, e, f] = TURNS[turnAt(world, x, y, z)][2]([...box, 0]);
    return [x + a / 16, y + b / 16, z + c / 16, x + d / 16, y + e / 16, z + f / 16];
  },
  lost: block => survival?.give(block, 1),
};
let balls = null;

// ---------- Playing with balls ----------
const WOOD_PART = 0xb8864a, PLAY = { // by BLOCKS[ball].sport or .shoot. tool: what you hold too
  hoop: { got: "You've got the ball! Walk to dribble.", verb: "shoot", walk: "dribble", catch: "catch", at: "a hoop" },
  net: { got: "The ball is at your feet! Walk to dribble.", verb: "kick", walk: "dribble", catch: "stop", at: "the inside of a goal" },
  posts: { got: "You've got the football! Run it to a goalpost for a touchdown.", verb: "throw", walk: "run with it", catch: "catch", at: "the space between the goalposts" },
  puck: { got: "The puck is on your stick! Walk to skate with it.", verb: "shoot", walk: "skate with it", catch: "stop", at: "the inside of a goal", tool: [[0.05, 1.35, 0.05, WOOD_PART, 0, 0.67, 0], [0.055, 0.22, 0.055, 0x1c1c22, 0, 1.28, 0], [0.36, 0.1, 0.05, 0x1c1c22, -0.14, 0.05, 0]] },
  bases: { got: "You've got the baseball and a bat!", verb: "swing", walk: "carry it", catch: "catch", yes: "HOME RUN power! Let go to swing!", no: "Look up a little, and wait for green", tool: [[0.06, 0.32, 0.06, 0x3a2a20, 0, 0.12, 0], [0.09, 0.03, 0.09, WOOD_PART, 0, -0.05, 0], [0.08, 0.2, 0.08, WOOD_PART, 0, 0.36, 0], [0.12, 0.55, 0.12, WOOD_PART, 0, 0.7, 0], [0.09, 0.03, 0.09, WOOD_PART, 0, 0.98, 0]] },
};
const sportOf = block => PLAY[BLOCKS[block].sport ?? BLOCKS[block].shoot];
let aiming = false, since = 0, plan = null, lastThrow = null; // lastThrow: in Creative you have one ball, so throwing again takes the old one away
const ballInHand = () => !riding() && !cabin && BLOCKS[bar[selected]]?.shoot && (!survival || survival.count(bar[selected]) > 0);
function holdBall(block) {
  if (survival) survival.give(block, 1);
  let slot = bar.indexOf(block);
  if (slot < 0) {
    slot = survival ? bar.findIndex(b => !owned(b)) : -1; // an empty slot, or else the last one with a block in it
    if (slot < 0) slot = bar.findLastIndex(b => BLOCKS[b]);
    if (slot < 0) slot = selected;
    setSlot(slot, block);
    saveBar();
  }
  select(slot);
  held = null;
  sound("pop", player.pos);
  say(cabin ? "You've got the ball! Go outside to play." : `${sportOf(block).got} Hold left click to aim, and let go to ${sportOf(block).verb}.`);
  save();
}
const movingBall = () => balls.list.find(o => BLOCKS[o.block].shoot && o.age > 0.5 && Math.hypot(o.pos[0] - player.pos[0], o.pos[1] - player.pos[1] - 1, o.pos[2] - player.pos[2]) < 3.8);
function catchBall(o) {
  balls.take(o);
  holdBall(o.block);
}
function handsAt() { // where the ball leaves your hands, or your feet
  if (BLOCKS[bar[selected]].shoot === "net") {
    const { size, sport } = BLOCKS[bar[selected]], [x, y, z] = player.pos, at = far => [x - Math.sin(player.yaw) * far, y + size + 0.02, z - Math.cos(player.yaw) * far];
    return [sport ? 2.6 : 1.6, 0.9, 0.4].map(at).find(p => !world.solid(...p.map(Math.floor))) ?? at(0);
  }
  const pos = camera.position.toArray().map((v, i) => v + look.getComponent(i) * 0.35);
  return world.solid(...pos.map(Math.floor)) ? camera.position.toArray() : pos;
}
// While you hold the button, a basketball shot gets stronger and weaker, over and over.
function planShot() {
  const from = handsAt(), t = (performance.now() - since) / 1100 % 2;
  return { from, ...balls.plan(from, look.toArray(), bar[selected], camera.position.toArray(), t < 1 ? t : 2 - t) };
}
function shootBall() {
  aiming = false;
  if (!ballInHand()) return;
  const block = bar[selected], { from, vel, near } = plan ?? planShot(); // just as the dots showed it
  plan = null;
  if (survival) survival.items[block]--;
  else if (lastThrow?.balls === balls) {
    const { o } = lastThrow;
    if (balls.list.includes(o)) balls.take(o);
    else if (o.spot && world.get(...o.spot) === o.block) changeBlock(o.spot, 0);
  }
  lastThrow = { balls, o: Object.assign(balls.throwFrom(from, block, vel), { near }) };
  away = 0.45;
  sound(["net", "bases"].includes(BLOCKS[block].shoot) ? "hit" : "whoosh", player.pos);
  save();
}
// The dotted line that shows where it will go: green if it's going in
const DOTS = 40, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9 }), DOTS), dotAt = new THREE.Matrix4();
dots.frustumCulled = false;
dots.visible = false;
scene.add(dots);
let goingIn = false;
function drawAim() {
  if (aiming && (!ballInHand() || !playing)) aiming = false;
  dots.visible = aiming;
  goingIn = false;
  if (!aiming) { plan = null; return; }
  plan = planShot();
  const { path, goal } = plan, way = path.slice(3), every = Math.max(1, way.length / DOTS); // the first few would be in your face
  goingIn = !!goal;
  dots.count = Math.min(DOTS, way.length);
  for (let i = 0; i < dots.count; i++) dots.setMatrixAt(i, dotAt.makeTranslation(...way[Math.floor(i * every)]));
  dots.instanceMatrix.needsUpdate = true;
  dots.material.color.set(goal ? 0x3cff5a : 0xffffff);
}
// Running with the football up to a goalpost is a touchdown, if you came from far enough away.
let ready = false, looked = 0;
function touchdown() {
  if (!ballInHand() || BLOCKS[bar[selected]].shoot !== "posts") { ready = false; return; }
  if (performance.now() - looked < 250) return;
  looked = performance.now();
  const post = balls.goals(player.pos, 8, 2, 1).filter(g => g.goal === "posts").map(({ cell }) => ({ cell, far: Math.hypot(cell[0] + 0.5 - player.pos[0], cell[2] + 0.5 - player.pos[2]) })).sort((a, b) => a.far - b.far)[0];
  if (!post || post.far > 7.5) ready = true;
  else if (ready && post.far < 3.5 && player.grounded) {
    ready = false;
    balls.points += 6;
    ballHooks.score(`TOUCHDOWN! Six points! Score: ${balls.points}`, post.cell);
  }
}
// The ball in front of you: held still, bouncing as you walk, or up by your face to shoot
let bouncing = 0, away = 0, lift = 0; // how far through a bounce, how long until your hands show again, and how far it's lifted to shoot
function drawBall(pivot, model, dt, tool) {
  const { grounded, vel } = player, walking = playing && !aiming && grounded && Math.hypot(vel[0], vel[2]) > 0.8, size = BLOCKS[bar[selected]].size;
  away = Math.max(0, away - dt);
  pivot.visible = !away || !!tool;
  model.visible = !away;
  const hitting = Math.sin(away / 0.45 * Math.PI), done = 1 - away / 0.45; // the stick or the bat swings as the ball leaves
  const was = bouncing;
  if (walking || bouncing) bouncing += dt * (running() ? 2.5 : 1.9);
  if (was < 0.5 && bouncing >= 0.5 && !["posts", "bases"].includes(BLOCKS[bar[selected]].shoot)) sound("pop", player.pos);
  if (bouncing >= 1) bouncing = walking ? bouncing % 1 : 0;
  const kind = BLOCKS[bar[selected]].shoot;
  if (kind === "net") { // at your feet, a little tap at a time
    const tap = Math.sin(bouncing * Math.PI);
    pivot.rotation.set(0, player.yaw, 0);
    model.position.set(Math.sin(performance.now() / 420) * (walking ? 0.16 : 0), size - EYE, -2.1 - tap * 0.4);
    if (tool) { // the puck slides from side to side, and the stick goes with it
      const side = walking ? Math.sin(performance.now() / 260) * 0.3 : 0, back = aiming ? 0.45 : 0;
      model.position.set(side, size - EYE, -2.9);
      tool.position.set(side + 0.2, 0.02 - EYE + back * 0.3 + hitting * 0.15, -2.75 + back - hitting * 0.5);
      tool.rotation.set(0.75 + back * 0.6 - hitting * 1.1, 0, -0.28);
    } else model.rotation.x -= dt * (walking ? 9 : 0);
    return;
  }
  lift += ((aiming ? 1 : 0) - lift) * (1 - Math.exp(-dt * 16));
  if (kind === "bases") { // the bat on the right and the ball on the left. When you aim, the ball goes up and down with your power.
    const t = (performance.now() - since) / 1100 % 2, power = aiming ? (t < 1 ? t : 2 - t) : 0;
    pivot.rotation.set(player.pitch, player.yaw, 0, "YXZ");
    model.position.set(-0.4 + 0.25 * lift, -0.5 + Math.sin(bouncing * Math.PI) * 0.04 + power * 0.4 * lift, -1.3);
    tool.position.set(0.5 - (away ? done * 0.5 : 0), -0.5 + 0.12 * lift, -0.95);
    tool.scale.setScalar(0.72);
    if (away) tool.rotation.set(-1.1, 0, -0.9 + done * 2.6);
    else tool.rotation.set(-0.25 + 0.55 * lift, 0, -0.15 - 0.45 * lift);
    return;
  }
  if (kind === "posts") { // under your arm, or up by your ear to throw
    pivot.rotation.set(player.pitch, player.yaw, 0, "YXZ");
    model.scale.setScalar(0.75);
    model.position.set(0.5, -0.52 + Math.sin(bouncing * Math.PI) * 0.05 + 0.3 * lift, -1.15 + 0.15 * lift);
    model.rotation.set(0, 0.6 + 0.9 * lift, 0.2 + 0.2 * lift);
    return;
  }
  const u = Math.min(bouncing, 1 - bouncing), high = 1 - 4 * u * u, hand = -0.62, floor = size - EYE; // fastest at the floor, like a real one
  // The ball is really down on the floor, so it's drawn as you'd see it when you look ahead or down.
  pivot.rotation.set(player.pitch * lift, player.yaw, 0, "YXZ");
  model.position.set(0.42 * (1 - lift), (floor + (hand - floor) * high) * (1 - lift) - 0.62 * lift, -1.5);
  model.rotation.x -= dt * (bouncing ? 5 : 0);
}

// ---------- Writing on signs ----------
let writing = null; // the sign you're writing on
const signs = new Set(); // cells in the world that have a sign you can write on
let wordsDirty = true, wordsFrom = null, wordMeshes = [];
const signText = (cell, block) => { const n = (cabin ?? world).index(...cell); return (cabin ? cabin.v.words?.[n] : world.words.get(n)) ?? BLOCKS[block].sign.text; };
function findSigns() {
  signs.clear();
  for (const [n, block] of world.edits) if (BLOCKS[block]?.sign) signs.add(n);
  for (const { boards } of world.schools) for (const cell of boards) signs.add(world.index(...cell));
  wordsDirty = true;
}
function wordsPicture(text, ink, wide) { // as large as will fit, on up to four lines
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
  canvas.height = 192;
  canvas.width = Math.round(192 * wide);
  let lines = [], size = 150;
  for (; size > 16; size -= 4) {
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    lines = [];
    for (const word of text.split(/\s+/)) {
      const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && ctx.measureText(longer).width <= canvas.width - 12) lines[lines.length - 1] = longer; else lines.push(word);
    }
    if (lines.length * size * 1.1 <= canvas.height && lines.every(line => ctx.measureText(line).width <= canvas.width - 12)) break;
  }
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, i) => ctx.fillText(line, canvas.width / 2, canvas.height / 2 + (i - (lines.length - 1) / 2) * size * 1.1));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
function drawWords() {
  const { pos } = player, place = cabin ?? world;
  if (!wordsDirty && wordsFrom.place === place && Math.hypot(pos[0] - wordsFrom.x, pos[2] - wordsFrom.z) < 12) return;
  wordsDirty = false;
  wordsFrom = { place, x: pos[0], z: pos[2] };
  for (const mesh of wordMeshes) {
    mesh.parent.remove(mesh);
    mesh.geometry.dispose();
    mesh.material.map.dispose();
    mesh.material.dispose();
  }
  wordMeshes = [];
  const list = cabin ? [...cabin.cells.keys()].filter(n => BLOCKS[cabin.cells[n]]?.sign) : [...signs];
  for (const n of list) {
    const x = n % place.w, z = Math.floor(n / place.w) % place.d, y = Math.floor(n / place.w / place.d);
    if (!cabin && Math.hypot(x - pos[0], z - pos[2]) > 60) continue;
    const block = place.get(x, y, z), { sign } = BLOCKS[block] ?? {};
    if (!sign) { signs.delete(n); continue; }
    const text = signText([x, y, z], block).trim();
    if (!text) continue;
    const way = turnAt(place, x, y, z), { flat } = sign; // flat: on paper that lies down
    const box = TURNS[way][2](flat ? [sign.x, sign.y, sign.z, sign.x + sign.w, sign.y, sign.z + sign.h, 0] : [sign.x, sign.y, sign.z - 0.1, sign.x + sign.w, sign.y + sign.h, sign.z - 0.1, 0]);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sign.w / 16, sign.h / 16), new THREE.MeshBasicMaterial({ map: wordsPicture(text, sign.ink, sign.w / sign.h), transparent: true }));
    mesh.position.set(x + (box[0] + box[3]) / 32, y + (box[1] + box[4]) / 32, z + (box[2] + box[5]) / 32);
    mesh.rotation.set(flat ? -Math.PI / 2 : 0, [Math.PI, 0, -Math.PI / 2, Math.PI / 2][way], 0, "YXZ");
    (cabin ? cabinScene : scene).add(mesh);
    wordMeshes.push(mesh);
  }
}
$("sign-text").addEventListener("input", () => {
  if (!writing) return;
  const n = (cabin ?? world).index(...writing.cell), text = $("sign-text").value;
  if (cabin) (cabin.v.words ??= {})[n] = text; else world.words.set(n, text);
  wordsDirty = true;
});
$("sign-text").addEventListener("keydown", e => {
  e.stopPropagation();
  if (e.key === "Enter") { e.preventDefault(); save(); play(); }
});

const PET_WORDS = { quad: "loves it", bird: "ruffles its feathers", fish: "swims in a circle", bug: "tickles your hand", theropod: "roars happily", primate: "gives you a high five", snake: "says hisss", flop: "blinks at you" };
// The T key: pet the animal, or use the thing, that you're pointing at. Otherwise open the nearest vehicle's storage.
function useThing() {
  if (driving) return openCargo();
  if (cabin && target && cabin.isSeat(target.cell)) return driveFromCabin();
  if (cabin && target && cabin.isDoor(target.cell)) return leaveCabin();
  if (person?.person.job && !person.person.mad) return myHaircut(person.person);
  if (person) return say(villagers.talk(person.person));
  if (pet) {
    const { species, type } = pet.animal;
    if (pet.animal.mad) return say(`The ${type.name} is much too angry to pet!`);
    pet.animal.happy = 3;
    return say(`♥ You pet the ${type.name}. It ${PET_WORDS[species.plan] ?? "looks happy"}!`);
  }
  const ball = !cabin && movingBall();
  if (ball) return catchBall(ball);
  if (target && USES[target.block]) return use(target.block);
  openCargo();
}

// Builds a whole sports field in front of you.
let lastCourt = null; // the newest one, until you build another or leave: Z takes it away again
function placeCourt(block) {
  held = null; // one at a time, even while S is held down
  const { court: sport, name } = BLOCKS[block];
  if (cabin) return say("It won't fit in here! Go outside.");
  if (riding()) return say("Get out first.");
  if (survival && !survival.count(block)) return say(`You have no ${name.toLowerCase()}. Press C to make one.`);
  const along = Math.abs(look.x) > Math.abs(look.z), way = along ? [Math.sign(look.x), 0] : [0, Math.sign(look.z) || 1];
  const made = buildCourt(world, sport, [Math.floor(player.pos[0]), Math.floor(player.pos[2])], way);
  if (made.problem) return say(made.problem);
  if (survival) survival.items[block]--;
  lastCourt = { ...made, block, world };
  villagers.addCourt(made.court);
  courtChanged(made.area);
  sound("tada", player.pos);
  say(`Ta-da! Your ${name.toLowerCase()} is ready${made.moved ? ", a little way off, where there was room" : ""}. Press Z if you want to take it away again.`);
}
function undoCourt() {
  if (lastCourt?.world !== world) return;
  const { court, area, block } = lastCourt;
  villagers.dropCourt(court);
  removeCourt(world, lastCourt);
  if (survival) survival.items[block] = survival.count(block) + 1;
  lastCourt = null;
  courtChanged(area);
  say(`The ${BLOCKS[block].name.toLowerCase()} is gone, and everything is back how it was.`);
}
function courtChanged([x0, z0, x1, z1]) {
  for (let a = Math.floor((x0 - 1) / CHUNK); a <= Math.floor((x1 + 1) / CHUNK); a++) for (let b = Math.floor((z0 - 1) / CHUNK); b <= Math.floor((z1 + 1) / CHUNK); b++) redraw(a, b);
  // Whoever was standing here goes on top.
  for (const o of everybody()) {
    const [x, y, z] = o.pos.map(Math.floor);
    if (x < x0 || z < z0 || x >= x1 || z >= z1) continue;
    const top = world.surface(x, z);
    if (y < top || y < top + 3 && o === player) { o.pos[1] = top + 0.01; if (o.showY !== undefined) o.showY = o.pos[1]; }
  }
  findSigns();
  save();
}
function place() {
  const block = bar[selected];
  if (BLOCKS[block]?.court) return placeCourt(block);
  if (WEAPONS[block]) return say(`Left click to use the ${WEAPONS[block].name.toLowerCase()}. S places blocks.`);
  if (cabin) return placeInside(block);
  if (BUCKETS[block]) return useBucket(block);
  if (RIDES[block]) return inHand() ? void dropVehicle() : say(`You have no ${KINDS[RIDES[block].kind].name}. Look at one and press K to pick it up.`);
  if (!target) return EGGS.has(block) ? say("Point at the ground to put the egg down.") : undefined;
  const cell = target.cell.map((c, i) => c + target.normal[i]);
  if (!world.inside(...cell) || ![0, WATER, LAVA].includes(world.get(...cell))) return;
  const overlaps = ({ pos: [x, y, z], half, tall }) => cell[0] < x + half && cell[0] + 1 > x - half
    && cell[1] < y + tall && cell[1] + 1 > y && cell[2] < z + half && cell[2] + 1 > z - half;
  if (overlaps(player) || army.enemies.some(overlaps) || villagers.list.some(overlaps)) return;
  if (EGGS.has(block)) return hatch(EGGS.get(block), cell);
  const free = (x, y, z) => world.inside(x, y, z) && [0, WATER].includes(world.get(x, y, z));
  if (BLOCKS[block].door && !free(cell[0], cell[1] + 1, cell[2])) return say("A door needs two empty blocks, one on top of the other.");
  if (block === HELIPAD && !PAD_AREA.every(([i, j]) => free(cell[0] + i, cell[1], cell[2] + j) && world.solid(cell[0] + i, cell[1] - 1, cell[2] + j))) {
    held = null;
    return say("A helipad needs flat, empty ground, five blocks wide.");
  }
  if (survival) {
    if (!survival.count(block)) return say(`You have no ${BLOCKS[block].name.toLowerCase()}.`);
    survival.items[block]--;
  }
  faceMe(world, cell, block);
  changeBlock(cell, block);
  if (BLOCKS[block].door) changeBlock([cell[0], cell[1] + 1, cell[2]], DOOR_TOP);
  if (block === HELIPAD) PAD_AREA.forEach(([i, j], n) => { if (i || j) changeBlock([cell[0] + i, cell[1], cell[2] + j], HELIPAD - 12 + n); });
}

// ---------- Weapons ----------
let reload = 0, swing = 0; // seconds until the next hit or shot, and how far through a swing your arm is
// The weapon in your hand, or null.
function weaponInHand() {
  const weapon = riding() ? null : WEAPONS[bar[selected]];
  return weapon && (!survival || survival.count(bar[selected])) ? weapon : null;
}
function sound(kind, pos) {
  if (musicOn && Math.hypot(pos[0] - player.pos[0], pos[2] - player.pos[2]) < 50) music?.effect(kind);
}
// Where something should fly to hit what's under the crosshair.
function aimFrom(muzzle, ahead) {
  const eyes = camera.position.toArray(), dir = look.toArray(), wall = world.raycast(eyes, dir, 80, true);
  let far = wall ? battle.distance(eyes, dir, wall) : 80;
  far = Math.min(far, battle.hit(eyes, dir, far)?.distance ?? far);
  if (far < ahead + 1.5) return dir;
  const to = muzzle.map((m, i) => eyes[i] + dir[i] * far - m), long = Math.hypot(...to);
  return to.map(v => v / long);
}
function attack() { // called while the left button is held
  if (reload > 0) return;
  const eyes = camera.position.toArray(), dir = look.toArray();
  if (driving) {
    const { gun } = KINDS[driving.kind], { pos, yaw, speed } = driving;
    if (!gun) return;
    reload = gun.wait;
    const base = [pos[0], driving.showY + gun.up, pos[2]];
    if (gun.drops) return void battle.fire(gun.fires, base, [-Math.sin(yaw) * speed, -1, -Math.cos(yaw) * speed]);
    const way = KINDS[driving.kind].wings ? yaw : player.yaw, muzzle = base.map((b, i) => b + (i === 1 ? 0 : (i ? -Math.cos(way) : -Math.sin(way)) * gun.ahead));
    return void battle.fire(gun.fires, muzzle, aimFrom(muzzle, inside ? 0 : gun.ahead + KINDS[driving.kind].back), { speed: Math.max(0, speed) });
  }
  const key = bar[selected], w = WEAPONS[key];
  if (!weaponInHand()) {
    reload = 0.5;
    return say(`You have no ${w.name.toLowerCase()}. Press C to make weapons.`);
  }
  if (w.fires) {
    if (survival && w.ammo) {
      if (!survival.count(w.ammo)) {
        reload = 0.6;
        return say(w.ammo === "arrow" ? "You're out of arrows. Press C to make more." : "This needs coal to fire.");
      }
      survival.items[w.ammo]--;
    }
    reload = w.wait;
    swing = 1;
    const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw), muzzle = eyes.map((e, i) => e + dir[i] * 0.5 + (i === 0 ? cos * 0.25 : i === 2 ? -sin * 0.25 : -0.15));
    const from = world.solid(...muzzle.map(Math.floor)) ? eyes : muzzle;
    const ahead = aimFrom(from, 0);
    for (let i = 0; i < (w.pellets ?? 1); i++) {
      const way = w.spread ? ahead.map(a => a + (Math.random() + Math.random() - 1) * w.spread) : ahead;
      battle.fire(w.fires, from, way, { harm: w.harm, parts: w.parts, push: w.push });
    }
    if (survival && w.once) survival.items[key]--;
    return;
  }
  reload = w.wait;
  swing = 1;
  sound(w.buzz ? "buzz" : "whoosh", eyes);
  const struck = battle.hit(eyes, dir, w.reach);
  if (struck && !world.raycast(eyes, dir, struck.distance, true)) {
    harm(struck.foe, Math.max(w.harm, army.bareHarm), player.pos, w.push ?? 1);
    sound("hit", eyes);
  } else if (target?.block === TARGET) bullseye(target.cell);
  else if (sawing()) saw(w);
}

// ---------- Saws ----------
// The table saw cuts the wood in your hand into planks. In Creative it only makes noise.
function sawUp(cell) {
  sound("buzz", cell);
  effects.puff([cell[0] + 0.5, cell[1] + 0.9, cell[2] + 0.5], 0xe0b878, 14, 2, 0.07, 0.8);
  if (!survival) return say("Bzzzzz! Sawdust everywhere.");
  const log = [bar[selected], WOOD, BIRCH].find(b => TRUNKS.has(b) && survival.count(b));
  if (!log) return say("You need some wood. Saw down a tree first.");
  survival.items[log]--;
  survival.give(PLANKS, 6);
  say("Bzzzzz! You cut 1 wood into 6 planks.");
}
const { WOOD, BIRCH, PINE, CHERRY, MAPLE, ASPEN, PLANKS } = ids;
const TRUNKS = new Set([WOOD, BIRCH]), TREETOPS = new Set([LEAVES, PINE, CHERRY, MAPLE, ASPEN]);
const sawing = () => !cabin && !driving && WEAPONS[bar[selected]]?.strokes && target && !target.edit && (TRUNKS.has(target.block) || TREETOPS.has(target.block) || target.block === PLANKS);
let cut = { key: "", strokes: 0 }; // the block being sawn, and how often so far
function saw(w) {
  const { cell, block } = target, key = cell.join(), tree = TRUNKS.has(block);
  if (cut.key !== key) cut = { key, strokes: 0 };
  if (!w.buzz) sound("saw", cell);
  effects.puff(cell.map(c => c + 0.5), 0xe0b878, 6, 2, 0.07, 0.6);
  if (++cut.strokes < (tree ? w.strokes : Math.ceil(w.strokes / 2))) return;
  cut = { key: "", strokes: 0 };
  const fallen = tree ? wholeTree(cell) : [], parts = fallen.length ? fallen : [cell];
  for (const at of parts) {
    const what = world.get(...at);
    if (survival) survival.collect(what, world.edits.has(world.index(...at)));
    if (at[1] % 2 === 0 || !fallen.length) effects.puff(at.map(c => c + 0.5), TRUNKS.has(what) ? 0xb07a44 : 0x5a9a48, 2, 2, 0.12, 0.8);
    changeBlock(at, 0);
  }
  if (survival) got(block);
  if (!fallen.length) return;
  sound("timber", cell);
  say("Timber!");
}
// The tree that this piece of trunk holds up. Empty if it isn't a tree that grew by itself, such as a post in a house.
function wholeTree(start) {
  const grown = at => !world.edits.has(world.index(...at)), seen = new Set([start.join()]), trunk = [start], top = [];
  if (!grown(start)) return [];
  const around = ([x, y, z], visit) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) visit([x + i, y + j, z + k]); };
  const near = ([x, y, z], wide) => y >= start[1] && Math.abs(x - start[0]) <= wide && Math.abs(z - start[2]) <= wide;
  const spread = (list, from, kinds, wide, most) => { // `list` grows while it's being read
    for (let n = 0; n < from.length && list.length < most; n++) around(from[n], at => {
      const key = at.join();
      if (seen.has(key) || !near(at, wide) || !world.inside(...at) || !kinds.has(world.get(...at)) || !grown(at)) return;
      seen.add(key);
      list.push(at);
      if (from !== list) from.push(at);
    });
  };
  spread(trunk, trunk, TRUNKS, 3, 80);
  spread(top, [...trunk], TREETOPS, 4, 260);
  return top.length >= 4 ? [...trunk, ...top] : [];
}
function harm(foe, damage, from, push = 1) {
  if (foe.species) army.wound(animals, foe, damage);
  else if (foe.looks) army.shove(villagers, foe, damage);
  else {
    army.hit(foe, damage, { pos: from });
    foe.vel[0] *= push;
    foe.vel[2] *= push;
  }
}
let scored = 0;
function bullseye(cell) {
  scored++;
  effects.puff(cell.map(c => c + 0.5), 0xffd84a, 12, 3, 0.1, 0.7, true);
  sound("bell", cell);
  say(`Bullseye! That's ${scored} so far.`);
}
const effects = new Effects(scene);
const battleHooks = {
  effects, harm, sound, bullseye, blow: blowUp, fallout,
  you: () => player,
  pelted: shot => army.pelted(shot),
  foes: () => [...army.enemies.filter(e => !e.buried), ...animals.list.filter(a => a.wild || survival), ...(survival ? villagers.list.map(v => villagers.ready(v)) : [])],
  home: () => [player.pos[0], player.pos[1] + 1.1, player.pos[2]],
  vehicles: () => vehicles.filter(v => !v.gone && !v.carried && Math.hypot(v.pos[0] - player.pos[0], v.pos[2] - player.pos[2]) < VIEW),
  wreck: (v, damage) => damageVehicle(v, v === riding() ? damage * 0.3 : damage),
  near(pos, fade) {
    const near = riding() ? 0 : fade(player);
    if (!near) return;
    for (const i of [0, 1, 2]) player.vel[i] += (player.pos[i] + (i === 1 ? 1.2 : 0) - pos[i]) * near * 5;
    survival?.damage(Math.ceil(5 * near) * (survival.tools.armor ? 0.5 : 1), "You were too close to an explosion.");
  },
  pull(pos) { // the grappling hook takes you to the wall it hit
    if (riding()) return;
    for (const i of [0, 1, 2]) player.vel[i] = (pos[i] - player.pos[i]) * (i === 1 ? 1.4 : 2.2) + (i === 1 ? 7 : 0);
  },
};
// Lightning: a bright zigzag from one place to another that's gone in a blink
const beams = [];
const BEAM = new THREE.BoxGeometry(1, 1, 1), BEAM_COLORS = [0xffe23a, 0xffffff].map(color => new THREE.MeshBasicMaterial({ color, fog: false }));
function beam(from, to) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), far = a.distanceTo(b), steps = Math.max(3, Math.round(far * 1.6)), g = new THREE.Group();
  const jagged = (start, end, n, wide, thick) => {
    let last = start;
    for (let i = 1; i <= n; i++) {
      const next = start.clone().lerp(end, i / n);
      if (i < n) next.add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(wide));
      for (const [k, size] of [[0, thick], [1, thick * 0.5]]) {
        const part = new THREE.Mesh(BEAM, BEAM_COLORS[k]);
        part.position.copy(last).lerp(next, 0.5);
        part.lookAt(next);
        part.scale.set(size, k ? thick * 1.15 : size * 0.8, last.distanceTo(next) + thick * 0.5);
        g.add(part);
      }
      if (thick > 0.1 && Math.random() < 0.35) jagged(next, next.clone().add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).multiplyScalar(1.8)), 3, 0.4, 0.05); // a little fork
      last = next;
    }
  };
  jagged(a, b, steps, 0.8, 0.13);
  scene.add(g);
  beams.push({ g, left: 0.28 });
  effects.puff(to, 0xfff06a, 14, 3, 0.1, 0.4, true);
}
function stepBeams(dt) {
  for (const b of [...beams]) {
    b.left -= dt;
    b.g.visible = b.left > 0.2 || Math.floor(b.left * 30) % 2 === 0; // flickers
    if (b.left <= 0) { scene.remove(b.g); beams.splice(beams.indexOf(b), 1); }
  }
}
const foeHooks = {
  beam,
  occupied: cell => redstoneHooks.occupied(cell),
  sound, puff: (...args) => effects.puff(...args),
  shoot(name, from, dir, far) { // aims a little higher the farther away you are
    const { speed, gravity } = SHOTS[name], up = gravity * far / (2 * speed * speed);
    battle.fire(name, from, [dir[0], dir[1] + up, dir[2]]).enemy = true;
  },
};
const redstoneHooks = {
  swap: swapBlock,
  event(kind, cell) {
    const middle = cell.map(c => c + 0.5);
    if (kind === "bell") sound("bell", cell);
    if (kind === "firework") battle.fire("firework", [middle[0], cell[1] + 1.1, middle[2]], [0, 1, 0]);
    if (kind === "tnt") {
      changeBlock(cell, 0);
      battle.light(cell);
    }
    if (kind === "mine") {
      changeBlock(cell, 0);
      battle.explode(middle, 2.4);
    }
  },
  occupied: cell => everybody().some(({ pos: [x, y, z], half, tall }) => cell[0] < x + half && cell[0] + 1 > x - half && cell[1] < y + tall && cell[1] + 1 > y && cell[2] < z + half && cell[2] + 1 > z - half),
};
const everybody = () => [player, ...army.enemies, ...villagers.list, ...animals.list, ...vehicles.filter(v => !v.gone && !v.carried && Math.abs(v.pos[0] - player.pos[0]) < 60 && Math.abs(v.pos[2] - player.pos[2]) < 60)];
const feet = () => everybody().map(b => [[Math.floor(b.pos[0]), Math.floor(b.pos[1] + 0.05), Math.floor(b.pos[2])], army.enemies.includes(b) || !!b.wild]);

let handModel = null; // { key, model }: the weapon you see in front of you
function drawHand(light, dt) {
  const bucket = !riding() && BUCKETS[bar[selected]] && (!survival || survival.count(bar[selected]));
  const ball = ballInHand(), key = weaponInHand() || bucket || ball ? bar[selected] : null;
  if (handModel && handModel.key !== key) {
    scene.remove(handModel.pivot);
    dispose(handModel.pivot);
    handModel = null;
  }
  swing = Math.max(0, swing - dt * 4.5);
  if (!key) return;
  const w = WEAPONS[key] ?? BUCKETS[key] ?? { parts: ball && ballHooks.parts(BLOCKS[key]) };
  if (!handModel) {
    const pivot = new THREE.Group(), model = modelOf(w.parts);
    pivot.add(model);
    const tool = ball && sportOf(key).tool ? modelOf(sportOf(key).tool) : null, first = tool ?? model;
    if (tool) pivot.add(tool);
    // Drawn last and over everything, so it doesn't poke into walls.
    pivot.traverse(part => {
      if (!part.isMesh) return;
      part.renderOrder = 7;
      part.material.transparent = true;
      part.material.depthWrite = true;
    });
    first.children[0].renderOrder = 6;
    first.children[0].onBeforeRender = r => r.clearDepth();
    handModel = { key, pivot, model, tool };
    scene.add(pivot);
  }
  const { pivot, model } = handModel, arc = Math.sin(swing * Math.PI);
  pivot.position.copy(camera.position);
  pivot.quaternion.copy(camera.quaternion);
  if (ball) drawBall(pivot, model, dt, handModel.tool);
  else if (BUCKETS[key]) {
    model.scale.setScalar(0.8);
    model.position.set(0.4, -0.52, -0.75);
    model.rotation.set(0.15, 0.3, 0);
  } else if (w.gun) {
    model.scale.setScalar(0.75);
    model.position.set(0.32, -0.3, -0.55 + arc * 0.08);
    model.rotation.set(-Math.PI / 2 + arc * 0.12, 0, 0);
  } else if (w.fires === "arrow") {
    model.scale.setScalar(0.8);
    model.position.set(0.32, -0.2, -0.85);
    model.rotation.set(0, Math.PI / 2 - 0.8, -0.3, "YXZ");
  } else {
    model.scale.setScalar(w.fires ? 0.6 : 0.9);
    model.position.set(0.42 - arc * 0.3, -0.42 + arc * 0.1, -0.75 - arc * 0.12);
    model.rotation.set(-0.35 - arc * 1.25, 0, 0.18 + arc * 0.5);
  }
  tint(pivot, Math.max(light, 0.5), false);
}

// ---------- Buckets ----------
// The nearest water or lava you're pointing at, or null.
function liquidAhead() {
  const eyes = camera.position.toArray(), dir = look.toArray();
  for (let far = 0; far < REACH; far += 0.08) {
    const cell = eyes.map((e, i) => Math.floor(e + dir[i] * far)), block = world.get(...cell);
    if (block === WATER || block === LAVA) return { cell, block };
    if (block && !BLOCKS[block].thin) return null;
  }
  return null;
}
const SIDES = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]];
function swapBucket(from, to) { // a full one becomes an empty one, or the other way round
  if (!survival) return;
  survival.items[from]--;
  survival.give(to, 1);
  if (survival.count(from) || bar.includes(to)) return say(`${BUCKETS[to].name}: press B to find it.`);
  setSlot(selected, to);
  select(selected);
  saveBar();
}
function useBucket(key) {
  held = null; // one splash for each press
  const { pours, name } = BUCKETS[key];
  if (survival && !survival.count(key)) return say(`You have no ${name.toLowerCase()}. ${pours ? "Fill an empty one with S." : "Press C to make one from iron."}`);
  if (!pours) {
    const found = liquidAhead();
    if (!found) return say("Point at some water or lava to scoop it up.");
    // Takes the whole pillar when it's one that was poured. The sea fills up again.
    let [x, y, z] = found.cell;
    while (world.get(x, y + 1, z) === found.block) y++;
    for (; y > 0 && world.get(x, y, z) === found.block && (y > WATER_TOP || y === found.cell[1]); y--) {
      world.put(x, y, z, 0);
      const sea = found.block === WATER && y <= WATER_TOP;
      changeBlock([x, y, z], sea ? WATER : 0, true);
    }
    sound("splash", player.pos);
    if (!survival) say(found.block === WATER ? "Splash! You scooped up some water." : "Careful, that's hot! You scooped up some lava.");
    return swapBucket(key, found.block === WATER ? "waterbucket" : "lavabucket");
  }
  const on = pet?.distance < REACH ? pet.animal : person?.person; // pour it right on top of them
  if (!target && !on) return say("Point at a block to pour it out.");
  const spot = on ? [on.pos[0], on.pos[1] + on.tall, on.pos[2]].map(Math.floor) : target.cell.map((c, i) => c + target.normal[i]);
  if (on && !pourAt([spot[0], spot[1] + 1, spot[2]], pours) && !pourAt(spot, pours) && !pourAt(on.pos.map((p, i) => Math.floor(p + (i === 1 ? 0.3 : 0))), pours) || !on && !pourAt(spot, pours)) return;
  swapBucket(key, "bucket");
}
// Pours water or lava down from a cell. Returns false if there's no room there.
function pourAt([x, top, z], pours) {
  const empty = y => world.inside(x, y, z) && (world.get(x, y, z) === 0 || !!BLOCKS[world.get(x, y, z)]?.plant);
  if (!empty(top)) return false;
  let hissed = false, y = top;
  for (; y > 0 && empty(y); y--) { // it falls to the ground
    // Where water and lava meet, they turn into rock.
    const meets = SIDES.some(([a, b, c]) => world.get(x + a, y + b, z + c) === (pours === WATER ? LAVA : WATER));
    hissed ||= meets;
    changeBlock([x, y, z], meets ? BLACK_ROCK : pours);
  }
  sound(hissed || pours === LAVA ? "fire" : "splash", player.pos);
  if (hissed) {
    effects.puff([x + 0.5, top + 0.5, z + 0.5], 0xd8dce0, 24, 2, 0.2, 1.4);
    say("Tssss! Water and lava turned into volcanic rock.");
  }
  douse(x, y + 1, top + 1, z, pours);
  return true;
}
// In Survival, animals and people don't like it when you pour things on them.
function douse(x, low, high, z, pours) {
  if (!survival) return;
  const under = b => Math.abs(b.pos[0] - x - 0.5) < b.half + 0.5 && Math.abs(b.pos[2] - z - 0.5) < b.half + 0.5 && b.pos[1] < high && b.pos[1] + b.tall > low;
  for (const b of [...animals.list, ...villagers.list].filter(under)) {
    if (pours === LAVA) harm(b, 4, [x + 0.5, high, z + 0.5]);
    else if (b.species) { if (b.move === "walk" || b.move === "fly") animals.anger(b); }
    else if (!b.swims) villagers.anger(b);
  }
}

// ---------- The blaster box ----------
// Load it with T. While there's something in it, it shoots or pours it out of the front, one thing at a time.
let blastClock = 0;
const lumps = {}; // thing -> its shape in the air
function lump(key) {
  if (lumps[key]) return lumps[key];
  const b = BLOCKS[key];
  if (b?.shape) return (lumps[key] = b.shape.slice(0, 40).map(([a, c, d, e, f, g, , color]) => [(e - a) / 32, (f - c) / 32, (g - d) / 32, color ?? 0xb0a090, (a + e) / 64 - 0.25, (c + f) / 64 - 0.25, (d + g) / 64 - 0.25]));
  const color = { coal: 0x2a2a2e, iron: 0xd8d0c8, berries: 0xc02848, [DUST]: 0xd02020 }[key] ?? (b?.tiles ? sideColor(b, 1) : 0xb0a090);
  return (lumps[key] = [[0.45, 0.45, 0.45, color, 0, 0, 0]]);
}
// The average color of one side of a block
function sideColor(b, side) {
  const dye = new THREE.Color(b.tints?.[side] ?? 0xffffff).convertLinearToSRGB().toArray(), { data } = sheet.getContext("2d").getImageData(b.tiles[side] * CELL + PAD, 0, TILE, TILE), sum = [0, 0, 0];
  let seen = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 100) { seen++; for (const k of [0, 1, 2]) sum[k] += data[i + k]; }
  const [r, g, bl] = sum.map((n, k) => Math.round(n / (seen || 1) * dye[k]));
  return r << 16 | g << 8 | bl;
}
const groundColors = {}; // block -> the color of its top
// Remembers the color of whatever an enemy is standing on
function findGround(e) {
  let y = Math.floor(e.pos[1] + 0.2), block = 0;
  for (let down = 0; down < 4 && !block; down++) { block = world.get(Math.floor(e.pos[0]), --y, Math.floor(e.pos[2])); if (BLOCKS[block]?.thin) block = 0; }
  if (BLOCKS[block]?.tiles) e.ground = groundColors[block] ??= new THREE.Color(sideColor(BLOCKS[block], 0));
}
// A Camo Chameleon slowly turns the color of whatever it's standing on. Returns how brightly to draw it.
function camouflage(model, e, light) {
  const camo = e.camo ?? 1;
  findGround(e);
  const t = performance.now(), change = 1 - Math.exp(-Math.min(1, (t - (e.dyed ?? 0)) / 1000) * 3); // about a second to change
  e.dyed = t;
  const now = e.hue ??= new THREE.Color(0x3cb040);
  if (e.ground) now.lerp(e.ground, change); // the skin it's hiding in
  model.traverse(part => {
    if (part.userData.real) part.visible = camo <= 0.02;
    if (!part.userData.plain) return;
    part.visible = camo > 0.02;
    part.userData.color.set(0x3cb040).lerp(now, camo);
  });
  return Math.max(light, 0.6) * (1 - camo) + light * camo;
}
function runBlasters(dt) {
  if ((blastClock -= dt) > 0) return;
  blastClock = 0.45;
  for (const [n, things] of [...world.bags]) {
    const x = n % world.w, z = Math.floor(n / world.w) % world.d, y = Math.floor(n / world.w / world.d);
    if (Math.hypot(x - player.pos[0], z - player.pos[2]) > 45 || !world.loaded(x, z) || !BLOCKS[world.get(x, y, z)]?.blasts) continue;
    const keys = Object.keys(things), guns = keys.map(k => WEAPONS[k]).filter(w => w?.fires);
    const ready = keys.filter(k => things[k] > 0 && (WEAPONS[k]?.fires ? !survival || !WEAPONS[k].ammo || things[WEAPONS[k].ammo] : !guns.some(w => String(w.ammo) === k))); // bullets and arrows wait for their gun
    if (ready.length) blast([x, y, z], oneOf(ready), things);
  }
}
function blast([x, y, z], key, things) {
  const [a, c] = TURNS[turnAt(world, x, y, z)], front = [x + a, y, z + c], mouth = [x + 0.5 + a * 0.7, y + 0.5, z + 0.5 + c * 0.7];
  if (world.solid(...front)) return; // blocked
  const use = k => { if (!--things[k]) delete things[k]; save(); }, back = () => survival?.give(key, 1);
  const wide = () => (Math.random() - 0.5) * 0.35, dir = [a + (a ? 0 : wide()), 0.35 + wide() * 0.6, c + (c ? 0 : wide())];
  const block = Number(key), b = BLOCKS[block], w = WEAPONS[key], bucket = BUCKETS[key];
  if (bucket?.pours) { // fills the nearest empty place in front, so more buckets make a bigger puddle
    const spots = [];
    for (let far = 1; far <= 4; far++) for (let side = -2; side <= 2; side++) spots.push([x + a * far + c * side, y, z + c * far + a * side, far + Math.abs(side) * 1.1]);
    const spot = spots.sort((p, q) => p[3] - q[3]).find(([i, j, k]) => !world.get(i, j, k) && !overlapsYou([i, j, k]));
    if (!spot || !pourAt(spot.slice(0, 3), bucket.pours)) return;
    use(key);
    survival?.give("bucket", 1);
    return;
  }
  if (w?.fires) {
    if (survival && w.ammo) use(w.ammo);
    if (w.once) use(key);
    const flat = [a, 0.03, c];
    for (let i = 0; i < (w.pellets ?? 1); i++) battle.fire(w.fires, mouth, flat.map(d => d + (Math.random() - 0.5) * 0.06), { harm: w.harm, parts: w.parts, push: w.push });
    return;
  }
  if (b?.kick && b.size > 0.1) {
    if (balls.list.length > 24) return;
    use(key);
    balls.throwFrom(mouth, block, [dir[0] * 9, 4, dir[2] * 9]).from = null;
    return sound("pop", mouth);
  }
  use(key);
  effects.puff(mouth, 0xe8e8e8, 5, 1.5, 0.12, 0.5);
  if (block === TNT || b?.nuke) {
    if (b.nuke) battle.arm(front, block, 7); else battle.light(front);
    battle.shots.at(-1).vel = [a * 9, 5, c * 9];
    return;
  }
  const egg = EGGS.get(key);
  battle.fire("loaded", mouth, dir, { parts: w?.parts ?? (egg ? [[0.26, 0.36, 0.26, egg.type.main, 0, 0, 0], [0.3, 0.12, 0.3, egg.type.second, 0, 0, 0]] : bucket?.parts ?? lump(key)) }).land = cell => {
    const here = cell && world.inside(...cell) && [0, WATER].includes(world.get(...cell));
    if (egg) return here && void hatch(egg, cell);
    // Blocks land as blocks. Anything that can't comes back to you.
    if (!here || !b || b.court || b.door || b.doorTop || block === HELIPAD || block === WATER || block === LAVA || redstoneHooks.occupied(cell)) return back();
    faceMe(world, cell, block);
    changeBlock(cell, block);
  };
}
const overlapsYou = ([x, y, z]) => player.pos[0] + player.half > x && player.pos[0] - player.half < x + 1 && player.pos[2] + player.half > z && player.pos[2] - player.half < z + 1 && player.pos[1] < y + 1;

// ---------- Spawn eggs ----------
function hatch({ species, type, enemy }, cell) {
  const spot = [cell[0] + 0.5, cell[1] + 0.01, cell[2] + 0.5];
  if (type.folk) {
    if (cabin) return say("There's no room for a villager in here. Try it outside.");
    const v = villagers.hatch(type.folk, cell);
    if (!v) return say(type.folk === "mer" ? "Merfolk need water: put the egg by the sea." : "There's not enough room here, or there are too many villagers already.");
    effects.puff([v.pos[0], v.pos[1] + 0.9, v.pos[2]], type.main, 18, 2.2, 0.13, 0.8);
    save();
    return say(`${v.name} moved in! ${v.pet ? `And so did ${v.pet.name} the ${v.pet.type.name.toLowerCase()}. ` : ""}Press T to say hi.`);
  }
  if (enemy === DOOMZOLT) return !army.doomzolt ? callBoss() : army.doomzolt.rise > 0 || say("Doomzolt is already here!"); // he comes up out of the ground in front of you
  if (enemy === GLOOMOTH && army.gloomoth) return say("Gloomoth is already here!");
  if (enemy !== undefined) {
    if (army.enemies.length >= 40) return say("That's plenty of enemies for now!");
    army.arrive(spot, enemy, true);
    if (blocked(world, army.enemies.at(-1))) {
      army.enemies.pop();
      return say(`There's not enough room here for a ${type.name}.`);
    }
    effects.puff([spot[0], spot[1] + 0.8, spot[2]], 0x9a7ad0, 16, 2.5, 0.14, 0.8);
    return say(`A ${type.name} hatched! ${survival ? "Watch out!" : "It'll chase you, but it can't hurt you in Creative."}`);
  }
  if (!animals.hatch(species, type, spot)) return say(`The ${type.name} needs ${/[wf]/.test(species.homes) && !/[gbsdta]/.test(species.homes) ? "water: put its egg by the sea" : "more space"}.`);
  effects.puff([spot[0], spot[1] + 0.4, spot[2]], type.main, 14, 2, 0.12, 0.8);
  say(`It hatched: ${type.name}!`);
}

// Creative breaking, and placing in both modes: once per click, then repeating while held.
function act(button) {
  aim();
  if (button === "place") place();
  else if (button === 0 && !survival && !weaponInHand() && target && !BLOCKS[target.block].unbreakable) edit(target.cell, 0);
  aim();
}

// ---------- Hotbar ----------
const SLOTS = 10;
const PLACEABLE = [1, 2, 3, 4, 5, 6, 7, 8, GLASS, LAMP, SNOW, CONCRETE, ROAD, RED, PURPLE, ...BLOCKS.keys()].filter((b, i) => i < 15 || b >= FRIDGE && BLOCKS[b] && !BLOCKS[b].hidden);
const ICONS = {}; // each is made when it's first needed
const blockIcon = b => (b.tiles && !b.stuffed && !b.shape ? tileImage(sheet, b.tiles[1], b.tints?.[1]) : shapeImage(sheet, b.look ?? b.shape));
for (const [key, w] of Object.entries({ ...WEAPONS, ...BUCKETS })) ICONS[key] = partsImage(w.parts, w.gun);
// Spawn eggs: "egg:Fox/Red fox" -> { species, type }, or { type, enemy } for enemies
const ENEMIES = { name: "Enemies", homes: "", types: FOES.map((name, enemy) => ({ name, enemy, main: [0x4c3f8f, 0x2c2f3d, 0x7d6b96, 0xa8d8f4, 0x5a1a10, 0x3a6034, 0xe8e4d4, 0x2450a0, 0xd0963c, 0x4a5260, 0x7088b8, 0x3a4656, 0x7a2a5a, 0x58a8f0, 0xe8a030, 0x2e2440, 0xb8321e, 0xd07a68, 0xf4f2ea, 0x3a1f6e, 0x7c8086, 0x58c83a, 0xb8c4d0, 0xf08020, 0xf8c020, 0x4a3a6a, 0x2c4a5a, 0x24362a, 0xd8261e, 0x2a5a3a, 0x6a2a7a, 0x23262e, 0x4a9a28, 0x7ac0e4, 0x3c4256, 0x7a34b0, 0x5a1ea8, 0xb8481c, 0xe8622c, 0x2a1248][enemy], second: [0xffe23a, 0x34d8ff, 0xffd23e, 0x30e0ff, 0xffa020, 0xff50c0, 0xa82a2a, 0xf8f040, 0xa030d0, 0xff3040, 0x80f0ff, 0xff3020, 0xffb030, 0xff80d8, 0xff4020, 0xffe030, 0xffb838, 0x6a4028, 0x1c1c22, 0xff4ad0, 0xffa030, 0xf8d030, 0xfff06a, 0x4a8a2c, 0x24202a, 0xffe23a, 0xe8b030, 0xff3a1a, 0x141012, 0x9aff30, 0xd8a030, 0x9cf02a, 0xb8ff40, 0xf0fbff, 0xf8d820, 0xff60f0, 0xe070ff, 0xf6ead2, 0x22222c, 0xffd890][enemy] })) };
// And eggs for people
const FOLK = { name: "Villagers", homes: "", types: [["Villager", "villager", 0x3a78c8, 0xe0b088], ["Villager with a pet", "owner", 0x48a858, 0xe0b088], ["Village kid", "kid", 0xf0b820, 0xe8584a], ["Merfolk", "mer", 0x1fa8a0, 0xf0a0c0]].map(([name, folk, main, second]) => ({ name, folk, main, second })) };
const FOLK_LOOKS = { villager: { shirt: 0x3a78c8, trousers: 0x3a3f4a, skin: 0xe0b088, hair: 0x4a2c18 }, owner: { shirt: 0x48a858, trousers: 0x6a4a34, skin: 0x8a5a3c, hair: 0x1a1210, long: true }, kid: { shirt: 0xf0b820, trousers: 0x2a4a8a, skin: 0xe8c098, hair: 0xb8602c }, mer: { tail: 0x1fa8a0, fin: 0x7fe0c8, shirt: 0xe0508a, skin: 0xe0b088, hair: 0xe0452a, long: true, crown: true } };
const folkModel = folk => (folk === "mer" ? merModel : villagerModel)(FOLK_LOOKS[folk]);
// "egg:new/123" is the egg of made-up species 123. Those are worked out from the number.
class Eggs extends Map {
  get(key) {
    const number = this.number(key);
    if (!number) return super.get(key);
    const { species, type } = madeUp(number);
    return { species, type, name: `${type.name} spawn egg` };
  }
  has(key) { return !!this.number(key) || super.has(key); }
  number(key) {
    const number = Number(/^egg:new\/(\d{1,10})$/.exec(key)?.[1]);
    return number >= 1 && number <= MADE_UP ? number : 0;
  }
}
const EGGS = new Eggs([ENEMIES, FOLK, ...SPECIES].flatMap(species => species.types.map(type => [`egg:${species.name}/${type.name}`, { species, type, enemy: type.enemy, name: type.enemy === DOOMZOLT ? "Doomzolt spawn egg (final boss)" : `${type.name} spawn egg` }])));
const thing = key => BLOCKS[key] ?? WEAPONS[key] ?? EGGS.get(key) ?? RIDES[key] ?? BUCKETS[key];
const icon = key => (ICONS[key] ??= BLOCKS[key] ? blockIcon(BLOCKS[key]) : EGGS.has(key) ? eggImage(EGGS.get(key).type.main, EGGS.get(key).type.second, EGGS.get(key).type.enemy === DOOMZOLT) : RIDES[key] ? portrait(RIDES[key]) : undefined);
const owned = key => (EGGS.has(key) ? 1 : RIDES[key] ? ridesOf(key).length : survival.count(key)); // eggs never run out
const covered = new Map(); // slot -> what was there before a vehicle
function saveBar() {
  try { localStorage.setItem("jcraft-bar", JSON.stringify(bar)); } catch { /* the bar just isn't remembered */ }
}
let selected = 0, bar = PLACEABLE.slice(0, SLOTS); // the block, weapon, egg or vehicle in each slot
try {
  const saved = JSON.parse(localStorage.getItem("jcraft-bar"));
  if (saved?.length === SLOTS) bar = saved.map((b, i) => (PLACEABLE.includes(b) || WEAPONS[b] || EGGS.has(b) || RIDES[b] || BUCKETS[b] ? b : bar[i])); // some things are gone from the game
} catch { /* use the default */ }
const counts = [];
for (let i = 0; i < SLOTS; i++) {
  const slot = document.createElement("div"), num = document.createElement("span"), count = document.createElement("b");
  slot.className = "slot";
  num.textContent = (i + 1) % 10;
  counts.push(count);
  slot.append(document.createElement("img"), num, count);
  $("hotbar").append(slot);
}
function setSlot(i, block) {
  bar[i] = block;
  const img = $("hotbar").children[i].querySelector("img");
  img.src = icon(block);
  img.alt = thing(block).name;
}

// The picker: every block, to put in the slot that's selected.
function drawPicker() {
  const find = $("block-find").value.trim().toLowerCase();
  const kind = $("block-kind").value, wild = PLACEABLE.filter(b => BLOCKS[b].plant), redstones = PLACEABLE.filter(b => b >= DUST && b < HEROES_FROM);
  const rides = Object.keys(RIDES).filter(owned);
  const lists = { vehicles: rides, buckets: Object.keys(BUCKETS), all: [...rides, ...PLACEABLE, ...Object.keys(BUCKETS), ...Object.keys(WEAPONS)], weapons: Object.keys(WEAPONS), redstone: redstones, figurines: PLACEABLE.filter(b => b >= HEROES_FROM && b < TRAMPOLINE || BLOCKS[b].space), bedroom: PLACEABLE.filter(b => [DRAWERS, BED].includes(b) || b >= BEDROOM_FROM && b < SPACE_FROM || BLOCKS[b].bed), plants: wild, food: PLACEABLE.filter(b => BLOCKS[b].food), eggs: [...EGGS.keys()],
    furniture: PLACEABLE.filter(b => b >= FRIDGE && b < FRIDGE + 58 || b >= TRAMPOLINE && b < SPACE_FROM || BLOCKS[b].group === "Furniture"), blocks: PLACEABLE.filter(b => b < FRIDGE || BLOCKS[b].tiles && !BLOCKS[b].plant && !redstones.includes(b)) };
  const named = b => `${thing(b).name} ${thing(b).kind ?? ""}`.toLowerCase().includes(find);
  let blocks = (lists[kind] ?? PLACEABLE.filter(b => BLOCKS[b].group === kind)).filter(named);
  if (survival?.story) blocks = blocks.filter(b => BLOCKS[b]?.does !== "boss"); // there's no Boss bell in Story: Doomzolt is on the Moon
  if (kind === "all" && find) blocks.push(...[...EGGS.keys()].filter(b => thing(b).name.toLowerCase().includes(find)));
  const more = blocks.length - 200;
  blocks = blocks.slice(0, 200);
  $("block-more").textContent = more > 0 ? `And ${more.toLocaleString("en")} more. Search to find them.` : blocks.length ? "" : kind === "vehicles" && !find ? "You have no vehicles yet. Look at one and press K to pick it up." : "Nothing with that name.";
  if (survival) blocks = [...blocks.filter(owned), ...blocks.filter(b => !owned(b))]; // yours first
  $("picker").replaceChildren(...blocks.map(block => {
    const button = document.createElement("button"), img = document.createElement("img"), name = document.createElement("span");
    img.src = icon(block);
    img.alt = "";
    name.textContent = thing(block).name + (RIDES[block] || survival && !EGGS.has(block) ? ` (${owned(block)})` : "");
    button.className = "pick";
    button.classList.toggle("none", !!survival && !owned(block));
    button.append(img, name);
    button.addEventListener("click", () => {
      setSlot(selected, block);
      select(selected);
      saveBar();
      play();
    });
    return button;
  }));
}
// Called when something is picked up in Survival.
function got(block) {
  if (PLACEABLE.includes(block) && !bar.includes(block)) say(`You picked up: ${BLOCKS[block].name}. Press B to put it on your bar.`);
}
function select(i) {
  selected = (i + SLOTS) % SLOTS;
  [...$("hotbar").children].forEach((slot, n) => slot.classList.toggle("on", n === selected));
  $("name").textContent = thing(bar[selected]).name + (WEAPONS[bar[selected]] ? " · Left click to use" : EGGS.has(bar[selected]) ? " · S to hatch" : BLOCKS[bar[selected]]?.court ? " · S to build it" : BLOCKS[bar[selected]]?.shoot ? ` · Hold left click to aim, let go to ${sportOf(bar[selected]).verb}` : RIDES[bar[selected]] ? " · S to put down" : bar[selected] === "bucket" ? " · S to scoop" : BUCKETS[bar[selected]] ? " · S to pour" : "");
}
select(0);

// ---------- Survival display ----------
let sayTimer = null;
function say(text) {
  $("say").textContent = text;
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => { $("say").textContent = ""; }, 5000);
}

const setText = (el, text) => { if (el.textContent !== text) el.textContent = text; };
const clockText = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
function drawHud() {
  drawStory();
  for (const [id, boss, name, rests] of [["boss", army.doomzolt, "DOOMZOLT", "DOOMZOLT is tired: hit him!"], ["moth", army.gloomoth, "GLOOMOTH", "GLOOMOTH is resting: hit it!"]]) {
    $(id).hidden = !boss;
    if (!boss) continue;
    $(`${id}-left`).style.width = `${boss.health / boss.full * 100}%`;
    $(id).classList.toggle("tired", boss.tired > 0);
    setText($(`${id}-name`), boss.tired > 0 ? rests : name);
  }
  const near = riding() ? null : nearbyVehicle(), carrying = inHand();
  let prompt = near ? `Press F to use the ${KINDS[near.kind].name}` : "";
  if (near) prompt += `${hasCabin(near.kind) ? " · G go inside" : ""} · T storage`;
  if (lifting) prompt = `${near === lifting ? `${prompt} · ` : ""}K pick up the ${KINDS[lifting.kind].name}`;
  if (carrying) prompt = `Carrying the ${KINDS[carrying.kind].name} · S put it down · F get in · T storage${lifting ? ` · K pick up the ${KINDS[lifting.kind].name}` : ""}`;
  if (!carrying && !lifting && person) prompt = `${person.person.name} is ${villagers.doing(person.person)}${person.person.mad ? ` · ♥ ${Math.ceil(person.person.health)}/${person.person.full} · Click to fight` : ` · T to ${person.person.job ? "get a hairdo" : "talk"}`}`;
  if (!carrying && !lifting && !near && pet) prompt = `${pet.animal.type.name} · T to pet it · F to ride it`;
  if (!carrying && foe) prompt = `${FOES[foe.enemy.kind]} · ♥ ${Math.ceil(foe.enemy.health)}/${Math.ceil(foe.enemy.full)} · Click to fight`;
  if (!carrying && !lifting && !near && (survival || weaponInHand()) && (pet?.animal.wild || pet?.animal.mad)) prompt = `${pet.animal.type.name}${pet.animal.mad ? " (angry!)" : ""} · ♥ ${Math.ceil(pet.animal.health)}/${pet.animal.full} · Click to fight${pet.animal.mad ? "" : " · T to pet it"} · F to ride it`;
  if (!carrying && !lifting && !near && target && BLOCKS[target.block].plant) prompt = BLOCKS[target.block].name;
  if (!carrying && !lifting && !near && target && USES[target.block]) prompt = `Press T to ${USES[target.block]}`;
  if (!prompt && ballInHand()) { const { verb, walk } = sportOf(bar[selected]); prompt = `Hold left click to aim · Let go to ${verb} · Walk to ${walk}`; }
  if (aiming) prompt = goingIn ? sportOf(bar[selected]).yes ?? `It's going in! Let go to ${sportOf(bar[selected]).verb}!` : plan?.near ? "Wait for green, then let go fast!" : sportOf(bar[selected]).no ?? `Point at ${sportOf(bar[selected]).at} until the dots turn green`;
  const loose = !carrying && !aiming && movingBall();
  if (loose) prompt = `T to ${sportOf(loose.block).catch} the ball`;
  if (mount && (outsideView || !prompt)) prompt = `Riding the ${mount.type.name} · W go · ${rideWords[mount.move] ?? rideWords.walk} · Click to ${mount.type.size > 0.7 ? "bite" : "bonk"} · V view · F get off`;
  if (cabin) {
    prompt = `Inside the ${KINDS[cabin.v.kind].name} · S add things · F drive · G get out · T storage`;
    if (target && cabin.isDoor(target.cell)) prompt = "Press T to get out";
    else if (target && cabin.isSeat(target.cell)) prompt = "Press T to drive";
    else if (target && USES[target.block]) prompt = `Press T to ${USES[target.block]}`;
  }
  if (driving) {
    const { air, dives, burn, gun, wings } = KINDS[driving.kind];
    prompt = `${gun ? "Left click fire · " : ""}W/S drive · A/D turn${air || dives ? " · Space up · Shift down" : ""} · F get out · V ${inside ? "outside" : "inside"} view${hasCabin(driving.kind) ? " · G walk inside" : ""} · T storage`;
    if (wings && driving.grounded) prompt = "Hold W to speed up, then Space to take off · A/D turn · F get out · V view · T storage";
    prompt += ` · Condition ${Math.ceil(driving.condition / STRONG * 100)}%`;
    if (survival && burn) prompt += ` · Fuel ${Math.ceil(driving.fuel + survival.count("coal") * burn)} s`;
  }
  setText($("prompt"), prompt);
  counts.forEach((el, i) => {
    const ride = RIDES[bar[i]], n = survival || ride ? owned(bar[i]) : 1;
    setText(el, EGGS.has(bar[i]) || !survival && !ride ? "" : String(n));
    el.parentElement.classList.toggle("none", n === 0);
  });
  if (!survival) return;
  const s = survival;
  $("health").style.width = `${s.health / HITS * 100}%`;
  $("food").style.width = `${s.food / FULL * 100}%`;
  $("mining").style.width = `${(s.mining?.part ?? 0) * 100}%`;
  setText($("bag"), (s.lives < Infinity ? `Lives ${"♥".repeat(s.lives)}${"♡".repeat(LIVES - s.lives)} · ` : "") + (s.air < 19.9 ? `Air ${Math.ceil(s.air)} · ` : "") + `Coal ${s.count("coal")} · Iron ${s.count("iron")} · Berries ${s.count("berries")}`);
  const nights = s.nextRaid - s.day;
  if (world.moon) setText($("when"), `On the Moon · Day ${s.day}`);
  else if (s.raid) setText($("when"), `Night ${s.day} · ${s.raidSize - s.beaten} enemies left · Morning in ${clockText(s.secondsLeft)}`);
  else setText($("when"), `${s.night ? "Night" : "Day"} ${s.day} · ${s.night ? "Morning" : "Night"} in ${clockText(s.secondsLeft)} · `
    + (nights ? `Attack on night ${s.nextRaid}` : "Enemies attack tonight"));
  $("when").classList.toggle("danger", nights === 0 && !world.moon);
}

// ---------- Vehicle storage ----------
let cargoOf = null; // the vehicle whose storage is open
const nameOf = key => ITEMS[key] ?? thing(key)?.name.toLowerCase() ?? key;
function openCargo() {
  cargoOf = riding() ?? inHand() ?? nearbyVehicle();
  if (cargoOf) leaveTo("cargo");
  else say("There's nothing to use here. Point at something like a bed, a phone or an animal, or stand next to a vehicle.");
}
// A bag's storage works the same way.
function openBag(cell, { bag, name }) {
  const n = (cabin ?? world).index(...cell), v = cabin?.v;
  if (!v && !world.bags.has(n)) world.bags.set(n, {});
  cargoOf = { room: bag, name, cargo: v ? (v.bags ??= {})[n] ??= {} : world.bags.get(n) };
  leaveTo("cargo");
}
function moveCargo(key, n) { // more than 0 goes into the vehicle
  const v = cargoOf, stored = v.cargo[key] ?? 0;
  n = n > 0 ? Math.min(n, roomIn(v), survival ? survival.count(key) : n) : -Math.min(-n, stored);
  if (!n) return;
  v.cargo[key] = stored + n;
  if (!v.cargo[key]) delete v.cargo[key];
  if (survival) survival.give(key, -n);
  else if (n < 0) {
    const mine = PLACEABLE.includes(Number(key)) ? Number(key) : key;
    if (thing(mine) && !bar.includes(mine)) setSlot(selected, mine);
  }
  drawCargo();
  drawHud();
  save();
}
function drawCargo() {
  const name = cargoOf.name ?? KINDS[cargoOf.kind].name, room = roomIn(cargoOf);
  $("cargo-where").textContent = cargoOf.name ? "Inside" : "In the vehicle";
  $("cargo-title").textContent = `Storage: ${name}`;
  $("cargo-room").textContent = `${room} more thing${room === 1 ? "" : "s"} will fit.`;
  const row = (key, n, buttons) => {
    const li = document.createElement("li"), img = document.createElement("img"), text = document.createElement("span");
    img.alt = "";
    if (icon(key)) img.src = icon(key); else img.style.visibility = "hidden";
    text.textContent = n === null ? nameOf(key) : `${n} ${nameOf(key)}`;
    li.append(img, text, ...buttons.map(([label, amount]) => {
      const button = document.createElement("button");
      button.textContent = label;
      button.disabled = amount > 0 && !room;
      button.setAttribute("aria-label", `${label}: ${nameOf(key)}`);
      button.addEventListener("click", () => moveCargo(key, amount));
      return button;
    }));
    return li;
  };
  const empty = text => { const li = document.createElement("li"); li.textContent = text; return li; };
  const stored = Object.entries(cargoOf.cargo).map(([key, n]) => row(key, n, [["Take 1", -1], ["Take all", -n]]));
  const yours = survival ? Object.entries(survival.items).filter(([, n]) => n > 0).map(([key, n]) => row(key, n, [["Put 1", 1], ["Put all", n]]))
    : bar.filter(key => !RIDES[key]).map(key => row(key, null, [["Put 1", 1], ["Put 10", 10]]));
  $("cargo-in").replaceChildren(...(stored.length ? stored : [empty("Nothing yet")]));
  $("cargo-yours").replaceChildren(...(yours.length ? yours : [empty("You aren't carrying anything")]));
}

// ---------- Animal guide ----------
const THUMB = 112;
let studio = null;
const portraits = new Map(); // type -> picture
function portrait(type) {
  if (portraits.has(type)) return portraits.get(type);
  studio ??= { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(30, 1, 0.01, 100), target: new THREE.WebGLRenderTarget(THUMB, THUMB, { samples: 4 }) };
  const animal = type.enemy === undefined && !type.kind && !type.folk; // or an enemy, or a vehicle
  const model = type.folk ? folkModel(type.folk) : type.kind ? vehicleModel(type.kind) : animal ? animalModel(type) : enemyModel(type.enemy), box = new THREE.Box3(), pixels = new Uint8Array(THUMB * THUMB * 4);
  if (animal) moveLimbs(model, 0.6, true, type.plan === "bug", type.size);
  else tint(model, 1, false);
  model.updateMatrixWorld(true);
  box.setFromObject(model);
  const middle = box.getCenter(new THREE.Vector3()), far = box.getSize(new THREE.Vector3()).length() * (type.kind ? 1.55 : 1.75);
  studio.camera.position.copy(middle).add(new THREE.Vector3(-0.7, 0.42, -0.62).normalize().multiplyScalar(far));
  studio.camera.lookAt(middle);
  studio.scene.background = type.kind ? null : new THREE.Color(0x3a5344); // vehicles go on the bar, so they have no background
  renderer.setClearColor(0, 0);
  studio.scene.add(model);
  animalMaterial.color.set(0xffffff);
  renderer.setRenderTarget(studio.target);
  renderer.render(studio.scene, studio.camera);
  renderer.readRenderTargetPixels(studio.target, 0, 0, THUMB, THUMB, pixels);
  renderer.setRenderTarget(null);
  renderer.setClearColor(0, 1);
  studio.scene.remove(model);
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
  canvas.width = canvas.height = THUMB;
  const image = ctx.createImageData(THUMB, THUMB);
  for (let y = 0; y < THUMB; y++) for (let x = 0; x < THUMB; x++) for (let c = 0; c < 4; c++) { // it comes out upside down, in linear light
    const v = pixels[((THUMB - 1 - y) * THUMB + x) * 4 + c] / 255;
    image.data[(y * THUMB + x) * 4 + c] = c === 3 ? 255 * v : 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  }
  ctx.putImageData(image, 0, 0);
  portraits.set(type, canvas.toDataURL());
  return portraits.get(type);
}
const byName = [...SPECIES].sort((a, b) => a.name.localeCompare(b.name));
$("species").append(...byName.map(s => new Option(`${s.name} (${s.types.length})`, s.name)));
$("species").prepend(new Option(`Invasive species (${INVASIVE.length})`, "All invasive"));
$("species").prepend(new Option(`Made-up species (${MADE_UP.toLocaleString("en")})`, "Made-up"));
$("species").prepend(new Option(`Villagers (${FOLK.types.length})`, "Villagers"));
$("species").prepend(new Option(`Enemies (${ENEMIES.types.length})`, "Enemies"));
$("animal-count").textContent = `${TYPE_COUNT.toLocaleString("en")} types of animal live in this world, and so do ${MADE_UP.toLocaleString("en")} made-up species. Search for any number up to that to see one.`;
function drawGuide() {
  const find = $("animal-find").value.trim().toLowerCase();
  const kinds = [ENEMIES, FOLK, ...SPECIES], digits = find.replace(/[#,\s]/g, ""), number = /^\d+$/.test(digits) ? Number(digits) : 0;
  const numbers = number ? Array.from({ length: 20 }, (_, i) => number + i).filter(n => n <= MADE_UP) : !find && $("species").value === "Made-up" ? Array.from({ length: 19 }, anyNumber) : null;
  const shown = numbers ? numbers.map(madeUp).map(a => [a.species, a.type])
    : find && "invasive species".startsWith(find) && find.length > 4 || !find && $("species").value === "All invasive" ? INVASIVE
    : find ? kinds.flatMap(s => s.types.filter(t => `${t.name} ${s.name}`.toLowerCase().includes(find)).map(t => [s, t])).slice(0, 60)
    : kinds.filter(s => s.name === $("species").value).flatMap(s => s.types.map(t => [s, t]));
  $("animal-list").replaceChildren(...shown.map(([species, type]) => {
    const button = document.createElement("button"), img = document.createElement("img"), name = document.createElement("span");
    img.src = portrait(type);
    img.alt = "";
    name.textContent = type.name;
    button.className = "pick big";
    button.append(img, name);
    button.addEventListener("click", () => {
      if (species === ENEMIES || species === FOLK || $("get-egg").checked) {
        setSlot(selected, type.number ? `egg:new/${type.number}` : `egg:${species.name}/${type.name}`);
        select(selected);
        saveBar();
        say(`You got a ${type.name} spawn egg. Point at the ground and press S to hatch it.`);
        return play();
      }
      const came = animals.call(species, type, player);
      if (came) { // look at it
        const dx = came.pos[0] - player.pos[0], dz = came.pos[2] - player.pos[2];
        if (!driving) player.yaw = Math.atan2(-dx, -dz);
        player.pitch = Math.atan2(came.pos[1] + came.tall / 2 - player.pos[1] - EYE, Math.hypot(dx, dz));
      }
      say(came ? `Here it is: ${type.name}!` : `The ${type.name} needs more ${/[wf]/.test(species.homes) ? "water. Go near the sea" : "space. Go outside"} and try again.`);
      play();
    });
    return button;
  }));
  if (numbers && !number) {
    const more = document.createElement("button");
    more.className = "pick big";
    more.textContent = "🎲 Show me more";
    more.addEventListener("click", drawGuide);
    $("animal-list").append(more);
  }
  if (!shown.length) $("animal-list").textContent = "No animal with that name.";
}
$("species").addEventListener("change", () => { $("animal-find").value = ""; drawGuide(); });
$("animal-find").addEventListener("input", drawGuide);
$("block-find").addEventListener("input", drawPicker);
$("block-kind").addEventListener("change", drawPicker);
$("get-egg").addEventListener("change", () => $("animal-find").focus());

let crafting = RECIPES; // or TRADES, at a store, or the recipes of Story

// ---------- Story: the radio and the mission log ----------
let radioTimer = null;
function radio(who, text, seconds) {
  $("radio-who").textContent = `📻 ${who}`;
  $("radio-text").textContent = text;
  $("radio").classList.toggle("villain", who === "DOOMZOLT");
  $("radio").hidden = false;
  sound(who === "DOOMZOLT" ? "roar" : "beep", player.pos);
  clearTimeout(radioTimer);
  radioTimer = setTimeout(() => { $("radio").hidden = true; }, seconds * 1000 + 1500);
}
function drawStory() {
  const story = survival?.story;
  $("story").hidden = !story;
  if (!story) return;
  const { title, text, tip, count } = story.view;
  setText($("story-title"), title);
  setText($("story-next"), count ? `${text} (${count})` : text);
  setText($("story-tip"), `${tip} · J: mission log`);
}
function drawJournal() {
  const story = survival.story, item = (text, state) => { const li = document.createElement("li"); li.textContent = text; li.className = state; return li; };
  $("journal-chapters").replaceChildren(...CHAPTERS.map((chapter, i) => {
    const li = item("", i < story.chapter ? "done" : i === story.chapter ? "now" : "locked"), name = document.createElement("strong"), about = document.createElement("small");
    name.textContent = `${i < story.chapter ? "✔" : i === story.chapter ? "▶" : "🔒"} Chapter ${i + 1}: ${chapter.title}`;
    about.textContent = chapter.about;
    li.append(name, about);
    if (i === story.chapter && chapter.steps) {
      const steps = document.createElement("ol");
      steps.append(...chapter.steps.map((step, n) => item(`${n < story.step ? "✔" : n === story.step ? "▶" : "·"} ${step.text}`, n < story.step ? "done" : n === story.step ? "now" : "locked")));
      li.append(steps);
    }
    return li;
  }));
  const prints = BLUEPRINTS.filter(r => story.arrived(r));
  $("journal-prints").replaceChildren(...(prints.length ? prints.map(r => item(`${r.name}: ${r.use}${r.at ? `. Made at the ${BLOCKS[r.at].name}` : ""}`, "now")) : [item("None yet. Mission Control will send some.", "locked")]));
  $("journal-log").replaceChildren(...story.log.slice(-12).map(([who, text]) => item(`${who}: ${text}`, who === "DOOMZOLT" ? "villain" : "")));
}
function drawCrafting() {
  const store = crafting === TRADES;
  $("craft-title").textContent = store ? "Store" : "Crafting";
  $("craft-search").hidden = store;
  const mission = $("craft-kind").querySelector("[value=Mission]");
  if (!!survival?.story !== !!mission) { // Story has blueprints, at the top
    if (mission) mission.remove(); else $("craft-kind").prepend(new Option("Mission blueprints", "Mission"));
    $("craft-kind").selectedIndex = 0;
  }
  const find = $("craft-find").value.trim().toLowerCase(), kind = $("craft-kind").value;
  const shown = store ? crafting : crafting.filter(r => (find ? `${r.name} ${r.kind ?? ""}`.toLowerCase().includes(find) : (r.group ?? GROUPS[0]) === kind));
  $("recipe-more").textContent = shown.length > 150 ? `And ${(shown.length - 150).toLocaleString("en")} more. Search to find them.` : "";
  $("recipes").replaceChildren(...shown.slice(0, 150).map(recipe => {
    const row = document.createElement("li"), text = document.createElement("div"), name = document.createElement("strong");
    const use = document.createElement("small"), cost = document.createElement("small"), button = document.createElement("button");
    name.textContent = recipe.name;
    use.textContent = recipe.use;
    const machine = !store && survival.story?.missing(recipe);
    cost.textContent = Object.entries(recipe.cost).map(([key, n]) => `${n} ${nameOf(key)} (have ${survival.count(key)})`).join(", ") + (machine ? ` · Stand near a ${machine}` : "");
    text.append(name, use, cost);
    const done = survival.owned(recipe);
    button.textContent = done ? "Done" : store ? "Trade" : "Craft";
    button.disabled = !survival.canCraft(recipe);
    button.setAttribute("aria-label", `${button.textContent}: ${recipe.name}`);
    button.addEventListener("click", () => {
      survival.craft(recipe);
      const made = recipe.weapon ?? recipe.hold;
      if (made && !bar.includes(made)) { // put it in an empty slot, ready to use
        const empty = bar.findIndex(b => !owned(b));
        setSlot(empty < 0 ? selected : empty, made);
        saveBar();
        select(selected);
      }
      drawCrafting();
      drawHud();
      save();
    });
    row.append(text, button);
    return row;
  }));
}

for (const group of GROUPS) $("craft-kind").append(new Option(group, group));
$("craft-kind").addEventListener("change", () => { $("craft-find").value = ""; drawCrafting(); });
$("craft-find").addEventListener("input", drawCrafting);

// ---------- Drawing enemies, guardians and vehicles ----------
const models = new Map(); // enemy, guardian or vehicle -> its 3D model
function drawModels(light) {
  const enemies = army.enemies, { gloomoth } = army, warnings = gloomoth ? [...gloomoth.rings, ...(gloomoth.lane ? [gloomoth.lane] : [])] : [], carrying = inHand(), close = v => v === carrying || !v.carried && Math.hypot(v.pos[0] - player.pos[0], v.pos[2] - player.pos[2]) < VIEW + 30, shown = new Set([...enemies, ...army.thorns, ...army.screams, ...warnings, ...guards, ...vehicles.filter(close)]);
  for (const [thing, model] of models) if (!shown.has(thing)) {
    scene.remove(model);
    dispose(model);
    models.delete(thing);
  }
  const make = (thing, build) => {
    let model = models.get(thing);
    if (!model) {
      model = build();
      models.set(thing, model);
      scene.add(model);
    }
    model.position.set(...thing.pos);
    model.rotation.y = thing.yaw;
    model.visible = Math.hypot(thing.pos[0] - camera.position.x, thing.pos[2] - camera.position.z) < VIEW;
    return model;
  };
  const walk = ({ legs }, amount) => {
    legs[0].rotation.x = amount;
    legs[1].rotation.x = -amount;
  };
  for (const e of enemies) {
    const model = make(e, () => enemyModel(e.kind));
    if (model.userData.animate) {
      if (e.worm) findGround(e);
      model.userData.animate(e, performance.now() / 1000, light);
      e.sunk = (e.sunk ?? 0) + ((e.buried && !e.worm ? 1.75 : 0) - (e.sunk ?? 0)) * 0.2; // only the tip of its tail shows
      model.position.y -= e.sunk;
      tint(model, FOES[e.kind] === "Camo Chameleon" ? camouflage(model, e, light) : Math.max(light, FOES[e.kind] === "Pentadrake" ? 0.4 : 0.6), e.flash > 0, e.frozen > 0);
      continue;
    }
    const { arms } = model.userData, hit = e.dig ? Math.sin(performance.now() / 70) * 0.4 : 0;
    walk(model.userData, Math.sin(e.walked) * 0.6);
    arms[0].rotation.x = 1.3 + hit;
    arms[1].rotation.x = 1.3 - hit;
    tint(model, Math.max(light, 0.6), e.flash > 0, e.frozen > 0);
  }
  for (const s of army.screams) {
    const model = make(s, screamRing);
    model.lookAt(model.position.x - s.dir[0], model.position.y - s.dir[1], model.position.z - s.dir[2]);
    model.scale.setScalar(s.size || 0.01);
    if (s.far <= 0) model.visible = false;
    for (const part of model.children) part.material.opacity = part.userData.fade * Math.min(1, (16 - s.far) / 7);
  }
  for (const w of warnings) make(w, () => (w.long ? diveLane(w) : shadowRing(w))).userData.animate(w, performance.now() / 1000);
  for (const t of army.thorns) {
    const model = make(t, thornsModel), up = Math.min(1, t.age < 1 ? 0.12 + t.age * 0.2 : 0.32 + (t.age - 1) * 5, Math.max(0.05, (3.2 - t.age) * 3));
    model.scale.set(1, up, 1);
    tint(model, Math.max(light, 0.6), false);
  }
  for (const g of guards) {
    const model = make(g, guardModel), { arms } = model.userData, down = g.health <= 0, swing = Math.sin(g.walked) * 0.5;
    walk(model.userData, down ? 0 : swing);
    arms[0].rotation.x = g.swing ? 2.2 : -swing;
    arms[1].rotation.x = g.swing ? 2.2 : swing;
    model.rotation.z = down ? Math.PI / 2 : 0; // knocked out: lying on its side
    model.position.y += down ? 0.5 : 0;
    tint(model, Math.max(light, 0.6), g.flash > 0);
  }
  for (const v of vehicles) if (shown.has(v)) {
    const model = make(v, () => vehicleModel(v.kind)), { prop, axis, wheel, turret, legs } = model.userData;
    model.position.y = v.showY;
    model.scale.setScalar(1);
    if (v.carried) { // a small one, held out in front
      model.scale.setScalar(0.16 / Math.max(0.85, v.half));
      model.position.copy(look).multiplyScalar(1.3).add(camera.position);
      model.position.y -= 0.42;
      model.position.x += Math.cos(player.yaw) * 0.75;
      model.position.z -= Math.sin(player.yaw) * 0.75;
      model.rotation.y = player.yaw + 0.6;
      model.visible = true;
    }
    if (prop) prop.rotation[axis] = v.spin;
    if (wheel) wheel.userData.rim.rotation.z = -v.steer * 1.5;
    if (turret && v === driving) turret.rotation.y = player.yaw - v.yaw;
    if (legs) walk({ legs }, Math.sin(v.walked ?? 0) * Math.min(0.6, Math.abs(v.speed) * 0.2));
    model.visible &&= !v.gone && !(v === driving && inside) && v !== cabin?.v;
    if (model.visible) tint(model, Math.max(light, 0.45), v.flash > 0);
  }
}

// ---------- Signs and theater screens ----------
const theater = new Theater(renderer);
theater.sound = kind => { if (watching && playing && musicOn) music?.effect(kind); };

// Animals share their shapes, so these models are only taken out of the scene, never destroyed.
const creatures = new Map();
function drawAnimals(light) {
  const shown = new Set(animals.list);
  for (const [a, model] of creatures) if (!shown.has(a)) {
    scene.remove(model);
    creatures.delete(a);
  }
  animalMaterial.color.setScalar(Math.max(light, 0.45));
  for (const a of animals.list) {
    let model = creatures.get(a);
    if (!model) {
      model = animalModel(a.type);
      creatures.set(a, model);
      scene.add(model);
    }
    model.position.set(...a.pos);
    if (a.happy > 0) model.position.y += Math.abs(Math.sin(a.happy * 7)) * 0.15;
    model.rotation.set(a.lean ?? 0, a.yaw, 0, "YXZ"); // lean: a fish jumping out of the water
    if (a.lunge > 0) for (const [i, way] of [[0, -Math.sin(a.yaw)], [2, -Math.cos(a.yaw)]]) model.position.setComponent(i, a.pos[i] + way * Math.sin(a.lunge / 0.3 * Math.PI) * 0.5);
    a.grow = (a.grow ?? 1) + ((a.ridden ? grown(a.type) : 1) - (a.grow ?? 1)) * 0.12;
    model.scale.setScalar((a.flash > 0 ? 1.12 : 1) * a.grow);
    const moving = a.speed > 0.1 || a.move !== "walk";
    moveLimbs(model, a.walked, moving, a.move === "fly", a.type.size);
  }
  drawRider(light);
}

const people = new Map(); // villager -> { model, pet, act, held, screen }
// Merfolk and divers. They lie flat to swim and stay upright to do things.
function drawSwimmer(v, model, pose) {
  const { arms, head, legs, tail } = model.userData, t = v.clock, going = pose === "walk", beat = Math.sin(t * (going ? 8 : 2.4));
  v.flat = (v.flat ?? 0) + ((going ? 1 : 0) - (v.flat ?? 0)) * 0.08;
  const lean = v.flat * 1.25, up = 0.95; // turn around the middle, not the feet
  model.rotation.set(-lean, v.yaw, 0, "YXZ");
  model.position.y += up - Math.cos(lean) * up + Math.sin(t * 1.5) * 0.08 * (1 - v.flat);
  model.position.x += Math.sin(v.yaw) * Math.sin(lean) * up;
  model.position.z += Math.cos(v.yaw) * Math.sin(lean) * up;
  head.rotation.x = lean * 0.7;
  let left = 0.35 + beat * 0.25, right = 0.35 - beat * 0.25, out = 0.35;
  if (going) { left = 2.6; right = 2.6; out = 0.15 + (1 + Math.sin(t * 4)) * 0.6; }
  else if (pose === "wave") { right = 2.6; out = 0.3 + (1 + Math.sin(t * 7)) * 0.25; }
  else if (pose === "dig") { left = 1 + Math.sin(t * 6) * 0.4; right = 1 - Math.sin(t * 6) * 0.4; model.rotation.x -= 0.35; }
  else if (pose === "pour" || pose === "brush" || pose === "kneel" || pose === "point") right = 1.25 + Math.sin(t * 3) * 0.3;
  else if (pose === "throw") right = 0.4 + Math.max(0, Math.sin(t * 2)) * 2.3;
  else if (pose === "chat") { right = Math.max(0, Math.sin(t * 2.6)) * 0.9; left = Math.max(0, Math.sin(t * 1.9)) * 0.6; }
  else if (pose === "sing") { left = right = 1.7 + Math.sin(t * 2) * 0.4; out = 0.7; model.rotation.y += Math.sin(t) * 0.4; }
  else if (pose === "twirl") { left = right = 2.8; model.rotation.y += t * 4; model.position.y += Math.sin(t * 2) * 0.2; }
  else if (pose === "float") { model.rotation.x = 1.35; model.position.z -= Math.cos(v.yaw) * 0.9; model.position.x -= Math.sin(v.yaw) * 0.9; model.position.y += 0.7; left = right = 0.5; }
  arms[0].rotation.set(left, 0, -out);
  arms[1].rotation.set(right, 0, out);
  if (tail) tail.forEach((part, i) => { part.rotation.x = Math.sin(t * (going ? 8 : 2.4) - i * 0.9) * (going ? 0.3 : 0.16); });
  else legs.forEach((leg, i) => { leg.rotation.x = (i ? 1 : -1) * beat * (going ? 0.45 : 0.25); });
}
const SITTING = ["still", "read", "type"];
function drawVillagers(light) {
  const shown = new Set(villagers.list), bright = Math.max(light, 0.5);
  for (const [v, look] of people) if (!shown.has(v)) {
    scene.remove(look.model, look.screen);
    if (look.pet) scene.remove(look.pet);
    dispose(look.model);
    look.screen.geometry.dispose();
    look.screen.material.dispose();
    people.delete(v);
  }
  for (const v of villagers.list) {
    let look = people.get(v);
    if (look && look.looks !== v.looks) { // they've had a haircut
      scene.remove(look.model);
      dispose(look.model);
      look.model = villagerModel(v.looks);
      scene.add(look.model);
      Object.assign(look, { looks: v.looks, act: undefined, held: null });
    }
    if (!look) {
      look = { model: v.swims ? (v.looks.tail ? merModel : diverModel)(v.looks) : villagerModel(v.looks), pet: v.pet && animalModel(v.pet.type), act: undefined, held: null, screen: new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.64), new THREE.MeshBasicMaterial({ map: theater.picture })) };
      look.looks = v.looks;
      people.set(v, look);
      scene.add(look.model, look.screen);
      if (look.pet) scene.add(look.pet);
    }
    const { model, pet, screen } = look, { legs, arms, head, hand } = model.userData, seen = Math.hypot(v.pos[0] - camera.position.x, v.pos[2] - camera.position.z) < VIEW;
    model.visible = seen;
    if (pet) pet.visible = seen;
    screen.visible = seen && v.act?.name === "watch";
    if (!seen) continue;
    if (look.act !== v.act) {
      if (look.held) { hand.remove(look.held); dispose(look.held); }
      look.held = v.act?.with ? heldModel(v.act.with) : null;
      if (look.held) hand.add(look.held);
      look.act = v.act;
      if (v.act?.name === "watch") { // the picture goes on the side of the TV that they're facing
        const [x, y, z] = v.goal.block, side = v.pos[2] < z + 0.5 ? -1 : 1;
        screen.position.set(x + 0.5, y + 0.5, z + 0.5 + side * 0.14);
        screen.rotation.y = side < 0 ? Math.PI : 0;
      }
    }
    const t = v.clock, pose = v.mad && !v.swims ? "box" : v.act ? v.act.pose : "walk", sits = v.act && (v.goal.seat || v.act.floor) && SITTING.includes(pose) || pose === "kneel" || pose === "brush";
    model.position.set(...v.pos);
    model.scale.setScalar(v.kid ? 0.68 : 1);
    model.rotation.set(0, v.yaw, 0);
    head.rotation.set(0, 0, 0);
    if (v.swims) { drawSwimmer(v, model, pose); tint(model, bright, v.flash > 0); }
    let left = 0, right = 0, step = 0;
    for (const arm of v.swims ? [] : arms) arm.rotation.z = 0;
    if (v.swims) { /* drawn above */ }
    else if (pose === "walk") { step = Math.sin(v.walked) * 0.6; left = -step; right = step; }
    else if (pose === "read") { left = right = 1.15; head.rotation.x = -0.35; }
    else if (pose === "type") { left = 1.2 + Math.sin(t * 11) * 0.12; right = 1.2 + Math.sin(t * 13 + 1) * 0.12; }
    else if (pose === "stir") { right = 1.2 + Math.sin(t * 5) * 0.25; left = 0.5; arms[1].rotation.z = Math.cos(t * 5) * 0.25; }
    else if (pose === "scrub") { left = 1.1 + Math.sin(t * 7) * 0.25; right = 1.1 - Math.sin(t * 7) * 0.25; }
    else if (pose === "reach") right = Math.max(0, Math.sin(t * 1.4)) * 1.6;
    else if (pose === "call") { right = 2.6; head.rotation.z = -0.12; head.rotation.x = Math.sin(t * 2.4) * 0.08; }
    else if (pose === "pour") { right = 1.15 + Math.sin(t * 1.6) * 0.2; }
    else if (pose === "snip") { left = 1.5; right = 1.65 + Math.sin(t * 9) * 0.12; arms[1].rotation.z = -0.2 + Math.sin(t * 1.7) * 0.25; arms[0].rotation.z = 0.15; head.rotation.x = -0.2; }
    else if (pose === "brush") { right = 1.2 + Math.sin(t * 4) * 0.35; left = 0.6; head.rotation.x = -0.3; }
    else if (pose === "kneel") { right = 0.9; left = 0.9; head.rotation.x = -0.4; }
    else if (pose === "throw") right = 0.4 + Math.max(0, Math.sin(t * 2)) * 2.3;
    else if (pose === "point") right = 1.2 + Math.max(0, Math.sin(t * 2.2)) * 0.8;
    else if (pose === "swing") { left = right = 1.3 + Math.sin(t * 2.4) * 0.2; model.rotation.y += Math.max(-0.5, Math.sin(t * 2.4)) * 1.1; }
    else if (pose === "shoot") { const up = Math.max(0, Math.sin(t * 2.6)); left = right = 0.8 + up * 1.8; model.position.y += up * 0.3; }
    else if (pose === "kick") { const go = Math.sin(t * 3.4); step = go > 0 ? go * 1.2 : go * 0.5; left = -go * 0.7; right = go * 0.7; }
    else if (pose === "box") { left = 1.3 + Math.max(0, Math.sin(t * 6)) * 0.4; right = 1.3 + Math.max(0, -Math.sin(t * 6)) * 0.4; model.rotation.y += Math.sin(t * 6) * 0.3; model.position.y += Math.abs(Math.sin(t * 6)) * 0.06; }
    else if (pose === "glide") { arms[0].rotation.z = -1.2; arms[1].rotation.z = 1.2; step = Math.sin(t * 2.2) * 0.5; model.rotation.y += Math.sin(t * 0.9) > 0.6 ? t * 7 : 0; }
    else if (pose === "cheer") { left = right = 2.7 + Math.sin(t * 9) * 0.25; model.position.y += Math.abs(Math.sin(t * 5)) * 0.18; }
    else if (pose === "sweep") { left = right = 0.7 + Math.sin(t * 3) * 0.25; model.rotation.y += Math.sin(t * 3) * 0.2; }
    else if (pose === "dance") { left = 1.6 + Math.sin(t * 7) * 1.3; right = 1.6 - Math.sin(t * 7) * 1.3; step = Math.sin(t * 7) * 0.5; model.position.y += Math.abs(Math.sin(t * 7)) * 0.16; model.rotation.y += Math.sin(t * 1.7) * 1.2; }
    else if (pose === "stretch") { const up = (1 + Math.sin(t * 5)) / 2; for (const [i, arm] of arms.entries()) arm.rotation.z = (i ? 1 : -1) * (0.2 + up * 2.5); model.position.y += up * 0.18; }
    else if (pose === "chat") { right = Math.max(0, Math.sin(t * 2.6 + v.half)) * 0.9; left = Math.max(0, Math.sin(t * 1.9)) * 0.6; head.rotation.x = Math.sin(t * 3) * 0.08; }
    else head.rotation.y = Math.sin(t * 0.7) * 0.25;
    if (!v.swims) {
    if (v.act?.with === "popcorn") { right = 1; left = Math.sin(t * 2) > 0.3 ? 1.9 : 0.9; }
    if (v.mad) step = Math.sin(v.walked) * 0.8;
    legs[0].rotation.x = sits ? 1.5 : step;
    legs[1].rotation.x = sits ? 1.5 : -step;
    arms[0].rotation.x = left;
    arms[1].rotation.x = right;
    if (sits && !v.goal.seat) model.position.y -= 0.6; // on the floor
    for (const leg of legs) leg.visible = pose !== "sleep";
    if (pose === "sleep") { // on their back, tucked in, with their head on the pillow
      model.rotation.set(Math.PI / 2, 0, 0);
      model.position.y += 0.66 + Math.sin(t * 1.6) * 0.015;
      model.position.z -= 1.1;
    }
    tint(model, bright, v.flash > 0);
    }
    if (!pet) continue;
    pet.position.set(...v.pet.pos);
    if (v.act?.name === "pet") pet.position.y += Math.abs(Math.sin(t * (v.act.pose === "throw" ? 5 : 3))) * (v.act.pose === "throw" ? 0.35 : 0.06);
    pet.rotation.y = v.pet.yaw;
    moveLimbs(pet, v.pet.walked, v.pet.moving, false, v.pet.type.size);
  }
}

let cockpit = null;
function drawCockpit(light) {
  const kind = driving && inside ? driving.kind : null;
  if (cockpit && cockpit.kind !== kind) {
    scene.remove(cockpit.model);
    dispose(cockpit.model);
    cockpit = null;
  }
  if (!kind) return;
  if (!cockpit) {
    cockpit = { kind, model: cockpitModel(kind) };
    // Drawn last and over everything, so flowers and walls don't poke through the dashboard.
    cockpit.model.traverse(part => {
      if (!part.isMesh) return;
      part.renderOrder = 5;
      part.material.transparent = true;
      part.material.depthWrite = true;
    });
    const first = cockpit.model.children[0];
    first.renderOrder = 4;
    first.onBeforeRender = r => r.clearDepth();
    scene.add(cockpit.model);
  }
  cockpit.model.position.copy(camera.position);
  cockpit.model.rotation.y = driving.yaw;
  cockpit.model.userData.wheel.userData.rim.rotation.z = -driving.steer * 1.5;
  tint(cockpit.model, Math.max(light, 0.45), false);
}

const fight = {
  spotted(a) {
    if (Math.hypot(a.pos[0] - player.pos[0], a.pos[2] - player.pos[2]) > 26) return;
    if (!a.type) return say(`You made ${a.name} angry!`);
    say(a.hunts ? `Watch out! The ${a.type.name} has seen you!` : `You made the ${a.type.name} angry!`);
    if (musicOn && a.type.size > 0.6) music?.effect("roar");
  },
  bite(a, harm) { survival.bitten(a, harm); },
};

let boards = [];
function hang(region, w, h, map, x, y, z, back) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
  mesh.position.set(x, y, z + (back ? 0.04 : -0.04));
  if (!back) mesh.rotation.y = Math.PI;
  mesh.userData.region = region;
  boards.push(mesh);
  scene.add(mesh);
}
function unhang(region = null) { // null: all of them
  for (const mesh of boards) if (!region || mesh.userData.region === region) {
    scene.remove(mesh);
    mesh.geometry.dispose();
    if (mesh.material.map !== theater.picture) mesh.material.map.dispose();
    mesh.material.dispose();
  }
  boards = region ? boards.filter(mesh => mesh.userData.region !== region) : [];
}
function hangBoards(region) {
  for (const { x, y, z, text, color, back } of region.signs) {
    const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"), font = "bold 48px system-ui, sans-serif";
    ctx.font = font;
    canvas.width = ctx.measureText(text).width + 40;
    canvas.height = 64;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, 64);
    ctx.fillStyle = "#fff";
    ctx.font = font; // changing the size cleared it
    ctx.textBaseline = "middle";
    ctx.fillText(text, 20, 34);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    hang(region, canvas.width / 64, 1, map, x, y, z, back);
  }
  for (const { x, y, z, w, h } of region.screens) hang(region, w, h, theater.picture, x, y, z);
}
let tidied = 0; // when far away chunks were last put away
let filmed = 0, watching = false; // when the last picture was made, and whether you're close to a screen
function playMovie(now) {
  const away = Math.min(...world.screens.map(s => Math.hypot(s.x - player.pos[0], s.y - player.pos[1], s.z - player.pos[2])));
  watching = away < 9;
  if (now - filmed < 40 || away > 40 && !villagers.list.some(v => v.act?.name === "watch" && Math.hypot(v.pos[0] - player.pos[0], v.pos[1] - player.pos[1], v.pos[2] - player.pos[2]) < 16)) return;
  theater.roll(Math.min(now - filmed, 100) / 1000);
  filmed = now;
}

// What you see in the sky from the Moon: stars, and the Earth.
const space = new THREE.Group();
{
  const spots = [];
  for (let i = 0; i < 500; i++) { const a = Math.random() * Math.PI * 2, up = Math.random() * 0.98 + 0.02, flat = Math.sqrt(1 - up * up); spots.push(Math.cos(a) * flat * 80, up * 80, Math.sin(a) * flat * 80); }
  const stars = new THREE.BufferGeometry();
  stars.setAttribute("position", new THREE.Float32BufferAttribute(spots, 3));
  space.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xffffff, size: 0.5, fog: false })));
  const earth = new THREE.Group(), part = (size, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ color, fog: false })); m.position.set(x, y, z); earth.add(m); };
  part([8, 6, 6], 0x2a6ad8, 0, 0, 0); part([6, 8, 6], 0x2a6ad8, 0, 0, 0); part([6, 6, 8], 0x2a6ad8, 0, 0, 0);
  part([3, 3, 0.4], 0x4fae4a, -1, 1, 4.1); part([2, 2, 0.4], 0x4fae4a, 2, -1.5, 4.1); part([4, 1, 0.4], 0xffffff, 0, 3, 4.1); part([3, 1, 0.4], 0xffffff, 1, -3, 4.1);
  earth.position.set(20, 52, 50);
  earth.lookAt(0, 0, 0);
  space.add(earth);
  space.visible = false;
  scene.add(space);
}
const DAY_SKY = new THREE.Color(SKY), NIGHT_SKY = new THREE.Color(0x101a33), RAID_SKY = new THREE.Color(0x35131d), BOSS_SKY = new THREE.Color(0x3a1658);
let gloom = 0; // the sky goes dark while the boss is here
function drawSky() {
  gloom += ((army.boss ? 1 : 0) - gloom) * 0.03;
  const day = (world.moon ? 0.9 : survival ? survival.daylight : 1) * (1 - gloom * 0.7), light = 0.28 + 0.72 * day; // colours are linear, so 0.28 still looks fairly bright
  scene.background.copy(survival?.raid ? RAID_SKY : NIGHT_SKY).lerp(DAY_SKY, day).lerp(BOSS_SKY, gloom * 0.75);
  if (world.moon) scene.background.set(0x04050c).lerp(BOSS_SKY, gloom * 0.5); // no air, so the sky is black
  space.visible = world.moon;
  space.position.copy(camera.position);
  const inside = world.get(...camera.position.toArray().map(Math.floor)), under = inside === WATER || inside === LAVA;
  if (inside === WATER) scene.background.set(0x2a6ea8).multiplyScalar(0.35 + 0.65 * day);
  if (inside === LAVA) scene.background.set(0xd8531a);
  scene.fog.near = under ? 4 : VIEW * 0.45;
  scene.fog.far = inside === LAVA ? 6 : under ? 42 : VIEW;
  scene.fog.color.copy(scene.background);
  material.color.setRGB(light * (0.8 + 0.2 * day), light * (0.9 + 0.1 * day), light);
  waterMaterial.color.copy(material.color);
  return light;
}

// ---------- Saving ----------
let saveTimer = null;
function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (over) return;
  world.camps = villagers?.camps() ?? [];
  const ok = world.save([...player.pos, player.yaw, player.pitch], survival?.toJSON(), packVehicles(vehicles));
  if (!ok) $("note").textContent = "This browser isn't letting jcraft save, so your world will be lost when you close the page. If you have lots of worlds, there may be no room left.";
  if (current) updateWorld(current.key, { day: survival?.day, lives: mode === "deathcore" ? survival.lives : undefined, won: survival?.won, place: world.moon ? "moon" : undefined, chapter: survival?.story ? survival.story.chapter + 1 : undefined, ...(playing || !$("menu").hidden ? { played: Date.now() } : {}) });
  return ok;
}
function save() { saveTimer ??= setTimeout(saveNow, 1000); }
addEventListener("pagehide", () => { balls?.landAll(); saveNow(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) saveNow(); });

// ---------- Modes ----------
const ABOUT = {
  creative: "Build whatever you like, with unlimited blocks and no enemies.",
  survival: "Gather materials, craft tools and build a shelter. Enemies attack every 5th night, and they can climb and break blocks. Prehistoric animals fight back, so take a sword to their lands. To win, craft a Boss bell and beat Doomzolt!",
  story: "A voice on the radio needs your help. Doomzolt is up on the Moon, building a machine to block out the sun. Follow the missions, invent better and better machines, and build a rocket to stop him! Enemies attack every 5th night.",
  deathcore: `Survival with only ${LIVES} lives. Lose them all and your world is gone: you start again from nothing. Beat Doomzolt, the final boss, to win!`,
};
let current = null; // the world from the list that's loaded, or null when there's only something to look at
// place: "moon" for the Moon of a Story world. progress: what you carry there in the rocket.
function loadWorld(entry, place = entry?.place, progress = null) {
  current = entry;
  mode = entry?.mode ?? "creative";
  balls?.landAll();
  world?.close();
  const moon = mode === "story" && place === "moon";
  world = new World(mode, entry ? entry.key + (moon ? "-moon" : "") : null, moon);
  if (progress) world.progress = progress;
  if (entry) entry.place = moon ? "moon" : undefined;
  Object.assign(player, { vel: [0, 0, 0], yaw: 0, pitch: 0, grounded: false });
  if (world.player) {
    player.pos = world.player.slice(0, 3);
    [player.yaw, player.pitch] = world.player.slice(3);
  }
  if (!world.player || blocked(world, player)) respawn();
  redrawAll();
  unhang();
  vehicles = loadVehicles(world);
  covered.clear();
  flying = false;
  mount = null;
  laid = [];
  driving = null;
  closeCabin();
  lifting = null;
  guards = [];
  redstone = new Redstone(world, redstoneHooks);
  battle = new Battle(world, battleHooks);
  balls = new Balls(world, ballHooks);
  effects.clear();
  pep = reload = 0;
  animals = new Animals(world);
  animals.splash = pos => { effects.puff(pos, 0xc8e8ff, 18, 2.6, 0.1, 0.7); if (Math.hypot(pos[0] - player.pos[0], pos[2] - player.pos[2]) < 16) sound("splash", pos); };
  villagers = new Villagers(world);
  findSigns();
  meetRegions();
  buildWaiting(300);
  person = null;
  if (!world.moon) for (let i = 0; i < 80; i++) animals.arrive(player);
  survival = mode !== "creative" ? new Survival(world, player, { changeBlock, say, hurt, die, shield, got, radio, travel, party, ride: kind => { vehicles.push(carriedVehicle(kind, player.pos)); }, riding: () => !!riding(), win: winGame, ...foeHooks }, guards) : null;
  army = survival ?? new Practice(world, player, { changeBlock, say, hurt, die, got, ...foeHooks }, guards);
  document.body.classList.toggle("survival", !!survival);
  document.body.classList.toggle("story", !!survival?.story);
  $("say").textContent = "";
  $("radio").hidden = true;
  $("world-name").textContent = entry?.name ?? "";
  $("about").textContent = ABOUT[mode];
  $("play").textContent = "Play";
  drawHud();
}

// Story: the rocket flies to the Moon, or home. Everything you carry comes along.
function travel(place) {
  if (!survival?.story || !current) return;
  const entry = current, words = place === "moon" ? "Flying to the Moon..." : "Flying home to Earth...";
  $("flight-text").textContent = words;
  $("flight").classList.add("on");
  sound("rocket", player.pos);
  setTimeout(() => {
    if (current !== entry) return;
    saveNow();
    const progress = JSON.parse(JSON.stringify(survival.toJSON()));
    progress.story.flew = true;
    loadWorld(entry, place, progress);
    $("play").textContent = "Keep playing";
    saveNow();
    setTimeout(() => $("flight").classList.remove("on"), 600);
  }, 1800);
}
// Story: the party when you come home after beating Doomzolt. at: where to build the statue of you.
function party(at) {
  const here = world, [x, y, z] = at, GOLD = ids.named("Gold block"), put = (a, b, c, block) => { if (!world.get(x + a, y + b, z + c) || BLOCKS[world.get(x + a, y + b, z + c)].thin) changeBlock([x + a, y + b, z + c], block); };
  for (const a of [-1, 0, 1]) for (const c of [-1, 0, 1]) put(a, 0, c, ids.named("Polished marble") > 0 ? ids.named("Polished marble") : 3); // a plinth
  for (const [a, b] of [[0, 1], [0, 2], [0, 3], [-1, 3], [1, 3], [0, 4]]) put(a, b, 0, GOLD); // legs, body, arms and head, all of gold
  put(1, 4, 0, ids.named("Diamond block"));   // holding up a star
  sound("cheer", player.pos);
  for (let i = 0; i < 24; i++) setTimeout(() => { if (world === here) { battle.fire("firework", [player.pos[0] + Math.random() * 20 - 10, player.pos[1] + 1, player.pos[2] + Math.random() * 20 - 10], [0, 1, 0]); if (i % 6 === 0) sound("cheer", player.pos); } }, i * 500);
}

function hurt() {
  $("hurt").classList.remove("on");
  void $("hurt").offsetWidth; // restart the flash
  $("hurt").classList.add("on");
}
let over = false; // out of lives in Deathcore: a new world is about to start
function die(cause) {
  survival.lives--;
  const { lives } = survival;
  if (!lives) {
    over = true;
    World.erase(current.key);
    $("dead-title").textContent = "Game over";
    $("cause").textContent = `${cause} That was your last life. You made it to day ${survival.day}. A new world is ready, with ${LIVES} new lives.`;
    return leaveTo("dead");
  }
  $("dead-title").textContent = lives < Infinity ? `You have ${lives} ${lives === 1 ? "life" : "lives"} left` : "You died";
  $("cause").textContent = `${cause} You made it to day ${survival.day}. You keep your tools and buildings, but you lost half of your materials.`;
  survival.revive();
  respawn();
  for (const a of animals.list) if (a.wild || a.mad) animals.calm(a, 20);
  for (const v of villagers.list) villagers.calm(v);
  saveNow(); // so that closing the page doesn't bring a life back
  leaveTo("dead");
}

// ---------- Input ----------
const canvas = renderer.domElement;
const SCREENS = ["worlds", "create", "menu", "craft", "dead", "arcade", "blocks", "cargo", "guide", "sign", "win", "journal"];
let meant = false; // did this click start on a person or animal?
let playing = false, held = null, heldFor = 0, nextScreen = "menu";

function show(screen) {
  for (const id of SCREENS) $(id).hidden = id !== screen;
  if (screen === "menu") $("quit").after($("controls")); // the controls are shown on two screens
}
function leaveTo(screen) {
  playing = false;
  nextScreen = screen;
  if (document.pointerLockElement) document.exitPointerLock();
  else show(screen);
}

async function play() {
  try {
    await canvas.requestPointerLock();
  } catch {
    // Browsers refuse for about a second after Esc.
    const text = "The browser needs a moment before it can capture the mouse. Click again.";
    $("note").textContent = text;
    say(text);
  }
}
if (!canvas.requestPointerLock || matchMedia("(hover: none) and (pointer: coarse)").matches)
  $("worlds-note").textContent = "jcraft needs a keyboard and mouse, so it won't play well on this device.";

for (const button of document.querySelectorAll(".play")) button.addEventListener("click", play);
// Saves, and goes back to the list of worlds.
$("quit").addEventListener("click", () => {
  balls.landAll();
  const ok = saveNow();
  if (!ok && !confirm("This world couldn't be saved. Quit anyway?")) return;
  chooseWorld(ok ? `${current.name} is saved! You can close this page now, or choose a world.` : "");
});

// ---------- Choosing a world ----------
const onTitle = () => !$("worlds").hidden || !$("create").hidden;
function chooseWorld(note = "") {
  $("worlds-note").textContent = note;
  $("help").append($("controls"));
  $("world-list").replaceChildren(...listWorlds().map(entry => {
    const row = document.createElement("li"), enter = document.createElement("button"), remove = document.createElement("button"), name = document.createElement("b"), more = document.createElement("span");
    name.textContent = entry.name;
    more.textContent = [entry.mode[0].toUpperCase() + entry.mode.slice(1), entry.chapter && `chapter ${entry.chapter}`, entry.day && `day ${entry.day}`, entry.won && "👑 beat the boss", entry.lives && `${entry.lives} ${entry.lives === 1 ? "life" : "lives"} left`, whenPlayed(entry.played)].filter(Boolean).join(" · ");
    enter.className = "enter";
    enter.append(name, more);
    enter.addEventListener("click", () => enterWorld(entry));
    remove.className = "delete quiet";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${entry.name}`);
    remove.addEventListener("click", () => {
      if (!confirm(`Delete "${entry.name}"? Everything in it will be gone forever.`)) return;
      if (current?.key === entry.key) loadWorld(null); // or it would be saved again
      removeWorld(entry.key);
      chooseWorld(`${entry.name} is deleted.`);
    });
    row.append(enter, remove);
    return row;
  }));
  show("worlds");
}
function enterWorld(entry) {
  $("worlds-note").textContent = `Opening ${entry.name}...`;
  setTimeout(() => { // so that the words are seen first
    if (current?.key !== entry.key) loadWorld(entry);
    $("note").textContent = "";
    show("menu");
    updateWorld(entry.key, { played: Date.now() });
    play();
  }, 30);
}
$("new-world").addEventListener("click", () => {
  $("create-name").value = "";
  show("create");
  $("create-name").focus();
});
$("create-back").addEventListener("click", () => chooseWorld());
const chosenMode = () => document.querySelector("[name=mode]:checked").value;
const aboutMode = () => { $("create-about").textContent = ABOUT[chosenMode()]; };
for (const radio of document.querySelectorAll("[name=mode]")) radio.addEventListener("change", aboutMode);
aboutMode();
$("create").querySelector("form").addEventListener("submit", e => {
  e.preventDefault();
  const entry = addWorld($("create-name").value, chosenMode());
  chooseWorld();
  enterWorld(entry);
});

document.addEventListener("pointerlockchange", () => {
  playing = document.pointerLockElement === canvas;
  keys.clear();
  held = null;
  aiming = false;
  if (survival) survival.mining = null;
  if (playing) {
    stopArcade();
    show(null);
    nextScreen = "menu";
    $("note").textContent = "";
    $("play").textContent = "Keep playing";
    document.activeElement?.blur();
    if (survival && survival.time === 0) say("Hold left click on a tree to get wood, then press C to craft.");
  } else {
    if (nextScreen === "craft") drawCrafting();
    if (nextScreen === "journal") drawJournal();
    if (nextScreen === "blocks") {
      $("block-find").value = "";
      drawPicker();
    }
    if (nextScreen === "cargo") drawCargo();
    if (nextScreen === "guide") drawGuide();
    if (nextScreen === "arcade") startArcade($("game"));
    show(nextScreen);
    saveNow();
  }
});
addEventListener("blur", () => { keys.clear(); held = null; aiming = false; });

addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!playing) {
    const back = { KeyC: ["craft"], KeyB: ["blocks"], KeyI: ["blocks"], KeyT: ["cargo", "craft", "arcade"], KeyL: ["guide"], KeyJ: ["journal"] }[e.code];
    if (!e.repeat && back?.some(id => !$(id).hidden) && !/INPUT|SELECT/.test(document.activeElement?.tagName)) {
      e.preventDefault();
      play();
    }
    return;
  }
  if (["Space", "KeyW", "KeyA", "KeyS", "KeyD", "KeyX", "ArrowDown"].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  const digit = /^Digit([0-9])$/.exec(e.code);
  if (digit) select((Number(digit[1]) || 10) - 1);
  if (e.repeat) return;
  if (e.code === "KeyG") {
    const v = driving ?? nearbyVehicle();
    if (cabin) leaveCabin();
    else if (inHand()) say("Put it down first, with S. Then press G to go inside.");
    else if (v) enterCabin(v);
    else say("Stand next to a vehicle and press G to go inside.");
  }
  if (e.code === "KeyK" && !cabin) {
    const ball = movingBall();
    if (ball) catchBall(ball);
    else if (target && BLOCKS[target.block]?.shoot) use(target.block);
    else if (lifting) pickUpVehicle();
    else if (inHand()) dropVehicle();
    else if (!driving) say(vehicles.some(v => v.carried) ? "Look at a vehicle to pick it up. The ones you have are in your inventory (B)." : "Look at a vehicle to pick it up.");
  }
  if (e.code === "KeyS" && !driving) {
    held = "place";
    heldFor = 0;
    act(held);
  }
  if (e.code === "Space") tapSpace(e.timeStamp);
  if (e.code === "KeyF") useVehicle();
  if (e.code === "KeyB" || e.code === "KeyI") leaveTo("blocks");
  if (e.code === "KeyL") leaveTo("guide");
  if (e.code === "KeyT") useThing();
  if (e.code === "KeyV" && driving) inside = !inside;
  if (e.code === "KeyV" && mount) outsideView = !outsideView;
  if (e.code === "KeyZ") undoCourt();
  if (e.code === "KeyM") setMusic(true);
  if (e.code === "KeyN") setMusic(false);
  if (survival) {
    if (e.code === "KeyJ" && survival.story) leaveTo("journal");
    if (e.code === "KeyC") {
      crafting = survival.recipes;
      leaveTo("craft");
    }
    if (e.code === "KeyE") survival.eat(bar[selected]);
  } else if (e.code === "KeyR") respawn();
});
addEventListener("keyup", e => {
  keys.delete(e.code);
  if (e.code === "KeyS" && held === "place") held = null;
});
document.addEventListener("mousemove", e => {
  if (!playing) return;
  // Browsers sometimes report one huge false jump while the mouse is captured.
  if (Math.abs(e.movementX) > 300 || Math.abs(e.movementY) > 300) return;
  player.yaw -= e.movementX * 0.0023;
  player.pitch = Math.max(-1.55, Math.min(1.55, player.pitch - e.movementY * 0.0023));
});
document.addEventListener("mousedown", e => {
  if (!playing) return;
  e.preventDefault();
  if (e.button !== 0) return; // only the left button does anything
  held = 0;
  heldFor = 0;
  if (driving) return attack();
  if (mount && mountBite()) return;
  aim();
  meant = !!(beast || person);
  if (ballInHand() && !foe && !(beast?.wild || beast?.mad || person?.person.mad)) {
    aiming = true;
    since = performance.now();
    plan = null;
    held = null;
    return;
  }
  act(held);
  if (WEAPONS[bar[selected]] && !cabin) return attack();
  if (held === 0 && foe) army.strike(foe.enemy);
  else if (held === 0 && beast) survival.strikeBeast(animals, beast);
  else if (held === 0 && survival && person?.distance < 3.4) survival.strikeVillager(villagers, person.person);
});
document.addEventListener("mouseup", e => {
  if (e.button === 0 && aiming) {
    return shootBall();
  }
  if (e.button !== held) return;
  held = null;
  if (survival) survival.mining = null;
});
document.addEventListener("contextmenu", e => e.preventDefault());
let lastWheel = 0;
document.addEventListener("wheel", e => {
  if (!playing || !e.deltaY || e.timeStamp - lastWheel < 60) return; // trackpads send many tiny scrolls
  lastWheel = e.timeStamp;
  select(selected + Math.sign(e.deltaY));
}, { passive: true });

// ---------- Music ----------
let music = null, musicOn = true;
try { musicOn = localStorage.getItem("jcraft-music") !== "off"; } catch { /* on by default */ }
function showMusic() { $("music").textContent = musicOn ? "Music: on (N turns it off)" : "Music: off (M turns it on)"; }
function setMusic(on) {
  musicOn = on;
  showMusic();
  say(`Music ${musicOn ? "on" : "off"}`);
  try { localStorage.setItem("jcraft-music", musicOn ? "on" : "off"); } catch { /* the choice just isn't remembered */ }
}
$("music").addEventListener("click", () => setMusic(!musicOn));
showMusic();
function playMusic() {
  if (!music) {
    if (!playing || !musicOn) return; // browsers only allow sound after a click
    const audio = getAudio();
    audio.resume();
    music = new Music(audio);
  }
  // Quieter in menus, and out of the way of instruments
  const loud = !musicOn || document.hidden || onTitle() ? 0 : tunePlaying() ? 0.08 : playing ? 0.55 : 0.2;
  music.volume.gain.setTargetAtTime(loud, music.context.currentTime, 0.25);
  if (!musicOn) return;
  music.play(army.boss ? "boss" : survival?.raid && survival.beaten < survival.raidSize ? "raid" : watching ? theater.mood : waterAt(EYE) ? "sea" : driving && Math.abs(driving.speed) > 3 ? "drive" : world.landAt(player.pos[0], player.pos[2]) ? "ancient" : survival?.night ? "night" : "day");
}
document.addEventListener("visibilitychange", () => { if (document.hidden) music?.volume.gain.setValueAtTime(0, music.context.currentTime); });

// ---------- Main loop ----------
const STEP = 1 / 120; // small fixed steps, so nobody falls through the floor
let lastPlace = null; // the prehistoric land you were in
let last = performance.now(), spare = 0, sinceSave = 0;
function step() {
  if (driving) drive(STEP); else if (cabin) stepCabin(STEP); else stepPlayer(STEP);
  const near = ({ pos }) => Math.hypot(pos[0] - player.pos[0], pos[2] - player.pos[2]) < VIEW;
  for (const v of vehicles) if (v !== driving && !v.carried) {
    replaceVehicle(world, v, !!survival, STEP);
    if (!v.gone && near(v) && world.loaded(v.pos[0], v.pos[2])) stepVehicle(world, v, null, STEP);
  }
  for (const g of guards) if (near(g)) stepGuard(world, g, army, STEP);
  army.update(STEP, running(), waterAt(eyeUp()) && mount?.move !== "swim" && !(riding() && KINDS[riding().kind].dives), blockAt(0.1) === LAVA);
}
bar.forEach((block, i) => setSlot(i, block));
loadWorld(listWorlds()[0] ?? null); // the one played last is ready, so it opens at once
chooseWorld($("worlds-note").textContent);

renderer.setAnimationLoop(now => {
  const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1);
  last = now;
  if (over) {
    over = false;
    loadWorld(current);
    saveNow();
  }
  if (playing && spinning > 0) {
    player.yaw += Math.min(spinning, 1) * 9 * dt; // slows down at the end
    spinning -= dt;
  }
  if (playing && rocking > 0) {
    player.pitch += (Math.sin(rocking * 4) - Math.sin(Math.max(0, rocking - dt) * 4)) * 0.12;
    rocking -= dt;
  }
  if (playing) {
    // Dying or opening a screen part-way through stops the clock.
    for (spare += dt; spare >= STEP && playing; spare -= STEP) step();
    reload = Math.max(0, reload - dt);
    feelRadiation(dt);
    redstone.step(dt, feet);
    runBlasters(dt);
    layEggs(dt);
    battle.step(Math.min(dt, 0.05));
    stepBeams(dt);
    for (let left = Math.min(dt, 0.05); left > 0.001; left -= 1 / 60) balls.step(Math.min(left, 1 / 60));
    if (held === 0 && playing && (driving || !cabin && WEAPONS[bar[selected]])) {
      attack();
      if (survival && !driving && !WEAPONS[bar[selected]].fires && !foe && !beast && !person && target?.block !== TARGET && !sawing()) survival.mine(target, dt);
      else if (survival) survival.mining = null;
    } else if (held === 0 && survival && playing) {
      if (foe) {
        survival.mining = null;
        survival.strike(foe.enemy);
      } else if (beast || person) {
        survival.mining = null;
        if (beast && (meant || beast.wild || beast.mad)) survival.strikeBeast(animals, beast);
        else if (person?.distance < 3.4 && (meant || person.person.mad)) survival.strikeVillager(villagers, person.person);
      } else survival.mine(cabin && target && !cabin.can(target.cell) ? null : target, dt);
    } else if (held !== null && (heldFor += dt) >= REPEAT) {
      heldFor = 0;
      act(held);
    }
    if (survival && (sinceSave += dt) > 10) {
      sinceSave = 0;
      save();
    }
  }
  const place = world.landAt(player.pos[0], player.pos[2])?.name ?? null;
  if (place !== lastPlace && playing) {
    if (place) say(`You've entered: ${place}`);
    lastPlace = place;
  }
  world.travel(player.pos[0], player.pos[2]);
  meetRegions();
  if (now - tidied > 1500) {
    tidied = now;
    tidyChunks();
  }
  buildWaiting(6);
  aim();
  playMovie(now);
  playMusic();
  const light = drawSky();
  if (playing) {
    animals.update(player, Math.min(dt, 0.05), survival && fight);
    villagers.update(player, !!survival?.night, Math.min(dt, 0.05), survival && fight);
  }
  drawModels(light);
  drawAnimals(light);
  drawVillagers(light);
  drawWords();
  drawCockpit(light);
  drawAim();
  $("dazzle").classList.toggle("on", playing && player.dazzled > 0);
  $("trance").classList.toggle("on", playing && player.trance > 0);
  if (playing) touchdown();
  drawHand(light, dt);
  effects.draw(battle.shots, playing ? dt : 0);
  drawHud();
  renderer.render(scene, camera);
  if (cabin) renderCabin(light);
  drawSelfie(dt);
});

// Handy in the browser console, and used for testing.
window.jcraft = { get balls() { return balls; }, player, step, get world() { return world; }, get survival() { return survival; }, get vehicles() { return vehicles; }, get guards() { return guards; }, get driving() { return driving; }, get waiting() { return waiting.size; }, get music() { return music; }, get target() { return target; }, get foe() { return foe; }, get pet() { return pet; }, theater, MOVIES, get animals() { return animals; }, get villagers() { return villagers; }, get person() { return person; }, get beast() { return beast; }, get carrying() { return inHand(); }, get lifting() { return lifting; }, get chunks() { return chunks.size; }, get cabin() { return cabin; }, get flying() { return flying; }, get army() { return army; }, get battle() { return battle; }, get redstone() { return redstone; }, setSlot, select, changeBlock, WEAPONS, EGGS, KINDS, effects, aim, ids };
