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

// A Red Panda Warrior, from the Panda King's army: a gold headband and a red scarf, and a big striped tail
export function redPanda() {
  const fur = 0xb8481c, cream = 0xf6ead2, dark = 0x2a1612, ring = 0xe09048, gold = 0xf0c030, red = 0xb8202c;
  const legs = [-0.24, 0.24].flatMap(z => both(i => [joint(i * 0.15, 0.36, z, [B(0.16, 0.34, 0.18, dark, i * 0.15, 0.19, z), B(0.18, 0.1, 0.26, dark, i * 0.15, 0.05, z - 0.04), ...[-0.05, 0.05].map(x => B(0.03, 0.04, 0.07, cream, i * 0.15 + x, 0.03, z - 0.19))])]));
  const tail = [0, 1, 2, 3, 4].map(k => joint(0, 0.5, 0.38 + k * 0.17, [B(0.22 + (k % 4 ? 0.05 : 0), 0.22 + (k % 4 ? 0.05 : 0), 0.19, k === 4 ? dark : k % 2 ? ring : fur, 0, 0.52 + k * 0.05, 0.46 + k * 0.17)]));
  const jaw = joint(0, 0.66, -0.56, [B(0.2, 0.06, 0.16, cream, 0, 0.62, -0.64), ...both(i => [B(0.035, 0.06, 0.03, 0xffffff, i * 0.06, 0.67, -0.7)])]);
  const head = joint(0, 0.72, -0.34, [B(0.52, 0.42, 0.4, fur, 0, 0.82, -0.44), B(0.54, 0.16, 0.34, cream, 0, 0.69, -0.45), B(0.24, 0.15, 0.14, cream, 0, 0.72, -0.68), B(0.09, 0.06, 0.05, dark, 0, 0.78, -0.76), ...both(i => [B(0.17, 0.2, 0.1, fur, i * 0.22, 1.1, -0.4), B(0.11, 0.14, 0.04, cream, i * 0.22, 1.1, -0.46), B(0.07, 0.24, 0.03, 0x8a3010, i * 0.15, 0.74, -0.645), tilt(lit(0.1, 0.085, 0.03, 0xffe040, i * 0.13, 0.85, -0.65), 0, 0, i * 0.25), lit(0.035, 0.07, 0.03, dark, i * 0.12, 0.85, -0.665), tilt(B(0.15, 0.05, 0.05, cream, i * 0.14, 0.935, -0.65), 0, 0, i * 0.45)]),
    B(0.56, 0.08, 0.44, gold, 0, 0.99, -0.44), lit(0.09, 0.07, 0.03, 0xff3050, 0, 0.99, -0.665), ...both(i => [tilt(B(0.06, 0.05, 0.3, gold, i * 0.07, 0.97, -0.1), i * 0.2 - 0.3)]), jaw]);
  return group([...legs, ...tail, head, B(0.44, 0.38, 0.8, fur, 0, 0.5, 0.02), B(0.36, 0.1, 0.72, dark, 0, 0.3, 0.02), B(0.48, 0.12, 0.2, red, 0, 0.64, -0.3), tilt(B(0.14, 0.05, 0.34, red, 0.1, 0.72, -0.08), 0.25)], { animate(e, t) {
    const leaps = e.pounce > 0, step = Math.sin(e.walked * 1.5) * 0.7;
    legs.forEach((leg, i) => { leg.rotation.x = leaps ? (i < 2 ? 1.1 : -0.9) : (i === 0 || i === 3 ? 1 : -1) * step; });
    tail.forEach((part, k) => { part.position.x = Math.sin(t * 4 - k * 0.6) * 0.035 * (k + 1); });
    jaw.rotation.x = leaps || e.bite > 0.7 ? -0.6 : 0;
    head.rotation.z = Math.sin(t * 2.3) * 0.06;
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

// The Twister: an angry little tornado with things spinning round in it
export function twister() {
  const grays = [0xb8c4d0, 0x98a6b4, 0xd4dce4, 0x8494a4], eye = 0xfff06a;
  const rings = Array.from({ length: 9 }, (_, k) => { const w = 0.26 + k * 0.125, y = 0.12 + k * 0.23; return joint(0, y, 0, [B(w, 0.15, w, grays[k % 4], 0, y, 0), tilt(B(w * 0.92, 0.12, w * 0.92, grays[(k + 1) % 4], 0, y + 0.06, 0), 0, 0.78), B(0.14, 0.1, w * 0.5, 0xf4f8fc, w * 0.5, y, 0)]); });
  const bits = [[0x58a840, 0.7, 0.6, 0.2], [0x8a5a30, 0.85, 1.1, 0.24], [0xd03038, 0.95, 1.6, 0.18], [0x58a840, 1, 1.9, 0.16], [0xe8b030, 0.8, 0.9, 0.16]].map(([c, r, y, w], k) => { const g = joint(0, y, 0, [tilt(B(w, w, w, c, r, y, 0), 0.5, 0.5, 0.3)]); g.rotation.y = k * 1.3; return g; });
  const face = joint(0, 1.6, 0, [...both(i => [B(0.3, 0.26, 0.06, 0x2c3440, i * 0.24, 1.66, -0.68), tilt(lit(0.2, 0.13, 0.05, eye, i * 0.24, 1.65, -0.72), 0, 0, i * 0.35)]), B(0.46, 0.16, 0.06, 0x2c3440, 0, 1.32, -0.64), ...[-0.14, 0, 0.14].map(x => B(0.07, 0.09, 0.05, 0xffffff, x, 1.35, -0.67))]);
  return group([...rings, ...bits, face], { animate(e, t) {
    rings.forEach((ring, k) => { ring.rotation.y = t * (9 - k * 0.5) + k; ring.position.x = Math.sin(t * 3 + k * 0.5) * 0.02 * k; ring.position.z = Math.cos(t * 2.6 + k * 0.5) * 0.02 * k; });
    bits.forEach((bit, k) => { bit.rotation.y = t * (4 + k * 0.4) + k * 1.3; });
    face.position.x = Math.sin(t * 3 + 3.5) * 0.14;
  } });
}

// The Jack-o'-Boomer: a pumpkin head on a body of vines. It swells up, glows and goes boom
export function boomer() {
  const orange = 0xf08020, deep = 0xc8600f, vine = 0x4a8a2c, leaf = 0x6ab83c, fire = 0xffe060;
  const legs = both(i => [joint(i * 0.17, 0.5, 0, [B(0.15, 0.5, 0.15, vine, i * 0.17, 0.25, 0), B(0.22, 0.1, 0.34, 0x3a6a22, i * 0.17, 0.05, -0.06)])]);
  const arms = both(i => [joint(i * 0.28, 0.98, 0, [tilt(B(0.11, 0.55, 0.11, vine, i * 0.38, 0.76, -0.06), 0, 0, i * 0.35), B(0.24, 0.08, 0.2, leaf, i * 0.48, 0.5, -0.08)])]);
  const glow = [...both(i => [tilt(lit(0.2, 0.2, 0.05, fire, i * 0.2, 1.62, -0.48), 0, 0, 0.78)]), tilt(lit(0.1, 0.1, 0.05, fire, 0, 1.47, -0.48), 0, 0, 0.78), lit(0.56, 0.1, 0.05, fire, 0, 1.28, -0.48), ...[-0.22, 0, 0.22].map(x => lit(0.1, 0.1, 0.05, fire, x, 1.35 - Math.abs(x) * 0.2 + (x ? 0.06 : -0.14), -0.48))];
  const fuse = lit(0.13, 0.13, 0.13, 0xff5030, 0.1, 2.24, 0);
  const head = joint(0, 1.05, 0, [B(0.92, 0.78, 0.9, orange, 0, 1.46, 0), B(1.02, 0.6, 0.6, orange, 0, 1.46, 0), B(0.6, 0.6, 1, deep, 0, 1.46, 0.04), ...[-0.3, 0, 0.3].map(x => B(0.06, 0.8, 0.92, deep, x, 1.46, 0)), tilt(B(0.14, 0.34, 0.14, vine, 0.04, 1.98, 0), 0, 0, -0.2), B(0.34, 0.05, 0.24, leaf, -0.2, 1.88, 0.05), fuse, ...glow]);
  return group([...legs, ...arms, head, B(0.34, 0.56, 0.26, vine, 0, 0.78, 0), B(0.38, 0.1, 0.3, leaf, 0, 0.98, 0)], { animate(e, t) {
    const full = e.swell > 0 ? 1 - e.swell / 1.2 : 0; // 0 to 1 as it gets ready
    legs.forEach((leg, i) => { leg.rotation.x = Math.sin(e.walked * 1.6 + i * Math.PI) * 0.7; });
    arms.forEach((arm, i) => { arm.rotation.x = 1.3 + Math.sin(t * 5 + i * 2) * 0.25 + full; });
    head.scale.setScalar(1 + full * 0.4 + (full ? Math.sin(t * 14) * 0.03 : 0));
    head.rotation.z = Math.sin(t * 2.4) * 0.07;
    fuse.visible = full > 0;
  } });
}

// The Hornet Queen, and the little hornets she calls
export function hornet() {
  const all = new THREE.Group(), gold = 0xf8c020, black = 0x24202a, wingColor = 0xd8f0ff, eye = 0xff3060;
  const wings = both(i => [joint(i * 0.16, 1, 0, [B(0.95, 0.03, 0.42, wingColor, i * 0.66, 1.03, -0.05), B(0.66, 0.03, 0.34, 0xb8dcf4, i * 0.5, 0.99, 0.32)])]);
  const tail = joint(0, 0.75, 0.3, [0.58, 0.64, 0.56, 0.44, 0.3].map((w, k) => B(w, w * 0.9, 0.22, k % 2 ? black : gold, 0, 0.72 - k * 0.07, 0.42 + k * 0.2)).concat([tilt(B(0.1, 0.1, 0.4, black, 0, 0.36, 1.42), 0.4), lit(0.06, 0.06, 0.14, 0x9aff50, 0, 0.27, 1.64)]));
  const crown = [B(0.4, 0.1, 0.36, 0xffe060, 0, 1.2, -0.52), ...[-0.15, 0, 0.15].map(x => B(0.08, x ? 0.14 : 0.22, 0.08, 0xffe060, x, x ? 1.3 : 1.34, -0.66)), lit(0.08, 0.08, 0.04, eye, 0, 1.2, -0.71)];
  const body = [B(0.46, 0.46, 0.46, black, 0, 0.82, 0), B(0.5, 0.16, 0.4, gold, 0, 0.98, 0), B(0.48, 0.44, 0.42, gold, 0, 0.92, -0.5), ...both(i => [lit(0.16, 0.24, 0.16, eye, i * 0.2, 0.98, -0.66), tilt(B(0.05, 0.36, 0.05, black, i * 0.14, 1.28, -0.74), -0.6, 0, i * -0.3), tilt(B(0.08, 0.16, 0.08, black, i * 0.1, 0.68, -0.72), 0, 0, i * 0.4), ...[-0.12, 0.05, 0.2].map(z => tilt(B(0.06, 0.4, 0.06, black, i * 0.26, 0.46, z), 0, 0, i * 0.3))])];
  all.add(...wings, tail, ...body, ...crown);
  return group([all], { animate(e, t) {
    all.scale.setScalar(e.small ? 0.42 : 1);
    for (const part of crown) part.visible = !e.small;
    wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * Math.sin(t * 45 + e.phase) * 0.5; });
    tail.rotation.x = e.dash > 0 ? 0.9 : Math.sin(t * 2.5) * 0.12 + 0.1; // the sting comes forward
    all.rotation.x = e.throwing > 0 ? 0.5 : 0;
  } });
}

// The two villains from the superhero figurines
const walker = (suit, boot, w) => both(i => [joint(i * w, 0.78, 0, [B(0.22, 0.62, 0.26, suit, i * w, 0.46, 0), B(0.25, 0.2, 0.36, boot, i * w, 0.1, -0.04)])]);
// Professor Tick-Tock: a top hat, a cape and a clock on his chest. He holds up a pocket watch to slow you down.
export function tickTock() {
  const suit = 0x4a3a2a, brass = 0xd8a030, purple = 0x6a2a7a, skin = 0xe0b088, white = 0xf4f0e8, black = 0x2a2420, time = 0xc070ff;
  const legs = walker(suit, black, 0.15);
  const sleeve = i => [B(0.19, 0.56, 0.22, suit, i * 0.39, 1.16, 0), B(0.22, 0.1, 0.25, brass, i * 0.39, 0.92, 0), B(0.16, 0.15, 0.18, white, i * 0.39, 0.81, 0)];
  const cane = joint(-0.39, 1.4, 0, [...sleeve(-1), B(0.06, 0.06, 1.05, black, -0.39, 0.78, -0.32), B(0.16, 0.16, 0.16, brass, -0.39, 0.78, -0.86)]);
  const hands = [0.14, 0.1].map(h => { const g = new THREE.Group(); g.position.set(0.39, 0.5, -0.1); g.add(B(0.025, h, 0.02, black, 0, h / 2, 0)); return g; });
  const shine = lit(0.34, 0.34, 0.04, time, 0.39, 0.5, -0.045);
  const dial = joint(0.39, 0.76, -0.05, [B(0.03, 0.16, 0.03, brass, 0.39, 0.72, -0.05), shine, B(0.3, 0.3, 0.07, brass, 0.39, 0.5, -0.05), lit(0.23, 0.23, 0.03, 0xfff8e0, 0.39, 0.5, -0.085), ...hands]); // hangs from his hand
  const watch = joint(0.39, 1.4, 0, [...sleeve(1), dial]);
  const gear = (x, y, z, size, color) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(...[0, 1, 2, 3].map(k => tilt(B(size, size * 0.24, 0.06, color, 0, 0, 0), 0, 0, k * Math.PI / 4)), B(size * 0.5, size * 0.5, 0.08, color, 0, 0, 0), B(size * 0.2, size * 0.2, 0.1, black, 0, 0, 0)); return g; };
  const gears = [gear(-0.3, 1.72, 0.3, 0.56, brass), gear(0.27, 1.6, 0.32, 0.42, 0xa86828), gear(0.02, 1.2, 0.34, 0.5, 0x8a929c)];
  const face = [0.15, 0.1].map(h => { const g = new THREE.Group(); g.position.set(0, 1.2, -0.215); g.add(B(0.025, h, 0.02, black, 0, h / 2, 0)); return g; });
  const head = joint(0, 1.45, 0, [B(0.36, 0.36, 0.36, skin, 0, 1.64, 0), B(0.39, 0.13, 0.39, purple, 0, 1.68, 0), ...both(i => [lit(0.12, 0.1, 0.03, 0xffe060, i * 0.09, 1.68, -0.2), tilt(B(0.16, 0.04, 0.05, white, i * 0.1, 1.77, -0.2), 0, 0, i * 0.5), tilt(B(0.19, 0.06, 0.06, white, i * 0.1, 1.55, -0.2), 0, 0, i * 0.35), B(0.08, 0.2, 0.3, white, i * 0.21, 1.62, 0.04)]), B(0.07, 0.1, 0.07, 0xd09a70, 0, 1.62, -0.21), B(0.12, 0.04, 0.03, 0x501018, 0, 1.5, -0.185),
    B(0.62, 0.05, 0.62, black, 0, 1.84, 0), B(0.4, 0.4, 0.4, black, 0, 2.04, 0), B(0.42, 0.08, 0.42, purple, 0, 1.9, 0), B(0.12, 0.12, 0.03, brass, 0.1, 1.92, -0.22)]);
  const cape = joint(0, 1.45, 0.17, [B(0.66, 0.95, 0.05, purple, 0, 0.98, 0.2), B(0.6, 0.06, 0.06, brass, 0, 0.5, 0.2)]);
  return group([...legs, cane, watch, head, cape, ...gears, ...face, B(0.5, 0.64, 0.32, suit, 0, 1.12, 0), B(0.52, 0.09, 0.34, brass, 0, 0.82, 0), B(0.3, 0.3, 0.04, brass, 0, 1.2, -0.17), B(0.24, 0.24, 0.03, 0xf8f4e4, 0, 1.2, -0.19), B(0.4, 0.1, 0.36, purple, 0, 1.44, 0)], { animate(e, t) {
    const step = Math.sin(e.walked) * 0.6, magic = e.watch > 0;
    legs[0].rotation.x = step; legs[1].rotation.x = -step;
    cane.rotation.x = e.throwing > 0 || e.bite > 0.7 ? 1.9 : -step * 0.6;
    watch.rotation.x = magic ? 1.75 : step * 0.5;
    dial.rotation.set(-watch.rotation.x, 0, magic ? Math.sin(t * 5) * 0.4 : 0);
    shine.scale.setScalar(magic ? 1.5 + Math.sin(t * 16) * 0.3 : 0.9);
    hands.forEach((h, i) => { h.rotation.z = -t * (magic ? 14 : 1) / (i * 6 + 1); });
    face.forEach((h, i) => { h.rotation.z = -Math.floor(t * 2) * 0.5 / (i * 5 + 1); });
    gears.forEach((g, i) => { g.rotation.z = (i % 2 ? -1 : 1) * t * (magic ? 7 : 1.6); });
    cape.rotation.x = -0.12 - Math.abs(step) * 0.35 - Math.sin(t * 2) * 0.05;
    head.rotation.z = Math.sin(t * 1.6) * 0.06;
  } });
}
// Baron Bolt: a mad machine man with coils on his shoulders. He zaps, steals batteries and hides in an electric shield.
export function baronBolt() {
  const suit = 0x23262e, lime = 0x9cf02a, skin = 0x9ab8a0, steel = 0xc8ccd2, dark = 0x14161c;
  const legs = walker(suit, lime, 0.18), arms = both(i => [joint(i * 0.47, 1.42, 0, [B(0.24, 0.5, 0.26, suit, i * 0.47, 1.2, 0), B(0.3, 0.34, 0.32, steel, i * 0.47, 0.9, 0), lit(0.32, 0.06, 0.34, lime, i * 0.47, 0.98, 0), lit(0.32, 0.06, 0.34, lime, i * 0.47, 0.84, 0), B(0.2, 0.14, 0.22, dark, i * 0.47, 0.68, 0), ...[-0.07, 0.07].map(x => lit(0.05, 0.12, 0.05, 0xe8ffb0, i * 0.47 + x, 0.58, 0))])]);
  const coils = both(i => [B(0.1, 0.34, 0.1, steel, i * 0.36, 1.66, 0.06), ...[1.56, 1.66, 1.76].map((y, k) => B(0.24 - k * 0.04, 0.045, 0.24 - k * 0.04, 0xd08030, i * 0.36, y, 0.06)), lit(0.15, 0.15, 0.15, 0xe8ffb0, i * 0.36, 1.88, 0.06)]);
  const arcs = [0, 1, 2, 3, 4].map(k => lit(0.17, 0.035, 0.035, 0xfff8a0, -0.28 + k * 0.14, 1.95, 0.06));
  const head = joint(0, 1.5, 0, [B(0.38, 0.4, 0.38, skin, 0, 1.68, 0), B(0.41, 0.15, 0.41, suit, 0, 1.72, 0), ...both(i => [tilt(lit(0.13, 0.08, 0.03, 0xff3030, i * 0.1, 1.72, -0.21), 0, 0, i * 0.3), B(0.12, 0.09, 0.09, steel, i * 0.24, 1.56, 0.02), B(0.05, 0.14, 0.14, steel, i * 0.31, 1.56, 0.02)]), B(0.26, 0.09, 0.03, 0x1a1014, 0, 1.55, -0.19), ...[-0.08, 0, 0.08].map(x => B(0.05, 0.05, 0.03, 0xffffff, x, 1.56, -0.2)),
    ...[[-0.14, 0.2], [-0.04, 0.3], [0.07, 0.3], [0.17, 0.2]].map(([z, h]) => lit(0.1, h, 0.09, lime, 0, 1.88 + h / 2, z))]);
  const cape = joint(0, 1.48, 0.2, [B(0.78, 1.02, 0.05, lime, 0, 0.98, 0.24), B(0.66, 0.9, 0.05, 0x6ab010, 0, 1, 0.21)]);
  const pack = [0, 1, 2].map(k => lit(0.2, 0.08, 0.03, k ? lime : 0xff4040, 0, 1.3 - k * 0.12, -0.215));
  const bubble = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.22, depthWrite: false }));
  const net = new THREE.Mesh(new THREE.IcosahedronGeometry(1.27, 1), new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.8 }));
  for (const [part, color] of [[bubble, lime], [net, 0xe8ffb0]]) { part.position.y = 1.08; part.userData = { color: new THREE.Color(color), glow: true }; }
  return group([...legs, ...arms, ...coils, ...arcs, head, cape, ...pack, bubble, net, B(0.64, 0.66, 0.38, suit, 0, 1.14, 0), B(0.66, 0.1, 0.4, lime, 0, 0.82, 0), B(0.3, 0.44, 0.04, dark, 0, 1.18, -0.195), B(0.12, 0.06, 0.03, steel, 0, 1.42, -0.2)], { animate(e, t) {
    const step = Math.sin(e.walked) * 0.55, zaps = e.charge || e.throwing > 0, safe = e.shield > 0;
    legs[0].rotation.x = step; legs[1].rotation.x = -step;
    arms[0].rotation.x = safe ? 2.6 : e.bite > 0.7 ? 1.4 : -step;
    arms[1].rotation.x = safe ? 2.6 : zaps ? 1.6 + Math.sin(t * 40) * 0.04 : e.bite > 0.7 ? 1.4 : step;
    arcs.forEach((arc, i) => { arc.position.y = 1.9 + Math.sin(Math.floor(t * 18) * 2.3 + i * 1.9) * 0.1; arc.rotation.z = Math.sin(Math.floor(t * 18) * 1.7 + i * 2.6) * 0.9; arc.visible = zaps || safe || Math.floor(t * 9) % 4 < 2; });
    pack.forEach((part, k) => { part.visible = zaps || Math.floor(t * 3) % 4 !== k; });
    bubble.visible = net.visible = safe;
    net.rotation.set(t, t * 1.4, 0);
    bubble.scale.setScalar(1 + Math.sin(t * 12) * 0.02);
    cape.rotation.x = -0.12 - Math.abs(step) * 0.35 - Math.sin(t * 2) * 0.05;
  } });
}

