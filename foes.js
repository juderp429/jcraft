// Things that enemies leave behind: a Thorn Witch's thorns and a Screech Eagle's rings of sound. The enemies themselves are in monsters.js.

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
