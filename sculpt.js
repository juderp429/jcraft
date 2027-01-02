// Smooth, rounded shapes for the animals. A part is a tube through some rings, or a soft box, and can be painted with a pattern.

import * as THREE from "./vendor/three.module.min.js";

const paintBox = new THREE.Color();
export const rgb = hex => { paintBox.set(hex); return [paintBox.r, paintBox.g, paintBox.b]; };
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const WHITE = rgb(0xfffaf0), BLACK = rgb(0x17161a);
const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));

// ---------- Randomness that always comes out the same ----------
export const hash = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
export function noise(x, y, z) { // smooth blobs, from 0 to 1
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = v => v * v * (3 - 2 * v), u = f(x - X), v = f(y - Y), w = f(z - Z), at = (a, b) => hash(X + a, Y + b, Z) * (1 - w) + hash(X + a, Y + b, Z + 1) * w;
  return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
}
function cells(x, y, z) { // how far to the nearest two of some scattered dots
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let one = 9, two = 9;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {
    const i = X + a, j = Y + b, k = Z + c, d = Math.hypot(i + 0.15 + hash(i, j, k) * 0.7 - x, j + 0.15 + hash(j, k, i + 9) * 0.7 - y, k + 0.15 + hash(k, i, j + 5) * 0.7 - z);
    if (d < one) { two = one; one = d; } else if (d < two) two = d;
  }
  return [one, two];
}

// ---------- Fur, scales and feathers ----------
// Returns zone => a painter. Zones: body, neck, head, leg, tail. look: { stripes, spots, patches: how big, plain: no pale belly, special(zone, x, y, z, nx, ny, nz) }
export function skin(has, main, second, look = {}) {
  const M = rgb(main), S = rgb(second), pale = mix(M, WHITE, 0.55), seed = (main % 97) * 1.7 + (second % 89), dark = M[0] + M[1] + M[2] < 0.25;
  const stripe = look.stripes ?? 11, spot = look.spots ?? 8.5, patch = look.patches ?? 3.1;
  return zone => (x, y, z, nx, ny, nz) => {
    const main = zone === "body" || zone === "neck" || zone === "tail", side = Math.abs(x);
    let c = look.special?.(zone, x, y, z, nx, ny, nz);
    if (!c) {
      c = M;
      const wob = noise(side * 6 + seed, y * 6, z * 6) - 0.5;
      if (has("patches") && zone !== "head" && noise(x * patch + seed, y * patch, z * patch) > 0.54) c = S;
      if (has("stripes") && (zone !== "head" || ny > 0.2)) {
        const along = zone === "leg" ? y * 1.7 : z + y * 0.22, fade = zone === "leg" ? 0 : Math.max(0, -ny) * 0.9;
        if (Math.sin(along * stripe * 2.4 + wob * 3.4) > (look.thick ?? 0.38) + fade) c = S;
      }
      if (has("spots") && zone !== "head") {
        const k = zone === "leg" || zone === "tail" ? 1.35 : 1, [one, two] = cells(x * spot * k + seed, y * spot * k, z * spot * k);
        if (look.net ? two - one > 0.16 : look.rings ? one > 0.17 && one < 0.37 : one < (look.dot ?? 0.33)) c = S;
        else if (look.rings && one <= 0.17) c = mix(M, S, 0.3);
      }
      if (has("back") && main && ny > 0.55) c = S;
      if (has("belly") && zone !== "leg" && ny < -0.12 + wob * 0.3) c = S;
      else if (main && !look.plain && ny < 0 && c === M) c = mix(c, pale, clamp((-ny - 0.1) * 1.3) * (dark ? 0.12 : 0.6));
      if (main && look.shaded && ny > 0.3) c = mix(c, BLACK, (ny - 0.3) * look.shaded);
    }
    const k = 0.96 + hash(Math.round(x * 46), Math.round(y * 46), Math.round(z * 46) + seed) * 0.08;
    return [c[0] * k, c[1] * k, c[2] * k];
  };
}