// The Poison Piranha: a big-jawed fish that spits poison under water
export function piranha() {
  const all = new THREE.Group(), scale = 0x2a5a3a, dark = 0x16301f, belly = 0xc03828, toxic = 0x9aff30, purple = 0x7a30b0, bone = 0xfff8e0;
  const teeth = (y, z, up) => [-0.17, -0.085, 0, 0.085, 0.17].map(x => tilt(B(0.065, 0.13, 0.045, bone, x, y, z), up ? 0.12 : -0.12)).concat(both(i => [0.1, 0.22].map(k => B(0.045, 0.11, 0.06, bone, i * 0.19, y, z + k))));
  const jaw = joint(0, 0.36, -0.22, [B(0.46, 0.16, 0.5, belly, 0, 0.24, -0.44), B(0.4, 0.05, 0.3, 0x50101c, 0, 0.33, -0.44), ...teeth(0.37, -0.66, true)]);
  const tail = joint(0, 0.5, 0.42, [B(0.2, 0.3, 0.26, scale, 0, 0.5, 0.52), tilt(B(0.06, 0.44, 0.2, purple, 0, 0.7, 0.76), -0.6), tilt(B(0.06, 0.44, 0.2, purple, 0, 0.3, 0.76), 0.6)]);
  const fins = both(i => [joint(i * 0.24, 0.36, -0.02, [tilt(B(0.3, 0.05, 0.22, purple, i * 0.38, 0.32, 0.04), 0, i * -0.4, i * -0.4)])]);
  const sacs = both(i => [lit(0.05, 0.17, 0.2, toxic, i * 0.245, 0.4, -0.18)]); // where the poison is
  all.add(jaw, tail, ...fins, ...sacs, B(0.46, 0.66, 0.66, scale, 0, 0.55, 0.04), B(0.36, 0.48, 0.3, scale, 0, 0.53, 0.36), B(0.48, 0.24, 0.6, belly, 0, 0.27, 0.06), B(0.48, 0.34, 0.42, scale, 0, 0.62, -0.42), B(0.34, 0.14, 0.1, dark, 0, 0.58, -0.64), ...teeth(0.43, -0.63, false),
    ...both(i => [B(0.03, 0.2, 0.2, 0xfff060, i * 0.245, 0.66, -0.42), lit(0.03, 0.12, 0.08, 0xd01020, i * 0.258, 0.65, -0.44), tilt(B(0.1, 0.07, 0.3, dark, i * 0.22, 0.79, -0.43), 0.35), ...[[0.1, 0.1], [0.24, 0.3], [0.34, 0.02]].map(([z, y]) => lit(0.02, 0.07, 0.07, toxic, i * (z > 0.3 ? 0.19 : 0.24), 0.45 + y, z))]),
    ...[-0.2, 0, 0.2, 0.38].map((z, k) => tilt(B(0.06, 0.36 - k * 0.05, 0.14, purple, 0, 0.98 - k * 0.06, z), 0.45)), tilt(B(0.05, 0.22, 0.18, purple, 0, 0.08, 0.2), -0.5));
  return group([all], { animate(e, t) {
    const fast = e.dash > 0 ? 26 : 13, spits = e.throwing > 0;
    all.rotation.y = Math.sin(t * fast) * 0.1;
    tail.rotation.y = Math.sin(t * fast - 1) * 0.55;
    fins.forEach((fin, i) => { fin.rotation.z = Math.sin(t * 9 + i * 3) * 0.35; });
    jaw.rotation.x = spits ? -0.75 : e.dash > 0 ? -0.35 - Math.abs(Math.sin(t * 14)) * 0.4 : -0.12 - Math.max(0, Math.sin(t * 5)) * 0.15;
    sacs.forEach(sac => sac.scale.setScalar(spits ? 1.5 : 1 + Math.sin(t * 4) * 0.15));
  } });
}

