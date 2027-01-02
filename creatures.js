// The shapes of the animals, from their plans and features in animals.js. All of them face -z.
// PLANS are made of boxes, for the stuffed toys. LIVE ones are the real animals: see sculpt.js, mammals.js and wildlife.js.

import * as THREE from "./vendor/three.module.min.js";
import { sculpt } from "./sculpt.js";
import { quad } from "./mammals.js";
import { theropod, primate, bird, fish, flop, snake, ray, tentacle, crab, worm, bug } from "./wildlife.js";

const DARK = 0x18181c, BONE = 0xe8dcc0, BEAK = 0xf0a030;
export const animalMaterial = new THREE.MeshBasicMaterial({ vertexColors: true });

const both = (x0, y0, z0, x1, y1, z1, c) => [[x0, y0, z0, x1, y1, z1, c], [-x1, y0, z0, -x0, y1, z1, c]];

// Adds the markings to a body box. Living animals have them painted on instead.
let living = false;
function mark(box, has, second) {
  if (living) { box.look = { has, second }; return []; }
  const [x0, y0, z0, x1, y1, z1] = box;
  const out = [], w = x1 - x0, h = y1 - y0, d = z1 - z0, e = 0.008;
  if (has("spots")) for (let i = 0; i < 9; i++) {
    const z = z0 + d * (0.06 + 0.1 * i), y = y0 + h * [0.25, 0.65, 0.42][i % 3], s = Math.min(h, d) * 0.13;
    out.push([x0 - e, y, z, x1 + e, y + s, z + s, second], [x0 + w * [0.15, 0.55, 0.35][i % 3], y1 - e, z, x0 + w * [0.15, 0.55, 0.35][i % 3] + s, y1 + e, z + s, second]);
  }
  if (has("stripes")) for (let i = 0; i < 5; i++) out.push([x0 - e, y0 + h * 0.15, z0 + d * (0.08 + i * 0.19), x1 + e, y1 + e, z0 + d * (0.15 + i * 0.19), second]);
  if (has("patches")) out.push([x0 - e, y0 + h * 0.3, z0 + d * 0.1, x0 + w * 0.6, y1 + e, z0 + d * 0.38, second], [x0 + w * 0.45, y0 + h * 0.15, z0 + d * 0.55, x1 + e, y1 + e, z0 + d * 0.88, second]);
  if (has("belly")) out.push([x0 - e, y0 - e, z0 - e, x1 + e, y0 + h * 0.4, z1 - d * 0.1, second]);
  if (has("back")) out.push([x0 + w * 0.2, y1 - e, z0 - e, x1 - w * 0.2, y1 + 0.02, z1 + e, second]);
  if (has("spiny")) for (let i = 0; i < 24; i++) {
    const x = x0 + w * (0.08 + 0.24 * (i % 4)), z = z0 + d * (0.05 + 0.16 * Math.floor(i / 4));
    out.push([x, y1 - e, z, x + w * 0.09, y1 + h * 0.35, z + d * 0.05, second]);
  }
  return out;
}

