// 3D models of the enemies that live only under water (razorjaw, kraken, jelly, puffer) and the ones that fly (bat, dragon, cloud).
// All face -z. See foes.js for how animate works.

import * as THREE from "./vendor/three.module.min.js";
import { box as B, group } from "./models.js";

const lit = (...a) => B(...a, { glow: true }), both = make => [-1, 1].flatMap(make);
const tilt = (part, x = 0, y = 0, z = 0) => { part.rotation.set(x, y, z); return part; };
// Parts that turn together around the point x, y, z.
function joint(x, y, z, parts) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  for (const part of parts) { part.position.x -= x; part.position.y -= y; part.position.z -= z; g.add(part); }
  return g;
}

function razorjaw() {
  const hide = 0x3a4656, belly = 0xb8c4cc, plate = 0x8a94a0, red = 0xff3020;
  const jaw = joint(0, 0.36, -0.55, [B(0.5, 0.12, 0.62, belly, 0, 0.24, -0.86), ...[-0.18, -0.06, 0.06, 0.18].map(x => B(0.07, 0.13, 0.05, 0xffffff, x, 0.35, -1.13)), ...both(i => [B(0.05, 0.12, 0.3, 0xffffff, i * 0.22, 0.34, -0.9)])]);
  const back = joint(0, 0.5, 0.55, [B(0.5, 0.46, 0.5, hide, 0, 0.5, 0.78), B(0.3, 0.3, 0.45, hide, 0, 0.52, 1.2), B(0.36, 0.1, 0.4, plate, 0, 0.76, 0.75)]);
  const tail = joint(0, 0.52, 0.85, [tilt(B(0.09, 0.7, 0.26, hide, 0, 0.84, 1.1), -0.5), tilt(B(0.09, 0.42, 0.22, hide, 0, 0.3, 1.05), 0.5)]);
  tail.position.set(0, 0.02, 0.8);
  back.add(tail);
  const fins = both(i => [joint(i * 0.36, 0.38, -0.1, [tilt(B(0.62, 0.08, 0.32, hide, i * 0.62, 0.3, 0.02), 0, i * -0.35, i * -0.3)])]);
  return group([back, jaw, ...fins, B(0.74, 0.6, 1.1, hide, 0, 0.55, 0), B(0.6, 0.12, 1.1, belly, 0, 0.22, 0), B(0.6, 0.36, 0.7, hide, 0, 0.62, -0.8), B(0.5, 0.05, 0.6, 0x601018, 0, 0.42, -0.82),
    ...[-0.18, -0.06, 0.06, 0.18].map(x => B(0.07, 0.14, 0.05, 0xffffff, x, 0.39, -1.12)), tilt(B(0.1, 0.6, 0.4, hide, 0, 1, 0.12), -0.4), tilt(B(0.13, 0.3, 0.12, plate, 0, 1.02, -0.06), -0.4),
    ...[-0.4, -0.05, 0.36].map(z => B(0.8, 0.12, 0.24, plate, 0, 0.82, z)), B(0.44, 0.1, 0.5, plate, 0, 0.84, -0.78), ...both(i => [lit(0.04, 0.1, 0.14, red, i * 0.31, 0.68, -0.86), ...[0, 1, 2].map(k => lit(0.03, 0.22, 0.04, red, i * 0.38, 0.52, -0.42 + k * 0.12))])],
  { animate(e, t) {
    const fast = e.dash > 0 ? 16 : 6;
    back.rotation.y = Math.sin(t * fast) * 0.22;
    tail.rotation.y = Math.sin(t * fast - 0.9) * 0.4;
    jaw.rotation.x = e.dash > 0 || e.throwing > 0 ? -0.55 : -0.08 - Math.max(0, Math.sin(t * 2)) * 0.1;
    fins.forEach((fin, i) => { fin.rotation.z = Math.sin(t * 3 + i) * 0.12; });
  } });
}

