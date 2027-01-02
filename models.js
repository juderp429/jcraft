// 3D models made of boxes: enemies, guardians and vehicles. All of them face -z.

import * as THREE from "./vendor/three.module.min.js";

import { NEW_FOES, panda, cobra, brute, chameleon, twister, boomer, hornet, pentadrake, turtle, eagle, piranha, tickTock, baronBolt, manta, redPanda } from "./foes.js";
import { bossModel } from "./boss.js";
import { SEA_SKY_FOES, DRAGONS } from "./seaskyfoes.js";

const SHADES = [0.75, 0.75, 1, 0.5, 0.88, 0.88];
// x, y, z is the middle of the box, or the middle of its top when `hang` is set, so limbs swing from there.
export function box(w, h, d, color, x, y, z, { glow = false, hang = false, clear = false } = {}) {
  const geometry = new THREE.BoxGeometry(w, h, d);
  if (hang) geometry.translate(0, -h / 2, 0);
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(SHADES.flatMap(s => Array(12).fill(glow ? 1 : s)), 3));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, vertexColors: true }));
  mesh.position.set(x, y, z);
  mesh.userData = { color: new THREE.Color(color), glow, clear };
  return mesh;
}
export function group(parts, extra = {}) {
  const g = new THREE.Group();
  g.add(...parts);
  g.userData = extra;
  return g;
}

const HURT = new THREE.Color(0xff5040), ICE = new THREE.Color(0x8ae4ff);
export function tint(model, light, hurt, frozen = false) {
  model.traverse(part => {
    if (!part.isMesh) return;
    part.material.color.copy(hurt ? HURT : frozen ? ICE : part.userData.color);
    if (!part.userData.glow && !hurt) part.material.color.multiplyScalar(Math.max(light, part.userData.shine ?? 0)); // shine: how bright it stays in the dark
  });
}
export function dispose(model) {
  model.traverse(part => { if (part.isMesh) part.geometry.dispose(); if (part.isMesh || part.isSprite) part.material.dispose(); });
}

// The kinds of enemy.
const ENEMIES = [
  // Spark Zoltblock: a punk lizard, crackling with electricity
  () => {
    const skin = 0x4c3f8f, belly = 0x38c6b4, dark = 0x2a2350, spark = 0xffe23a, spike = 0xd8dce4, hang = { hang: true }, glow = { glow: true };
    const legs = [-0.14, 0.14].map(x => { const leg = box(0.2, 0.66, 0.22, skin, x, 0.68, 0, hang); leg.add(box(0.24, 0.12, 0.34, dark, 0, -0.62, -0.06)); return leg; });
    const arms = [-0.35, 0.35].map(x => { const arm = box(0.15, 0.62, 0.17, skin, x, 1.2, 0, hang); arm.add(box(0.2, 0.09, 0.22, dark, 0, -0.44, 0), box(0.21, 0.05, 0.05, spike, 0, -0.44, -0.12), ...[-0.05, 0.05].map(c => box(0.05, 0.14, 0.05, spark, c, -0.68, 0, glow))); return arm; });
    const bolt = [[0, 1.86, -0.16, 0.2, 0.2], [0, 2, -0.06, 0.34, 0.2], [0, 1.94, 0.12, 0.3, 0.2], [0, 2.08, 0.2, 0.26, 0.16], [0, 1.82, 0.28, 0.34, 0.16], [0, 1.58, 0.32, 0.3, 0.14]].map(([x, y, z, h, d]) => box(0.1, h, d, spark, x, y, z, glow));
    return group([...legs, ...arms, box(0.48, 0.56, 0.3, skin, 0, 0.95, 0), box(0.3, 0.44, 0.02, belly, 0, 0.92, -0.16), ...[0.8, 0.94, 1.08].map(y => box(0.22, 0.04, 0.02, spark, 0, y, -0.175, glow)),
      box(0.52, 0.1, 0.36, dark, 0, 1.23, 0), ...[-0.18, 0, 0.18].map(x => box(0.06, 0.06, 0.1, spike, x, 1.23, -0.22)),
      box(0.44, 0.4, 0.42, skin, 0, 1.5, 0), box(0.34, 0.16, 0.2, skin, 0, 1.4, -0.3), box(0.3, 0.03, 0.02, dark, 0, 1.38, -0.405), ...[-0.1, 0.1].map(x => box(0.04, 0.07, 0.02, 0xffffff, x, 1.35, -0.41)),
      ...[-0.13, 0.13].flatMap(x => [box(0.13, 0.08, 0.02, 0xff4fa0, x, 1.56, -0.215, glow), box(0.15, 0.04, 0.04, dark, x, 1.62, -0.21)]), ...[-0.23, 0.23].map(x => box(0.02, 0.12, 0.12, belly, x, 1.45, -0.05, glow)), ...bolt,
      box(0.18, 0.18, 0.4, skin, 0, 0.72, 0.32), box(0.13, 0.13, 0.34, dark, 0, 0.66, 0.66), box(0.09, 0.2, 0.18, spark, 0, 0.72, 0.88, glow)], { legs, arms });
  },
  // Flame Zoltblock: a haunted suit of armour with a burning head and swords
  () => {
    const plate = 0x2c2f3d, trim = 0xb23a4e, gold = 0xd8a848, fire = 0x34d8ff, hot = 0xd6fbff, ember = 0x7a5cff, hang = { hang: true }, glow = { glow: true };
    const legs = [-0.15, 0.15].map(x => { const leg = box(0.2, 0.72, 0.24, plate, x, 0.72, 0, hang); leg.add(box(0.23, 0.12, 0.26, gold, 0, -0.32, -0.01), box(0.23, 0.14, 0.34, trim, 0, -0.66, -0.04)); return leg; });
    const arms = [-0.4, 0.4].map(x => { const arm = box(0.16, 0.6, 0.18, plate, x, 1.22, 0, hang);
      arm.add(box(0.3, 0.2, 0.34, trim, 0, 0, 0), box(0.32, 0.05, 0.36, gold, 0, -0.1, 0), box(0.06, 0.06, 0.34, gold, 0, -0.62, 0), box(0.09, 0.95, 0.12, fire, 0, -1.1, 0, glow), box(0.05, 0.85, 0.06, hot, 0, -1.08, -0.05, glow), box(0.08, 0.2, 0.08, ember, 0, -1.62, 0.02, glow)); return arm; });
    const flames = [[0, 1.92, 0, 0.36, 0.3, fire], [-0.08, 2.14, 0.04, 0.2, 0.3, ember], [0.1, 2.08, 0.1, 0.16, 0.32, fire], [0, 2.32, 0.1, 0.12, 0.24, hot], [0, 1.86, 0.24, 0.2, 0.3, ember]].map(([x, y, z, w, h, c]) => box(w, h, w, c, x, y, z, glow));
    return group([...legs, ...arms, box(0.54, 0.5, 0.32, plate, 0, 1, 0), box(0.4, 0.3, 0.04, trim, 0, 1.08, -0.17), box(0.12, 0.12, 0.03, fire, 0, 1.1, -0.2, glow), box(0.56, 0.08, 0.34, gold, 0, 0.78, 0), ...[-0.16, 0, 0.16].map(x => box(0.14, 0.22, 0.03, trim, x, 0.66, -0.16)),
      box(0.42, 0.42, 0.42, plate, 0, 1.52, 0), box(0.44, 0.06, 0.44, gold, 0, 1.7, 0), box(0.34, 0.07, 0.02, fire, 0, 1.55, -0.215, glow), ...[-0.08, 0, 0.08].map(x => box(0.03, 0.14, 0.02, gold, x, 1.4, -0.215)), ...flames,
      box(0.42, 0.7, 0.04, trim, 0, 0.92, 0.2)], { legs, arms });
  },
  // Shadowling: the first enemy jcraft ever had
  () => {
    const skin = 0x7d6b96, dark = 0x4a3d5e, hang = { hang: true }, glow = { glow: true };
    const legs = [-0.13, 0.13].map(x => box(0.2, 0.7, 0.22, dark, x, 0.7, 0, hang));
    const arms = [-0.34, 0.34].map(x => box(0.16, 0.65, 0.18, skin, x, 1.2, 0, hang));
    return group([...legs, ...arms, box(0.5, 0.55, 0.28, dark, 0, 0.97, 0), box(0.46, 0.44, 0.44, skin, 0, 1.46, 0),
      ...[-0.11, 0.11].map(x => box(0.1, 0.07, 0.02, 0xffd23e, x, 1.5, -0.23, glow))], { legs, arms });
  },
  ...NEW_FOES,
  ...SEA_SKY_FOES,
  () => panda(),
  () => cobra(),
  () => brute(),
  () => chameleon(),
  () => twister(),
  () => boomer(),
  () => hornet(),
  () => bossModel(),
  () => pentadrake(),
  () => turtle(),
  () => eagle(),
  () => piranha(),
  () => tickTock(),
  () => baronBolt(),
  ...DRAGONS,
  () => manta(),
  () => redPanda(),
];
export const enemyModel = (kind = 0) => ENEMIES[kind]();

