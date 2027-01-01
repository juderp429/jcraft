// 3D models of eight kinds of enemy: golem, slime, witch, pirate, eel, scorpion, spider and ghost. All face -z.
// userData.animate(e, t) moves the parts, where e is the enemy and t is the time in seconds.

import * as THREE from "./vendor/three.module.min.js";
import { box, group } from "./models.js";

const GLOW = { glow: true };
const B = (...a) => box(...a), lit = (...a) => box(...a, GLOW), both = make => [-1, 1].flatMap(make);
const tilt = (part, x = 0, y = 0, z = 0) => { part.rotation.set(x, y, z); return part; };
// Parts that turn together around the point x, y, z.
function joint(x, y, z, parts) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  for (const part of parts) { part.position.x -= x; part.position.y -= y; part.position.z -= z; g.add(part); }
  return g;
}
const eyes = (color, x, y, z, s = 0.1) => both(i => [lit(s, s, 0.03, color, i * x, y, z)]);

function golem() {
  const ice = 0xa8d8f4, snow = 0xe8f8ff;
  const legs = both(i => [joint(i * 0.28, 1.05, 0, [B(0.42, 1.05, 0.45, 0x7fb8e0, i * 0.28, 0.53, 0), B(0.48, 0.2, 0.6, snow, i * 0.28, 0.1, -0.05)])]);
  const arms = both(i => [joint(i * 0.76, 2.3, 0, [tilt(B(0.36, 1.45, 0.4, ice, i * 0.82, 1.65, 0), 0, 0, i * 0.1), B(0.48, 0.44, 0.52, snow, i * 0.9, 0.9, 0), tilt(B(0.2, 0.55, 0.2, snow, i * 0.62, 2.6, 0.05), 0, 0, -i * 0.4)])]);
  return group([...legs, ...arms, B(1.1, 1.25, 0.7, 0x8cc8ec, 0, 1.65, 0), B(0.8, 0.3, 0.74, snow, 0, 2.18, 0), lit(0.3, 0.3, 0.05, 0x30e0ff, 0, 1.7, -0.37),
    B(0.6, 0.5, 0.55, ice, 0, 2.56, -0.08), ...eyes(0x30f0ff, 0.14, 2.61, -0.37, 0.12), B(0.36, 0.07, 0.03, 0x2a5a80, 0, 2.42, -0.37), ...[-0.2, 0, 0.2].map((x, i) => B(0.12, [0.25, 0.42, 0.25][i], 0.12, snow, x, [2.92, 3, 2.92][i], 0))],
  { animate(e) {
    const step = Math.sin(e.walked * 0.7) * 0.45, wind = e.throwing > 0 ? 2.7 : 0;
    legs[0].rotation.x = step; legs[1].rotation.x = -step;
    arms[0].rotation.x = -step * 0.8 + (e.dig ? 1.4 + Math.sin(performance.now() / 70) * 0.4 : 0);
    arms[1].rotation.x = wind || step * 0.8 + (e.dig ? 1.4 - Math.sin(performance.now() / 70) * 0.4 : 0);
  } });
}

function slime() {
  const all = new THREE.Group(), hot = 0xffa020;
  all.add(lit(1.3, 0.22, 1.3, 0xff8a1c, 0, 0.11, 0), B(1.12, 0.8, 1.12, 0x5a1a10, 0, 0.55, 0), B(0.95, 0.22, 0.95, 0x7a2412, 0, 1.02, 0),
    ...[[-0.36, 0.42, 0.26], [0.3, 0.76, 0.2], [0.4, 0.34, 0.16], [-0.2, 0.9, 0.2]].map(([x, y, w]) => lit(w, 0.08, 0.04, hot, x, y, -0.57)),
    ...both(i => [lit(0.22, 0.26, 0.05, 0xffe860, i * 0.26, 0.64, -0.58), B(0.1, 0.15, 0.05, 0x301008, i * 0.23, 0.61, -0.61), lit(0.04, 0.1, 0.34, hot, i * 0.57, 0.5, -0.1), lit(0.04, 0.1, 0.24, hot, i * 0.57, 0.75, 0.2)]),
    lit(0.44, 0.13, 0.05, 0xffd040, 0, 0.38, -0.59), lit(0.4, 0.09, 0.04, hot, 0.1, 0.5, 0.57));
  const bits = [lit(0.17, 0.17, 0.17, hot, 0.2, 1.3, 0.1), lit(0.11, 0.11, 0.11, 0xffd040, -0.25, 1.45, 0)];
  all.add(...bits);
  return group([all], { animate(e, t) {
    const size = e.small ? 0.5 : 0.85, tall = e.grounded ? 0.86 + Math.sin(t * 7) * 0.06 : 1 + Math.min(0.25, Math.abs(e.vel[1]) * 0.03);
    all.scale.set(size / Math.sqrt(tall), size * tall, size / Math.sqrt(tall));
    bits.forEach((bit, i) => { bit.position.y = 1.15 + (t * 0.5 + i * 0.5) % 1 * 0.6; });
  } });
}