const PLANS = {
  quad(has, main, second) {
    const legH = has("low") ? 0.2 : has("legs") ? 0.6 : 0.42, hw = has("low") ? 0.18 : has("wide") ? 0.27 : 0.19, bh = has("wide") || has("fluffy") ? 0.44 : 0.36, L = has("long") ? 0.62 : 0.44;
    const top = legH + bh, end = has("tips") ? second : main, body = [-hw, legH, -L, hw, top, L, main], boxes = [body, ...mark(body, has, second)];
    const rise = has("tallneck") ? 1.25 : has("neck") ? 0.5 : has("round") && has("low") ? -0.12 : 0.1, hs = has("round") ? 0.17 : 0.145, hy = top + rise, hz = -L - (has("tallneck") ? 0.22 : 0.12);
    const neck = [-0.09, legH + bh * 0.45, hz, 0.09, hy, -L + 0.12, main];
    boxes.push(neck, ...(has("tallneck") ? mark(neck, has, second) : []));
    if (has("fluffy")) boxes.push([-hw - 0.03, legH - 0.07, -L + 0.06, hw + 0.03, top + 0.03, L - 0.04, main], ...mark([-hw - 0.03, legH - 0.07, -L + 0.06, hw + 0.03, top + 0.03, L - 0.04], has, second));
    // Head
    const head = [-hs, hy - hs * 0.9, hz - hs, hs, hy + hs * 0.9, hz + hs], front = hz - hs, long = has("snout") ? 0.2 : has("round") ? 0.07 : 0.13;
    boxes.push([...head, main]);
    if (has("stripes")) boxes.push([-hs * 0.3, hy, front - 0.006, hs * 0.3, hy + hs * 0.91, front + 0.1, second]);
    const nose = has("tips") || has("patches") ? second : main;
    boxes.push([-hs * 0.6, hy - hs * 0.85, front - long, hs * 0.6, hy - hs * 0.05, front, nose], [-hs * 0.28, hy - hs * 0.3, front - long - 0.012, hs * 0.28, hy, front - long + 0.02, nose === DARK ? 0x555555 : DARK]);
    boxes.push(...both(hs * 0.38, hy + hs * 0.12, front - 0.012, hs * 0.75, hy + hs * 0.5, front + 0.01, DARK), ...both(hs * 0.55, hy + hs * 0.32, front - 0.016, hs * 0.72, hy + hs * 0.48, front, 0xffffff));
    const up = hy + hs * 0.88;
    if (has("saur")) { /* no ears */ }
    else if (has("bigears")) boxes.push(...both(hs * 0.9, hy - hs * 0.6, hz, hs * 2.3, hy + hs * 1.3, hz + 0.05, end));
    else if (has("longears")) boxes.push(...both(hs * 0.25, up, hz, hs * 0.75, up + 0.3, hz + 0.06, end));
    else if (has("flop")) boxes.push(...both(hs, hy - hs * 0.7, hz - 0.04, hs * 1.3, hy + hs * 0.7, hz + 0.08, has("patches") ? second : end));
    else if (has("pointed")) boxes.push(...both(hs * 0.4, up, hz, hs * 0.95, up + 0.08, hz + 0.05, end), ...both(hs * 0.55, up + 0.08, hz, hs * 0.85, up + 0.13, hz + 0.05, end));
    else boxes.push(...both(hs * 0.6, up - 0.03, hz, hs * 1.15, up + 0.07, hz + 0.06, has("patches") ? second : end));
    if (has("horns")) boxes.push(...both(hs * 0.8, up - 0.03, hz, hs * 1.6, up + 0.03, hz + 0.05, BONE), ...both(hs * 1.4, up, hz, hs * 1.7, up + 0.16, hz + 0.05, BONE));
    if (has("bighorn")) boxes.push(...both(hs * 0.8, up, hz, hs * 2.6, up + 0.06, hz + 0.1, BONE), ...both(hs * 2, up, hz, hs * 2.6, up + 0.22, hz + 0.08, BONE));
    else if (has("antlers")) boxes.push(...both(hs * 0.5, up, hz, hs * 0.8, up + 0.34, hz + 0.04, BONE), ...both(hs * 0.7, up + 0.14, hz, hs * 1.7, up + 0.18, hz + 0.04, BONE), ...both(hs * 1.45, up + 0.16, hz, hs * 1.7, up + 0.3, hz + 0.04, BONE));
    if (has("curl")) boxes.push(...both(hs, hy - hs * 0.5, hz - 0.03, hs * 1.7, up + 0.03, hz + 0.16, BONE));
    if (has("nosehorn")) boxes.push([-0.03, hy - 0.02, front - long, 0.03, hy + 0.24, front - long + 0.07, BONE], [-0.03, hy + 0.05, front - 0.02, 0.03, hy + 0.17, front + 0.04, BONE]);
    if (has("trunk")) boxes.push([-0.05, hy - 0.5, front - long - 0.02, 0.05, hy, front - long + 0.09, main]);
    if (has("tusk")) boxes.push(...both(hs * 0.62, hy - hs, front - long - 0.1, hs * 0.85, hy - hs * 0.6, front, 0xfaf6e8));
    if (has("hump")) boxes.push([-hw * 0.7, top, -0.2, hw * 0.7, top + 0.2, 0.18, main]);
    if (has("twohump")) boxes.push([-hw * 0.6, top, 0.15, hw * 0.6, top + 0.24, 0.36, second]);
    if (has("frill")) boxes.push([-hs - 0.2, hy - hs, hz + hs, hs + 0.2, hy + hs + 0.26, hz + hs + 0.05, second], [-hs - 0.13, hy - hs, hz + hs - 0.01, hs + 0.13, hy + hs + 0.18, hz + hs, main]);
    if (has("crest")) boxes.push([-0.04, up - 0.02, hz - 0.08, 0.04, up + 0.1, hz + 0.1, second], [-0.035, up + 0.04, hz + 0.06, 0.035, up + 0.2, hz + 0.34, second]);
    if (has("dome")) boxes.push([-hs * 0.8, up - 0.02, hz - 0.1, hs * 0.8, up + 0.12, hz + 0.12, second]);
    if (has("plates")) for (let i = 0; i < 6; i++) {
      const tall = [0.14, 0.24, 0.34, 0.34, 0.24, 0.14][i], x = i % 2 ? 0.05 : -0.05, z = -L + 0.02 + i * L * 0.36;
      boxes.push([x - 0.02, top, z, x + 0.02, top + tall, z + L * 0.32, second], [x - 0.02, top + tall, z + 0.04, x + 0.02, top + tall + 0.08, z + L * 0.32 - 0.04, second]);
    }
    if (has("sail")) for (const [a, h] of [[0, 0.2], [1, 0.34], [2, 0.4], [3, 0.32], [4, 0.18]]) boxes.push([-0.02, top, -L + a * L * 0.4, 0.02, top + h, -L + (a + 1) * L * 0.4, a % 2 ? main : second]);
    if (has("mane")) boxes.push([-0.035, legH + bh * 0.6, -L + 0.1, 0.035, hy + hs + 0.05, -L + 0.18, second], [-0.035, up, hz, 0.035, up + 0.05, -L + 0.18, second]);
    if (has("bigmane")) boxes.push([-hs - 0.1, hy - hs - 0.12, hz - 0.03, hs + 0.1, hy + hs + 0.09, hz + 0.18, second]);
    if (has("shell")) boxes.push([-hw - 0.04, legH + 0.04, -L + 0.02, hw + 0.04, top + 0.07, L, second], ...[0, 1, 2].map(i => [-hw - 0.05, legH + 0.03, -0.24 + i * 0.22, hw + 0.05, top + 0.08, -0.2 + i * 0.22, main]));
    const tail = has("saur") ? [[-hw * 0.6, top - 0.24, L, hw * 0.6, top - 0.02, L + 0.25, main], [-hw * 0.4, top - 0.22, L + 0.25, hw * 0.4, top - 0.06, L + 0.55, main], [-hw * 0.2, top - 0.2, L + 0.55, hw * 0.2, top - 0.1, L + 0.9, has("stripes") ? second : main],
      ...(has("club") ? [[-0.14, top - 0.24, L + 0.84, 0.14, top - 0.05, L + 1.08, second]] : []), ...(has("plates") ? both(0.04, top - 0.12, L + 0.65, 0.2, top - 0.08, L + 0.7, BONE).concat(both(0.04, top - 0.12, L + 0.8, 0.18, top - 0.08, L + 0.85, BONE)) : [])] : has("bushy") ? [[-0.08, top - 0.22, L, 0.08, top + 0.02, L + 0.3, main], [-0.075, top - 0.2, L + 0.3, 0.075, top, L + 0.42, second]]
      : has("thicktail") ? [[-0.09, legH + 0.02, L, 0.09, legH + 0.2, L + 0.28, main], [-0.06, legH + 0.02, L + 0.28, 0.06, legH + 0.13, L + 0.55, end]]
        : has("thintail") ? [[-0.025, top - 0.1, L, 0.025, top - 0.05, L + 0.4, end], [-0.025, top - 0.1, L + 0.36, 0.025, top + 0.18, L + 0.41, end]]
          : has("tail") ? [[-0.035, top - 0.08, L, 0.035, top, L + 0.08, main], [-0.035, top - 0.36, L + 0.05, 0.035, top - 0.04, L + 0.1, main], [-0.05, top - 0.46, L + 0.03, 0.05, top - 0.32, L + 0.12, second]]
            : [[-0.04, top - 0.12, L, 0.04, top - 0.02, L + 0.09, end]];
    boxes.push(...tail);
    const t = has("wide") ? 0.08 : 0.055;
    const limbs = [[1, -1], [-1, 1], [-1, -1], [1, 1]].map(([x, z], i) => {
      const cx = x * (hw - t), cz = z * (L - t - 0.02);
      return { at: [cx, legH, cz], axis: "x", way: i < 2 ? 1 : -1, boxes: [[-t, -legH, -t, t, 0.04, t, main], ...(has("tips") || has("patches") ? [[-t - 0.005, -legH, -t - 0.005, t + 0.005, -legH * 0.65, t + 0.005, second]] : [])] };
    });
    return { boxes, limbs };
  },

  primate(has, main, second) { // monkeys and apes: sitting up, with a flat face and long arms
    const hw = has("wide") ? 0.24 : 0.15, legH = has("legs") ? 0.34 : 0.2, bh = 0.42, top = legH + bh, D = has("wide") ? 0.17 : 0.13, hs = 0.15, hy = top + 0.13, hz = -0.06, end = has("tips") ? second : main;
    const body = [-hw, legH, -D, hw, top, D, main], boxes = [body, ...mark(body, has, second)], front = hz - hs, face = has("tips") || has("patches") || has("snout") || has("mane") || has("bigmane") ? second : new THREE.Color(second).lerp(new THREE.Color(0xe8c8a0), 0.35).getHex();
    if (has("fluffy")) boxes.push([-hw - 0.05, legH - 0.04, -D - 0.03, hw + 0.05, top + 0.02, D + 0.05, main]);
    boxes.push([-hs, hy - hs * 0.9, hz - hs, hs, hy + hs * 0.9, hz + hs, main], [-hs * 0.78, hy - hs * 0.8, front - 0.012, hs * 0.78, hy + hs * 0.5, front, face], [-hs * 0.5, hy - hs * 0.8, front - (has("snout") ? 0.15 : 0.05), hs * 0.5, hy - hs * 0.1, front, face],
      ...both(hs * 0.22, hy + hs * 0.08, front - 0.02, hs * 0.5, hy + hs * 0.38, front - 0.01, DARK), [-hs * 0.22, hy - hs * 0.55, front - (has("snout") ? 0.156 : 0.056), hs * 0.22, hy - hs * 0.45, front - 0.04, DARK]);
    boxes.push(...both(hs * 0.95, hy - hs * 0.35, hz - 0.03, hs * (has("bigears") ? 1.7 : 1.35), hy + hs * (has("bigears") ? 0.7 : 0.3), hz + 0.03, face));
    if (has("longears")) boxes.push(...both(hs * 0.9, hy, hz - 0.02, hs * 1.8, hy + hs * 0.8, hz + 0.03, 0xf4f4f0));
    if (has("mane")) boxes.push([-hs * 0.5, hy + hs * 0.8, hz - 0.1, hs * 0.5, hy + hs * 1.35, hz + 0.12, second]);
    if (has("bigmane")) boxes.push([-hs - 0.09, hy - hs - 0.14, hz - 0.04, hs + 0.09, hy + hs + 0.04, hz + hs + 0.06, main]);
    if (has("trunk")) boxes.push([-0.035, hy - hs * 0.75, front - 0.12, 0.035, hy + 0.02, front, face]);
    if (has("tusk")) boxes.push(...both(0.01, hy - hs * 0.6, front - 0.07, 0.16, hy - hs * 0.42, front - 0.05, 0xffffff));
    if (has("back")) boxes.push([-hw * 0.9, legH + 0.05, D, hw * 0.9, top, D + 0.015, second]);
    if (has("thintail")) boxes.push([-0.025, legH, D, 0.025, legH + 0.05, D + 0.26, main], [-0.025, legH, D + 0.24, 0.025, legH + 0.5, D + 0.29, main], [-0.025, legH + 0.46, D + 0.12, 0.025, legH + 0.51, D + 0.29, end]);
    const t = has("wide") ? 0.065 : 0.045, reach = top - 0.05 - 0.06, limbs = [];
    for (const side of [1, -1]) {
      limbs.push({ at: [side * (hw + t * 0.8), top - 0.05, -0.02], axis: "x", way: side, boxes: [[-t, -reach, -t, t, 0.03, t, main], [-t * 1.1, -reach - 0.05, -t * 1.1, t * 1.1, -reach + 0.04, t * 1.1, end === main ? face : end]] });
      limbs.push({ at: [side * (hw - t), legH + 0.02, 0], axis: "x", way: -side, boxes: [[-t * 1.1, -legH, -t, t * 1.1, 0.02, t, main], [-t * 1.2, -legH - 0.02, -t - 0.07, t * 1.2, -legH + 0.04, t, end === main ? face : end]] });
    }
    return { boxes, limbs };
  },

  theropod(has, main, second) { // dinosaurs on two legs
    const legH = 0.48, hw = has("wide") ? 0.2 : 0.15, L = has("long") ? 0.4 : 0.33, bh = 0.32, top = legH + bh, body = [-hw, legH, -L, hw, top, L, main], boxes = [body, ...mark(body, has, second)];
    const tiny = has("tinyhead"), hs = tiny ? 0.08 : 0.13, hy = top + (tiny ? 0.42 : 0.2), hz = -L - 0.14, front = hz - hs, long = tiny ? 0.12 : has("long") ? 0.36 : 0.26;
    boxes.push([-0.085, top - 0.2, -L - 0.12, 0.085, hy, -L + 0.1, main], [-hs, hy - hs * 0.8, hz - hs, hs, hy + hs, hz + hs, main], [-hs * 0.75, hy - hs * 0.1, front - long, hs * 0.75, hy + hs * 0.65, front, main], [-hs * 0.68, hy - hs * 0.95, front - long * 0.9, hs * 0.68, hy - hs * 0.45, front, main],
      [-hs * 0.7, hy - hs * 0.3, front - long + 0.01, hs * 0.7, hy - hs * 0.1, front, tiny ? main : 0xfaf6e8], [-hs * 0.6, hy - hs * 0.46, front - long * 0.85, hs * 0.6, hy - hs * 0.3, front, 0x7a2828],
      ...both(hs * 0.96, hy + hs * 0.25, hz - 0.08, hs * 1.04, hy + hs * 0.65, hz - 0.02, 0xf0c030), ...both(hs, hy + hs * 0.3, hz - 0.06, hs * 1.07, hy + hs * 0.6, hz - 0.04, DARK));
    boxes.push([-hw * 0.7, top - 0.26, L, hw * 0.7, top - 0.02, L + 0.28, main], [-hw * 0.45, top - 0.22, L + 0.28, hw * 0.45, top - 0.05, L + 0.6, has("stripes") ? second : main], [-hw * 0.2, top - 0.18, L + 0.6, hw * 0.2, top - 0.08, L + 0.9, main]);
    if (has("sail")) for (const [a, h] of [[0, 0.16], [1, 0.36], [2, 0.44], [3, 0.36], [4, 0.18]]) boxes.push([-0.02, top, -L + a * L * 0.4, 0.02, top + h, -L + (a + 1) * L * 0.4, a % 2 ? main : second]);
    if (has("crest")) boxes.push(...both(0.03, hy + hs * 0.9, hz - 0.16, 0.06, hy + hs + 0.13, hz + 0.08, second));
    if (has("horns")) boxes.push(...both(hs * 0.7, hy + hs, hz - 0.05, hs * 1.2, hy + hs + 0.09, hz + 0.02, BONE));
    if (has("nosehorn")) boxes.push([-0.02, hy + hs * 0.6, front - long + 0.04, 0.02, hy + hs + 0.12, front - long + 0.11, second]);
    if (has("feathers")) boxes.push([-0.1, hy + hs * 0.8, hz, 0.1, hy + hs + 0.08, hz + hs + 0.06, second], [-0.16, top - 0.12, L + 0.62, 0.16, top - 0.08, L + 1, second]);
    if (has("fluffy")) boxes.push([-hw - 0.04, legH - 0.04, -L - 0.02, hw + 0.04, top + 0.03, L + 0.04, main]);
    const limbs = [];
    for (const side of [1, -1]) {
      const arm = has("tinyarms") ? 0.12 : 0.24;
      limbs.push({ at: [side * hw, legH + 0.05, 0.04], axis: "x", way: side, boxes: [[-0.075, -0.24, -0.11, 0.075, 0.14, 0.13, main], [-0.045, -legH - 0.03, 0.02, 0.045, -0.2, 0.11, main], [-0.075, -legH - 0.05, -0.13, 0.075, -legH + 0.01, 0.11, second], ...[-0.05, 0, 0.05].map(x => [x - 0.014, -legH - 0.05, -0.18, x + 0.014, -legH - 0.015, -0.13, BONE])] });
      limbs.push({ at: [side * (hw + 0.02), legH + 0.1, -L + 0.06], axis: "x", way: -side * 0.4, boxes: [[-0.03, -arm, -0.03, 0.03, 0.03, 0.03, main], [-0.03, -arm - (has("claws") ? 0.2 : 0.05), -0.06, 0.03, -arm, 0, BONE], ...(has("feathers") ? [[side > 0 ? 0.03 : -0.05, -arm, -0.02, side > 0 ? 0.05 : -0.03, 0.02, 0.22, second]] : [])] });
    }
    return { boxes, limbs };
  },

  flop(has, main, second) { // low, sprawling animals
    const seal = !has("longtail") && !has("shell") && !has("hop"), hw = has("wide") ? 0.3 : 0.2, L = has("hop") ? 0.28 : 0.5, y0 = 0.07, y1 = seal ? 0.42 : has("shell") ? 0.28 : 0.3;
    const body = [-hw, y0, -L, hw, y1, L, main], boxes = [body, ...mark(body, has, second)], hz = -L - 0.13, hy = seal ? 0.45 : 0.24, front = hz - 0.14, end = has("tips") ? second : main;
    boxes.push([-0.14, hy - 0.12, front, 0.14, hy + 0.12, -L + 0.06, main], ...both(0.07, hy + 0.03, front - 0.01, 0.13, hy + 0.09, front + 0.02, DARK));
    if (seal) boxes.push([-0.09, hy - 0.11, front - 0.1, 0.09, hy, front, second], [-0.035, hy - 0.03, front - 0.115, 0.035, hy + 0.01, front - 0.08, DARK], ...both(0.05, 0.05, L, 0.2, 0.12, L + 0.24, main));
    if (has("trunk")) boxes.push([-0.06, hy - 0.14, front - 0.17, 0.06, hy + 0.04, front, main]);
    if (has("tusk")) boxes.push(...both(0.04, hy - 0.34, front - 0.09, 0.075, hy - 0.1, front - 0.05, 0xfaf6e8));
    if (has("jaws")) boxes.push([-0.1, hy - 0.1, front - 0.24, 0.1, hy + 0.02, front, main], [-0.09, hy - 0.05, front - 0.246, 0.09, hy - 0.025, front - 0.02, BONE]);
    if (has("sail")) for (const [a, h] of [[0, 0.2], [1, 0.4], [2, 0.48], [3, 0.38], [4, 0.18]]) boxes.push([-0.02, y1, -L + a * L * 0.4, 0.02, y1 + h, -L + (a + 1) * L * 0.4, a % 2 ? main : second]);
    if (has("eyes")) boxes.push(...both(0.05, hy + 0.1, front + 0.03, 0.14, hy + 0.2, front + 0.13, has("tips") ? second : 0xf0d040), ...both(0.075, hy + 0.13, front + 0.02, 0.115, hy + 0.18, front + 0.04, DARK));
    if (has("warts")) { // cane toads: bumps, a pale belly, grumpy brows, and big poison glands behind the eyes
      boxes.push([-hw - 0.03, y0, -L + 0.02, hw + 0.03, y1 - 0.09, L + 0.02, main], [-hw * 0.85, y0 - 0.01, -L - 0.02, hw * 0.85, y0 + 0.08, L, 0xe0d0a0], [-0.15, hy - 0.12, front - 0.01, 0.15, hy - 0.05, -L, 0xe0d0a0], [-0.142, hy - 0.045, front - 0.012, 0.142, hy - 0.03, front + 0.05, DARK],
        ...both(0.09, y1 - 0.03, -L - 0.01, 0.23, y1 + 0.06, -L + 0.2, 0xb8945c), ...both(0.04, hy + 0.19, front + 0.01, 0.15, hy + 0.22, front + 0.14, second));
      for (const [x, z] of [[-0.12, 0.02], [0.02, -0.06], [0.13, 0.06], [-0.03, 0.12], [0.08, 0.2], [-0.14, 0.19]]) boxes.push([x - 0.025, y1, z - 0.025, x + 0.025, y1 + 0.03, z + 0.025, second]);
    }
    if (has("longtail")) boxes.push([-0.12, 0.1, L, 0.12, 0.27, L + 0.3, main], [-0.06, 0.1, L + 0.3, 0.06, 0.2, L + 0.62, has("stripes") ? second : main]);
    if (has("shell")) {
      const shell = [-hw - 0.06, 0.14, -L + 0.05, hw + 0.06, 0.42, L + 0.02, second];
      boxes.push(shell, [-hw + 0.02, 0.42, -L + 0.15, hw - 0.02, 0.53, L - 0.1, second], ...mark(shell, trait => trait === "spots", main));
    }
    const limbs = (seal ? [[1, -1], [-1, -1]] : [[1, -1], [-1, 1], [-1, -1], [1, 1]]).map(([x, z], i) => ({
      at: [x * hw, 0.16, z * (L - 0.12)], axis: "y", way: i < 2 ? 1 : -1, boxes: [[x > 0 ? 0 : -0.2, -0.16, -0.06, x > 0 ? 0.2 : 0, -0.04, 0.08, end]] }));
    return { boxes, limbs };
  },

  snake(has, main, second) {
    const r = has("wide") ? 0.1 : 0.065, limbs = [], at = i => Math.sin(i * 0.9) * 0.16;
    for (let i = 0; i < 11; i++) {
      const color = has("stripes") && i % 2 ? second : main, s = r * (i > 7 ? 1 - (i - 7) * 0.2 : 1), seg = [-s, 0, -0.09, s, s * 1.8, 0.09, color];
      limbs.push({ at: [at(i), 0, -0.6 + i * 0.15], axis: "slide", way: i, boxes: [seg, ...mark(seg, trait => trait !== "stripes" && has(trait) && (trait !== "patches" || i % 2 === 0), second)] });
    }
    const y = has("hood") ? 0.4 : 0.05;
    const boxes = [[-0.09, y, -0.86, 0.09, y + 0.13, -0.66, main], ...both(0.05, y + 0.06, -0.87, 0.085, y + 0.1, -0.84, DARK), [-0.012, y + 0.03, -0.95, 0.012, y + 0.04, -0.85, 0xe03040]];
    if (has("hood")) boxes.push([-0.17, 0.12, -0.7, 0.17, 0.42, -0.65, main], [-0.08, 0.16, -0.71, 0.08, 0.38, -0.7, second], [-0.07, 0, -0.7, 0.07, 0.2, -0.56, main]);
    return { boxes, limbs };
  },

  bird(has, main, second) {
    const legH = has("longlegs") ? 0.62 : 0.16, up = has("upright"), hw = has("wide") || up ? 0.2 : 0.16, bh = up ? 0.55 : 0.3, L = up ? 0.16 : 0.27, top = legH + bh;
    const body = [-hw, legH, -L, hw, top, L, main], headColor = has("head") ? second : main, boxes = [body, ...mark(up && has("belly") ? body : body, trait => trait !== "belly" && has(trait), second)];
    if (has("belly")) boxes.push([-hw * 0.82, legH - 0.006, -L - 0.008, hw * 0.82, top - bh * 0.15, up ? -L * 0.2 : L * 0.4, second]);
    if (has("fluffy")) boxes.push([-hw - 0.04, legH - 0.04, -L - 0.03, hw + 0.04, top - 0.04, L + 0.05, main]);
    const rise = has("longneck") ? 0.55 : 0.1, hy = top + rise, hz = up ? -0.02 : -L - 0.02, hs = 0.12;
    boxes.push([-0.055, top - 0.12, hz - 0.03, 0.055, hy, hz + 0.09, has("longneck") && has("head") ? second : main], [-hs, hy - 0.09, hz - hs, hs, hy + 0.13, hz + hs, headColor]);
    const beak = has("belly") || has("head") || has("wings") || has("spots") || has("stripes") ? BEAK : second, big = has("bigbeak");
    boxes.push(big ? [-0.055, hy - 0.05, hz - hs - 0.3, 0.055, hy + 0.08, hz - hs, second] : [-0.035, hy - 0.02, hz - hs - (has("eyes") ? 0.05 : 0.11), 0.035, hy + 0.045, hz - hs, beak]);
    const eye = has("eyes") ? 0.045 : 0.022;
    if (has("eyes")) boxes.push(...both(0.015, hy, hz - hs - 0.01, 0.11, hy + 0.1, hz - hs + 0.01, 0xf8d050), ...both(0.04, hy + 0.02, hz - hs - 0.016, 0.085, hy + 0.075, hz - hs, DARK));
    else boxes.push(...both(hs - 0.01, hy + 0.03, hz - 0.06, hs + 0.008, hy + 0.03 + eye * 2, hz - 0.06 + eye * 2, DARK));
    if (has("comb")) boxes.push([-0.02, hy + 0.13, hz - 0.1, 0.02, hy + 0.22, hz + 0.08, 0xd82c28], [-0.03, hy - 0.15, hz - hs - 0.03, 0.03, hy - 0.03, hz - hs + 0.02, 0xd82c28]);
    if (has("crest")) boxes.push([-0.025, hy + 0.12, hz - 0.03, 0.025, hy + 0.26, hz + 0.05, second], [-0.025, hy + 0.12, hz + 0.05, 0.025, hy + 0.2, hz + 0.16, second]);
    if (has("pointedears")) boxes.push(...both(0.03, hy + 0.13, hz, 0.11, hy + 0.28, hz + 0.04, main));
    if (has("bigtail")) for (let i = -2; i <= 2; i++) boxes.push([i * 0.12 - 0.055, top - 0.1, L, i * 0.12 + 0.055, top + 0.42 - Math.abs(i) * 0.08, L + 0.05, i % 2 ? main : second]);
    else boxes.push([-0.09, top - 0.14, L, 0.09, top - 0.07, L + (has("tail") ? 0.5 : 0.18), has("tips") || has("wings") ? second : main]);
    const wing = has("wings") || has("tips") ? second : main, limbs = [];
    for (const side of [1, -1]) {
      const span = up ? 0.36 : has("bigbeak") && has("wings") || has("ptero") ? 0.8 : 0.52, out = (a, b, z0, z1, c) => [side > 0 ? a : -b, -0.02, z0, side > 0 ? b : -a, 0.02, z1, c];
      limbs.push({ at: [side * hw, top - 0.05, 0], axis: "wing", way: side, boxes: [out(0, span * 0.6, -L * 0.7, L * 0.8, main), out(span * 0.6, span, -L * 0.5, L * 0.7, wing)] });
      limbs.push({ at: [side * 0.08, legH + 0.02, 0.02], axis: "x", way: side, leg: true, boxes: [[-0.02, -legH, -0.02, 0.02, 0, 0.02, 0xe09030], [-0.05, -legH - 0.02, -0.1, 0.05, -legH + 0.01, 0.03, 0xe09030]] });
    }
    return { boxes, limbs };
  },

  fish(has, main, second) {
    if (has("dome")) { // the barreleye: a clear dome for a forehead, with green eyes inside that look straight up
      const glass = 0xcfeef8, eye = 0x4cf06a, L = has("long") ? 0.5 : 0.36, body = [-0.11, 0.1, -0.12, 0.11, 0.4, L, main], front = -0.44, top = 0.5;
      return {
        boxes: [body, ...mark(body, has, second), [-0.11, 0.1, front, 0.11, 0.24, -0.12, main], [-0.07, 0.12, front - 0.09, 0.07, 0.2, front, main], [-0.05, 0.14, front - 0.1, 0.05, 0.16, front - 0.085, DARK],
          ...both(0.05, 0.19, front - 0.05, 0.072, 0.215, front - 0.02, DARK), // these look like eyes, but they're its nose
          ...both(0.02, 0.24, -0.33, 0.085, 0.4, -0.22, eye), ...both(0.03, 0.4, -0.32, 0.075, 0.415, -0.23, 0x123018),
          ...both(0.1, 0.24, front, 0.12, top, front + 0.02, glass), ...both(0.1, 0.24, -0.14, 0.12, top, -0.12, glass), ...both(0.1, top - 0.02, front, 0.12, top, -0.12, glass),
          [-0.12, top - 0.02, front, 0.12, top, front + 0.02, glass], [-0.12, top - 0.02, -0.14, 0.12, top, -0.12, glass],
          [-0.015, 0.4, 0.02, 0.015, 0.52, L, second], [-0.015, 0, 0.1, 0.015, 0.1, L - 0.05, second], ...both(0.11, 0.17, -0.1, 0.3, 0.2, 0.12, second), [-0.07, 0.17, L, 0.07, 0.34, L + 0.14, main]],
        limbs: [{ at: [0, 0.25, L + 0.12], axis: "y", way: 1, boxes: [[-0.018, 0, 0, 0.018, 0.2, 0.16, second], [-0.018, -0.18, 0, 0.018, 0.02, 0.16, second]] }],
      };
    }
    const whale = has("whale"), eel = has("eel"), up = has("upright"), hw = eel ? 0.06 : has("wide") ? 0.2 : has("shark") || whale ? 0.15 : has("round") ? 0.17 : 0.09, h = eel ? 0.14 : has("shark") ? 0.27 : whale ? 0.32 : 0.3;
    const L = eel ? 0.6 : has("round") ? 0.2 : 0.33, fin = has("tips") ? second : main, boxes = [], y = 0.12;
    if (up) { // seahorses
      boxes.push([-0.06, 0.2, -0.08, 0.06, 0.62, 0.1, main], ...mark([-0.06, 0.2, -0.08, 0.06, 0.62, 0.1], has, second), [-0.06, 0.6, -0.16, 0.06, 0.78, 0.06, main], [-0.025, 0.63, -0.34, 0.025, 0.69, -0.16, main],
        ...both(0.05, 0.68, -0.12, 0.07, 0.73, -0.07, DARK), [-0.02, 0.78, -0.08, 0.02, 0.86, 0.04, second], [-0.035, 0.05, -0.02, 0.035, 0.22, 0.07, main], [-0.035, 0, -0.12, 0.035, 0.06, 0.07, main]);
      return { boxes, limbs: [{ at: [0, 0.45, 0.1], axis: "y", way: 1, boxes: [[-0.012, -0.1, 0, 0.012, 0.1, 0.12, second]] }] };
    }
    const body = [-hw, y, -L, hw, y + h, L, main];
    boxes.push(body, ...mark(body, has, second), [-hw * 0.7, y + h * 0.14, -L - 0.16, hw * 0.7, y + h * 0.88, -L, main], [-hw * 0.55, y + h * 0.18, L, hw * 0.55, y + h * 0.8, L + 0.18, main]);
    if (has("belly")) boxes.push([-hw * 0.72, y + h * 0.13, -L - 0.165, hw * 0.72, y + h * 0.4, -L, second]);
    boxes.push(...both(hw * 0.68, y + h * 0.52, -L - 0.09, hw * 0.74, y + h * 0.68, -L - 0.04, DARK));
    if (has("jaws")) boxes.push([-hw * 0.6, y + h * 0.2, -L - 0.46, hw * 0.6, y + h * 0.5, -L - 0.14, main], [-hw * 0.55, y + h * 0.3, -L - 0.466, hw * 0.55, y + h * 0.36, -L - 0.16, 0xfaf6e8]);
    if (has("swan")) boxes.push([-0.05, y + h * 0.4, -L - 0.36, 0.05, y + h * 0.75, -L - 0.1, main], [-0.045, y + h * 0.5, -L - 0.42, 0.045, y + h + 0.42, -L - 0.32, main], [-0.07, y + h + 0.36, -L - 0.6, 0.07, y + h + 0.5, -L - 0.32, main], ...both(0.065, y + h + 0.44, -L - 0.5, 0.075, y + h + 0.48, -L - 0.46, DARK));
    if (has("shark")) boxes.push([-0.02, y + h, -0.08, 0.02, y + h + 0.1, 0.14, main], [-0.02, y + h + 0.1, 0, 0.02, y + h + 0.2, 0.14, fin], ...both(hw, y + 0.03, -0.16, hw + 0.16, y + 0.06, 0.02, main), ...both(hw + 0.16, y + 0.03, -0.08, hw + 0.28, y + 0.06, 0.02, fin),
      [-hw * 0.5, y + h * 0.13, -L - 0.17, hw * 0.5, y + h * 0.24, -L - 0.15, 0xffffff]);
    else if (has("reptile")) boxes.push(...[-0.24, 0.14].flatMap(z => both(hw, y + 0.03, z, hw + 0.28, y + 0.07, z + 0.14, main)), [-0.07, y + h * 0.3, L + 0.16, 0.07, y + h * 0.7, L + 0.4, main]);
    else if (whale) boxes.push([-0.02, y + h, 0.02, 0.02, y + h + 0.1, 0.15, main], ...both(hw, y + 0.04, -0.2, hw + 0.2, y + 0.07, -0.06, main));
    else boxes.push([-0.015, y + h, -0.18, 0.015, y + h + (eel ? 0.04 : 0.11), L, fin], [-0.015, y - 0.07, 0, 0.015, y, 0.2, fin], ...both(hw, y + h * 0.3, -0.14, hw + 0.08, y + h * 0.36, 0, fin));
    if (has("hammer")) boxes.push([-0.32, y + h * 0.4, -L - 0.24, 0.32, y + h * 0.7, -L - 0.12, main], ...both(0.32, y + h * 0.48, -L - 0.21, 0.335, y + h * 0.64, -L - 0.15, DARK));
    if (has("sword")) boxes.push([-0.018, y + h * 0.5, -L - 0.6, 0.018, y + h * 0.6, -L - 0.15, has("whale") ? BONE : main]);
    const size = has("bigtail") ? 1.8 : 1, tail = whale ? [[-0.26, -0.02, 0.02, 0.26, 0.02, 0.17, main]] : [[-0.018, -0.04, 0, 0.018, 0.2 * size, 0.13, fin], [-0.018, -0.14, 0, 0.018, 0.02, 0.1, fin]];
    return { boxes, limbs: [{ at: [0, y + h * 0.5, L + 0.16], axis: whale ? "x" : "y", way: 1, boxes: tail }] };
  },

  ray(has, main, second) {
    const body = [-0.2, 0.1, -0.35, 0.2, 0.22, 0.3, main], limbs = [];
    for (const side of [1, -1]) {
      const wing = side > 0 ? [0, -0.03, -0.26, 0.28, 0.03, 0.2, main] : [-0.28, -0.03, -0.26, 0, 0.03, 0.2, main], tip = side > 0 ? [0.28, -0.02, -0.12, 0.5, 0.02, 0.1, main] : [-0.5, -0.02, -0.12, -0.28, 0.02, 0.1, main];
      limbs.push({ at: [side * 0.2, 0.16, 0], axis: "glide", way: side, boxes: [wing, tip, ...mark(wing, has, second)] });
    }
    return { boxes: [body, ...mark(body, has, second), [-0.02, 0.14, 0.3, 0.02, 0.18, 1, main], ...both(0.1, 0.21, -0.3, 0.16, 0.26, -0.24, DARK)], limbs };
  },

  tentacle(has, main, second) {
    const jelly = has("jelly"), long = has("long"), hw = jelly ? 0.3 : 0.18, y = 0.45, top = long ? 1.15 : jelly ? 0.65 : 0.85, limbs = [];
    const body = [-hw, y, -hw, hw, top, hw, main], boxes = [body, ...mark(body, has, second)];
    if (jelly) boxes.push([-0.2, 0.65, -0.2, 0.2, 0.75, 0.2, main]);
    else boxes.push(...both(0.05, y + 0.08, -hw - 0.012, 0.14, y + 0.18, -hw, 0xffffff), ...both(0.075, y + 0.1, -hw - 0.018, 0.115, y + 0.16, -hw, DARK));
    if (long) boxes.push(...both(hw, top - 0.24, -0.02, hw + 0.2, top, 0.02, second));
    if (has("shell")) boxes.push([-0.14, 0.45, -0.1, 0.14, 1, 0.4, second], ...[0.52, 0.68, 0.84].map(v => [-0.146, v, -0.11, 0.146, v + 0.07, 0.41, main]));
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, r = hw * 0.75, t = jelly ? 0.018 : 0.04;
      limbs.push({ at: [Math.cos(a) * r, y + 0.02, Math.sin(a) * r], axis: "x", way: i % 2 ? 1 : -1, boxes: [[-t, long && i < 2 ? -0.75 : -0.45, -t, t, 0, t, i % 2 ? main : second]] });
    }
    return { boxes, limbs };
  },

  crab(has, main, second) { // everything that walks on six or more legs
    const spider = has("spider"), bug = has("bug"), hw = bug ? 0.16 : spider ? 0.16 : has("wide") ? 0.34 : 0.26, L = bug ? 0.3 : 0.18, y = 0.14, h = has("round") ? 0.26 : 0.17;
    const body = [-hw, y, -L, hw, y + h, L, main], boxes = [body, ...mark(body, has, second)], limbs = [], end = has("tips") ? second : main;
    if (bug) {
      boxes.push([-hw * 0.75, y + 0.02, -L - 0.15, hw * 0.75, y + h * 0.85, -L, has("head") ? second : DARK === main ? second : has("belly") ? second : main], ...both(hw * 0.35, y + h * 0.8, -L - 0.32, hw * 0.5, y + h * 0.95, -L - 0.1, DARK), ...both(hw * 0.5, y + h * 0.45, -L - 0.16, hw * 0.78, y + h * 0.7, -L - 0.12, DARK));
      if (has("bighorn")) boxes.push([-0.03, y + h * 0.5, -L - 0.45, 0.03, y + h * 0.75, -L - 0.12, main], [-0.03, y + h * 0.6, -L - 0.45, 0.03, y + h * 1.4, -L - 0.38, main]);
      if (has("jaws")) boxes.push(...both(0.05, y + 0.03, -L - 0.4, 0.1, y + 0.08, -L - 0.12, end));
      if (has("long")) { const back = [-hw * 0.6, y + 0.02, L, hw * 0.6, y + h * 0.8, L + 0.5, main]; boxes.push(back, ...mark(back, has, second)); }
      if (has("back")) boxes.push([-0.012, y + h, -L, 0.012, y + h + 0.012, L, second]);
    } else {
      boxes.push(...both(0.05, y + h * 0.6, -L - 0.04, 0.1, y + h + (spider ? 0 : 0.07), -L + 0.01, DARK));
      if (spider) { const back = [-0.19, y, L, 0.19, y + 0.3, L + 0.38, has("belly") ? main : end]; boxes.push(back, ...(has("belly") ? [[-0.07, y + 0.08, L + 0.375, 0.07, y + 0.22, L + 0.39, second]] : mark(back, has, second))); }
      if (has("sting")) boxes.push([-0.05, y + 0.05, L, 0.05, y + 0.13, L + 0.3, main], [-0.05, y + 0.1, L + 0.24, 0.05, y + 0.42, L + 0.32, main], [-0.04, y + 0.36, L + 0.02, 0.04, y + 0.43, L + 0.3, second]);
      if (has("shell")) boxes.push([-hw + 0.02, y + h, -L + 0.06, hw - 0.02, y + h + 0.2, L + 0.12, second]);
      if (has("long")) boxes.push([-hw * 0.6, y, L, hw * 0.6, y + h * 0.8, L + 0.45, main], [-hw, y, L + 0.4, hw, y + 0.05, L + 0.58, second]);
      if (!spider) boxes.push(...both(hw, y + 0.02, -L - 0.12, hw + 0.08, y + 0.09, -L + 0.06, main), ...both(hw - 0.04, y, -L - 0.34, hw + 0.14, y + 0.14, -L - 0.12, end));
    }
    const count = spider ? 4 : 3;
    for (const side of [1, -1]) for (let i = 0; i < count; i++) limbs.push({ at: [side * hw, y + 0.06, (i - (count - 1) / 2) * 0.11], axis: "y", way: (i % 2 ? 1 : -1) * side, boxes: [
      [side > 0 ? 0 : -0.24, -0.02, -0.02, side > 0 ? 0.24 : 0, 0.03, 0.02, end], [side > 0 ? 0.2 : -0.24, -0.2, -0.02, side > 0 ? 0.24 : -0.2, 0.02, 0.02, end]] });
    return { boxes, limbs };
  },

  worm(has, main, second) { // caterpillars, worms, millipedes and slugs
    const limbs = [];
    for (let i = 0; i < 8; i++) {
      const seg = [-0.09, 0, -0.08, 0.09, 0.17, 0.07, has("stripes") && i % 2 ? second : main];
      limbs.push({ at: [0, 0, -0.42 + i * 0.13], axis: "slide", way: i, boxes: [seg, ...mark(seg, t => t !== "stripes" && has(t), second), ...(has("legs") ? both(0.09, 0, -0.02, 0.17, 0.04, 0.02, second) : [])] });
    }
    const boxes = [[-0.08, 0.02, -0.6, 0.08, 0.19, -0.48, has("head") ? second : main], ...both(0.03, 0.18, -0.58, 0.05, 0.3, -0.56, DARK)];
    if (has("shell")) boxes.push([-0.13, 0.12, -0.2, 0.13, 0.46, 0.2, second], [-0.14, 0.2, -0.1, 0.14, 0.38, 0.1, main], [-0.145, 0.26, -0.03, 0.145, 0.32, 0.04, second]);
    return { boxes, limbs };
  },

  starfish(has, main, second) {
    const boxes = [[-0.13, 0, -0.13, 0.13, 0.13, 0.13, main], [-0.05, 0.13, -0.05, 0.05, 0.15, 0.05, second]], limbs = [];
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + Math.PI;
      const arm = [-0.075, 0, 0.1, 0.075, 0.1, 0.42, main];
      limbs.push({ at: [0, 0, 0], axis: "still", way: a, boxes: [arm, [-0.045, 0, 0.42, 0.045, 0.07, 0.58, main], ...mark(arm, has, second), [-0.02, 0.1, 0.14, 0.02, 0.108, 0.5, second]] });
    }
    return { boxes, limbs };
  },

  urchin(has, main, second) {
    const boxes = [[-0.17, 0.05, -0.17, 0.17, 0.33, 0.17, main]];
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) boxes.push([x * 0.12 - 0.012, 0.3, z * 0.12 - 0.012, x * 0.12 + 0.012, 0.58, z * 0.12 + 0.012, second]);
    for (const y of [0.12, 0.24]) for (const at of [-0.1, 0.02, 0.13]) boxes.push([-0.44, y, at, 0.44, y + 0.024, at + 0.024, second], [at, y + 0.04, -0.44, at + 0.024, y + 0.064, 0.44, second]);
    return { boxes, limbs: [] };
  },

  bug(has, main, second) { // flying insects
    if (has("lantern")) { // spotted lanternfly: grey spotted front wings, red back wings, and a yellow striped body
      const y = 0.3, yellow = 0xf0c030, limbs = [];
      const boxes = [[-0.08, y, -0.2, 0.08, y + 0.15, 0.02, DARK], ...[0, 1, 2, 3].flatMap(i => [[-0.09 + i * 0.012, y, 0.02 + i * 0.08, 0.09 - i * 0.012, y + 0.14 - i * 0.015, 0.07 + i * 0.08, yellow], [-0.08 + i * 0.012, y + 0.01, 0.07 + i * 0.08, 0.08 - i * 0.012, y + 0.13 - i * 0.015, 0.1 + i * 0.08, DARK]]),
        [-0.07, y + 0.01, -0.3, 0.07, y + 0.13, -0.2, 0x3a3634], ...both(0.06, y + 0.05, -0.29, 0.085, y + 0.1, -0.24, 0xc83020), ...both(0.07, y + 0.02, -0.27, 0.1, y + 0.04, -0.25, 0xf07828), ...both(0.07, y - 0.13, -0.16, 0.09, y + 0.02, -0.14, DARK), ...both(0.08, y - 0.13, -0.04, 0.1, y + 0.02, -0.02, DARK)];
      for (const side of [1, -1]) {
        const out = (a, b, z0, z1, c, k = 0) => [side > 0 ? a : -b, -0.01 - k, z0, side > 0 ? b : -a, 0.01 + k, z1, c];
        limbs.push({ at: [side * 0.06, y + 0.14, 0], axis: "wing", way: side, boxes: [
          out(0, 0.42, -0.26, 0.02, main), out(0.42, 0.62, -0.24, 0.06, 0x6a6460), ...[-0.18, -0.09, 0].map(z => out(0.43, 0.61, z, z + 0.02, main, 0.003)),
          ...[[0.07, -0.2], [0.18, -0.12], [0.28, -0.22], [0.1, -0.07], [0.33, -0.08], [0.23, -0.03]].map(([x, z]) => out(x, x + 0.05, z, z + 0.05, DARK, 0.004)),
          out(0, 0.24, 0.03, 0.34, second), out(0.24, 0.31, 0.03, 0.32, 0xf4f0e8), out(0.31, 0.44, 0.04, 0.28, DARK), ...[[0.05, 0.1], [0.14, 0.18], [0.06, 0.25]].map(([x, z]) => out(x, x + 0.05, z, z + 0.05, DARK, 0.004))] });
      }
      return { boxes, limbs };
    }
    const small = has("bee"), long = has("long"), limbs = [], y = 0.3, L = long ? 0.5 : small ? 0.22 : 0.28, hw = small ? 0.14 : 0.05, body = [-hw, y, -L, hw, y + hw * 1.8, L, small || long ? main : DARK];
    const boxes = [body, ...mark(body, t => (small || long) && has(t), second), [-hw * 0.8, y + 0.01, -L - 0.12, hw * 0.8, y + hw * 1.6, -L, small || long ? second : DARK], ...both(hw * 0.3, y + hw * 1.5, -L - 0.26, hw * 0.3 + 0.015, y + hw * 1.5 + 0.1, -L - 0.08, DARK)];
    if (has("butterfly")) { // big rounded wings with dark edges and bright spots
      for (const side of [1, -1]) {
        const out = (a, b, z0, z1, c, k = 0) => [side > 0 ? a : -b, -0.008 - k, z0, side > 0 ? b : -a, 0.008 + k, z1, c];
        limbs.push({ at: [side * 0.04, y + 0.08, 0], axis: "wing", way: side, boxes: [
          out(0, 0.2, -0.24, 0.02, main), out(0.2, 0.42, -0.36, 0.02, main), out(0.42, 0.5, -0.38, -0.08, second), out(0.24, 0.44, -0.42, -0.36, second), out(0.3, 0.38, -0.26, -0.17, second, 0.003), out(0.44, 0.48, -0.3, -0.25, 0xfafafa, 0.003),
          out(0, 0.16, 0.02, 0.26, main), out(0.16, 0.34, 0.02, 0.32, main), out(0.34, 0.4, 0.06, 0.28, second), out(0.14, 0.32, 0.32, 0.38, second), out(0.18, 0.24, 0.38, 0.48, second), out(0.19, 0.28, 0.15, 0.24, second, 0.003)] });
      }
      return { boxes, limbs };
    }
    for (const side of [1, -1]) {
      const out = (a, b, z0, z1, c, k = 0) => [side > 0 ? a : -b, -0.01 - k, z0, side > 0 ? b : -a, 0.01 + k, z1, c], glass = 0xdcecf4;
      limbs.push({ at: [side * hw * 0.8, y + hw * 1.6, 0], axis: "wing", way: side, boxes: small ? [out(0, 0.34, -0.12, 0.06, glass)] : long ? [out(0, 0.55, -0.26, -0.12, glass), out(0, 0.5, -0.06, 0.08, glass)]
        : [out(0, 0.44, -0.3, 0.02, main), out(0.36, 0.46, -0.32, 0, second, 0.003), out(0, 0.34, 0.02, 0.3, main), out(0.1, 0.18, -0.2, -0.12, second, 0.003), out(0.2, 0.36, 0.2, 0.32, second, 0.003)] });
    }
    return { boxes, limbs };
  },
};