function kraken() {
  const skin = 0x7a2a5a, light = 0xb04a80, glow = 0xffb030, all = new THREE.Group();
  const arms = Array.from({ length: 8 }, (_, i) => {
    const a = (i + 0.5) / 8 * Math.PI * 2, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3;
    const tip = joint(x * 1.2, -0.05, z * 1.2, [B(0.12, 0.42, 0.12, light, x * 1.2, -0.26, z * 1.2), lit(0.1, 0.1, 0.1, glow, x * 1.2, -0.5, z * 1.2)]);
    const arm = joint(x, 0.45, z, [B(0.17, 0.5, 0.17, i % 2 ? skin : 0x642048, x, 0.22, z), tip]);
    return { arm, tip, a };
  });
  const head = joint(0, 0.5, 0, [B(0.8, 0.5, 0.74, skin, 0, 0.66, 0), B(0.7, 0.45, 0.64, skin, 0, 1.1, 0.03), B(0.5, 0.34, 0.46, light, 0, 1.44, 0.06), B(0.24, 0.22, 0.24, light, 0, 1.68, 0.1), ...both(i => [tilt(B(0.4, 0.4, 0.08, light, i * 0.46, 1.32, 0.1), 0, 0, i * 0.7), B(0.24, 0.24, 0.05, 0xfff4d0, i * 0.2, 0.74, -0.38), lit(0.14, 0.18, 0.05, glow, i * 0.18, 0.73, -0.41), B(0.05, 0.16, 0.05, 0x180810, i * 0.17, 0.73, -0.44), tilt(B(0.3, 0.07, 0.08, 0x4a1636, i * 0.2, 0.91, -0.4), 0, 0, i * 0.35)]),
    ...[[-0.24, 1.2], [0.1, 1.06], [0.22, 1.28]].map(([x, y]) => lit(0.09, 0.09, 0.03, glow, x, y, -0.3)), B(0.16, 0.12, 0.12, 0x2a1020, 0, 0.5, -0.4)]);
  all.add(head, ...arms.map(a => a.arm));
  return group([all], { animate(e, t) {
    all.position.y = 0.55 + Math.sin(t * 1.6 + e.phase) * 0.1;
    head.scale.setScalar(e.throwing > 0 ? 1.12 : 1 + Math.sin(t * 2.4) * 0.03);
    arms.forEach(({ arm, tip, a }, i) => {
      const curl = (e.throwing > 0 ? 1 : 0.35) + Math.sin(t * 2.6 + i * 0.9) * 0.28;
      arm.rotation.set(-Math.sin(a) * curl, 0, Math.cos(a) * curl);
      tip.rotation.set(-Math.sin(a) * curl * 0.8, 0, Math.cos(a) * curl * 0.8);
    });
  } });
}