function witch() {
  const all = new THREE.Group(), skin = 0x9ac080, robe = 0x3a6034, hat = 0x3a2c50, pink = 0xff50c0;
  const roots = [-0.3, 0, 0.3].map((x, i) => joint(x, 0.4, 0, [B(0.09, 0.4, 0.09, 0x5a3a22, x, 0.2, i % 2 ? 0.2 : -0.15)]));
  const left = joint(-0.4, 1.6, 0, [tilt(B(0.16, 0.75, 0.18, robe, -0.42, 1.35, -0.2), 0.9, 0, -0.3), B(0.13, 0.14, 0.13, skin, -0.52, 1.2, -0.55)]);
  const right = joint(0.4, 1.6, 0, [tilt(B(0.16, 0.75, 0.18, robe, 0.42, 1.35, -0.2), 0.9, 0, 0.3), B(0.13, 0.14, 0.13, skin, 0.55, 1.2, -0.55), B(0.07, 1.7, 0.07, 0x6a4428, 0.58, 1.2, -0.6), lit(0.26, 0.26, 0.26, pink, 0.58, 2.15, -0.6),
    ...[0.4, 0.8, 1.7].map((y, i) => B(0.16, 0.05, 0.05, 0x5fae4b, 0.58 + (i % 2 ? 0.09 : -0.09), y, -0.6))]);
  all.add(...roots, left, right, B(0.9, 0.5, 0.8, 0x2e4a2a, 0, 0.55, 0), B(0.68, 0.5, 0.6, robe, 0, 1, 0), B(0.52, 0.45, 0.42, 0x4a7a40, 0, 1.42, 0), B(0.44, 0.42, 0.42, skin, 0, 1.88, 0),
    ...eyes(pink, 0.1, 1.92, -0.22), B(0.1, 0.14, 0.12, 0x80a868, 0, 1.8, -0.25), B(0.9, 0.08, 0.9, 0x2a2038, 0, 2.12, 0), B(0.5, 0.28, 0.5, hat, 0, 2.3, 0), B(0.32, 0.28, 0.32, hat, 0.05, 2.55, 0), B(0.16, 0.24, 0.16, hat, 0.14, 2.78, 0),
    B(0.52, 0.09, 0.52, 0xe03a6a, 0, 2.2, 0), B(0.18, 0.18, 0.05, 0xf870a8, 0.18, 2.24, -0.28));
  return group([all], { animate(e, t) {
    all.position.y = Math.sin(t * 2 + e.phase) * 0.12;
    right.rotation.x = e.throwing > 0 ? 0.8 : Math.sin(t * 1.5) * 0.06;
    left.rotation.x = e.throwing > 0 ? 0.9 : Math.sin(t * 1.3) * 0.12;
    roots.forEach((root, i) => { root.rotation.x = Math.sin(t * 3 + i * 2) * 0.35; });
  } });
}

function pirate() {
  const bone = 0xe8e4d4, coat = 0xa82a2a, gold = 0xf0c030, black = 0x202028;
  const legs = both(i => [joint(i * 0.15, 0.75, 0, [B(0.12, 0.7, 0.12, bone, i * 0.15, 0.4, 0), B(0.18, 0.12, 0.3, 0x3a2418, i * 0.15, 0.06, -0.06)])]);
  const arm = joint(-0.36, 1.4, 0, [B(0.11, 0.62, 0.11, bone, -0.4, 1.1, 0), B(0.16, 0.2, 0.18, coat, -0.4, 1.32, 0)]);
  const sword = joint(0.36, 1.4, 0, [B(0.11, 0.62, 0.11, bone, 0.4, 1.1, 0), B(0.16, 0.2, 0.18, coat, 0.4, 1.32, 0), B(0.2, 0.2, 0.08, gold, 0.4, 0.78, -0.04), B(0.06, 0.14, 0.85, 0xd0d8e0, 0.4, 0.78, -0.5), B(0.06, 0.1, 0.2, 0xd0d8e0, 0.4, 0.84, -0.98)]);
  return group([...legs, arm, sword, B(0.44, 0.12, 0.26, 0x6a4428, 0, 0.78, 0), ...[0.95, 1.08, 1.21, 1.34].map(y => B(0.4, 0.07, 0.24, bone, 0, y, 0)), B(0.1, 0.55, 0.1, 0xd0ccba, 0, 1.1, 0.02),
    ...both(i => [B(0.16, 0.7, 0.34, coat, i * 0.26, 1.1, 0.02), B(0.24, 0.06, 0.36, gold, i * 0.3, 1.46, 0.02)]), B(0.44, 0.4, 0.42, 0xf0ecdc, 0, 1.72, 0),
    B(0.12, 0.13, 0.03, 0x18181c, 0.1, 1.74, -0.22), lit(0.05, 0.05, 0.04, 0xff4030, 0.1, 1.74, -0.23), B(0.15, 0.15, 0.04, 0x18181c, -0.1, 1.74, -0.22), B(0.46, 0.04, 0.44, 0x18181c, 0, 1.83, 0), B(0.24, 0.06, 0.03, 0x18181c, 0, 1.58, -0.22),
    B(0.8, 0.16, 0.4, black, 0, 1.98, 0), B(0.5, 0.18, 0.3, black, 0, 2.13, 0), B(0.14, 0.12, 0.03, 0xf4f4f0, 0, 2.02, -0.21)],
  { animate(e, t) {
    const step = Math.sin(e.walked) * 0.6;
    legs[0].rotation.x = step; legs[1].rotation.x = -step;
    arm.rotation.x = -step;
    sword.rotation.x = e.bite > 0.7 ? 0.1 + (1.1 - e.bite) * 3 : e.dig ? 1 + Math.sin(t * 14) * 0.5 : 1.3;
  } });
}