// Someone from town. `looks` says what they wear, and userData.hand is where the thing they're holding goes.
// topper: one of TOPPERS. dress, shoes and glasses are colors, trim and dressTrim second colors.
// style: one of HAIRDOS. jacket: its color, worn open over the shirt. apron: for barbers. Heads face -z and are 0.44 wide.
const cap = (c, h = 0.1) => box(0.47, h, 0.45, c, 0, 0.42 + h / 2, 0.01);
const STYLES = {
  mohawk: c => [cap(c, 0.03), box(0.1, 0.32, 0.46, c, 0, 0.58, 0), box(0.1, 0.42, 0.12, c, 0, 0.32, 0.26)],
  afro: c => [box(0.74, 0.34, 0.6, c, 0, 0.56, 0.08), box(0.58, 0.44, 0.66, c, 0, 0.61, 0.09), box(0.7, 0.5, 0.3, c, 0, 0.3, 0.22)],
  ponytail: c => [cap(c, 0.12), box(0.48, 0.28, 0.1, c, 0, 0.3, 0.21), box(0.14, 0.14, 0.12, 0xf070a8, 0, 0.42, 0.3), box(0.16, 0.56, 0.14, c, 0, 0.14, 0.36)],
  "space buns": c => [cap(c, 0.12), box(0.48, 0.28, 0.1, c, 0, 0.3, 0.21), ...[-0.2, 0.2].map(x => box(0.22, 0.22, 0.22, c, x, 0.62, 0.04))],
  spikes: c => [cap(c, 0.1), box(0.48, 0.24, 0.1, c, 0, 0.32, 0.21), ...[[-0.17, -0.14], [0, -0.16], [0.17, -0.14], [-0.17, 0.04], [0, 0.04], [0.17, 0.04], [-0.1, 0.18], [0.1, 0.18]].map(([x, z]) => box(0.09, 0.2, 0.09, c, x, 0.6, z))],
  curls: c => [cap(c, 0.12), ...[-0.24, 0.24].flatMap(x => [0.36, 0.2, 0.04].map((y, i) => box(0.15, 0.15, 0.2, c, x, y, 0.02 + (i % 2) * 0.08))), ...[-0.15, 0, 0.15].flatMap(x => [0.4, 0.22, 0.04].map(y => box(0.15, 0.17, 0.14, c, x, y, 0.24))), ...[-0.13, 0.08].map(x => box(0.18, 0.12, 0.18, c, x, 0.58, -0.08))],
  pigtails: c => [cap(c, 0.12), box(0.48, 0.24, 0.1, c, 0, 0.32, 0.21), ...[-0.3, 0.3].flatMap(x => [box(0.12, 0.1, 0.12, 0xf8d030, x, 0.36, 0.06), box(0.14, 0.42, 0.14, c, x * 1.1, 0.12, 0.06)])],
  beehive: c => [cap(c, 0.14), box(0.48, 0.3, 0.12, c, 0, 0.3, 0.21), box(0.42, 0.2, 0.42, c, 0, 0.64, 0.04), box(0.32, 0.2, 0.32, c, 0, 0.82, 0.05), box(0.18, 0.12, 0.18, c, 0, 0.96, 0.05)],
  "long braid": c => [cap(c, 0.12), box(0.48, 0.26, 0.1, c, 0, 0.31, 0.21), ...[0.24, 0.06, -0.12, -0.3].map((y, i) => box(i % 2 ? 0.12 : 0.17, 0.18, 0.13, c, 0, y, 0.29)), box(0.12, 0.07, 0.1, 0xd03038, 0, -0.43, 0.29)],
  "flat top": c => [box(0.48, 0.26, 0.46, c, 0, 0.54, 0.01), box(0.48, 0.2, 0.08, c, 0, 0.34, 0.2)],
  "super curly bangs": c => [cap(c, 0.14), box(0.48, 0.34, 0.1, c, 0, 0.27, 0.21), ...[-0.17, 0, 0.17].map(x => box(0.15, 0.16, 0.12, c, x, 0.42, -0.24))],
  "shiny bald head": () => [box(0.12, 0.012, 0.1, 0xffffff, -0.1, 0.425, -0.1)],
};
const TOPPERS = {
  "top hat": () => [box(0.7, 0.05, 0.66, 0x24262c, 0, 0.45, 0), box(0.46, 0.4, 0.44, 0x24262c, 0, 0.66, 0), box(0.47, 0.09, 0.45, 0xd03038, 0, 0.52, 0)],
  "cowboy hat": () => [box(0.86, 0.05, 0.66, 0x9a6a3a, 0, 0.45, 0), ...[-0.42, 0.42].map(x => box(0.06, 0.12, 0.56, 0x9a6a3a, x, 0.51, 0)), box(0.46, 0.24, 0.44, 0x9a6a3a, 0, 0.58, 0), box(0.47, 0.06, 0.45, 0x5a3a1c, 0, 0.5, 0)],
  beanie: () => [box(0.5, 0.1, 0.48, 0xf8f6f0, 0, 0.42, 0), box(0.46, 0.18, 0.44, 0xd03038, 0, 0.55, 0), box(0.15, 0.15, 0.15, 0xf8f6f0, 0, 0.7, 0)],
  crown: () => [box(0.48, 0.12, 0.46, 0xf0c030, 0, 0.48, 0), ...[-0.19, 0, 0.19].flatMap(x => [-0.2, 0.2].map(z => box(0.09, 0.14, 0.05, 0xf0c030, x, 0.6, z))), box(0.09, 0.09, 0.03, 0xe03050, 0, 0.49, -0.24)],
  "party hat": () => [box(0.38, 0.14, 0.38, 0xf08ab8, 0, 0.49, 0), box(0.27, 0.15, 0.27, 0xf8d030, 0, 0.63, 0), box(0.16, 0.15, 0.16, 0x7ac8f0, 0, 0.78, 0), box(0.1, 0.1, 0.1, 0xf8f6f0, 0, 0.9, 0)],
  "sun hat": () => [box(0.98, 0.05, 0.94, 0xf0dca0, 0, 0.45, 0), box(0.46, 0.18, 0.44, 0xf0dca0, 0, 0.55, 0), box(0.47, 0.07, 0.45, 0xf08ab8, 0, 0.5, 0)],
  cap: () => [box(0.47, 0.17, 0.45, 0x3a70d0, 0, 0.5, 0), box(0.42, 0.04, 0.24, 0xf8f6f0, 0, 0.44, -0.33)],
  "bunny ears": () => [box(0.48, 0.05, 0.1, 0xf8f6f0, 0, 0.51, 0), ...[-0.13, 0.13].flatMap(x => [box(0.12, 0.42, 0.08, 0xf8f6f0, x, 0.73, 0), box(0.06, 0.32, 0.02, 0xf08ab8, x, 0.72, -0.045)])],
};
export function villagerModel({ shirt, trim, trousers, skin, hair, long, hat, style, jacket, apron, moustache, dress, dressTrim, shoes = 0x2a2420, topper, glasses }) {
  if (dress !== undefined) { shirt = dress; trim = dressTrim; }
  if (topper) style = null; // the hair goes under the hat
  const sleeve = jacket ?? shirt, top = STYLES[style] && !hat ? STYLES[style](hair) : [box(0.48, 0.15, 0.46, hat ?? hair, 0, 0.44, 0.01), box(0.48, long ? 0.5 : 0.26, 0.1, hair, 0, long ? 0.16 : 0.28, 0.2)];
  const over = [...(jacket !== undefined ? [box(0.55, 0.64, 0.12, jacket, 0, 1, 0.12), ...[-0.2, 0.2].map(x => box(0.16, 0.64, 0.34, jacket, x, 1, -0.01)), box(0.4, 0.09, 0.32, jacket, 0, 1.3, 0.03)] : []), ...(apron ? [box(0.42, 0.7, 0.04, 0xf8f6f0, 0, 0.86, -0.16), box(0.2, 0.12, 0.03, 0xd03038, 0, 0.8, -0.19)] : [])];
  if (dress !== undefined) over.push(box(0.6, 0.18, 0.42, dress, 0, 0.66, 0), box(0.7, 0.18, 0.52, dress, 0, 0.5, 0), box(0.8, 0.14, 0.6, dress, 0, 0.36, 0), box(0.81, 0.05, 0.61, dressTrim ?? dress, 0, 0.3, 0));
  if (trim !== undefined) over.push(box(0.51, 0.12, 0.29, trim, 0, dress !== undefined ? 0.8 : 1.05, 0));
  const hang = { hang: true };
  const legs = [-0.12, 0.12].map(x => { const leg = box(0.2, 0.72, 0.22, trousers, x, 0.72, 0, hang); leg.add(box(0.21, 0.12, 0.27, shoes, 0, -0.66, -0.03)); return leg; });
  const arms = [-0.34, 0.34].map(x => { const arm = box(0.15, 0.6, 0.18, sleeve, x, 1.28, 0, hang); arm.add(box(0.14, 0.14, 0.17, skin, 0, -0.62, 0)); return arm; });
  const head = group([box(0.44, 0.42, 0.42, skin, 0, 0.21, 0), ...top, ...(topper ? TOPPERS[topper]?.() ?? [] : []), ...(glasses !== undefined ? [box(0.4, 0.03, 0.03, glasses, 0, 0.29, -0.235), ...[-0.1, 0.1].map(x => box(0.15, 0.11, 0.03, glasses, x, 0.24, -0.24)), ...[-0.23, 0.23].map(x => box(0.02, 0.03, 0.26, glasses, x, 0.28, -0.1))] : []), ...(moustache ? [box(0.26, 0.05, 0.03, hair, 0, 0.15, -0.225)] : []),
    ...[-0.1, 0.1].map(x => box(0.07, 0.09, 0.02, 0x18181c, x, 0.24, -0.22)), box(0.16, 0.04, 0.02, 0x8a3a30, 0, 0.1, -0.22), ...(hat ? [box(0.5, 0.04, 0.2, hat, 0, 0.38, -0.3)] : [])]);
  head.position.y = 1.31;
  const hand = new THREE.Group();
  hand.position.set(0, -0.64, 0);
  arms[1].add(hand);
  return group([...legs, ...arms, box(0.5, 0.6, 0.28, shirt, 0, 1, 0), ...over, head], { legs, arms, head, hand });
}
// The people of the sea: merfolk with a tail, and divers with a mask, an air tank and fins.
function swimmer({ skin, hair, long }, top, lower, extra, face, moving) {
  const arms = [-0.34, 0.34].map(x => { const arm = box(0.15, 0.6, 0.18, extra.sleeve ?? skin, x, 1.28, 0, { hang: true }); arm.add(box(0.14, 0.14, 0.17, skin, 0, -0.62, 0)); return arm; });
  const head = group([box(0.44, 0.42, 0.42, skin, 0, 0.21, 0), box(0.48, 0.15, 0.46, hair, 0, 0.44, 0.01), box(0.48, long ? 0.62 : 0.26, 0.1, hair, 0, long ? 0.1 : 0.28, 0.2), ...face]);
  head.position.y = 1.31;
  const hand = new THREE.Group();
  hand.position.set(0, -0.64, 0);
  arms[1].add(hand);
  return group([...arms, ...top, ...lower, head], { arms, head, hand, legs: [], ...moving });
}
const EYES = [-0.1, 0.1].map(x => [0.07, 0.09, 0.02, 0x18181c, x, 0.24, -0.22]), SMILE = [0.16, 0.04, 0.02, 0x8a3a30, 0, 0.1, -0.22];
export function merModel(looks) {
  const { skin, shirt, tail: scales, fin, crown } = looks, hang = { hang: true };
  const one = box(0.44, 0.36, 0.3, scales, 0, 0.74, 0, hang), two = box(0.32, 0.32, 0.24, scales, 0, -0.33, 0, hang), three = box(0.2, 0.26, 0.18, scales, 0, -0.29, 0, hang);
  one.add(two, box(0.5, 0.08, 0.34, fin, 0, -0.02, 0));
  two.add(three);
  three.add(box(0.3, 0.1, 0.34, fin, -0.17, -0.27, 0.06), box(0.3, 0.1, 0.34, fin, 0.17, -0.27, 0.06));
  const face = [...EYES, SMILE].map(b => box(...b));
  if (crown) face.push(box(0.5, 0.07, 0.48, 0xf0c030, 0, 0.52, 0), ...[-0.18, 0, 0.18].map(x => box(0.08, 0.14, 0.06, 0xf0c030, x, 0.6, -0.2)), box(0.06, 0.06, 0.03, 0xe03a5a, 0, 0.6, -0.24));
  return swimmer(looks, [box(0.48, 0.34, 0.26, skin, 0, 0.88, 0), box(0.5, 0.28, 0.28, shirt, 0, 1.16, 0)], [one], {}, face, { tail: [one, two, three] });
}
export function diverModel(looks) {
  const { shirt } = looks, suit = 0x23272f, hang = { hang: true };
  const legs = [-0.12, 0.12].map(x => { const leg = box(0.2, 0.72, 0.22, suit, x, 0.72, 0, hang); leg.add(box(0.24, 0.05, 0.5, shirt, 0, -0.7, -0.14)); return leg; });
  const face = [...EYES.map(b => box(...b)), box(0.4, 0.05, 0.05, shirt, 0, 0.33, -0.23), box(0.4, 0.05, 0.05, shirt, 0, 0.13, -0.23), ...[-0.19, 0.19].map(x => box(0.04, 0.2, 0.05, shirt, x, 0.23, -0.23)), box(0.46, 0.05, 0.44, suit, 0, 0.24, 0.01), box(0.14, 0.09, 0.09, suit, 0, 0.05, -0.24)];
  return swimmer(looks, [box(0.5, 0.6, 0.28, suit, 0, 1, 0), box(0.52, 0.12, 0.3, shirt, 0, 1.1, 0), box(0.26, 0.56, 0.2, 0xf0b429, 0, 1.02, 0.24), box(0.1, 0.1, 0.1, 0xa8b0b8, 0, 1.35, 0.24)], legs, { sleeve: suit }, face, { legs });
}
const HELD = {
  hanger: () => [box(0.3, 0.03, 0.03, 0x6a4524, -0.05, 0.02, -0.08), box(0.3, 0.34, 0.06, 0xf08ab8, -0.05, -0.16, -0.08)],
  sword: () => [box(0.05, 0.2, 0.05, 0x6a4524, 0, 0.02, 0), box(0.24, 0.05, 0.07, 0xf0c030, 0, 0.13, 0), box(0.09, 0.62, 0.05, 0x7ac8f0, 0, 0.46, 0)],
  bat: () => [box(0.05, 0.26, 0.05, 0x6a4524, 0, 0.06, 0), box(0.09, 0.5, 0.09, 0xc08a48, 0, 0.42, 0)],
  racket: () => [box(0.05, 0.3, 0.05, 0x24262c, 0, 0.06, 0), box(0.3, 0.36, 0.03, 0xd03038, 0, 0.38, 0), box(0.23, 0.29, 0.04, 0xf8f6f0, 0, 0.38, 0)],
  club: () => [box(0.03, 0.75, 0.03, 0xc4cad2, 0, -0.3, 0), box(0.07, 0.08, 0.2, 0x4a5058, 0, -0.66, -0.06)],
  stick: () => [box(0.05, 0.8, 0.05, 0xc08a48, 0, -0.26, 0), box(0.05, 0.08, 0.28, 0x24262c, 0, -0.65, -0.12)],
  scissors: () => [box(0.03, 0.03, 0.26, 0xdfe6ee, -0.03, 0, -0.2), box(0.03, 0.03, 0.26, 0xdfe6ee, 0.03, 0, -0.2), box(0.08, 0.04, 0.08, 0xd03038, -0.05, 0, -0.04), box(0.08, 0.04, 0.08, 0xd03038, 0.05, 0, -0.04)],
  shell: () => [box(0.24, 0.1, 0.2, 0xf8b8c8, 0, -0.05, -0.08), box(0.16, 0.08, 0.12, 0xfde8ec, 0, 0.02, -0.08)],
  spade: () => [box(0.05, 0.6, 0.05, 0x9a7040, 0, -0.2, 0), box(0.2, 0.26, 0.04, 0xa8b0b8, 0, -0.6, 0)],
  camera: () => [box(0.26, 0.18, 0.14, 0x303238, -0.1, 0, -0.08), box(0.1, 0.1, 0.08, 0x8fd0f0, -0.1, 0, -0.18)],
  pan: () => [box(0.34, 0.08, 0.34, 0x303238, 0, -0.05, -0.2), box(0.05, 0.05, 0.3, 0x5a4030, 0, -0.03, 0.05)],
  book: () => [box(0.36, 0.06, 0.28, 0xa83a34, -0.2, -0.06, -0.02), box(0.32, 0.03, 0.24, 0xf4f0e0, -0.2, -0.02, -0.02)],
  bag: () => [box(0.3, 0.34, 0.2, 0xd8b888, 0, -0.22, 0), box(0.1, 0.12, 0.1, 0x5fae4b, 0.05, 0, 0)],
  phone: () => [box(0.09, 0.2, 0.04, 0x202228, 0, 0, 0)],
  can: () => [box(0.24, 0.26, 0.24, 0x4a9a68, 0, -0.12, -0.05), box(0.06, 0.06, 0.26, 0x4a9a68, 0, -0.04, -0.28)],
  popcorn: () => [box(0.2, 0.24, 0.2, 0xd8433b, 0, -0.06, 0), box(0.2, 0.08, 0.2, 0xf8f0c0, 0, 0.1, 0)],
  bowl: () => [box(0.3, 0.1, 0.3, 0x3f7fbf, 0, -0.06, -0.05), box(0.22, 0.04, 0.22, 0x8a5a34, 0, 0, -0.05)],
  brush: () => [box(0.1, 0.06, 0.26, 0xe878a8, 0, -0.06, -0.06), box(0.08, 0.06, 0.18, 0xf4f0e0, 0, -0.11, -0.08)],
  broom: () => [box(0.05, 1.3, 0.05, 0x9a7040, 0, -0.1, 0), box(0.34, 0.26, 0.12, 0xd8b060, 0, -0.85, 0)],
};
export function heldModel(kind) { return group(HELD[kind]()); }