function jelly() {
  const all = new THREE.Group(), pale = 0xa8d8ff, blue = 0x5a80d8, deep = 0x3a4a98, black = 0x141030, shine = 0x80fff0, violet = 0xb080ff, claw = 0xf4f8f0;
  const rags = [-0.44, -0.15, 0.15, 0.44].flatMap((a, i) => [-0.54, 0.54].flatMap(b => { const h = 0.16 + i % 2 * 0.1; return [B(0.24, h, 0.07, blue, a, 0.92 - h / 2, b), B(0.07, h, 0.24, blue, b, 0.92 - h / 2, a)]; }));
  // A ghost's face: big dark eyes with a glow in them, and a round mouth
  const pupils = both(i => [lit(0.1, 0.13, 0.04, shine, i * 0.21, 1.18, -0.62)]), mouth = joint(0, 0.98, -0.6, [B(0.18, 0.12, 0.05, black, 0, 0.98, -0.6)]);
  const face = [...both(i => [B(0.22, 0.28, 0.05, black, i * 0.22, 1.18, -0.59), tilt(B(0.24, 0.06, 0.06, deep, i * 0.23, 1.38, -0.6), 0, 0, i * 0.3)]), ...pupils, mouth];
  const heart = lit(0.34, 0.24, 0.34, violet, 0, 1.12, 0.1);
  const bell = joint(0, 1, 0, [B(1.12, 0.4, 1.12, blue, 0, 1.08, 0), B(0.94, 0.28, 0.94, pale, 0, 1.4, 0), B(0.58, 0.16, 0.58, pale, 0, 1.6, 0), heart, ...rags, ...face]);
  const strings = Array.from({ length: 8 }, (_, i) => {
    const a = (i + 0.5) / 8 * Math.PI * 2, x = Math.cos(a) * 0.38, z = Math.sin(a) * 0.38, long = i % 2 ? 0.8 : 1.15;
    const tip = joint(x, 0.85 - long / 2, z, [B(0.07, long / 2, 0.07, blue, x, 0.85 - long * 0.75, z), lit(0.11, 0.11, 0.11, shine, x, 0.95 - long, z), tilt(B(0.06, 0.26, 0.06, claw, x + 0.05, 0.85 - long, z), 0, 0, 0.6), tilt(B(0.06, 0.18, 0.06, claw, x - 0.05, 0.87 - long, z), 0, 0, -0.6)]);
    return joint(x, 0.85, z, [B(0.1, long / 2, 0.1, pale, x, 0.85 - long / 4, z), tip]);
  });
  all.add(bell, ...strings);
  const ghostly = [], solid = new Set();
  for (const part of face) part.traverse(p => solid.add(p));
  all.traverse(part => {
    if (!part.isMesh || part.userData.glow) return;
    part.material.transparent = true;
    part.material.opacity = solid.has(part) ? 0.95 : 0.68;
    ghostly.push([part.material, part.material.opacity]);
  });
  return group([all], { animate(e, t) {
    const beat = Math.sin(t * 3 + e.phase), sting = e.throwing > 0, wide = (1 - beat * 0.08) * (sting ? 1.15 : 1);
    const fade = sting || e.flash > 0 ? 1 : 0.78 + Math.sin(t * 0.9 + e.phase) * 0.22; // comes and goes a little, like a ghost
    for (const [material, most] of ghostly) material.opacity = most * fade;
    all.position.y = 0.35 + beat * 0.09;
    bell.scale.set(wide, 1 + beat * 0.1, wide);
    heart.scale.setScalar(1 + beat * 0.12);
    mouth.scale.set(sting ? 1.3 : 1, sting ? 2 : 1, 1); // boo!
    strings.forEach((s, i) => {
      const a = (i + 0.5) / 8 * Math.PI * 2, reach = (sting ? 0.6 : 0.12) + Math.sin(t * 1.8 + i * 1.3) * 0.16;
      s.rotation.set(-Math.sin(a) * reach, 0, Math.cos(a) * reach);
      s.children.at(-1).rotation.set(Math.sin(t * 2.2 + i) * 0.3, 0, Math.cos(t * 1.9 + i * 0.8) * 0.3);
    });
  } });
}

function puffer() {
  const all = new THREE.Group(), skin = 0xe8a030, belly = 0xfff0c8, dark = 0x8a4a14, hot = 0xff4020;
  const spikes = [];
  for (const [x, y, z] of [[-0.3, 0.34, -0.2], [0.3, 0.34, -0.2], [0, 0.42, 0], [-0.3, 0.34, 0.28], [0.3, 0.34, 0.28], [0.44, 0, 0], [-0.44, 0, 0], [0.42, 0, 0.3], [-0.42, 0, 0.3], [0, -0.42, 0], [-0.28, -0.34, 0.2], [0.28, -0.34, 0.2], [0.28, -0.34, -0.2], [-0.28, -0.34, -0.2], [0, 0.3, 0.42]]) {
    const spike = new THREE.Group();
    spike.position.set(x, y, z);
    spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize());
    spike.add(B(0.09, 0.22, 0.09, 0xfff8e0, 0, 0.1, 0), B(0.05, 0.14, 0.05, hot, 0, 0.26, 0));
    spikes.push(spike);
  }
  const body = joint(0, 0, 0, [B(0.86, 0.6, 0.78, skin, 0, 0.04, 0), B(0.66, 0.78, 0.6, skin, 0, 0.02, 0), B(0.66, 0.6, 0.9, skin, 0, 0.02, 0), B(0.7, 0.16, 0.7, belly, 0, -0.32, 0), ...[[-0.2, 0.3, -0.1], [0.16, 0.36, 0.14], [0.28, 0.24, -0.24]].map(([x, y, z]) => B(0.2, 0.18, 0.2, dark, x, y, z)),
    ...both(i => [B(0.24, 0.24, 0.05, 0xffffff, i * 0.21, 0.12, -0.46), lit(0.11, 0.15, 0.05, hot, i * 0.18, 0.11, -0.49), tilt(B(0.28, 0.07, 0.07, dark, i * 0.2, 0.27, -0.47), 0, 0, i * 0.4)]), B(0.26, 0.13, 0.08, belly, 0, -0.12, -0.47), B(0.17, 0.05, 0.05, 0x401008, 0, -0.12, -0.5), ...spikes]);
  const fins = both(i => [joint(i * 0.42, 0, 0, [B(0.28, 0.24, 0.05, 0xffd070, i * 0.56, 0, 0.02)])]), tail = joint(0, 0, 0.44, [B(0.06, 0.36, 0.3, 0xffd070, 0, 0, 0.6)]);
  all.add(body, ...fins, tail);
  all.position.y = 0.48;
  return group([all], { animate(e, t) {
    const swell = e.swell > 0 ? 1 + (1 - e.swell) * 0.75 + Math.sin(t * 45) * 0.04 : 0.86 + Math.sin(t * 2) * 0.02;
    e.fat = (e.fat ?? 0.86) + (swell - (e.fat ?? 0.86)) * 0.3;
    body.scale.setScalar(e.fat);
    fins.forEach((fin, i) => { fin.position.x = (i ? 0.42 : -0.42) * e.fat; fin.rotation.y = Math.sin(t * 13) * 0.5 * (i ? 1 : -1); });
    tail.position.z = 0.44 * e.fat;
    tail.rotation.y = Math.sin(t * 9) * 0.4;
  } });
}