function eel() {
  const parts = [];
  for (let i = 0; i < 11; i++) {
    const s = 0.42 - i * 0.028, z = -0.2 + i * 0.19;
    parts.push(joint(0, 0.4, z, [B(s, s, 0.24, i % 2 ? 0x1c3a78 : 0x2450a0, 0, 0.4, z), lit(0.06, 0.2, 0.2, 0x30e0ff, 0, 0.4 + s / 2 + 0.08, z), ...both(k => [lit(0.03, 0.08, 0.14, 0xf8f040, k * (s / 2 + 0.01), 0.4, z)])]));
  }
  const jaw = joint(0, 0.3, -0.35, [B(0.48, 0.1, 0.5, 0x142a58, 0, 0.17, -0.6)]);
  const sparks = [[0.6, 0.8, -0.3], [-0.6, 0.6, 0.2], [0.5, 0.1, 0.7]].map(([x, y, z]) => joint(x, y, z, [tilt(lit(0.06, 0.26, 0.06, 0xf8f040, x, y + 0.1, z), 0, 0, 0.6), tilt(lit(0.06, 0.26, 0.06, 0xf8f040, x, y - 0.1, z), 0, 0, -0.6)]));
  const head = joint(0, 0.4, -0.2, [B(0.56, 0.4, 0.5, 0x2450a0, 0, 0.44, -0.52), ...[-0.18, -0.06, 0.06, 0.18].map(x => B(0.05, 0.1, 0.04, 0xffffff, x, 0.23, -0.77)),
    ...both(i => [lit(0.05, 0.13, 0.14, 0xf8f040, i * 0.29, 0.5, -0.62), tilt(lit(0.3, 0.05, 0.22, 0x30e0ff, i * 0.42, 0.34, -0.36), 0, 0, i * 0.4)])]);
  return group([...parts, head, jaw, ...sparks], { animate(e, t) {
    parts.forEach((part, i) => { part.position.x = Math.sin(t * 6 - i * 0.7) * 0.03 * i; part.rotation.y = Math.cos(t * 6 - i * 0.7) * 0.25; });
    jaw.rotation.x = -0.15 - Math.max(0, Math.sin(t * 4)) * 0.3;
    sparks.forEach((spark, i) => { spark.visible = e.throwing > 0 || Math.sin(t * 9 + i * 2.1) > 0.5; });
  } });
}