// The Screech Eagle: a huge red eagle with black zigzags that screams rings of sound
export function eagle() {
  const all = new THREE.Group(), feather = 0xd8261e, dark = 0x8e1410, white = 0xe8342a, black = 0x141012, gold = 0xf0b020, blue = 0x50e8ff;
  // A zigzag of black strips from x0 to x1, seen from above and below
  const zigzag = (i, x0, x1, y, z, n, tall, deep) => Array.from({ length: n }, (_, k) => { const w = (x1 - x0) / n; return tilt(B(Math.hypot(w, deep) + 0.02, tall, 0.085, black, i * (x0 + w * (k + 0.5)), y, z), 0, (k % 2 ? 1 : -1) * i * Math.atan2(deep, w), 0); });
  const wings = both(i => {
    const tip = joint(i * 0.95, 0.8, 0.05, [...zigzag(i, 0.94, 1.66, 0.8, 0.02, 5, 0.085, 0.16), ...zigzag(i, 1.0, 1.62, 0.78, 0.38, 4, 0.066, 0.12), B(0.75, 0.07, 0.5, feather, i * 1.3, 0.8, 0.05), ...[0, 1, 2, 3].map(k => tilt(B(0.17, 0.05, 0.66 - k * 0.07, k % 2 ? feather : dark, i * (1.08 + k * 0.19), 0.78, 0.46 - k * 0.05), 0, i * (0.1 + k * 0.12))), ...[0, 1, 2, 3].map(k => tilt(lit(0.12, 0.055, 0.1, blue, i * (1.11 + k * 0.215), 0.78, 0.76 - k * 0.085), 0, i * (0.1 + k * 0.12)))]);
    const wing = joint(i * 0.24, 0.8, 0.05, [...zigzag(i, 0.26, 0.95, 0.8, 0.06, 5, 0.115, 0.17), ...zigzag(i, 0.28, 0.95, 0.78, 0.46, 5, 0.066, 0.14), B(0.74, 0.1, 0.56, feather, i * 0.6, 0.8, 0.05), B(0.78, 0.13, 0.12, dark, i * 0.6, 0.81, -0.22), ...[0, 1, 2, 3].map(k => B(0.17, 0.05, 0.62, k % 2 ? dark : feather, i * (0.34 + k * 0.185), 0.78, 0.46)), tip]);
    tip.position.set(i * 0.71, 0, 0);
    return [Object.assign(wing, { tip })];
  });
  const jaw = joint(0, 1.06, -0.72, [B(0.14, 0.05, 0.24, 0xc88a10, 0, 1.03, -0.84), B(0.08, 0.03, 0.16, 0xc02040, 0, 1.06, -0.8)]);
  const head = joint(0, 1, -0.42, [B(0.34, 0.32, 0.3, white, 0, 1, -0.4), B(0.38, 0.34, 0.38, white, 0, 1.16, -0.58), B(0.18, 0.13, 0.28, gold, 0, 1.14, -0.86), B(0.14, 0.15, 0.08, gold, 0, 1.06, -1.01), ...both(i => [tilt(lit(0.04, 0.1, 0.13, 0xffe830, i * 0.195, 1.19, -0.66), 0.3), tilt(B(0.1, 0.07, 0.26, dark, i * 0.17, 1.28, -0.66), 0.35), tilt(B(0.07, 0.24, 0.07, white, i * 0.1, 1.38, -0.4), 0.9), tilt(B(0.05, 0.2, 0.05, dark, i * 0.1, 1.45, -0.28), 1)]), ...both(i => [0, 1, 2].map(k => tilt(B(0.03, 0.06, 0.14, black, i * 0.19, 1.06 + k * 0.012, -0.72 + k * 0.11), (k % 2 ? 1 : -1) * 0.8))), jaw]);
  const legs = both(i => [joint(i * 0.15, 0.52, 0.12, [B(0.16, 0.22, 0.18, feather, i * 0.15, 0.44, 0.12), B(0.08, 0.18, 0.08, gold, i * 0.15, 0.28, 0.1), ...[-0.07, 0, 0.07].map(x => B(0.045, 0.06, 0.2, gold, i * 0.15 + x, 0.18, 0.03)), ...[-0.07, 0, 0.07].map(x => B(0.03, 0.1, 0.05, dark, i * 0.15 + x, 0.14, -0.08))])]);
  const tail = joint(0, 0.78, 0.5, [...[-0.18, 0, 0.18].map(x => tilt(B(0.18, 0.05, 0.55, white, x * 1.2, 0.76, 0.76), 0, x * 1.4)), ...[0, 1, 2, 3].map(k => tilt(B(0.17, 0.07, 0.045, black, -0.22 + k * 0.147, 0.76, 0.84), 0, (k % 2 ? 1 : -1) * 0.7))]);
  const throat = [0, 1, 2].map(k => lit(0.3 - k * 0.07, 0.045, 0.03, blue, 0, 0.9 - k * 0.1, -0.52 + k * 0.02));
  all.add(...wings, head, ...legs, tail, tilt(B(0.48, 0.46, 1, feather, 0, 0.74, 0.06), 0.1), B(0.4, 0.4, 0.2, dark, 0, 0.76, -0.4), ...throat,
    ...both(i => [0, 1, 2, 3, 4, 5].map(k => tilt(B(0.03, 0.08, 0.2, black, i * 0.243, 0.78 - k * 0.006, -0.36 + k * 0.15), (k % 2 ? 1 : -1) * 0.75, 0, 0))), // along its sides
    ...[0.68, 0.58].flatMap(y => [0, 1, 2, 3].map(k => tilt(B(0.13, 0.05, 0.03, black, -0.15 + k * 0.1, y, -0.505), 0, 0, (k % 2 ? 1 : -1) * 0.75))), // across its chest
    ...[0, 1, 2, 3, 4, 5].map(k => tilt(B(0.2, 0.03, 0.08, black, 0, 0.985 - k * 0.012, -0.28 + k * 0.13), 0.1, (k % 2 ? 1 : -1) * 0.65, 0)), // and its back
  );
  return group([all], { animate(e, t) {
    const dives = e.dash > 0, screams = e.scream > 0 || e.throwing > 0, flap = dives ? 0.75 : Math.sin(t * 6.5 + e.phase) * 0.5;
    wings.forEach((wing, i) => { const side = i ? 1 : -1; wing.rotation.z = side * flap; wing.rotation.y = dives ? side * -0.7 : 0; wing.tip.rotation.z = side * (dives ? 0 : Math.sin(t * 6.5 + e.phase - 0.9) * 0.45); });
    all.rotation.x = dives ? -0.55 : screams ? 0.3 : 0.08;
    head.rotation.x = e.scream > 0 ? 0.5 : screams ? -0.45 : Math.sin(t * 1.7) * 0.06; // head back to breathe in, then forward
    jaw.rotation.x = e.scream > 0 ? -0.35 : screams ? -0.95 : 0;
    legs.forEach(leg => { leg.rotation.x = dives ? 0.9 : -0.5; });
    throat.forEach((part, k) => { part.visible = !(e.scream > 0) || Math.floor(t * 14) % 3 === k; });
    tail.rotation.x = Math.sin(t * 2) * 0.1;
  } });
}
// One ring of an eagle's scream, facing -z. It grows as it flies.
export function screamRing() {
  const parts = [[1, 0xa8f6ff, 0.85], [0.82, 0x40c8ff, 0.5]].flatMap(([far, color, opacity]) => Array.from({ length: 18 }, (_, i) => {
    const a = i / 18 * Math.PI * 2, part = tilt(lit(far * 0.37, 0.07, 0.07, color, Math.cos(a) * far, Math.sin(a) * far, 0), 0, 0, a + Math.PI / 2);
    Object.assign(part.material, { transparent: true, opacity, depthWrite: false });
    part.userData.fade = opacity;
    return part;
  }));
  return group(parts);
}