export function guardModel() {
  const stone = 0xb9c0c7, trim = 0x3f7fbf, hang = { hang: true }, glow = { glow: true };
  const legs = [-0.22, 0.22].map(x => box(0.32, 0.9, 0.36, stone, x, 0.9, 0, hang));
  const arms = [-0.58, 0.58].map(x => box(0.28, 1.15, 0.32, stone, x, 1.95, 0, hang));
  return group([...legs, ...arms, box(0.86, 1.05, 0.5, stone, 0, 1.42, 0), box(0.9, 0.18, 0.54, trim, 0, 1.0, 0), box(0.3, 0.4, 0.04, trim, 0, 1.6, -0.27),
    box(0.52, 0.5, 0.5, stone, 0, 2.2, 0), box(0.56, 0.12, 0.54, trim, 0, 2.48, 0),
    ...[-0.12, 0.12].map(x => box(0.11, 0.08, 0.02, 0x7fe3ff, x, 2.22, -0.26, glow))], { legs, arms });
}

export const joined = parts => merged(parts, {});
// Joins many boxes into one shape, so that a town full of vehicles still draws quickly.
function merged(parts, extra) {
  const meshes = ["solid", "glow", "clear"].map(look => {
    const glow = look === "glow", clear = look === "clear";
    const pos = [], color = [], index = [];
    for (const { geometry, position, userData } of parts.filter(p => p.isMesh && !!p.userData.glow === glow && !!p.userData.clear === clear)) {
      const base = pos.length / 3, points = geometry.attributes.position.array, shades = geometry.attributes.color.array, c = userData.color;
      for (let i = 0; i < points.length; i += 3) {
        pos.push(points[i] + position.x, points[i + 1] + position.y, points[i + 2] + position.z);
        color.push(shades[i] * c.r, shades[i] * c.g, shades[i] * c.b);
      }
      for (const i of geometry.index.array) index.push(base + i);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
    geometry.setIndex(index);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: clear, opacity: clear ? 0.35 : 1, depthWrite: !clear }));
    mesh.userData = { color: new THREE.Color(0xffffff), glow };
    return mesh;
  });
  return group([...meshes, ...(extra?.prop ? [extra.prop] : []), ...(extra?.wheel ? [extra.wheel] : []), ...(extra?.turret ? [extra.turret] : []), ...(extra?.legs ?? [])], extra);
}