function scorpion() {
  const light = 0xe8b860, dark = 0xb87c2c;
  const legs = both(i => [0, 1, 2, 3].map(k => joint(i * 0.4, 0.45, -0.25 + k * 0.25, [tilt(B(0.5, 0.09, 0.1, 0x9a6424, i * 0.58, 0.5, -0.25 + k * 0.25), 0, 0, i * 0.35), tilt(B(0.09, 0.5, 0.1, 0x7a4c1a, i * 0.84, 0.3, -0.25 + k * 0.25), 0, 0, i * 0.15)])));
  const claws = both(i => [joint(i * 0.35, 0.5, -0.5, [tilt(B(0.16, 0.16, 0.6, dark, i * 0.44, 0.5, -0.8), 0, i * -0.3), B(0.34, 0.26, 0.32, light, i * 0.52, 0.52, -1.1), B(0.11, 0.18, 0.3, dark, i * 0.41, 0.52, -1.36), B(0.11, 0.18, 0.3, dark, i * 0.65, 0.52, -1.36)])]);
  const tail = joint(0, 0.6, 0.6, [...[[0.7, 0.7], [0.98, 0.88], [1.3, 0.92], [1.6, 0.78], [1.82, 0.52], [1.9, 0.2]].map(([y, z], k) => B(0.34 - k * 0.025, 0.3, 0.3, k % 2 ? light : dark, 0, y, z)), tilt(B(0.14, 0.4, 0.14, 0xa030d0, 0, 1.75, -0.05), 0.6), lit(0.1, 0.1, 0.1, 0xd870ff, 0, 1.52, -0.2)]);
  return group([...legs, ...claws, tail, B(0.85, 0.35, 1, 0xd0963c, 0, 0.5, 0.1), B(0.7, 0.12, 0.85, light, 0, 0.72, 0.1), B(0.6, 0.3, 0.35, dark, 0, 0.48, -0.5), ...eyes(0xff3030, 0.14, 0.56, -0.69, 0.09)], { animate(e, t) {
    legs.forEach((leg, i) => { leg.rotation.y = Math.sin(e.walked * 1.6 + i * 1.7) * 0.25; });
    claws.forEach((claw, i) => { claw.rotation.y = Math.sin(t * 2.5 + i * 2) * 0.12; });
    tail.rotation.x = e.bite > 1.2 ? -0.75 : Math.sin(t * 2) * 0.06; // stings
  } });
}

function spider() {
  const steel = 0xa8b0b8, dark = 0x4a5260;
  const legs = both(i => [0, 1, 2, 3].map(k => { const z = -0.35 + k * 0.32; return joint(i * 0.4, 1.05, z, [tilt(B(0.6, 0.1, 0.1, steel, i * 0.65, 1.2, z), 0, 0, i * 0.55), tilt(B(0.1, 1.3, 0.1, dark, i * 1, 0.68, z), 0, 0, i * 0.15), lit(0.13, 0.13, 0.13, 0xffb020, i * 0.91, 1.34, z)]); }));
  // A spinning saw on top of its antenna, with the green light in the middle
  // It lies flat and spins like a helicopter blade.
  const blade = [0, 1, 2, 3].map(i => tilt(B(1.05, 0.04, 0.18, i % 2 ? 0xd8dee6 : steel, 0.2, 1.8, 0.2), 0, i * Math.PI / 4)), plate = [0, 1].map(i => tilt(B(0.68, 0.05, 0.68, i ? 0xc8d0d8 : steel, 0.2, 1.8, 0.2), 0, i * Math.PI / 4));
  const saw = joint(0.2, 1.8, 0.2, [...blade, ...plate, lit(0.16, 0.14, 0.16, 0x40ff80, 0.2, 1.84, 0.2)]);
  return group([...legs, saw, B(0.8, 0.5, 0.8, dark, 0, 0.95, 0.15), B(0.6, 0.14, 0.6, 0x707a8a, 0, 1.26, 0.15), B(0.5, 0.4, 0.4, 0x707a8a, 0, 0.95, -0.42), lit(0.3, 0.3, 0.05, 0xff3040, 0, 0.98, -0.63), lit(0.12, 0.12, 0.06, 0xffd0d0, 0.03, 1.02, -0.65),
    ...[-0.19, 0.19].map(x => lit(0.07, 0.07, 0.04, 0xff3040, x, 1.12, -0.63)), B(0.05, 0.5, 0.05, steel, 0.2, 1.55, 0.2), ...both(i => [tilt(B(0.08, 0.26, 0.08, 0xe0e4e8, i * 0.12, 0.68, -0.6), 0.3)])],
  { animate(e, t) { saw.rotation.y = t * 14; legs.forEach((leg, i) => { const at = e.walked * 1.8 + (i % 2) * Math.PI + (i > 3 ? Math.PI : 0); leg.rotation.y = Math.sin(at) * 0.3; leg.rotation.z = Math.max(0, Math.cos(at)) * 0.15 * (i > 3 ? 1 : -1); }); } });
}