// ---------- Parts ----------
// A tube through rings [x, y, z, how wide, how tall]. paint is a colour or a painter.
export const tube = (rings, paint, { sides = 10, smooth = 3, shag = 0, square = 1 } = {}) => ({ rings, paint, sides, smooth, shag, square });
export const ball = (x, y, z, a, b, c, paint, options) => tube([-1, -0.92, -0.7, -0.38, 0, 0.38, 0.7, 0.92, 1].map(t => { const k = Math.sqrt(Math.max(0, 1 - t * t)); return [x, y, z + t * c, a * k, b * k]; }), paint, { smooth: 1, sides: 10, ...options });
export const both = make => [1, -1].flatMap(make);

let bright = false; // glowing things have no shadows
const shade = (ny, nz) => bright ? 1 : 0.82 + (ny > 0 ? ny * 0.18 : ny * 0.27) + Math.abs(nz) * 0.04;
function bend(rings, n) { // rounds off a path
  if (n < 2 || rings.length < 3) return rings;
  const out = [], at = i => rings[clamp(i, 0, rings.length - 1)];
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push(b.map((_, j) => { const v = 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); return j > 2 ? Math.max(0, v) : v; }));
  }
  out.push(rings.at(-1));
  return out;
}
function addTube(out, { rings, paint, sides, smooth, shag, square }, scale, from) {
  const path = bend(rings, smooth), n = path.length, V = THREE.Vector3, tangent = i => new V(...[0, 1, 2].map(j => path[Math.min(n - 1, i + 1)][j] - path[Math.max(0, i - 1)][j]));
  const whole = [0, 1, 2].map(j => Math.abs(path[n - 1][j] - path[0][j])), painter = typeof paint === "function" ? paint : null, flat = painter ? null : Array.isArray(paint) ? paint : rgb(paint);
  let U = whole[0] > Math.max(whole[1], whole[2]) ? new V(0, 1, 0) : new V(1, 0, 0), last = new V(0, 0, -1);
  const circles = path.map((ring, i) => {
    const T = tangent(i);
    if (T.lengthSq() < 1e-10) T.copy(last); else T.normalize();
    last = T;
    U = U.clone().addScaledVector(T, -U.dot(T));
    if (U.lengthSq() < 1e-6) U.set(0, 0, 1).addScaledVector(T, -T.z);
    U.normalize();
    const W = T.clone().cross(U), [x, y, z, a, b] = ring, next = path[Math.min(n - 1, i + 1)], prev = path[Math.max(0, i - 1)], far = Math.hypot(next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]) || 1;
    const slope = clamp((next[3] + next[4] - prev[3] - prev[4]) / 2 / far, -3, 3);
    return Array.from({ length: sides }, (_, j) => {
      const angle = (j + 0.5) / sides * Math.PI * 2, round = v => Math.sign(v) * Math.abs(v) ** square, c = round(Math.cos(angle)), s = round(Math.sin(angle)), puff = shag ? 1 + shag * (hash(i * 3.1, j * 7.7, n) - 0.4) : 1;
      const p = new V(x, y, z).addScaledVector(U, a * c * puff).addScaledVector(W, b * s * puff);
      const normal = new V().addScaledVector(U, c / Math.max(a, 0.004)).addScaledVector(W, s / Math.max(b, 0.004)).normalize().addScaledVector(T, -slope).normalize();
      return { p, normal };
    });
  });
  if (painter) for (const circle of circles) for (const v of circle) v.color = painter(v.p.x + from[0], v.p.y + from[1], v.p.z + from[2], v.normal.x, v.normal.y, v.normal.z);
  const quad = (a, b, c, d) => {
    const all = [a, b, c, d], normal = new V(), base = out.pos.length / 3;
    for (const v of all) normal.add(v.normal);
    for (const { p, normal: m, color = flat } of all) { const k = shade(m.y, m.z); out.pos.push(p.x * scale, p.y * scale, p.z * scale); out.color.push(color[0] * k, color[1] * k, color[2] * k); }
    const front = c.p.clone().sub(a.p).cross(d.p.clone().sub(b.p)).dot(normal) > 0;
    out.index.push(...(front ? [base, base + 1, base + 2, base, base + 2, base + 3] : [base, base + 2, base + 1, base, base + 3, base + 2]));
  };
  const close = (i, way) => { // the two ends
    if (path[i][3] < 0.002 || path[i][4] < 0.002) return;
    const middle = { p: new V(path[i][0], path[i][1], path[i][2]), normal: tangent(i).normalize().multiplyScalar(way), color: circles[i][0].color }, ring = circles[i].map(v => ({ ...v, normal: middle.normal }));
    for (let j = 0; j < sides; j += 2) quad(middle, ring[j], ring[(j + 1) % sides], ring[(j + 2) % sides]);
  };
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) quad(circles[i][j], circles[i][(j + 1) % sides], circles[i + 1][(j + 1) % sides], circles[i + 1][j]);
  close(0, -1);
  close(n - 1, 1);
}
// A box [x0, y0, z0, x1, y1, z1, colour] with round corners. box.look = { has, second } paints it with markings.
function addSoft(out, box, scale, from) {
  const low = box.slice(0, 3), size = [0, 1, 2].map(i => box[i + 3] - box[i]), small = Math.min(...size), middle = [...size].sort((a, b) => a - b)[1], r = Math.min(small * 0.5, middle * 0.42) * (small < middle * 0.3 ? 0.7 : 0.95);
  const painter = box.look ? skin(box.look.has, box[6], box.look.second, { spots: 7, plain: true })("body") : null, flat = rgb(box[6]), steps = painter ? 7 : small < 0.05 ? 1 : 3, V = THREE.Vector3;
  const point = (axis, side, u, v) => {
    const t = [0, 0, 0]; // on a cube from -1 to 1, then pulled in to a rounded box
    t[axis] = side; t[(axis + 1) % 3] = u; t[(axis + 2) % 3] = v;
    const at = t.map((k, i) => low[i] + size[i] * (k + 1) / 2), core = at.map((k, i) => clamp(k, low[i] + r, low[i] + size[i] - r)), away = new V(...at.map((k, i) => k - core[i])).normalize();
    return { p: new V(...core).addScaledVector(away, r), normal: away };
  };
  const cut = i => steps === 1 ? [-1, 1][i] : clamp((i / steps * 2 - 1) * 1.0001, -1, 1);
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) for (let a = 0; a < steps; a++) for (let b = 0; b < steps; b++) {
    const all = [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]].map(([i, j]) => point(axis, side, cut(i), cut(j))), mid = all.reduce((m, v) => m.add(v.p), new V()).multiplyScalar(0.25), normal = all.reduce((m, v) => m.add(v.normal), new V()).normalize();
    const c = painter ? painter(mid.x + from[0], mid.y + from[1], mid.z + from[2], normal.x, normal.y, normal.z) : flat, base = out.pos.length / 3;
    for (const { p, normal: m } of all) { const k = shade(m.y, m.z); out.pos.push(p.x * scale, p.y * scale, p.z * scale); out.color.push(c[0] * k, c[1] * k, c[2] * k); }
    out.index.push(...(side > 0 ? [base, base + 1, base + 2, base, base + 2, base + 3] : [base, base + 2, base + 1, base, base + 3, base + 2]));
  }
}
// Joins parts into one shape. from: where the part is on the animal, so markings carry on across legs.
export function sculpt(parts, scale, from = [0, 0, 0], glows = false) {
  bright = glows;
  const out = { pos: [], color: [], index: [] };
  for (const part of parts) if (part.rings) addTube(out, part, scale, from); else addSoft(out, part, scale, from);
  bright = false;
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(out.pos, 3));
  shape.setAttribute("color", new THREE.Float32BufferAttribute(out.color, 3));
  shape.setIndex(out.index);
  shape.computeBoundingSphere();
  return shape;
}