const GLASS = 0x9fd3e8, BLACK = 0x26282c, LIGHT = 0xfff0b8, RED = 0xff4a3a;
// A steering wheel, tilted towards a driver sitting behind it. Turn it with userData.rim.rotation.z.
export function steeringWheel(x, y, z, size = 0.24, bars = false) {
  const rim = new THREE.Group(), paint = mesh => {
    const n = mesh.geometry.attributes.position.count;
    mesh.geometry.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    mesh.userData = { color: new THREE.Color(0x141416), glow: false };
    return mesh;
  };
  const material = () => new THREE.MeshBasicMaterial({ color: 0x141416, vertexColors: true });
  if (bars) rim.add(box(size * 3.6, 0.05, 0.05, 0x26282c, 0, 0, 0), ...[-1, 1].map(s => box(size, 0.08, 0.08, 0x111113, s * size * 1.5, 0, 0)));
  else rim.add(paint(new THREE.Mesh(new THREE.TorusGeometry(size, size * 0.13, 6, 16), material())), box(size * 2, 0.05, 0.03, 0x55585e, 0, 0, 0), box(0.05, size, 0.03, 0x55585e, 0, -size / 2, 0), box(size * 0.5, size * 0.5, 0.05, 0xc8ccd2, 0, 0, 0.01));
  const wheel = group([rim, box(0.06, 0.06, 0.3, 0x26282c, 0, 0, -0.16)], { rim });
  wheel.position.set(x, y, z);
  wheel.rotation.x = -0.45;
  return wheel;
}
const seat = (x, y, z) => [box(0.5, 0.14, 0.5, 0x3a3430, x, y, z), box(0.5, 0.5, 0.12, 0x3a3430, x, y + 0.28, z + 0.26)];