function ghost() {
  const all = new THREE.Group(), blue = 0x7088b8, pale = 0xc4d4f8, armor = 0xa8b8d8, shine = 0x80f0ff;
  const rags = [[-0.18, 0.5], [0, 0.36], [0.18, 0.55]].map(([x, y]) => joint(x, 0.75, 0.05, [B(0.14, 0.45, 0.24, pale, x, y, 0.05)]));
  const right = joint(0.46, 1.6, 0, [tilt(B(0.18, 0.6, 0.2, blue, 0.5, 1.35, -0.2), 0.8), B(0.18, 0.18, 0.18, pale, 0.5, 1.12, -0.44), lit(0.12, 1.4, 0.05, shine, 0.5, 1.9, -0.5), B(0.4, 0.08, 0.12, 0xf0c030, 0.5, 1.2, -0.5)]);
  all.add(...rags, right, B(0.62, 0.7, 0.4, blue, 0, 1.35, 0), B(0.5, 0.4, 0.36, 0x9fb4e0, 0, 0.85, 0.02), lit(0.24, 0.3, 0.04, shine, 0, 1.4, -0.21), ...both(i => [B(0.34, 0.24, 0.46, armor, i * 0.46, 1.68, 0)]),
    tilt(B(0.18, 0.6, 0.2, blue, -0.5, 1.35, -0.2), 0.8), B(0.5, 0.5, 0.48, armor, 0, 2, 0), B(0.42, 0.12, 0.04, 0x101828, 0, 2.02, -0.25), ...eyes(shine, 0.1, 2.02, -0.27, 0.08), B(0.1, 0.2, 0.5, 0x5070d0, 0, 2.35, 0.06), B(0.1, 0.4, 0.14, 0x5070d0, 0, 2.2, 0.32),
    B(0.6, 0.75, 0.08, armor, -0.52, 1.15, -0.56), lit(0.24, 0.24, 0.03, shine, -0.52, 1.2, -0.61));
  all.traverse(part => { if (part.isMesh) { part.material.transparent = true; part.material.opacity = part.userData.glow ? 0.95 : 0.72; } });
  return group([all], { animate(e, t) {
    all.position.y = Math.sin(t * 1.8 + e.phase) * 0.14;
    rags.forEach((rag, i) => { rag.rotation.x = 0.3 + Math.sin(t * 3 + i) * 0.25; });
    right.rotation.x = e.bite > 0.7 ? -(1.1 - e.bite) * 3.5 : Math.sin(t * 1.5) * 0.08;
  } });
}

// The Panda King: a grumpy giant panda with a golden crown, a red cape and a bamboo staff
export function panda() {
  const white = 0xf4f2ea, black = 0x1c1c22, gold = 0xf0c030, red = 0xb8202c;
  const claws = (x, y, z) => [-0.11, 0, 0.11].map(a => B(0.05, 0.05, 0.16, 0xe8e0c8, x + a, y, z));
  const legs = both(i => [joint(i * 0.27, 0.7, 0, [B(0.4, 0.7, 0.44, black, i * 0.27, 0.36, 0), B(0.42, 0.18, 0.58, black, i * 0.27, 0.09, -0.06), ...claws(i * 0.27, 0.05, -0.4)])]);
  const arm = (i, more = []) => joint(i * 0.56, 1.62, 0, [tilt(B(0.34, 0.95, 0.38, black, i * 0.64, 1.22, -0.06), 0, 0, i * 0.12), ...claws(i * 0.7, 0.74, -0.27), ...more]);
  const bamboo = [0, 1, 2, 3, 4].flatMap(k => [B(0.11, 0.36, 0.11, k % 2 ? 0x6ab040 : 0x86c850, 0.72, 0.36 + k * 0.4, -0.38), B(0.15, 0.05, 0.15, 0x4a8a30, 0.72, 0.56 + k * 0.4, -0.38)]);
  const arms = [arm(-1), arm(1, [...bamboo, tilt(B(0.36, 0.04, 0.12, 0x4aa038, 0.9, 2.2, -0.38), 0, 0, 0.5), tilt(B(0.36, 0.04, 0.12, 0x4aa038, 0.54, 2.06, -0.38), 0, 0, -0.5)])];
  const cape = joint(0, 1.7, 0.42, [B(0.98, 1.3, 0.06, red, 0, 1.06, 0.45), B(0.98, 0.1, 0.08, gold, 0, 0.44, 0.45)]);
  const crown = [B(0.62, 0.14, 0.58, gold, 0, 2.5, -0.1), ...[-0.25, 0, 0.25].flatMap(x => [-0.35, 0.15].map(z => B(0.11, x ? 0.18 : 0.26, 0.08, gold, x, x ? 2.65 : 2.69, z))), ...both(i => [B(0.08, 0.18, 0.11, gold, i * 0.27, 2.65, -0.1)]), lit(0.11, 0.11, 0.04, 0xff3050, 0, 2.52, -0.4), ...both(i => [lit(0.08, 0.08, 0.04, 0x40c8ff, i * 0.2, 2.5, -0.4)])];
  const head = joint(0, 1.75, -0.05, [B(0.78, 0.66, 0.64, white, 0, 2.1, -0.1), ...both(i => [B(0.24, 0.24, 0.14, black, i * 0.38, 2.45, 0.02), tilt(B(0.24, 0.24, 0.04, black, i * 0.19, 2.16, -0.43), 0, 0, i * 0.5), lit(0.09, 0.09, 0.04, 0xff3a2a, i * 0.17, 2.16, -0.46), tilt(B(0.24, 0.06, 0.05, black, i * 0.18, 2.32, -0.44), 0, 0, i * 0.35), B(0.05, 0.1, 0.04, 0xffffff, i * 0.1, 1.86, -0.57)]),
    B(0.36, 0.24, 0.16, white, 0, 1.96, -0.48), B(0.14, 0.09, 0.06, black, 0, 2.04, -0.57), B(0.26, 0.05, 0.04, 0x6a2028, 0, 1.91, -0.565), ...crown]);
  return group([...legs, ...arms, cape, head, B(1, 1.05, 0.76, white, 0, 1.16, 0), B(1.02, 0.36, 0.78, black, 0, 1.54, 0), B(1.06, 0.12, 0.84, gold, 0, 1.74, 0), B(0.16, 0.16, 0.06, 0xff3050, 0, 1.72, -0.43)], { animate(e, t) {
    legs.forEach((leg, i) => { leg.rotation.x = Math.sin(e.walked * 1.2 + i * Math.PI) * 0.5; });
    arms[0].rotation.x = e.bite > 0.6 ? 1.6 : Math.sin(e.walked * 1.2) * 0.4;
    arms[1].rotation.x = e.throwing > 0 ? 1.9 : 0.15 + Math.sin(t * 2) * 0.06;
    cape.rotation.x = -0.08 - Math.abs(Math.sin(e.walked * 0.8 + t)) * 0.14;
    head.rotation.z = Math.sin(t * 1.7) * 0.05;
  } });
}