function bat() {
  const all = new THREE.Group(), fur = 0x2e2440, skin = 0x8a2a4a, eye = 0xffe030;
  const wings = both(i => {
    const tip = joint(i * 0.82, 0.52, 0, [B(0.6, 0.05, 0.56, skin, i * 1.12, 0.52, 0.08), B(0.66, 0.08, 0.08, fur, i * 1.12, 0.54, -0.22), ...[0.95, 1.2, 1.4].map(x => B(0.05, 0.06, 0.62, fur, i * x, 0.53, 0.12))]);
    return [Object.assign(joint(i * 0.24, 0.5, 0, [B(0.6, 0.05, 0.7, skin, i * 0.54, 0.51, 0.08), B(0.6, 0.09, 0.09, fur, i * 0.54, 0.53, -0.28), tip]), { tip })];
  });
  for (const [k, wing] of wings.entries()) wing.tip.position.set((k ? 1 : -1) * 0.58, 0.02, 0);
  all.add(...wings, B(0.46, 0.46, 0.56, fur, 0, 0.46, 0.08), B(0.34, 0.3, 0.1, 0x5a4a70, 0, 0.42, -0.2), B(0.46, 0.4, 0.4, fur, 0, 0.62, -0.38), ...both(i => [B(0.15, 0.32, 0.08, fur, i * 0.17, 0.95, -0.34), B(0.08, 0.2, 0.04, skin, i * 0.17, 0.93, -0.39), tilt(lit(0.14, 0.09, 0.04, eye, i * 0.12, 0.68, -0.59), 0, 0, i * 0.35), B(0.05, 0.16, 0.05, 0xffffff, i * 0.09, 0.42, -0.58), B(0.07, 0.2, 0.09, skin, i * 0.12, 0.16, 0.16)]), B(0.26, 0.06, 0.04, 0x500818, 0, 0.5, -0.59), B(0.12, 0.1, 0.06, skin, 0, 0.59, -0.6));
  return group([all], { animate(e, t) {
    const flap = e.dash > 0 ? -0.5 + Math.sin(t * 24) * 0.12 : Math.sin(t * 13 + e.phase) * 0.7;
    wings.forEach((wing, i) => { const side = i ? 1 : -1; wing.rotation.z = flap * side; wing.tip.rotation.z = Math.sin(t * 13 + e.phase - 0.9) * 0.5 * side; });
    all.rotation.x = e.dash > 0 ? -0.5 : 0.05;
  } });
}