const LIVE = { quad, theropod, primate, bird, fish, flop, snake, ray, tentacle, crab, worm, bug };
export function livePlan(type) { // the parts of an animal, for the enemies that look like one
  living = true;
  const plan = LIVE[type.plan](type);
  living = false;
  return plan;
}
const cache = new Map(); // type name -> shapes, shared by every animal of that type
// All the boxes of an animal standing still, for the stuffed ones: [x0, y0, z0, x1, y1, z1, colour]
export function animalBoxes(type) {
  const { boxes, limbs } = PLANS[type.plan](trait => type.traits.has(trait), type.main, type.second), out = [...boxes];
  for (const { at: [x, y, z], axis, way, boxes: parts } of limbs) for (const [a, b, c, d, e, f, color] of parts) {
    if (axis === "wing") { // folded down along the body
      const xs = [way * b, way * e], ys = [-way * a, -way * d];
      out.push([x + Math.min(...xs), y + Math.min(...ys), z + c, x + Math.max(...xs), y + Math.max(...ys), z + f, color]);
    } else if (axis === "still") { // the arms of a starfish, in short pieces
      const n = Math.max(1, Math.round((f - c) / 0.08)), half = Math.max((d - a) / 2, 0.03);
      for (let i = 0; i < n; i++) {
        const far = c + (f - c) * (i + 0.5) / n, side = (a + d) / 2, px = x + side * Math.cos(way) + far * Math.sin(way), pz = z - side * Math.sin(way) + far * Math.cos(way);
        out.push([px - half, y + b, pz - half, px + half, y + e, pz + half, color]);
      }
    } else out.push([x + a, y + b, z + c, x + d, y + e, z + f, color]);
  }
  return out;
}