// The Hypno Cobra: a tall snake with swirls on its hood that spin while it's mesmerizing you
export function cobra() {
  const skin = 0x3a1f6e, belly = 0xe8c84a, dark = 0x22103f, pink = 0xff4ad0, aqua = 0x4affea, white = 0xffffff;
  const coil = [[0, 0.5, 0.62], [0.42, 0.32, 0.56], [0.5, -0.02, 0.52], [0.2, -0.26, 0.5], [-0.2, -0.24, 0.48], [-0.46, 0.04, 0.44], [-0.44, 0.44, 0.38], [-0.2, 0.74, 0.3], [0.14, 0.9, 0.22], [0.42, 0.98, 0.14]].map(([x, z, w], i) => joint(x, 0, z, [B(w, w * 0.6, w, i % 2 ? dark : skin, x, w * 0.3, z)]));
  // A square spiral: bars that get shorter towards the middle
  const swirl = (x, y, z, size, color, from = 0) => joint(x, y, z, Array.from({ length: 7 }, (_, k) => { const long = size * (1 - k * 0.13), side = size * (0.5 - k * 0.062), [a, b] = [[0, 1], [1, 0], [0, -1], [-1, 0]][(k + from) % 4]; return lit(a ? size * 0.09 : long, a ? long : size * 0.09, 0.03, k % 2 ? white : color, x + a * side, y + b * side, z); }));
  const spins = [swirl(-0.34, 1.72, -0.16, 0.44, pink), swirl(0.34, 1.72, -0.16, 0.44, aqua, 2)];
  const eyeSwirls = both(i => [swirl(i * 0.15, 2.2, -0.63, 0.19, i > 0 ? pink : aqua, i + 1)]);
  const jaw = joint(0, 2.02, -0.3, [B(0.34, 0.08, 0.4, belly, 0, 1.98, -0.42), B(0.05, 0.03, 0.34, 0xff3050, 0, 2.03, -0.68), ...both(i => [B(0.04, 0.03, 0.1, 0xff3050, i * 0.04, 2.03, -0.88)])]);
  const head = joint(0, 2, 0, [B(0.48, 0.26, 0.56, skin, 0, 2.17, -0.3), B(0.4, 0.1, 0.4, dark, 0, 2.33, -0.24), ...both(i => [B(0.22, 0.22, 0.04, dark, i * 0.15, 2.2, -0.6), B(0.06, 0.2, 0.06, white, i * 0.13, 1.99, -0.54)]), ...eyeSwirls, jaw]);
  const neck = joint(0, 0.4, 0.2, [B(0.4, 0.55, 0.4, skin, 0, 0.6, 0.18), B(0.38, 0.5, 0.36, skin, 0, 1.05, 0.06), B(0.36, 1, 0.3, skin, 0, 1.6, 0.02), ...[0.5, 0.7, 0.9, 1.1, 1.3].map((y, i) => B(0.28, 0.14, 0.05, i % 2 ? 0xc8a030 : belly, 0, y, -0.03 - (i > 2 ? 0.11 : 0))),
    ...both(i => [B(0.5, 0.62, 0.1, skin, i * 0.36, 1.72, -0.02), B(0.3, 0.9, 0.08, dark, i * 0.24, 1.66, 0.01), B(0.56, 0.5, 0.06, dark, i * 0.36, 1.72, 0.04)]), B(0.2, 0.7, 0.05, belly, 0, 1.68, -0.15), ...spins, head]);
  return group([...coil, neck], { animate(e, t) {
    const charms = e.charm > 0, bites = e.throwing > 0;
    coil.forEach((c, i) => { c.position.x = c.userData.x ??= c.position.x; c.position.x += Math.sin(e.walked * 1.5 - i * 0.8) * 0.05; });
    neck.rotation.z = Math.sin(t * (charms ? 2.2 : 1.3)) * (charms ? 0.16 : 0.06); // sways from side to side
    neck.rotation.x = bites ? -0.55 : 0;
    jaw.rotation.x = bites ? -0.6 : Math.max(0, Math.sin(t * 3)) * -0.08;
    for (const [i, s] of [...spins, ...eyeSwirls].entries()) s.rotation.z = (i % 2 ? 1 : -1) * t * (charms ? 3 : 0.4);
  } });
}

