import * as THREE from "./vendor/three.module.min.js";
import { W, H, D, BLOCKS, World } from "./world.js";
import { TILE, PAD, CELL, TILES, drawSheet, tileImage } from "./textures.js";

const $ = id => document.getElementById(id);
const CHUNK = 16;              // the world is drawn in 16x16 columns
const REACH = 6;               // how far away blocks can be touched
const WALK = 4.6, RUN = 7.5, JUMP = 8.6, GRAVITY = 26, MAX_FALL = 40;
const HALF = 0.3, TALL = 1.8, EYE = 1.62; // player body size
const REPEAT = 0.22;           // seconds between actions while a button is held
const SKY = 0x8fc7ea;

// ---------- Graphics ----------
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
} catch (err) {
  $("note").textContent = "Your browser couldn't start 3D graphics. Try turning on hardware acceleration, or use another browser.";
  $("play").hidden = $("reset").hidden = true;
  throw err;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 30, 70);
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

const outline = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)),
  new THREE.LineBasicMaterial({ color: 0x111111 }),
);
outline.visible = false;
scene.add(outline);

// ---------- Turning blocks into triangles ----------
const world = new World();
const LEAF = BLOCKS.findIndex(b => b?.name === "Leaves");
const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]];
const FACE_LIGHT = [[0.72, 0.72], [0.5, 1], [0.84, 0.84]]; // [negative, positive] side of x, y, z
const CORNER_LIGHT = [0.5, 0.68, 0.84, 1];                 // darker where blocks meet

function buildGeometry(cx, cz) {
  const pos = [], uv = [], color = [], index = [];
  const p = [0, 0, 0], q = [0, 0, 0];
  const filled = (axisU, axisV, du, dv) => {
    const n = [q[0], q[1], q[2]];
    n[axisU] += du;
    n[axisV] += dv;
    return world.get(...n) ? 1 : 0;
  };

  for (let y = 0; y < H; y++)
    for (let z = cz * CHUNK; z < (cz + 1) * CHUNK; z++)
      for (let x = cx * CHUNK; x < (cx + 1) * CHUNK; x++) {
        const block = world.get(x, y, z);
        if (!block) continue;
        p[0] = x; p[1] = y; p[2] = z;
        for (let axis = 0; axis < 3; axis++) for (let side = 0; side < 2; side++) {
          q[0] = x; q[1] = y; q[2] = z;
          q[axis] += side ? 1 : -1;
          // Skip faces that can never be seen.
          if (q[1] < 0 || q[0] < 0 || q[2] < 0 || q[0] >= W || q[2] >= D) continue;
          const other = world.get(...q);
          if (other && (other !== LEAF || block === LEAF)) continue;

          const tile = BLOCKS[block].tiles[axis === 1 ? (side ? 0 : 2) : 1];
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
            const light = FACE_LIGHT[axis][side] * CORNER_LIGHT[open];
            shade.push(light);
            color.push(light, light, light);
          }
          // Split along the brighter diagonal so corner shadows look smooth.
          if (shade[0] + shade[2] >= shade[1] + shade[3]) index.push(base, base + 1, base + 2, base, base + 2, base + 3);
          else index.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
        }
      }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}

const chunks = new Map();
function buildChunk(cx, cz) {
  if (cx < 0 || cz < 0 || cx >= W / CHUNK || cz >= D / CHUNK) return;
  const key = `${cx},${cz}`, geometry = buildGeometry(cx, cz);
  let mesh = chunks.get(key);
  if (mesh) {
    mesh.geometry.dispose();
    mesh.geometry = geometry;
  } else {
    mesh = new THREE.Mesh(geometry, material);
    chunks.set(key, mesh);
    scene.add(mesh);
  }
}
for (let cx = 0; cx < W / CHUNK; cx++) for (let cz = 0; cz < D / CHUNK; cz++) buildChunk(cx, cz);