// The Turbo Turtle: an evil racing turtle with a spiky shell. It tucks in and spins at you.
export function turtle() {
  const shell = 0x24362a, rim = 0x8a1a1a, skin = 0x6a8a2a, dark = 0x3a4e18, bone = 0xf0e8d0, hot = 0xff3a1a, steel = 0x8a929c;
  const legs = [-0.34, 0.36].flatMap(z => both(i => [joint(i * 0.4, 0.34, z, [B(0.24, 0.2, 0.26, skin, i * 0.48, 0.26, z), B(0.22, 0.22, 0.28, dark, i * 0.54, 0.11, z - 0.04), ...[-0.07, 0, 0.07].map(x => B(0.05, 0.06, 0.1, bone, i * 0.54 + x, 0.04, z - 0.22))])]));
  const jaw = joint(0, 0.48, -0.62, [B(0.28, 0.07, 0.3, dark, 0, 0.42, -0.82), ...both(i => [B(0.05, 0.1, 0.05, bone, i * 0.09, 0.49, -0.93)])]);
  const head = joint(0, 0.5, -0.5, [B(0.22, 0.2, 0.3, dark, 0, 0.5, -0.56), B(0.38, 0.3, 0.36, skin, 0, 0.62, -0.78), tilt(B(0.2, 0.16, 0.16, 0xc8a83a, 0, 0.56, -0.99), 0.5), ...both(i => [tilt(lit(0.13, 0.1, 0.03, 0xffe030, i * 0.105, 0.67, -0.97), 0, 0, i * 0.3), lit(0.04, 0.08, 0.03, 0xd01010, i * 0.09, 0.665, -0.985), tilt(B(0.18, 0.06, 0.08, 0x1a2410, i * 0.11, 0.755, -0.96), 0, 0, i * 0.45), tilt(B(0.05, 0.2, 0.05, bone, i * 0.13, 0.84, -0.7), 0.5, 0, i * -0.3)]), jaw]);
  const tail = joint(0, 0.35, 0.6, [B(0.14, 0.12, 0.26, skin, 0, 0.33, 0.74), B(0.08, 0.08, 0.16, bone, 0, 0.35, 0.92)]);
  const spike = (x, y, z, a, b) => {
    const g = tilt(new THREE.Group(), a, 0, b);
    g.add(B(0.16, 0.14, 0.16, 0x4a4038, 0, 0, 0), B(0.1, 0.16, 0.1, bone, 0, 0.13, 0), B(0.05, 0.1, 0.05, bone, 0, 0.25, 0));
    g.position.set(x, y, z);
    return g;
  };
  const flames = both(i => [joint(i * 0.3, 0.56, 0.84, [lit(0.13, 0.13, 0.26, 0xff8a20, i * 0.3, 0.56, 0.96), lit(0.07, 0.07, 0.36, 0xffe060, i * 0.3, 0.56, 1.02)])]);
  const cracks = [[0.03, 0.02, 0.9, 0, 0.965, 0], [0.7, 0.02, 0.03, 0, 0.965, 0.2], [0.7, 0.02, 0.03, 0, 0.965, -0.2], [0.02, 0.26, 0.03, 0.475, 0.72, 0.16], [0.02, 0.26, 0.03, -0.475, 0.72, 0.16], [0.02, 0.26, 0.03, 0.475, 0.72, -0.18], [0.02, 0.26, 0.03, -0.475, 0.72, -0.18]].map(a => lit(...a.slice(0, 3), hot, ...a.slice(3)));
  const body = joint(0, 0.5, 0, [B(1.08, 0.14, 1.24, rim, 0, 0.44, 0.02), B(0.9, 0.1, 1.04, 0xb8a860, 0, 0.34, 0.02), B(0.94, 0.3, 1.08, shell, 0, 0.64, 0.02), B(0.74, 0.18, 0.86, 0x2e4636, 0, 0.86, 0.02), ...cracks, ...flames,
    ...both(i => [B(0.2, 0.2, 0.3, steel, i * 0.3, 0.56, 0.68), B(0.22, 0.22, 0.06, 0x3a3e46, i * 0.3, 0.56, 0.83), spike(i * 0.5, 0.66, -0.3, 0, i * -1.2), spike(i * 0.5, 0.66, 0.34, 0, i * -1.2)]),
    ...[-0.3, 0.02, 0.34].map(z => spike(0, 1.02, z, 0, 0)), ...both(i => [spike(i * 0.28, 0.98, -0.14, 0, i * -0.4), spike(i * 0.28, 0.98, 0.2, 0, i * -0.4)])]);
  const all = new THREE.Group();
  all.add(...legs, head, tail, body);
  return group([all], { animate(e, t) {
    const stage = e.turbo?.stage, tucked = stage === "rev" || stage === "go", dizzy = stage === "dizzy";
    e.tuck = (e.tuck ?? 0) + ((tucked ? 1 : 0) - (e.tuck ?? 0)) * 0.25;
    const out = Math.max(0.05, 1 - e.tuck);
    for (const part of [...legs, head, tail]) part.scale.setScalar(out);
    legs.forEach((leg, i) => { leg.rotation.x = dizzy ? Math.sin(t * 14 + i * 2) * 0.5 : Math.sin(e.walked * 1.6 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.7; });
    all.rotation.y = tucked ? t * (stage === "go" ? 26 : 9 + (0.7 - e.turbo.left) * 20) : 0;
    all.position.y = -0.22 * e.tuck;
    all.rotation.z = dizzy ? Math.sin(t * 7) * 0.14 : 0;
    head.rotation.set(dizzy ? 0.25 : 0, 0, dizzy ? Math.sin(t * 6) * 0.5 : Math.sin(t * 2) * 0.05);
    jaw.rotation.x = e.bite > 0.7 || dizzy ? -0.5 : Math.min(0, Math.sin(t * 3)) * 0.15;
    flames.forEach((f, i) => { f.scale.set(1, 1, (stage === "go" ? 2 : tucked ? 1.4 : 0.6) + Math.sin(t * 30 + i * 2) * 0.25); });
    tail.rotation.y = Math.sin(t * 5) * 0.3;
  } });
}

// A soft round glow. It adds light to whatever is behind it.
let haze = null;
function halo(color, size, x, y, z) {
  if (!haze) {
    const canvas = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), c = canvas.getContext("2d"), fade = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [at, alpha] of [[0, 1], [0.2, 0.62], [0.5, 0.2], [0.8, 0.04], [1, 0]]) fade.addColorStop(at, `rgba(255,255,255,${alpha})`);
    c.fillStyle = fade;
    c.fillRect(0, 0, 64, 64);
    haze = new THREE.CanvasTexture(canvas);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haze, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 }));
  s.scale.setScalar(size);
  s.position.set(x, y, z);
  return s;
}