const madeUps = []; // the made-up species in the cache, oldest first
export function animalModel(type) {
  let shapes = cache.get(type.name);
  if (!shapes) {
    living = true;
    const { boxes, limbs } = LIVE[type.plan]?.(type) ?? PLANS[type.plan](trait => type.traits.has(trait), type.main, type.second);
    living = false;
    shapes = { body: sculpt(boxes, type.size), limbs: limbs.map(l => ({ ...l, shape: sculpt(l.boxes, type.size, l.at) })) };
    cache.set(type.name, shapes);
    if (type.number) madeUps.push(type.name);
    if (madeUps.length > 200) { // there are far too many to keep
      const old = madeUps.shift(), { body, limbs } = cache.get(old);
      cache.delete(old);
      for (const shape of [body, ...limbs.map(l => l.shape)]) shape.dispose();
    }
  }
  const model = new THREE.Group();
  model.add(new THREE.Mesh(shapes.body, animalMaterial));
  model.userData.limbs = shapes.limbs.map(({ at, axis, way, leg, fold, shape }) => {
    const mesh = new THREE.Mesh(shape, animalMaterial);
    mesh.position.set(...at.map(v => v * type.size));
    if (axis === "still") mesh.rotation.y = way;
    model.add(mesh);
    return { mesh, axis, way, leg, fold, x: at[0] * type.size };
  });
  return model;
}