// The Boulder Brute: a heap of rocks and boulders that got up and walked. It pulls rocks out of its back to throw.
export function brute() {
  const rocks = [0x8a8e94, 0x74787e, 0x5e6268, 0x9ca0a4], moss = 0x6a9a40, hot = 0xffa030;
  // A boulder: two boxes turned against each other, so it looks lumpy
  const rock = (x, y, z, w, k = 0, h = w) => [tilt(B(w, h, w * 0.95, rocks[k % 4], x, y, z), 0, k * 0.5, k % 2 ? 0.12 : -0.1), tilt(B(w * 0.82, h * 1.08, w * 0.86, rocks[(k + 1) % 4], x, y, z), 0.2, k * 0.5 + 0.8, 0.15)];
  const legs = both(i => [joint(i * 0.33, 0.75, 0, [...rock(i * 0.33, 0.62, 0, 0.36, i + 2), ...rock(i * 0.35, 0.2, -0.05, 0.46, i + 3, 0.38)])]);
  const arm = (i, held) => joint(i * 0.72, 1.75, 0, [...rock(i * 0.76, 1.68, 0, 0.5, i + 1), ...rock(i * 0.88, 1.24, -0.06, 0.34, i + 2), ...rock(i * 0.92, 0.82, -0.12, 0.54, i + 4), ...held]);
  const ammo = joint(0.92, 0.82, -0.12, rock(0.92, 0.84, -0.62, 0.46, 2));
  const arms = [arm(-1, []), arm(1, [ammo])];
  const head = joint(0, 2.05, -0.1, [...rock(0, 2.3, -0.16, 0.54, 3, 0.46), B(0.5, 0.12, 0.14, rocks[2], 0, 2.45, -0.46), ...both(i => [lit(0.12, 0.09, 0.06, hot, i * 0.13, 2.34, -0.5)]), B(0.34, 0.07, 0.05, 0x2c2e32, 0, 2.15, -0.48), ...[-0.1, 0.02, 0.12].map(x => B(0.06, 0.06, 0.04, rocks[3], x, 2.17, -0.5)), B(0.36, 0.06, 0.34, moss, 0.04, 2.56, -0.1)]);
  return group([...legs, ...arms, head, ...rock(0, 1.5, 0, 1.02, 1, 0.9), ...rock(0, 0.98, 0, 0.72, 2, 0.5), ...rock(-0.3, 1.95, 0.25, 0.42, 3), ...rock(0.3, 1.9, 0.3, 0.38, 5), ...rock(0, 1.5, 0.52, 0.5, 4),
    B(0.3, 0.06, 0.3, moss, -0.3, 2.2, 0.25), lit(0.07, 0.34, 0.05, hot, -0.12, 1.55, -0.58), tilt(lit(0.07, 0.3, 0.05, hot, 0.02, 1.36, -0.58), 0, 0, 0.8), tilt(lit(0.07, 0.24, 0.05, hot, 0.1, 1.62, -0.58), 0, 0, -0.9)], { animate(e, t) {
    legs.forEach((leg, i) => { leg.rotation.x = Math.sin(e.walked * 1.1 + i * Math.PI) * 0.45; });
    arms[0].rotation.x = e.bite > 0.8 ? 1.7 : Math.sin(e.walked * 1.1) * 0.35;
    arms[1].rotation.x = e.throwing > 0 ? 2.2 : 0.2 + Math.sin(t * 1.6) * 0.06;
    ammo.visible = !(e.throwing > 0) && e.reload < 1.8; // a new rock for every throw
    head.rotation.z = Math.sin(t * 1.3) * 0.06;
  } });
}