// The Glow Manta: a purple ray with lights under its skin. It gets brighter and brighter before it dazzles you.
export function manta() {
  const all = new THREE.Group(), skin = 0x5a1ea8, dark = 0x34106a, pale = 0xb47af0, neon = 0xe070ff, hot = 0xff9cff;
  const wings = both(i => {
    const tip = joint(i * 1.0, 0.5, 0.1, [B(0.42, 0.08, 0.56, skin, i * 1.2, 0.5, 0.14), B(0.26, 0.06, 0.3, dark, i * 1.5, 0.5, 0.24), lit(0.4, 0.025, 0.05, neon, i * 1.2, 0.555, -0.1), lit(0.24, 0.025, 0.05, hot, i * 1.5, 0.545, 0.13), lit(0.08, 0.03, 0.08, hot, i * 1.2, 0.555, 0.22), lit(0.06, 0.09, 0.06, hot, i * 1.64, 0.5, 0.3)]);
    const wing = joint(i * 0.3, 0.5, 0, [B(0.4, 0.15, 0.95, skin, i * 0.48, 0.5, 0.04), B(0.36, 0.11, 0.78, skin, i * 0.84, 0.5, 0.1), B(0.7, 0.03, 0.7, pale, i * 0.64, 0.43, 0.08), lit(0.4, 0.03, 0.05, neon, i * 0.48, 0.585, -0.38), lit(0.36, 0.03, 0.05, neon, i * 0.84, 0.565, -0.24), ...[[0.45, -0.12, 0.1], [0.62, 0.06, 0.08], [0.45, 0.22, 0.08], [0.82, 0.02, 0.09], [0.8, 0.28, 0.07]].map(([x, z, s]) => lit(s, 0.03, s, x > 0.7 ? hot : neon, i * x, x > 0.7 ? 0.56 : 0.58, z)), tip]);
    tip.position.set(i * 0.7, 0, 0.1);
    return [Object.assign(wing, { tip })];
  });
  const horns = both(i => [joint(i * 0.24, 0.48, -0.5, [B(0.12, 0.2, 0.3, skin, i * 0.25, 0.46, -0.62), B(0.1, 0.16, 0.2, dark, i * 0.22, 0.44, -0.82), lit(0.04, 0.1, 0.12, neon, i * 0.285, 0.46, -0.78)])]);
  const tail = Array.from({ length: 7 }, (_, k) => joint(0, 0.5, 0.5 + k * 0.2, [B(0.11 - k * 0.012, 0.09 - k * 0.009, 0.22, k % 2 ? dark : skin, 0, 0.5, 0.58 + k * 0.2), lit(0.03, 0.03, 0.1, k % 2 ? hot : neon, 0, 0.555 - k * 0.005, 0.58 + k * 0.2), ...(k === 6 ? [lit(0.13, 0.13, 0.13, hot, 0, 0.5, 1.92)] : [])]));
  const aura = halo(0xb040ff, 3.6, 0, 0.5, 0), glows = [halo(hot, 0.9, 0, 0.5, 1.92), ...both(i => [halo(neon, 1, i * 0.7, 0.55, 0.05)])];
  all.add(aura, ...glows, ...wings, ...horns, ...tail, B(0.66, 0.26, 1.06, skin, 0, 0.5, 0), B(0.5, 0.1, 0.9, dark, 0, 0.63, 0.05), B(0.56, 0.05, 0.9, pale, 0, 0.36, 0), B(0.4, 0.1, 0.04, 0x1a0630, 0, 0.45, -0.54), ...[-0.12, -0.04, 0.04, 0.12].map(x => B(0.04, 0.07, 0.03, 0xffffff, x, 0.48, -0.555)), lit(0.05, 0.03, 0.8, hot, 0, 0.69, 0.05), ...[-0.2, 0.05, 0.3].map(z => lit(0.34, 0.03, 0.05, neon, 0, 0.685, z)),
    ...both(i => [tilt(lit(0.05, 0.1, 0.16, 0xffffa0, i * 0.335, 0.56, -0.36), 0.35), tilt(B(0.08, 0.05, 0.24, dark, i * 0.33, 0.64, -0.36), 0.35), ...[0, 1, 2].map(k => lit(0.05, 0.02, 0.16, neon, i * (0.12 + k * 0.05), 0.33, -0.25 + k * 0.1))]));
  return group([all], { animate(e, t) {
    const fast = e.dash > 0, charge = e.gleam > 0 ? 1 - e.gleam / 1.2 : 0, glow = 0.45 + Math.sin(t * 2.2) * 0.12 + charge * 0.5 + (e.throwing > 0 ? 0.3 : 0), beat = t * (fast ? 7 : 3) + (e.phase ?? 0);
    wings.forEach((wing, i) => { const s = i ? 1 : -1; wing.rotation.z = s * Math.sin(beat) * 0.42; wing.tip.rotation.z = s * Math.sin(beat - 0.9) * 0.55; });
    tail.forEach((part, k) => { part.position.x = Math.sin(t * 2.6 - k * 0.6) * 0.035 * (k + 1); });
    glows[0].position.x = Math.sin(t * 2.6 - 3.6) * 0.25;
    horns.forEach((horn, i) => { horn.rotation.y = (i ? 1 : -1) * (fast ? 0.35 : Math.sin(t * 2) * 0.12); });
    aura.material.opacity = glow * 0.75;
    aura.scale.setScalar(3.4 + charge * 2.6);
    glows.forEach((g, i) => { g.material.opacity = 0.35 + Math.sin(t * 2.2 + i * 2) * 0.15 + charge * 0.3; });
    all.rotation.x = fast ? -0.1 : Math.sin(t * 1.5) * 0.06;
  } });
}