// What the driver sees from inside: a dashboard, a steering wheel, the bonnet and the window frame. The driver's eyes are at 0, 0, 0.
const COCKPITS = {
  car: [0xd8433b], police: [0x2b3038], racecar: [0x17a2b8, true], motorbike: [0xd8433b, true], bus: [0xf0b429], truck: [0x2f79c4], firetruck: [0xc92a2a], ambulance: [0xf4f4f0],
  tank: [0x5a6a3a], buggy: [0xb8a070, true], rockettruck: [0x4a5a3a], jet: [0x6a7684], bomber: [0x4a5240], gunship: [0x2f3a30], battleship: [0x7a848e], robot: [0x3a4a6a], catapult: [0x8a5c30, true],
  plane: [0xf4f4f0], helicopter: [0x3f9d5a], balloon: [0x9a6a3a, true], boat: [0x9a6a3a, true], submarine: [0xffc53d], cruise: [0xf4f4f0],
};
export function cockpitModel(kind) {
  const [color, open] = COCKPITS[kind], bike = kind === "motorbike", dash = 0x33363c;
  const wheel = steeringWheel(0, -0.36, -0.56, bike ? 0.2 : 0.21, bike);
  const parts = [box(bike ? 0.3 : 1.7, 0.08, 1.1, color, 0, -0.62, -1.5)];
  if (!bike) parts.push(box(1.8, 0.34, 0.3, dash, 0, -0.62, -0.92), ...[-0.32, 0.32].flatMap(x => [box(0.2, 0.16, 0.02, 0xf4f4f0, x, -0.53, -0.765, { glow: true }), box(0.02, 0.1, 0.02, RED, x, -0.51, -0.75, { glow: true })]));
  if (!open) parts.push(...[-0.92, 0.92].map(x => box(0.09, 1.3, 0.09, color, x, -0.1, -0.85)), box(1.9, 0.12, 0.14, color, 0, 0.56, -0.85));
  return merged(parts, { wheel });
}