// The Camo Chameleon: takes on the color of the ground it's on (game.js does that), and grabs at you with a very long tongue
export function chameleon() {
  const green = 0x58c83a, dark = 0x2f8a34, stripe = 0xf8d030, orange = 0xf07828, pink = 0xff5a90;
  const legs = [-0.34, 0.38].flatMap(z => both(i => [joint(i * 0.26, 0.6, z, [tilt(B(0.16, 0.34, 0.18, dark, i * 0.36, 0.48, z), 0, 0, i * 0.5), B(0.14, 0.36, 0.16, green, i * 0.42, 0.2, z), ...[-0.07, 0.07].map(x => B(0.09, 0.08, 0.26, dark, i * 0.42 + x, 0.04, z - 0.06))])]));
  // A curled tail: each piece turns a bit more than the one before
  const tail = joint(0, 0.75, 0.6, Array.from({ length: 11 }, (_, k) => { const a = k * 0.62, r = 0.36 - k * 0.026; return B(0.24 - k * 0.014, 0.17, 0.17, k % 2 ? dark : k % 4 ? green : stripe, 0, 0.72 + Math.sin(a - 1.57) * r + 0.3 - 0.06 * k * 0.2, 0.72 + Math.cos(a - 1.57) * r + 0.12); }));
  const eyeballs = both(i => [joint(i * 0.27, 1.12, -0.82, [B(0.2, 0.26, 0.26, dark, i * 0.28, 1.12, -0.82), B(0.1, 0.17, 0.17, stripe, i * 0.38, 1.12, -0.84), B(0.05, 0.08, 0.08, 0x101014, i * 0.44, 1.12, -0.86)])]);
  const tongue = new THREE.Group(), stem = B(0.09, 0.07, 1, pink, 0, 0, -0.5), tip = B(0.2, 0.16, 0.2, 0xff2a68, 0, 0, -1);
  tongue.add(stem, tip);
  tongue.position.set(0, 0.9, -1.15);
  const head = joint(0, 0.95, -0.55, [B(0.5, 0.42, 0.56, green, 0, 1, -0.8), B(0.38, 0.28, 0.24, green, 0, 0.94, -1.14), B(0.52, 0.06, 0.62, orange, 0, 0.84, -0.86), tilt(B(0.14, 0.44, 0.4, dark, 0, 1.34, -0.52), 0.5), tilt(B(0.08, 0.3, 0.3, orange, 0, 1.5, -0.44), 0.5), ...eyeballs]);
  return group([...legs, tail, head, tongue, B(0.5, 0.52, 1.1, green, 0, 0.78, 0.02), B(0.4, 0.2, 0.9, orange, 0, 0.5, 0.02), ...[-0.36, -0.04, 0.28].map(z => B(0.52, 0.4, 0.13, stripe, 0, 0.82, z)), ...[-0.4, -0.2, 0, 0.2, 0.4].map(z => tilt(B(0.07, 0.16, 0.14, dark, 0, 1.08, z), 0.5))], { animate(e, t) {
    legs.forEach((leg, i) => { leg.rotation.x = Math.sin(e.walked * 1.8 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5; });
    eyeballs.forEach((eye, i) => { eye.rotation.x = Math.sin(t * (1.1 + i * 0.6) + i * 2) * 0.6; }); // each looks its own way
    tail.rotation.x = Math.sin(t * 1.4) * 0.08;
    const out = e.throwing > 0 ? Math.sin(Math.min(1, e.throwing / 0.4) * Math.PI) * Math.max(0.3, (e.tongue ?? 2) - 1.2) : 0;
    tongue.visible = out > 0.05;
    tongue.rotation.x = Math.atan2(0.5, 3);
    stem.scale.z = out || 0.01;
    stem.position.z = -out / 2;
    tip.position.z = -out;
  } });
}

export const NEW_FOES = [golem, slime, witch, pirate, eel, scorpion, spider, ghost];

// The thorny vines that a Thorn Witch grows. They come up slowly, so there's time to step away.
export function thornsModel() {
  const vines = [[0, 0, 0, 0, 1.1], [0.45, 0.2, 0.3, -0.4, 0.8], [-0.4, 0.3, -0.2, 0.45, 0.9], [0.2, -0.45, 0.45, 0.1, 0.75], [-0.35, -0.35, -0.4, -0.2, 0.7], [0.7, -0.2, 0.1, -0.6, 0.5], [-0.75, 0, 0.1, 0.6, 0.5]];
  return group(vines.flatMap(([x, z, a, b, tall], i) => [joint(x, 0, z, [tilt(B(0.13, tall, 0.13, i % 2 ? 0x3a6034 : 0x4a7a40, x, tall / 2, z), a, 0, b), ...[0.3, 0.6, 0.9].map((h, k) => tilt(B(0.3, 0.05, 0.05, 0xd8c890, x - b * h * tall * 0.9, h * tall, z + a * h * tall * 0.9), 0, k * 1.2, 0)), ...(i < 2 ? [lit(0.2, 0.2, 0.2, 0xff50c0, x - b * tall * 0.95, tall, z + a * tall * 0.95)] : [])])]));
}