// The Pentadrake: a dragon with five heads. From left to right: poison, ice, fire, lightning and venom
export function pentadrake() {
  const hide = 0x2c4a5a, dark = 0x1a2e3c, belly = 0xd8c890, gold = 0xe8b030, bone = 0xf0e8d8;
  const colors = [[0x58b030, 0x2f6a1c, 0xb8ff40], [0x8ad8f0, 0x4a90b8, 0xe0ffff], [0xe04a20, 0x8a2414, 0xffd040], [0xf8d820, 0x3a4050, 0xffffff], [0x8a3ac0, 0x4a1a70, 0xff60f0]];
  const legs = [-0.42, 0.5].flatMap(z => both(i => [joint(i * 0.42, 0.75, z, [B(0.34, 0.5, 0.42, hide, i * 0.46, 0.62, z), B(0.28, 0.42, 0.3, dark, i * 0.48, 0.24, z), ...[-0.09, 0.09].map(x => B(0.1, 0.1, 0.24, bone, i * 0.48 + x, 0.05, z - 0.2))])]));
  const wings = both(i => [joint(i * 0.4, 1.3, 0.15, [tilt(B(1.2, 0.1, 0.1, dark, i * 0.95, 1.6, 0.1), 0, 0, i * 0.5), ...[0, 1, 2].map(k => tilt(B(0.4, 0.9 - k * 0.16, 0.05, k % 2 ? 0x1f6a70 : 0x2a8a8a, i * (0.62 + k * 0.36), 1.2 + k * 0.22, 0.14), 0, 0, i * 0.16))])]);
  const tail = joint(0, 0.85, 0.8, [0.46, 0.38, 0.3, 0.22, 0.15].map((w, k) => B(w, w, 0.34, k % 2 ? dark : hide, 0, 0.84 - k * 0.1, 0.95 + k * 0.3)).concat([0, 1, 2, 3].map(k => B(0.07, 0.18, 0.12, gold, 0, 1.12 - k * 0.13, 0.95 + k * 0.3)), [tilt(B(0.34, 0.08, 0.34, gold, 0, 0.42, 2.35), 0, 0.785)]));
  const heads = colors.map(([main, deep, eye], k) => { // the middle one is the tallest
    const from = (k - 2) * 0.2, x = (k - 2) * 0.62, y = 2.62 - Math.abs(k - 2) * 0.27, z = -0.95 + Math.abs(k - 2) * 0.07, at = f => [from + (x - from) * f, 1.05 + (y - 1.05) * f, -0.5 + (z + 0.5) * f ** 2];
    const neck = [0.05, 0.25, 0.45, 0.65, 0.85].map((f, n) => { const [a, b, c] = at(f); return B(0.3 - n * 0.02, 0.42, 0.3 - n * 0.02, n % 2 ? deep : main, a, b, c); });
    const jaw = joint(x, y - 0.06, z, [B(0.26, 0.07, 0.36, deep, x, y - 0.12, z - 0.24), ...[-0.08, 0.08].map(a => B(0.04, 0.08, 0.04, bone, x + a, y - 0.06, z - 0.38))]);
    const mouth = lit(0.16, 0.1, 0.06, eye, x, y - 0.05, z - 0.3);
    const head = joint(x, y, z + 0.1, [B(0.38, 0.28, 0.36, main, x, y + 0.06, z), B(0.28, 0.16, 0.28, main, x, y + 0.02, z - 0.28), ...both(i => [tilt(lit(0.09, 0.07, 0.04, eye, x + i * 0.11, y + 0.12, z - 0.19), 0, 0, i * 0.4), tilt(B(0.07, 0.26, 0.07, k === 2 ? gold : bone, x + i * 0.14, y + 0.3, z + 0.1), 0.5), B(0.04, 0.03, 0.04, dark, x + i * 0.07, y + 0.1, z - 0.42)]), B(0.06, 0.16, 0.26, deep, x, y + 0.25, z), jaw, mouth]);
    const g = joint(from, 1.1, -0.45, [...neck, head]);
    const glow = halo(main, 1.7, x - from, y - 1.1, z + 0.45), line = neck.map((part, n) => { // a bright stripe down the front of the neck
      const s = lit(0.07, 0.3, 0.03, eye, part.position.x, part.position.y, part.position.z - 0.155 + n * 0.01);
      g.add(s);
      return s;
    });
    g.add(glow);
    return Object.assign(g, { jaw, mouth, head, neck, glow, line, skin: head.children.filter(part => part.isMesh && !part.userData.glow) });
  });
  const all = new THREE.Group(), aura = halo(0x30c8d0, 4.4, 0, 2.1, 0.5), skins = wings.flatMap(w => w.children.slice(1)), day = skins.map(part => part.userData.color.clone()), night = new THREE.Color();
  const fireflies = Array.from({ length: 15 }, (_, i) => halo(colors[i % 5][2], 0.24, 0, 0, 0)); // little lights that circle it at night
  const gems = [-0.3, -0.1, 0.1, 0.3].map((x, i) => tilt(lit(0.1, 0.1, 0.03, colors[[4, 3, 1, 0][i]][2], x, 0.93, -0.675), 0, 0, 0.785));
  all.add(aura, ...fireflies, ...gems, ...legs, ...wings, tail, ...heads, B(0.98, 0.72, 1.4, hide, 0, 0.98, 0.1), B(0.7, 0.14, 1.2, belly, 0, 0.6, 0.06), B(1.1, 0.5, 0.5, dark, 0, 1.08, -0.35), B(0.84, 0.44, 0.08, belly, 0, 0.92, -0.62), ...[-0.3, 0, 0.3, 0.6].map(z => tilt(B(0.1, 0.26, 0.16, gold, 0, 1.44, z), 0.3)));
  return group([all], { animate(e, t, light = 1) {
    const dark = Math.max(0, Math.min(1, (1 - light) / 0.6)); // 1 in the middle of the night
    heads.forEach((neck, k) => {
      const beat = 0.5 + Math.sin(t * 2.2 - k * 1.1) * 0.5;
      neck.glow.material.opacity = dark * (0.5 + beat * 0.35);
      neck.glow.visible = dark > 0.02;
      neck.neck.forEach((part, n) => { part.userData.shine = dark * (0.62 + Math.sin(t * 4 - n * 1.1 - k) * 0.38); }); // light runs up its necks
      neck.line.forEach(part => { part.visible = dark > 0.1; });
      for (const part of neck.skin) part.userData.shine = dark * (0.85 + beat * 0.15);
    });
    skins.forEach((part, i) => { // wings like the northern lights
      part.userData.color.copy(day[i]).lerp(night.setHSL(0.5 + Math.sin(t * 0.7 + (i % 3) * 0.7) * 0.28, 0.85, 0.55), dark);
      part.userData.shine = dark;
    });
    tail.children.forEach((part, i) => { part.userData.shine = dark * (0.45 + Math.sin(t * 3 - i) * 0.25); });
    aura.visible = dark > 0.02;
    aura.material.opacity = dark * (0.32 + Math.sin(t * 1.3) * 0.08);
    aura.material.color.setHSL(0.55 + Math.sin(t * 0.5) * 0.2, 0.8, 0.5);
    fireflies.forEach((fly, i) => {
      const a = t * (0.5 + (i % 4) * 0.12) + i * 2.4, far = 1.5 + Math.sin(t * 0.8 + i) * 0.4;
      fly.position.set(Math.cos(a) * far, 1.5 + Math.sin(t * 0.9 + i * 1.7) * 1.2, Math.sin(a) * far);
      fly.visible = dark > 0.02;
      fly.material.opacity = dark * (0.65 + Math.sin(t * 5 + i * 2) * 0.35);
    });
    const flies = e.air > 0 || !e.grounded && e.pos;
    legs.forEach((leg, i) => { leg.rotation.x = flies ? 0.7 : Math.sin(e.walked * 1.3 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.45; }); // tucked in to fly
    wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * (flies ? Math.sin(t * 9) * 0.5 : 0.15 + Math.sin(t * 2.4) * 0.18); wing.scale.setScalar(flies ? 1.9 : 1.3); });
    tail.rotation.y = Math.sin(t * 1.5) * 0.35;
    heads.forEach((neck, k) => {
      const spits = e.throwing > 0 && e.head === k, bites = e.bite > 0.9;
      neck.rotation.set(Math.sin(t * 1.9 + k * 1.3) * 0.07 + (spits || bites ? -0.25 : 0), 0, Math.sin(t * 1.4 + k * 1.7) * 0.06);
      neck.jaw.rotation.x = spits || bites ? -0.7 : Math.min(0, Math.sin(t * 2 + k * 2)) * 0.2;
      neck.mouth.visible = spits;
    });
  } });
}