function changeBlock([x, y, z], block) {
  world.set(x, y, z, block);
  // Neighbouring columns share faces and corner shadows at their borders.
  const columns = new Set();
  for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1])
    columns.add(`${Math.floor((x + dx) / CHUNK)},${Math.floor((z + dz) / CHUNK)}`);
  for (const key of columns) buildChunk(...key.split(",").map(Number));
  save();
}

// ---------- Player ----------
const player = { pos: [0, 0, 0], vel: [0, 0, 0], yaw: 0, pitch: 0, grounded: false };

function blocked(pos) {
  for (let x = Math.floor(pos[0] - HALF); x <= Math.floor(pos[0] + HALF); x++)
    for (let y = Math.floor(pos[1]); y <= Math.floor(pos[1] + TALL); y++)
      for (let z = Math.floor(pos[2] - HALF); z <= Math.floor(pos[2] + HALF); z++)
        if (world.solid(x, y, z)) return true;
  return false;
}

function respawn() {
  const x = W / 2, z = D / 2;
  player.pos = [x + 0.5, world.surface(x, z) + 0.01, z + 0.5];
  player.vel = [0, 0, 0];
}

if (world.player) {
  player.pos = world.player.slice(0, 3);
  [player.yaw, player.pitch] = world.player.slice(3);
}
if (!world.player || blocked(player.pos)) respawn();

function moveAxis(axis, amount) {
  const { pos, vel } = player;
  pos[axis] += amount;
  if (!blocked(pos)) return;
  const low = axis === 1 ? 0 : HALF, high = axis === 1 ? TALL : HALF, gap = 0.001;
  // Rest against the block that was hit.
  if (amount > 0) pos[axis] = Math.floor(pos[axis] + high) - high - gap;
  else pos[axis] = Math.floor(pos[axis] - low) + 1 + low + gap;
  if (axis === 1 && amount < 0) player.grounded = true;
  vel[axis] = 0;
}

const keys = new Set();
function stepPlayer(dt) {
  const { vel } = player;
  const forward = keys.has("KeyW") - keys.has("KeyS"), right = keys.has("KeyD") - keys.has("KeyA");
  const speed = (keys.has("ShiftLeft") || keys.has("ShiftRight") ? RUN : WALK) / (Math.hypot(forward, right) || 1);
  const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
  const ease = 1 - Math.exp(-dt * (player.grounded ? 14 : 5));
  vel[0] += ((right * cos - forward * sin) * speed - vel[0]) * ease;
  vel[2] += ((-right * sin - forward * cos) * speed - vel[2]) * ease;
  if (keys.has("Space") && player.grounded) vel[1] = JUMP;
  vel[1] = Math.max(vel[1] - GRAVITY * dt, -MAX_FALL);
  player.grounded = false;
  moveAxis(1, vel[1] * dt);
  moveAxis(0, vel[0] * dt);
  moveAxis(2, vel[2] * dt);
}

// ---------- Breaking and placing ----------
let target = null;
const look = new THREE.Vector3();
function aim() {
  camera.position.set(player.pos[0], player.pos[1] + EYE, player.pos[2]);
  camera.rotation.set(player.pitch, player.yaw, 0);
  camera.getWorldDirection(look);
  target = world.raycast(camera.position.toArray(), look.toArray(), REACH);
  outline.visible = !!target;
  if (target) outline.position.set(...target.cell.map(c => c + 0.5));
}

function act(button) {
  aim();
  if (!target) return;
  if (button === 0) {
    if (!BLOCKS[target.block].unbreakable) changeBlock(target.cell, 0);
  } else if (button === 2) {
    const cell = target.cell.map((c, i) => c + target.normal[i]);
    if (!world.inside(...cell) || world.get(...cell)) return;
    const [x, y, z] = player.pos;
    const inPlayer = cell[0] < x + HALF && cell[0] + 1 > x - HALF && cell[1] < y + TALL && cell[1] + 1 > y
      && cell[2] < z + HALF && cell[2] + 1 > z - HALF;
    if (!inPlayer) changeBlock(cell, selected + 1);
  }
  aim();
}