function wheels(w, front, back, size) {
  return [-w, w].flatMap(x => [front, back].map(z => box(0.22, size, size, BLACK, x, size / 2, z)));
}
function lights(w, y, front, back) {
  return [-w, w].flatMap(x => [box(0.28, 0.16, 0.04, LIGHT, x, y, front, { glow: true }), box(0.28, 0.16, 0.04, RED, x, y, back, { glow: true })]);
}
function carParts(body, roof) {
  return [box(1.7, 0.55, 3.4, body, 0, 0.6, 0), box(1.5, 0.5, 1.7, GLASS, 0, 1.12, 0.2, { clear: true }), box(1.56, 0.1, 1.76, roof, 0, 1.4, 0.2),
    ...[-0.72, 0.72].flatMap(x => [-0.6, 1].map(z => box(0.07, 0.5, 0.07, roof, x, 1.12, z))), ...seat(-0.36, 0.9, 0.3), ...seat(0.36, 0.9, 0.3),
    ...wheels(0.8, -1.05, 1.05, 0.6), ...lights(0.55, 0.68, -1.72, 1.72)];
}
function siren(y, z) {
  return [box(0.5, 0.18, 0.25, 0xff3b30, -0.3, y, z, { glow: true }), box(0.5, 0.18, 0.25, 0x3b82f6, 0.3, y, z, { glow: true })];
}
const VEHICLES = {
  car: () => merged(carParts(0xd8433b, 0xd8433b), { wheel: steeringWheel(-0.36, 1.1, -0.28) }),
  police: () => merged([...carParts(0x2b3038, 0xf4f4f0), box(1.72, 0.4, 1.1, 0xf4f4f0, 0, 0.65, 0.15), ...siren(1.52, 0.2)], { wheel: steeringWheel(-0.36, 1.1, -0.28) }),
  racecar: () => merged([box(1, 0.35, 4, 0x17a2b8, 0, 0.42, 0), box(1.6, 0.3, 1.5, 0x17a2b8, 0, 0.42, 0.4), box(0.5, 0.36, 0.8, BLACK, 0, 0.72, 0.3), box(1.7, 0.08, 0.5, 0xffc53d, 0, 0.3, -1.95),
    box(1.7, 0.08, 0.5, 0xffc53d, 0, 1.05, 1.8), ...[-0.6, 0.6].map(x => box(0.08, 0.5, 0.4, BLACK, x, 0.8, 1.8)), box(0.3, 0.03, 4.02, 0xffc53d, 0, 0.6, 0),
    ...wheels(0.82, -1.3, 1.25, 0.7), ...lights(0.35, 0.45, -2.02, 2.02)], { wheel: steeringWheel(0, 0.86, -0.28, 0.2) }),
  motorbike: () => merged([box(0.3, 0.35, 1.2, 0xd8433b, 0, 0.75, 0), box(0.32, 0.12, 0.7, BLACK, 0, 0.98, 0.3), box(0.08, 0.6, 0.08, 0xaab0b6, 0, 0.9, -0.5),
    box(0.18, 0.7, 0.7, BLACK, 0, 0.35, -0.8), box(0.18, 0.7, 0.7, BLACK, 0, 0.35, 0.8), box(0.2, 0.2, 0.06, LIGHT, 0, 1.05, -0.56, { glow: true }), box(0.2, 0.12, 0.06, RED, 0, 0.85, 0.66, { glow: true })], { wheel: steeringWheel(0, 1.2, -0.45, 0.24, true) }),
  firetruck: () => merged([box(1.9, 0.85, 1.7, 0xc92a2a, 0, 0.87, -2), box(1.86, 0.6, 1.66, GLASS, 0, 1.58, -2, { clear: true }), box(1.9, 0.12, 1.7, 0xc92a2a, 0, 1.9, -2), ...[-0.9, 0.9].map(x => box(0.09, 0.62, 0.09, 0xc92a2a, x, 1.58, -2.8)), ...seat(-0.45, 1.32, -1.6), ...seat(0.45, 1.32, -1.6), box(1.9, 1.4, 3.8, 0xc92a2a, 0, 1.15, 0.8), box(1.92, 0.2, 5.5, 0xf4f4f0, 0, 0.75, -0.05),
    ...[-0.35, 0.35].map(x => box(0.1, 0.12, 4.4, 0xc7ccd1, x, 2.2, 0.6)), ...[-1.2, -0.4, 0.4, 1.2, 2, 2.7].map(z => box(0.8, 0.08, 0.1, 0xc7ccd1, 0, 2.2, z)),
    ...wheels(0.86, -1.9, 1.7, 0.85), ...lights(0.65, 0.95, -2.87, 2.72), ...siren(2.02, -2)], { wheel: steeringWheel(-0.45, 1.56, -2.2) }),
  ambulance: () => merged([box(1.8, 1, 1.3, 0xf4f4f0, 0, 0.95, -1.6), box(1.7, 0.6, 1, GLASS, 0, 1.75, -1.45, { clear: true }), box(1.74, 0.1, 1.04, 0xf4f4f0, 0, 2.08, -1.45), ...[-0.82, 0.82].map(x => box(0.07, 0.62, 0.07, 0xf4f4f0, x, 1.75, -1.92)), ...seat(-0.42, 1.46, -1.28), ...seat(0.42, 1.46, -1.28), box(1.9, 1.75, 2.9, 0xf4f4f0, 0, 1.4, 0.5), box(1.92, 0.22, 2.92, 0xe03131, 0, 0.95, 0.5),
    box(1.94, 0.7, 0.24, 0xe03131, 0, 1.7, 0.5), box(1.94, 0.24, 0.7, 0xe03131, 0, 1.7, 0.5), ...wheels(0.86, -1.45, 1.35, 0.75), ...lights(0.6, 0.85, -2.27, 1.97), ...siren(2.36, -0.6)], { wheel: steeringWheel(-0.42, 1.68, -1.72, 0.2) }),
  balloon: () => merged([box(1.3, 0.7, 1.3, 0x9a6a3a, 0, 0.35, 0), box(1.4, 0.1, 1.4, 0x7b4f28, 0, 0.72, 0), box(0.4, 0.3, 0.4, BLACK, 0, 1.9, 0), box(0.3, 0.3, 0.3, 0xffa94d, 0, 2.2, 0, { glow: true }),
    ...[-0.6, 0.6].flatMap(x => [-0.6, 0.6].map(z => box(0.06, 2.4, 0.06, BLACK, x, 1.9, z))),
    ...[[1.8, 0.6, 3.3, 0xe03131], [3.2, 0.8, 4, 0xffc53d], [4.2, 1.1, 4.95, 0xe03131], [4.6, 1.4, 6.2, 0x2f79c4], [4.2, 0.9, 7.35, 0xe03131], [3.2, 0.6, 8.1, 0xffc53d], [1.8, 0.4, 8.6, 0xe03131]].map(([w, h, y, c]) => box(w, h, w, c, 0, y, 0))]),
  cruise: () => merged([box(4.6, 1.8, 13, 0xf4f4f0, 0, 0.5, 0.5), box(4.62, 0.5, 13.02, 0x1f3f77, 0, -0.1, 0.5), box(3.2, 1.7, 1.4, 0xf4f4f0, 0, 0.55, -6.6), box(1.6, 1.5, 1.2, 0xf4f4f0, 0, 0.65, -7.8),
    ...[0, 1, 2].flatMap(i => [box(4 - i * 0.5, 0.8, 9.5 - i * 1.6, 0xf4f4f0, 0, 2 + i * 1.05, 0.9), box(4.04 - i * 0.5, 0.42, 9.1 - i * 1.6, 0x3b6ea5, 0, 2 + i * 1.05, 0.9), box(4.3 - i * 0.5, 0.12, 9.9 - i * 1.6, 0xdfe3e6, 0, 2.48 + i * 1.05, 0.9)]),
    box(1.4, 0.25, 2.2, 0x35c0e0, 0, 4.7, -0.6), ...[1.4, 3.2].flatMap(z => [box(0.9, 1.5, 0.9, 0xe8590c, 0, 5.3, z), box(0.94, 0.3, 0.94, BLACK, 0, 6, z)]),
    ...[-2, 0, 2, 4].flatMap(z => [-2.36, 2.36].map(x => box(0.2, 0.35, 1, 0xe8590c, x, 1.6, z))),
    ...[-5, -3.5, -2, -0.5, 1, 2.5, 4, 5.5].flatMap(z => [-2.32, 2.32].map(x => box(0.04, 0.22, 0.4, LIGHT, x, 0.75, z, { glow: true })))]),
  submarine: () => {
    const prop = group([box(1.1, 0.18, 0.08, BLACK, 0, 0, 0), box(0.18, 1.1, 0.08, BLACK, 0, 0, 0)]);
    prop.position.set(0, 0.8, 2.75);
    return merged([box(1.5, 1.3, 4.4, 0xffc53d, 0, 0.8, 0), box(1.1, 0.95, 5.2, 0xffc53d, 0, 0.8, 0), box(0.8, 0.7, 1.2, 0xe8a81c, 0, 1.7, -0.1), box(0.1, 0.7, 0.1, BLACK, 0, 2.3, -0.3), box(0.1, 0.1, 0.35, BLACK, 0, 2.6, -0.42),
      box(2.4, 0.1, 0.6, 0xe8a81c, 0, 0.8, 1.9), box(0.1, 1.5, 0.6, 0xe8a81c, 0, 0.9, 2.1), box(0.8, 0.6, 0.1, GLASS, 0, 0.9, -2.6),
      ...[-1.1, 0, 1.1].flatMap(z => [-0.76, 0.76].map(x => box(0.04, 0.4, 0.4, LIGHT, x, 0.95, z, { glow: true })))], { prop, axis: "z" });
  },
  bus: () => merged([box(1.9, 1, 5.6, 0xf0b429, 0, 0.9, 0), box(1.84, 0.75, 5.5, GLASS, 0, 1.75, 0, { clear: true }), ...[-0.9, 0.9].flatMap(x => [-2.7, 2.7].map(z => box(0.1, 0.75, 0.1, 0xf0b429, x, 1.75, z))), ...[-1.2, -0.3, 0.6, 1.5, 2.3].flatMap(z => [...seat(-0.5, 1.42, z), ...seat(0.5, 1.42, z)]), ...seat(-0.5, 1.42, -2), box(1.9, 0.3, 5.6, 0xf0b429, 0, 2.25, 0),
    ...[-1.7, -0.6, 0.5, 1.6].flatMap(z => [-0.93, 0.93].map(x => box(0.06, 0.76, 0.16, 0xf0b429, x, 1.75, z))), ...wheels(0.86, -1.8, 1.8, 0.8), ...lights(0.65, 0.75, -2.82, 2.82)], { wheel: steeringWheel(-0.5, 1.62, -2.42, 0.26) }),
  truck: () => merged([box(1.8, 1.1, 1.6, 0x2f79c4, 0, 1.05, -1.7), box(1.7, 0.6, 1.3, GLASS, 0, 1.85, -1.7, { clear: true }), ...[-0.82, 0.82].flatMap(x => [-2.3, -1.1].map(z => box(0.07, 0.6, 0.07, 0x2f79c4, x, 1.85, z))), ...seat(-0.42, 1.62, -1.4), ...seat(0.42, 1.62, -1.4), box(1.8, 0.12, 1.5, 0x2f79c4, 0, 2.2, -1.7),
    box(1.6, 0.25, 5, BLACK, 0, 0.55, 0), box(1.9, 1.8, 3.2, 0xe8e6df, 0, 1.55, 0.9), ...wheels(0.86, -1.7, 1.6, 0.8), ...lights(0.65, 0.8, -2.52, 2.52)], { wheel: steeringWheel(-0.42, 1.84, -1.98) }),
  plane: () => {
    const prop = group([box(1.7, 0.16, 0.06, BLACK, 0, 0, 0)]);
    prop.position.set(0, 1, -2.45);
    return merged([box(0.9, 0.9, 4.4, 0xf4f4f0, 0, 1, 0), box(0.7, 0.45, 1, GLASS, 0, 1.6, -0.5), box(6.4, 0.12, 1.1, 0xd8433b, 0, 0.95, -0.3),
      box(2.4, 0.1, 0.7, 0xd8433b, 0, 1.2, 1.9), box(0.12, 0.9, 0.7, 0xd8433b, 0, 1.8, 1.9), box(0.3, 0.3, 0.2, BLACK, 0, 1, -2.3),
      box(0.15, 0.5, 0.5, BLACK, -0.6, 0.25, -0.8), box(0.15, 0.5, 0.5, BLACK, 0.6, 0.25, -0.8), box(0.12, 0.6, 0.3, BLACK, 0, 0.3, 1.8), prop], { prop, axis: "z" });
  },
  helicopter: () => {
    const prop = group([box(6, 0.06, 0.24, BLACK, 0, 0, 0), box(0.24, 0.06, 6, BLACK, 0, 0, 0)]);
    prop.position.set(0, 2.3, 0);
    return merged([box(1.6, 1.3, 2.2, 0x3f9d5a, 0, 1.15, 0), box(1.4, 0.8, 0.5, GLASS, 0, 1.3, -1.2), box(0.35, 0.35, 2.6, 0x3f9d5a, 0, 1.4, 2.2),
      box(0.1, 0.9, 0.5, 0x3f9d5a, 0, 1.8, 3.3), box(0.16, 0.5, 0.16, BLACK, 0, 2.05, 0),
      ...[-0.7, 0.7].flatMap(x => [box(0.1, 0.1, 2.6, BLACK, x, 0.05, 0), box(0.08, 0.45, 0.08, BLACK, x, 0.3, -0.6), box(0.08, 0.45, 0.08, BLACK, x, 0.3, 0.6)]), prop], { prop, axis: "y" });
  },
  // War machines. `turret` turns to where you look, and `legs` walk.
  tank: () => {
    const green = 0x5a6a3a, dark = 0x46532c;
    const turret = merged([box(1.3, 0.55, 1.5, green, 0, 0.25, 0.1), box(0.6, 0.16, 0.6, dark, 0.2, 0.6, 0.3), box(0.2, 0.2, 2.2, dark, 0, 0.28, -1.6), box(0.3, 0.3, 0.3, BLACK, 0, 0.28, -2.7), box(0.04, 0.9, 0.04, BLACK, -0.5, 0.9, 0.6)]);
    turret.position.set(0, 1.1, 0);
    return merged([box(1.5, 0.5, 3.4, green, 0, 0.8, 0), box(1.5, 0.3, 0.5, dark, 0, 0.72, -1.75), ...[-0.85, 0.85].flatMap(x => [box(0.42, 0.62, 3.5, BLACK, x, 0.36, 0), box(0.44, 0.12, 3.5, dark, x, 0.76, 0), ...[-1.3, -0.65, 0, 0.65, 1.3].map(z => box(0.46, 0.34, 0.34, 0x7a8068, x, 0.32, z))]), box(0.5, 0.5, 0.02, 0xf4f0e4, 0, 0.9, 1.71), ...lights(0.5, 0.86, -1.72, 1.72)], { turret });
  },
  buggy: () => {
    const turret = merged([box(0.5, 0.2, 0.5, BLACK, 0, 0, 0), box(0.12, 0.12, 1.1, 0x55585e, -0.1, 0.16, -0.5), box(0.12, 0.12, 1.1, 0x55585e, 0.1, 0.16, -0.5)]);
    turret.position.set(0, 1.62, 0.7);
    return merged([box(1.5, 0.35, 3, 0xb8a070, 0, 0.65, 0), box(1.3, 0.2, 0.8, 0x9a845a, 0, 0.9, -1), ...[-0.7, 0.7].flatMap(x => [-0.35, 0.7].map(z => box(0.08, 0.75, 0.08, BLACK, x, 1.15, z))), box(1.5, 0.08, 1.2, BLACK, 0, 1.53, 0.2), ...seat(-0.36, 0.9, 0.2), ...seat(0.36, 0.9, 0.2), ...wheels(0.85, -1.05, 1.05, 0.75), ...lights(0.5, 0.7, -1.52, 1.52)], { wheel: steeringWheel(-0.36, 1.1, -0.36), turret });
  },
  rockettruck: () => {
    const turret = merged([box(1.5, 0.2, 2, 0x3a4630, 0, 0, 0), ...[-0.48, 0, 0.48].flatMap(x => [0.3, 0.74].flatMap(y => [box(0.4, 0.38, 2.2, 0x5a6a48, x, y, -0.1), box(0.26, 0.24, 0.1, 0xd8382c, x, y, -1.2)]))]);
    turret.position.set(0, 1.35, 1);
    return merged([box(1.8, 1.1, 1.5, 0x4a5a3a, 0, 1.05, -1.9), box(1.7, 0.55, 1.2, GLASS, 0, 1.85, -1.9, { clear: true }), box(1.8, 0.1, 1.4, 0x4a5a3a, 0, 2.15, -1.9), ...seat(-0.42, 1.62, -1.7), box(1.6, 0.5, 5.4, 0x3a4630, 0, 0.75, 0), ...[-1.8, 0.6, 1.7].flatMap(z => [-0.86, 0.86].map(x => box(0.24, 0.8, 0.8, BLACK, x, 0.4, z))), ...lights(0.65, 0.85, -2.72, 2.72)], { wheel: steeringWheel(-0.42, 1.84, -2.2), turret });
  },
  jet: () => merged([box(0.8, 0.7, 4.6, 0x6a7684, 0, 1, 0.1), box(0.5, 0.45, 1, 0x6a7684, 0, 1, -2.6), box(0.2, 0.2, 0.6, BLACK, 0, 1, -3.3), box(0.55, 0.4, 1.3, 0x35506a, 0, 1.5, -1), box(4.6, 0.1, 1.3, 0x56616e, 0, 0.95, 0.8), box(2.8, 0.1, 0.9, 0x6a7684, 0, 0.96, -0.1), box(2.2, 0.1, 0.7, 0x56616e, 0, 1, 2.3),
    ...[-0.35, 0.35].map(x => box(0.09, 0.9, 0.8, 0x56616e, x, 1.7, 2.1)), ...[-0.2, 0.2].map(x => box(0.32, 0.32, 0.12, 0xffa040, x, 1, 2.46, { glow: true })), ...[-1.7, 1.7].flatMap(x => [box(0.2, 0.2, 1.3, 0xdfe4e8, x, 0.8, 0.5), box(0.14, 0.14, 0.2, RED, x, 0.8, -0.24)]), ...[[-0.5, 0.6], [0.5, 0.6], [0, -1.8]].map(([x, z]) => box(0.14, 0.7, 0.4, BLACK, x, 0.33, z))]),
  bomber: () => {
    return merged([...[-2.2, 2.2].map(x => box(1.5, 0.14, 0.06, BLACK, x, 1.25, -1.35)), box(1.2, 1.1, 5.6, 0x4a5240, 0, 1.25, 0), box(1, 0.7, 0.8, GLASS, 0, 1.45, -3), box(8, 0.16, 1.5, 0x565f4a, 0, 1.3, -0.3), ...[-2.2, 2.2].map(x => box(0.6, 0.6, 1.8, 0x3a4032, x, 1.25, -0.4)), box(3, 0.12, 0.9, 0x565f4a, 0, 1.6, 2.4), box(0.14, 1.2, 0.9, 0x565f4a, 0, 2.2, 2.4), box(0.6, 0.2, 1.8, BLACK, 0, 0.66, 0.2), ...[-1, 1].map(x => box(0.2, 0.7, 0.6, BLACK, x, 0.35, -0.4)), box(0.16, 0.5, 0.36, BLACK, 0, 0.4, 2.4)], {});
  },
  gunship: () => {
    const prop = group([box(6.4, 0.06, 0.26, BLACK, 0, 0, 0), box(0.26, 0.06, 6.4, BLACK, 0, 0, 0)]);
    prop.position.set(0, 2.5, 0);
    return merged([box(1.2, 1.3, 2.6, 0x3e4a3e, 0, 1.25, 0), box(0.9, 0.6, 0.8, 0x35506a, 0, 1.6, -1.5), box(0.9, 0.5, 0.8, 0x3e4a3e, 0, 1.05, -1.6), box(0.3, 0.4, 3, 0x3e4a3e, 0, 1.5, 2.6), box(0.1, 1, 0.6, 0x2f3a30, 0, 2, 4), box(2.8, 0.12, 0.7, 0x2f3a30, 0, 1.3, 0.1), ...[-1.2, 1.2].map(x => box(0.45, 0.45, 1, BLACK, x, 1.05, 0.1)), box(0.12, 0.12, 0.9, BLACK, 0, 0.7, -1.9), box(0.2, 0.5, 0.2, BLACK, 0, 2.15, 0), ...[-0.7, 0.7].flatMap(x => [box(0.12, 0.6, 0.12, BLACK, x, 0.4, 0), box(0.16, 0.3, 0.4, BLACK, x, 0.15, 0)]), prop], { prop, axis: "y" });
  },
  battleship: () => {
    const turret = merged([box(1.9, 0.7, 1.9, 0x6a747e, 0, 0.3, 0), ...[-0.5, 0, 0.5].map(x => box(0.2, 0.2, 2.2, 0x4a525a, x, 0.4, -1.9))]);
    turret.position.set(0, 1.5, -3.6);
    return merged([box(3.8, 1.7, 12, 0x7a848e, 0, 0.5, 0.5), box(3.82, 0.4, 12.02, 0xa03028, 0, -0.2, 0.5), box(2.6, 1.6, 1.4, 0x7a848e, 0, 0.55, -6.1), box(1.2, 1.4, 1.2, 0x7a848e, 0, 0.65, -7.2), box(2.6, 1.4, 4, 0x8a949e, 0, 2, 1), box(1.9, 1, 2, 0x8a949e, 0, 3.2, 0.4), box(1.92, 0.3, 1.6, 0x35506a, 0, 3.35, 0), box(0.8, 1.4, 0.8, 0x4a525a, 0, 3.3, 2.4), box(0.12, 2.4, 0.12, BLACK, 0, 4.8, 0.5), box(1.4, 0.1, 0.1, BLACK, 0, 5.4, 0.5), box(1.6, 0.6, 1.6, 0x6a747e, 0, 1.65, 4.7), ...[-0.35, 0.35].map(x => box(0.18, 0.18, 1.8, 0x4a525a, x, 1.75, 6)), ...[-1.92, 1.92].flatMap(x => [-3, -1, 1, 3].map(z => box(0.04, 0.24, 0.24, LIGHT, x, 0.8, z, { glow: true })))], { turret });
  },
  robot: () => {
    const blue = 0x3a5a9a, steel = 0x9aa4ae;
    const legs = [-0.5, 0.5].map(x => { const leg = merged([box(0.42, 0.9, 0.46, steel, 0, -0.45, 0), box(0.5, 0.7, 0.56, blue, 0, -1.15, 0), box(0.6, 0.24, 0.9, BLACK, 0, -1.52, -0.1)]); leg.position.set(x, 1.64, 0); return leg; });
    const turret = merged([box(1.5, 1.2, 1, blue, 0, 0.6, 0), box(0.5, 0.4, 0.04, 0x4cf0ff, 0, 0.7, -0.52, { glow: true }), box(0.7, 0.55, 0.65, steel, 0, 1.5, 0), box(0.56, 0.14, 0.04, 0xffd040, 0, 1.52, -0.34, { glow: true }), ...[-1, 1].flatMap(s => [box(0.5, 0.5, 0.7, steel, s * 1.02, 1, 0), box(0.36, 0.4, 1.4, blue, s * 1.02, 0.5, -0.5), box(0.24, 0.24, 0.4, BLACK, s * 1.02, 0.5, -1.35), box(0.12, 0.5, 0.12, BLACK, s * 0.26, 1.9, 0.1)])]);
    turret.position.set(0, 1.74, 0);
    return merged([box(1.1, 0.3, 0.7, BLACK, 0, 1.66, 0)], { turret, legs });
  },
  catapult: () => {
    const wood = 0x8a5c30, dark = 0x6a4420;
    return merged([...[-0.7, 0.7].flatMap(x => [box(0.2, 0.25, 3.2, wood, x, 0.6, 0), box(0.16, 1.3, 0.16, dark, x, 1.3, 0.2)]), box(1.5, 0.16, 0.16, dark, 0, 1.9, 0.2), ...[-1.3, 1.3].map(z => box(1.5, 0.2, 0.2, wood, 0, 0.6, z)), box(0.16, 0.16, 2, wood, 0, 1.3, 0.9), box(0.6, 0.16, 0.6, dark, 0, 1.25, 1.8), box(0.4, 0.36, 0.4, 0x8f949a, 0, 1.5, 1.8), ...seat(0, 0.85, -0.9), ...wheels(0.86, -1.1, 1.1, 0.8)]);
  },
  boat: () => merged([box(1.6, 0.2, 3.2, 0x9a6a3a, 0, 0.1, 0.1), ...[-0.8, 0.8].map(x => box(0.14, 0.6, 3.2, 0x7b4f28, x, 0.35, 0.1)),
    box(1.6, 0.6, 0.14, 0x7b4f28, 0, 0.35, 1.7), box(1.2, 0.6, 0.5, 0x7b4f28, 0, 0.35, -1.7), box(0.7, 0.55, 0.4, 0x7b4f28, 0, 0.4, -2.1), box(1.4, 0.1, 0.4, 0xc49a62, 0, 0.45, 0.6), box(0.3, 0.5, 0.2, 0x7b4f28, 0, 0.45, -0.75)], { wheel: steeringWheel(0, 0.82, -0.6) }),
};
export const vehicleModel = kind => VEHICLES[kind]();