// One kind of dragon for each head of the Pentadrake. Colours: skin, dark skin, belly and spikes, wings, mouth, eyes
const BREEDS = {
  ember: [0xb8321e, 0x7a1c14, 0xffb838, 0xff7a18, 0xffd040, 0xfff060],
  toxic: [0x4a9a28, 0x28581a, 0xc8d860, 0x7ac838, 0xb8ff40, 0xf0ff60],
  frost: [0x7ac0e4, 0x3f7cae, 0xf0fbff, 0xb0e8fa, 0xe0ffff, 0xffffff],
  thunder: [0x3c4256, 0x1f2332, 0xf8d820, 0xf0c818, 0xffffa0, 0xfff060],
  venom: [0x7a34b0, 0x431a68, 0xe090f0, 0xb050d8, 0xff60f0, 0xff80ff],
};
// What only that kind has. Returns the parts, and a function that moves them.
const EXTRAS = {
  ember: () => [[]],
  toxic: () => { // bubbling lumps, a horn on its nose, and drips
    const lumps = [[-0.2, 0.98, -0.1], [0.22, 0.96, 0.12], [-0.17, 0.97, 0.34], [0.19, 1.43, -0.5], [-0.24, 0.8, 0.02]].map(([x, y, z], i) => lit(0.15 - i % 2 * 0.03, 0.13, 0.15, 0xb8ff40, x, y, z)), drips = [0, 1, 2, 3].map(() => lit(0.06, 0.11, 0.06, 0x9aff30, 0, 0, 0));
    return [[...lumps, ...drips, tilt(B(0.1, 0.3, 0.1, 0xf0e0c0, 0, 1.38, -1.0), -0.4)], (e, t) => {
      lumps.forEach((lump, i) => lump.scale.setScalar(1 + Math.sin(t * 4 + i * 1.7) * 0.25));
      drips.forEach((drip, i) => { const f = (t * 0.9 + i * 0.27) % 1; drip.position.set([0.1, -0.12, 0.5, -0.5][i], (i < 2 ? 0.95 : 0.9) - f * f * 0.9, i < 2 ? -1 : 0.3); drip.scale.setScalar(1 - f * 0.6); });
    }];
  },
  frost: () => { // ice spikes, and snow around it
    const spikes = [-0.28, -0.04, 0.2, 0.44].flatMap((z, k) => [-1, 0, 1].map(x => tilt(lit(0.1, 0.44 - Math.abs(x) * 0.14 - k * 0.03, 0.1, x ? 0xa8ecff : 0xe8ffff, x * 0.16, 1.1 - Math.abs(x) * 0.08, z), 0.35, 0, x * -0.45))), snow = Array.from({ length: 9 }, () => lit(0.055, 0.055, 0.055, 0xffffff, 0, 0, 0));
    return [[...spikes, ...both(i => [tilt(lit(0.09, 0.34, 0.09, 0xc8f6ff, i * 0.06, 1.55, -0.5), 0.3, 0, i * -0.2), B(0.04, 0.2, 0.04, 0xe8ffff, i * 0.07, 0.86, -1.0)]), ...snow], (e, t) => snow.forEach((flake, i) => { const a = t * 0.8 + i * 0.7, far = 0.9 + (i % 3) * 0.25; flake.position.set(Math.cos(a) * far, 1.4 - (t * 0.35 + i * 0.23) % 1.4, Math.sin(a) * far); flake.rotation.set(a, a, 0); })];
  },
  thunder: () => { // zigzag horns and crackling sparks
    const arcs = Array.from({ length: 7 }, () => lit(0.28, 0.035, 0.035, 0xffff90, 0, 0, 0)), zig = i => [[0.2, 1.52, -0.42, 0.5], [0.16, 1.7, -0.36, -0.7], [0.25, 1.87, -0.3, 0.5]].map(([x, y, z, a]) => tilt(lit(0.07, 0.25, 0.07, 0xffe23a, i * x, y, z), 0.3, 0, i * -a));
    return [[...arcs, ...both(zig), ...[-0.25, 0.02, 0.28].map(z => lit(0.58, 0.07, 0.07, 0xffe23a, 0, 0.78, z))], (e, t) => arcs.forEach((arc, i) => { const k = Math.floor(t * 16) + i * 7, r = n => Math.sin(k * 12.9 + n * 78.2) * 0.5; arc.position.set(r(1) * 1.9, 0.9 + r(2) * 0.9, r(3) * 1.5); arc.rotation.set(r(4) * 6, r(5) * 6, r(6) * 6); arc.visible = e.charge || e.throwing > 0 || (k + i) % 3 === 0; })];
  },
  venom: () => { // a hood like a cobra, long fangs and a sting
    const hood = both(i => [joint(i * 0.18, 1.2, -0.38, [tilt(B(0.4, 0.66, 0.07, 0x7a34b0, i * 0.36, 1.28, -0.36), 0, i * -0.25, i * -0.25), tilt(lit(0.13, 0.2, 0.05, 0xff60f0, i * 0.37, 1.32, -0.41), 0, i * -0.25, i * -0.25)])]), sting = joint(0, 0.7, 1.55, [B(0.2, 0.22, 0.24, 0x431a68, 0, 0.84, 1.6), tilt(B(0.15, 0.3, 0.15, 0x7a34b0, 0, 1.06, 1.56), -0.4), tilt(lit(0.09, 0.3, 0.09, 0xff60f0, 0, 1.24, 1.38), -1)]);
    return [[...hood, sting, ...both(i => [tilt(B(0.06, 0.28, 0.06, 0xfff8f0, i * 0.11, 0.98, -1.05), -0.1), lit(0.045, 0.07, 0.045, 0xff60f0, i * 0.11, 0.82, -1.04)])], (e, t) => { const open = e.throwing > 0 || e.dash > 0 ? 1.25 : 0.85 + Math.sin(t * 2) * 0.08; hood.forEach(h => h.scale.set(open, open, 1)); sting.rotation.x = Math.sin(t * 3) * 0.2; }];
  },
};
const dragon = (breed = "ember") => () => {
  const all = new THREE.Group(), [red, dark, gold, fire, hot, glare] = BREEDS[breed], bone = 0xf0e0c0, [extra, move] = EXTRAS[breed]();
  const wings = both(i => [joint(i * 0.26, 0.95, 0.1, [tilt(B(1.15, 0.05, 0.75, fire, i * 0.82, 1.02, 0.22), 0, i * -0.15, 0), B(1.2, 0.1, 0.1, dark, i * 0.82, 1.05, -0.16), ...[0.6, 0.95, 1.3].map(x => B(0.06, 0.08, 0.7, dark, i * x, 1.05, 0.2)), B(0.08, 0.1, 0.24, bone, i * 1.42, 1.05, -0.28)])]);
  const jaw = joint(0, 1.05, -0.72, [B(0.32, 0.09, 0.42, dark, 0, 0.99, -0.92), ...both(i => [B(0.05, 0.09, 0.05, bone, i * 0.12, 1.07, -1.08)])]);
  const mouth = lit(0.22, 0.12, 0.3, hot, 0, 1.08, -0.92);
  const tail = [0, 1, 2, 3].map(i => joint(0, 0.62, 0.5 + i * 0.26, [B(0.34 - i * 0.07, 0.3 - i * 0.055, 0.3, i % 2 ? dark : red, 0, 0.62, 0.6 + i * 0.26), B(0.08, 0.12, 0.12, gold, 0, 0.8 - i * 0.03, 0.6 + i * 0.26), ...(i === 3 && breed !== "venom" ? [lit(0.22, 0.26, 0.22, fire, 0, 0.64, 1.6), lit(0.12, 0.2, 0.12, hot, 0, 0.82, 1.6)] : [])]));
  all.add(...extra, ...wings, jaw, mouth, ...tail, B(0.56, 0.56, 0.8, red, 0, 0.68, 0.1), B(0.4, 0.1, 0.74, gold, 0, 0.4, 0.1), tilt(B(0.3, 0.44, 0.3, red, 0, 0.98, -0.34), 0.4), B(0.44, 0.36, 0.42, red, 0, 1.24, -0.56), B(0.34, 0.18, 0.4, red, 0, 1.2, -0.88), ...[-0.2, 0.08, 0.34].map(z => B(0.09, 0.2, 0.16, gold, 0, 1.04, z)),
    ...both(i => [tilt(B(0.08, 0.36, 0.08, bone, i * 0.16, 1.52, -0.4), 0.5, 0, i * -0.25), lit(0.04, 0.1, 0.12, glare, i * 0.23, 1.31, -0.66), lit(0.05, 0.05, 0.03, fire, i * 0.09, 1.25, -1.09), B(0.05, 0.1, 0.05, bone, i * 0.12, 1.1, -1.04), B(0.15, 0.3, 0.17, dark, i * 0.2, 0.28, 0.3), B(0.17, 0.08, 0.24, bone, i * 0.2, 0.11, 0.24), B(0.11, 0.24, 0.12, dark, i * 0.22, 0.34, -0.2)]));
  return group([all], { animate(e, t) {
    const beat = Math.sin(t * 7 + e.phase);
    all.position.y = -beat * 0.08;
    wings.forEach((wing, i) => { wing.rotation.z = (0.15 + beat * 0.6) * (i ? 1 : -1); });
    mouth.visible = e.throwing > 0 || e.dash > 0;
    jaw.rotation.x = mouth.visible ? -0.5 : 0;
    tail.forEach((part, i) => { part.position.x = Math.sin(t * 3 - i * 0.7) * 0.06 * (i + 1); });
    move?.(e, t);
  } });
};

