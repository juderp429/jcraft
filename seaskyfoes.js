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
  const all = new THREE.Group(), pale = 0x6a8ab0, deep = 0x1c2450, bone = 0xe4ecdc, black = 0x05040c, eye = 0xff2038, sick = 0x70ffc8;
  // Ragged edges hang from the bell, and there's a skull inside it.
  const rags = [-0.48, -0.24, 0, 0.24, 0.48].flatMap((a, i) => [-0.56, 0.56].flatMap(b => { const h = 0.2 + i * 7 % 5 * 0.06; return [B(0.17, h, 0.06, deep, a, 0.92 - h / 2, b), B(0.06, h, 0.17, deep, b, 0.92 - h / 2, a)]; }));
  const jaw = joint(0, 0.92, -0.3, [B(0.44, 0.12, 0.2, bone, 0, 0.74, -0.56), ...[-0.17, -0.06, 0.06, 0.17].map(x => B(0.05, 0.13, 0.05, 0xffffff, x, 0.85, -0.64))]);
  const pupils = both(i => [lit(0.1, 0.1, 0.05, eye, i * 0.18, 1.16, -0.69)]);
  const skull = [B(0.68, 0.5, 0.34, bone, 0, 1.2, -0.48), B(0.48, 0.14, 0.26, bone, 0, 0.96, -0.54), B(0.36, 0.13, 0.04, black, 0, 0.87, -0.6), ...both(i => [B(0.24, 0.27, 0.05, black, i * 0.18, 1.17, -0.65), tilt(B(0.3, 0.08, 0.09, bone, i * 0.19, 1.34, -0.66), 0, 0, i * 0.45)]), B(0.09, 0.12, 0.05, black, 0, 0.99, -0.67),
    ...[-0.17, -0.06, 0.06, 0.17].map(x => B(0.05, 0.12, 0.05, 0xffffff, x, 0.87, -0.65)), B(0.03, 0.22, 0.03, black, 0.1, 1.38, -0.64), B(0.12, 0.03, 0.03, black, 0.14, 1.3, -0.64), ...pupils, jaw];
  const heart = lit(0.3, 0.26, 0.3, eye, 0, 1.14, 0.12);
  const bell = joint(0, 1, 0, [B(1.14, 0.36, 1.14, deep, 0, 1.06, 0), B(0.96, 0.28, 0.96, pale, 0, 1.36, 0), B(0.6, 0.18, 0.6, pale, 0, 1.58, 0), ...[[-0.3, 0.2], [0.34, 0.1], [0.02, 0.38]].map(([x, z]) => lit(0.08, 0.05, 0.08, sick, x, 1.51, z)), heart, ...rags]);
  const strings = Array.from({ length: 8 }, (_, i) => {
    const a = (i + 0.5) / 8 * Math.PI * 2, x = Math.cos(a) * 0.4, z = Math.sin(a) * 0.4, long = i % 2 ? 1 : 1.5, low = 0.85 - long;
    const tip = joint(x, 0.85 - long / 2, z, [B(0.08, long / 2, 0.08, deep, x, 0.85 - long * 0.75, z), tilt(B(0.06, 0.26, 0.06, bone, x + 0.05, low, z), 0, 0, 0.6), tilt(B(0.06, 0.18, 0.06, bone, x - 0.05, low + 0.02, z), 0, 0, -0.6), lit(0.1, 0.1, 0.1, sick, x, low + 0.1, z)]);
    return joint(x, 0.85, z, [B(0.11, long / 2, 0.11, pale, x, 0.85 - long / 4, z), tip]);
  });
  all.add(bell, ...skull, ...strings);
  const ghostly = [], bones = new Set();
  for (const part of skull) part.traverse(p => bones.add(p));
  all.traverse(part => {
    if (!part.isMesh || part.userData.glow) return;
    part.material.transparent = true;
    part.material.opacity = bones.has(part) ? 0.96 : 0.62;
    ghostly.push([part.material, part.material.opacity]);
  });
  return group([all], { animate(e, t) {
    const beat = Math.sin(t * 3 + e.phase), sting = e.throwing > 0;
    // It fades until there's not much more than two red eyes, then comes back.
    const fade = sting || e.flash > 0 ? 1 : 0.62 + Math.sin(t * 0.9 + e.phase) * 0.38;
    for (const [material, most] of ghostly) material.opacity = most * Math.max(0.16, fade);
    all.position.set(sting ? Math.sin(t * 50) * 0.04 : 0, 0.5 + beat * 0.09, 0);
    bell.scale.set((1 - beat * 0.09) * (sting ? 1.25 : 1), 1 + beat * 0.12, (1 - beat * 0.09) * (sting ? 1.25 : 1));
    bell.position.z = sting ? 0.28 : 0; // so it does not cover the skull
    heart.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.35);
    jaw.rotation.x = sting ? -0.9 : -0.12 - Math.max(0, Math.sin(t * 1.3)) * 0.3; // the mouth drops wide open
    for (const pupil of pupils) pupil.scale.setScalar(sting ? 1.8 : Math.sin(t * 11) > 0.96 ? 0.3 : 1); // flickers
    strings.forEach((s, i) => {
      const a = (i + 0.5) / 8 * Math.PI * 2, reach = (sting ? 0.9 : 0.15) + Math.sin(t * 1.8 + i * 1.3) * 0.2;
      s.rotation.set(-Math.sin(a) * reach, 0, Math.cos(a) * reach);
      s.children.at(-1).rotation.set(Math.sin(t * 2.2 + i) * 0.4, 0, Math.cos(t * 1.9 + i * 0.8) * 0.4);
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

function dragon() {
  const all = new THREE.Group(), red = 0xb8321e, dark = 0x7a1c14, gold = 0xffb838, fire = 0xff7a18, bone = 0xf0e0c0;
  const wings = both(i => [joint(i * 0.26, 0.95, 0.1, [tilt(B(1.15, 0.05, 0.75, fire, i * 0.82, 1.02, 0.22), 0, i * -0.15, 0), B(1.2, 0.1, 0.1, dark, i * 0.82, 1.05, -0.16), ...[0.6, 0.95, 1.3].map(x => B(0.06, 0.08, 0.7, dark, i * x, 1.05, 0.2)), B(0.08, 0.1, 0.24, bone, i * 1.42, 1.05, -0.28)])]);
  const jaw = joint(0, 1.05, -0.72, [B(0.32, 0.09, 0.42, dark, 0, 0.99, -0.92), ...both(i => [B(0.05, 0.09, 0.05, bone, i * 0.12, 1.07, -1.08)])]);
  const mouth = lit(0.22, 0.12, 0.3, 0xffd040, 0, 1.08, -0.92);
  const tail = [0, 1, 2, 3].map(i => joint(0, 0.62, 0.5 + i * 0.26, [B(0.34 - i * 0.07, 0.3 - i * 0.055, 0.3, i % 2 ? dark : red, 0, 0.62, 0.6 + i * 0.26), B(0.08, 0.12, 0.12, gold, 0, 0.8 - i * 0.03, 0.6 + i * 0.26), ...(i === 3 ? [lit(0.22, 0.26, 0.22, fire, 0, 0.64, 1.6), lit(0.12, 0.2, 0.12, 0xffe060, 0, 0.82, 1.6)] : [])]));
  all.add(...wings, jaw, mouth, ...tail, B(0.56, 0.56, 0.8, red, 0, 0.68, 0.1), B(0.4, 0.1, 0.74, gold, 0, 0.4, 0.1), tilt(B(0.3, 0.44, 0.3, red, 0, 0.98, -0.34), 0.4), B(0.44, 0.36, 0.42, red, 0, 1.24, -0.56), B(0.34, 0.18, 0.4, red, 0, 1.2, -0.88), ...[-0.2, 0.08, 0.34].map(z => B(0.09, 0.2, 0.16, gold, 0, 1.04, z)),
    ...both(i => [tilt(B(0.08, 0.36, 0.08, bone, i * 0.16, 1.52, -0.4), 0.5, 0, i * -0.25), lit(0.04, 0.1, 0.12, 0xfff060, i * 0.23, 1.31, -0.66), lit(0.05, 0.05, 0.03, fire, i * 0.09, 1.25, -1.09), B(0.05, 0.1, 0.05, bone, i * 0.12, 1.1, -1.04), B(0.15, 0.3, 0.17, dark, i * 0.2, 0.28, 0.3), B(0.17, 0.08, 0.24, bone, i * 0.2, 0.11, 0.24), B(0.11, 0.24, 0.12, dark, i * 0.22, 0.34, -0.2)]));
  return group([all], { animate(e, t) {
    const beat = Math.sin(t * 7 + e.phase);
    all.position.y = -beat * 0.08;
    wings.forEach((wing, i) => { wing.rotation.z = (0.15 + beat * 0.6) * (i ? 1 : -1); });
    mouth.visible = e.throwing > 0 || e.dash > 0;
    jaw.rotation.x = mouth.visible ? -0.5 : 0;
    tail.forEach((part, i) => { part.position.x = Math.sin(t * 3 - i * 0.7) * 0.06 * (i + 1); });
  } });
}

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

export const SEA_SKY_FOES = [razorjaw, kraken, jelly, puffer, bat, dragon, cloud];