export const NEW_FOES = [golem, slime, witch, pirate, eel, scorpion, spider, ghost];

// The thorny vines that a Thorn Witch grows. They come up slowly, so there's time to step away.
export function thornsModel() {
  const vines = [[0, 0, 0, 0, 1.1], [0.45, 0.2, 0.3, -0.4, 0.8], [-0.4, 0.3, -0.2, 0.45, 0.9], [0.2, -0.45, 0.45, 0.1, 0.75], [-0.35, -0.35, -0.4, -0.2, 0.7], [0.7, -0.2, 0.1, -0.6, 0.5], [-0.75, 0, 0.1, 0.6, 0.5]];
  return group(vines.flatMap(([x, z, a, b, tall], i) => [joint(x, 0, z, [tilt(B(0.13, tall, 0.13, i % 2 ? 0x3a6034 : 0x4a7a40, x, tall / 2, z), a, 0, b), ...[0.3, 0.6, 0.9].map((h, k) => tilt(B(0.3, 0.05, 0.05, 0xd8c890, x - b * h * tall * 0.9, h * tall, z + a * h * tall * 0.9), 0, k * 1.2, 0)), ...(i < 2 ? [lit(0.2, 0.2, 0.2, 0xff50c0, x - b * tall * 0.95, tall, z + a * tall * 0.95)] : [])])]));
}