function cloud() {
  const all = new THREE.Group(), gray = 0x5a6074, pale = 0x7e869c, dark = 0x3c4152, spark = 0xffe94a;
  const puffs = [[0, 0.5, 0, 1.2, 0.6, 0.9, gray], [-0.5, 0.44, 0.05, 0.6, 0.46, 0.7, dark], [0.52, 0.46, 0, 0.62, 0.5, 0.72, dark], [-0.26, 0.86, 0.04, 0.6, 0.4, 0.6, pale], [0.24, 0.94, 0.06, 0.62, 0.46, 0.58, pale], [0, 0.3, 0.12, 0.9, 0.26, 0.8, dark]].map(([x, y, z, w, h, d, c]) => B(w, h, d, c, x, y, z));
  const bolts = [-0.4, 0, 0.42].map((x, i) => joint(x, 0.15, 0, [tilt(lit(0.1, 0.26, 0.06, spark, x + 0.04, 0.06, 0), 0, 0, -0.4), lit(0.2, 0.06, 0.06, spark, x + 0.02, -0.06, 0), tilt(lit(0.08, 0.28, 0.06, spark, x, -0.2 - i % 2 * 0.06, 0), 0, 0, -0.4)]));
  const drops = Array.from({ length: 7 }, (_, i) => B(0.05, 0.16, 0.05, 0x6ab8ff, (i - 3) * 0.17, 0, (i * 5 % 3 - 1) * 0.22));
  all.add(...puffs, ...bolts, ...drops, ...both(i => [lit(0.2, 0.17, 0.05, spark, i * 0.24, 0.6, -0.47), B(0.08, 0.1, 0.05, 0x181c28, i * 0.21, 0.57, -0.5), tilt(B(0.32, 0.09, 0.08, dark, i * 0.25, 0.74, -0.48), 0, 0, i * 0.4)]), B(0.34, 0.08, 0.05, 0x181c28, 0, 0.36, -0.47), ...both(i => [B(0.08, 0.1, 0.05, 0x181c28, i * 0.19, 0.32, -0.47)]));
  return group([all], { animate(e, t) {
    const angry = e.swell > 0;
    all.position.set(angry ? Math.sin(t * 60) * 0.04 : 0, Math.sin(t * 1.6 + e.phase) * 0.08, 0);
    puffs.forEach((p, i) => { p.scale.setScalar((angry ? 1.1 : 1) + Math.sin(t * 2 + i * 1.7) * 0.05); });
    bolts.forEach((bolt, i) => { bolt.visible = angry ? Math.sin(t * 30 + i * 2) > -0.3 : e.throwing > 0 || Math.sin(t * 5 + i * 2.1) > 0.75; });
    drops.forEach((drop, i) => { drop.position.y = 0.1 - (t * 1.6 + i * 0.37) % 1 * 0.9; });
  } });
}

export const SEA_SKY_FOES = [razorjaw, kraken, jelly, puffer, bat, dragon(), cloud];
export const DRAGONS = ["toxic", "frost", "thunder", "venom"].map(dragon);
