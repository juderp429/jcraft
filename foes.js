// Enemies that keep their blocky look on purpose (the rest are in monsters.js), and things that enemies leave behind:
// a Thorn Witch's thorns and a Screech Eagle's rings of sound.

import * as THREE from "./vendor/three.module.min.js";
import { box, group } from "./models.js";

const lit = (...a) => box(...a, { glow: true }), B = (...a) => box(...a), both = make => [-1, 1].flatMap(make);
const tilt = (part, x = 0, y = 0, z = 0) => { part.rotation.set(x, y, z); return part; };

// Parts that turn together around the point x, y, z.
function joint(x, y, z, parts) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  for (const part of parts) { part.position.x -= x; part.position.y -= y; part.position.z -= z; g.add(part); }
  return g;
}

// The thorny vines that a Thorn Witch grows. They come up slowly, so there's time to step away.
export function thornsModel() {
  const vines = [[0, 0, 0, 0, 1.1], [0.45, 0.2, 0.3, -0.4, 0.8], [-0.4, 0.3, -0.2, 0.45, 0.9], [0.2, -0.45, 0.45, 0.1, 0.75], [-0.35, -0.35, -0.4, -0.2, 0.7], [0.7, -0.2, 0.1, -0.6, 0.5], [-0.75, 0, 0.1, 0.6, 0.5]];
  return group(vines.flatMap(([x, z, a, b, tall], i) => [joint(x, 0, z, [tilt(B(0.13, tall, 0.13, i % 2 ? 0x3a6034 : 0x4a7a40, x, tall / 2, z), a, 0, b), ...[0.3, 0.6, 0.9].map((h, k) => tilt(B(0.3, 0.05, 0.05, 0xd8c890, x - b * h * tall * 0.9, h * tall, z + a * h * tall * 0.9), 0, k * 1.2, 0)), ...(i < 2 ? [lit(0.2, 0.2, 0.2, 0xff50c0, x - b * tall * 0.95, tall, z + a * tall * 0.95)] : [])])]));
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

// Gloomoth's warnings, flat on the ground. They fill up until it happens.
const glowing = (shape, color, opacity) => { const m = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.rotation.x = -Math.PI / 2; return m; };
export function shadowRing({ wide }) { // where a shadow is going to burst, with the shadow falling down to it. It bursts above your head, so it's never in your eyes
  const disc = glowing(new THREE.CircleGeometry(wide, 36), 0x0a0214, 0.8), fill = glowing(new THREE.CircleGeometry(wide, 36), 0x8a2aff, 0.55), rim = glowing(new THREE.RingGeometry(wide * 0.9, wide, 40), 0xe070ff, 1), orb = new THREE.Group();
  [disc, fill, rim].forEach((m, i) => { m.position.y = 0.05 + i * 0.02; m.renderOrder = i; });
  orb.add(glowing(new THREE.IcosahedronGeometry(0.4, 2), 0x0c0416, 1), glowing(new THREE.IcosahedronGeometry(0.55, 2), 0xa040ff, 0.4));
  return group([disc, fill, rim, orb], { animate(r, t) { const left = Math.max(0, r.wait / r.full); fill.scale.setScalar(1.001 - left); orb.position.y = 2.8 + left * 7; rim.material.opacity = 0.75 + Math.sin(t * 22) * 0.25; } });
}
export function diveLane({ wide, long }) { // the path of a dive, along z
  const floor = glowing(new THREE.PlaneGeometry(wide * 2, long), 0x5a14b0, 0.35), edges = [-1, 1].map(s => glowing(new THREE.PlaneGeometry(0.14, long), 0xe070ff, 1)), fill = glowing(new THREE.PlaneGeometry(wide * 2, long), 0xb040ff, 0.45);
  edges.forEach((m, i) => { m.position.x = (i ? 1 : -1) * wide; });
  [floor, fill, ...edges].forEach((m, i) => { m.position.y = 0.05 + i * 0.02; m.renderOrder = i; });
  return group([floor, fill, ...edges], { animate(l, t) { const done = 1 - Math.max(0, l.wait / l.full); fill.scale.y = Math.max(0.001, done); fill.position.z = long / 2 * (1 - done); for (const m of edges) m.material.opacity = 0.7 + Math.sin(t * 22) * 0.3; } });
}

// ---------- Blocky enemies. All face -z. ----------
// Shadowling: the first enemy jcraft ever had. game.js moves its legs and arms.
export function shadowling() {
  const skin = 0x7d6b96, dark = 0x4a3d5e, hang = { hang: true };
  const legs = [-0.13, 0.13].map(x => box(0.2, 0.7, 0.22, dark, x, 0.7, 0, hang)), arms = [-0.34, 0.34].map(x => box(0.16, 0.65, 0.18, skin, x, 1.2, 0, hang));
  return group([...legs, ...arms, B(0.5, 0.55, 0.28, dark, 0, 0.97, 0), B(0.46, 0.44, 0.44, skin, 0, 1.46, 0), ...both(s => [lit(0.1, 0.07, 0.02, 0xffd23e, s * 0.11, 1.5, -0.23)])], { legs, arms });
}

// Lava Slime
export function slime() {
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