// How high you sit on it: the top of its back.
export function seatOf(type) {
  animalModel(type);
  const shapes = cache.get(type.name);
  if (shapes.seat === undefined) {
    const at = shapes.body.attributes.position.array, near = type.size * 0.12;
    let top = 0;
    for (let i = 0; i < at.length; i += 3) if (Math.abs(at[i]) < near && Math.abs(at[i + 2]) < near * 1.3) top = Math.max(top, at[i + 1]);
    shapes.seat = type.traits.has("sail") || type.traits.has("plates") ? top * 0.72 : top || type.size * 0.6;
  }
  return shapes.seat;
}

// A folded wing lies along the body: its tip points back, and its feathers down.
const FOLDED = new Map([1, -1].map(way => [way, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -0.28, way).normalize(), new THREE.Vector3(-way, 0, 0), new THREE.Vector3(0, -1, -0.28 * way).normalize()))]));
// Moves legs, wings and tails. `beat` counts steps.
export function moveLimbs(model, beat, moving, flying, size) {
  for (const { mesh, axis, way, leg, fold, x } of model.userData.limbs) {
    const swing = moving ? Math.sin(beat) : 0;
    if (fold && !flying) { mesh.quaternion.copy(FOLDED.get(way)); mesh.scale.x = 0.74; }
    else if (fold) { mesh.rotation.set(0, 0, way * (0.15 + Math.sin(beat * 1.6) * 0.75)); mesh.scale.x = 1; }
    else if (axis === "wing") mesh.rotation.z = flying ? way * (0.15 + Math.sin(beat * 1.6) * 0.75) : -way * 1.35;
    else if (axis === "glide") mesh.rotation.z = way * Math.sin(beat * 0.8) * 0.4;
    else if (axis === "slide") mesh.position.x = x + (moving ? Math.sin(beat * 2 - way * 0.9) * 0.05 * size : 0);
    else if (axis !== "still") mesh.rotation[axis] = leg && flying ? 1.2 : swing * way * 0.55;
  }
}