// ---------- Hotbar ----------
const SLOTS = 8; // blocks 1 to 8; bedrock can't be placed
let selected = 0;
for (let i = 0; i < SLOTS; i++) {
  const slot = document.createElement("div"), img = document.createElement("img"), num = document.createElement("span");
  slot.className = "slot";
  img.src = tileImage(sheet, BLOCKS[i + 1].tiles[1]);
  img.alt = BLOCKS[i + 1].name;
  num.textContent = i + 1;
  slot.append(img, num);
  $("hotbar").append(slot);
}
function select(i) {
  selected = (i + SLOTS) % SLOTS;
  [...$("hotbar").children].forEach((slot, n) => slot.classList.toggle("on", n === selected));
  $("name").textContent = BLOCKS[selected + 1].name;
}
select(0);

// ---------- Saving ----------
let erased = false;
function saveNow() {
  clearTimeout(save.timer);
  save.timer = null;
  if (erased) return;
  const ok = world.save([...player.pos, player.yaw, player.pitch]);
  if (!ok) $("note").textContent = "This browser isn't letting jcraft save, so your world will be lost when you close the page.";
}
function save() { save.timer ??= setTimeout(saveNow, 1000); }
addEventListener("pagehide", saveNow);
document.addEventListener("visibilitychange", () => { if (document.hidden) saveNow(); });

// ---------- Input ----------
const canvas = renderer.domElement;
let playing = false, held = null, heldFor = 0;

async function play() {
  try {
    await canvas.requestPointerLock();
  } catch {
    // Browsers refuse for about a second after Esc.
    $("note").textContent = "The browser needs a moment before it can capture the mouse. Click again.";
  }
}
if (!canvas.requestPointerLock || matchMedia("(hover: none) and (pointer: coarse)").matches)
  $("note").textContent = "jcraft needs a keyboard and mouse, so it won't play well on this device.";

$("play").addEventListener("click", play);
$("reset").addEventListener("click", () => {
  if (!confirm("Start a new world? Everything you built in this one will be deleted.")) return;
  erased = true;
  World.erase();
  location.reload();
});

document.addEventListener("pointerlockchange", () => {
  playing = document.pointerLockElement === canvas;
  $("menu").hidden = playing;
  keys.clear();
  held = null;
  if (playing) {
    $("note").textContent = "";
    $("play").textContent = "Keep playing";
    $("play").blur();
  } else saveNow();
});
addEventListener("blur", () => { keys.clear(); held = null; });

addEventListener("keydown", e => {
  if (!playing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (["Space", "KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  const digit = /^Digit([1-8])$/.exec(e.code);
  if (digit) select(digit[1] - 1);
  if (e.code === "KeyR" && !e.repeat) respawn();
});
addEventListener("keyup", e => keys.delete(e.code));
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
  held = e.button;
  heldFor = 0;
  act(held);
});
document.addEventListener("mouseup", e => { if (e.button === held) held = null; });
document.addEventListener("contextmenu", e => e.preventDefault());
let lastWheel = 0;
document.addEventListener("wheel", e => {
  if (!playing || !e.deltaY || e.timeStamp - lastWheel < 60) return; // trackpads send many tiny scrolls
  lastWheel = e.timeStamp;
  select(selected + Math.sign(e.deltaY));
}, { passive: true });

// ---------- Main loop ----------
const STEP = 1 / 120; // small fixed steps, so nobody falls through the floor
let last = performance.now(), spare = 0;
renderer.setAnimationLoop(now => {
  const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1);
  last = now;
  if (playing) {
    for (spare += dt; spare >= STEP; spare -= STEP) stepPlayer(STEP);
    if (held !== null && (heldFor += dt) >= REPEAT) {
      heldFor = 0;
      act(held);
    }
  }
  aim();
  renderer.render(scene, camera);
});

// Handy in the browser console, and used for testing.
window.jcraft = { world, player, get target() { return target; } };
