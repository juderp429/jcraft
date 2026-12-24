// Helpers for making block shapes. Everything is measured in sixteenths of a block, and the front is z = 0.

export const at = (x0, y0, z0, x1, y1, z1, color, glows = false) => [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), 14, color, glows];
export const shift = (boxes, dx, dy = 0, dz = 0, k = 1) => boxes.map(([a, b, c, d, e, f, ...rest]) => [8 + (a - 8) * k + dx, b * k + dy, 8 + (c - 8) * k + dz, 8 + (d - 8) * k + dx, e * k + dy, 8 + (f - 8) * k + dz, ...rest]);
export const legs = (color, top, from = 1, to = 15, wide = 1.4) => [[from, from], [to - wide, from], [from, to - wide], [to - wide, to - wide]].map(([x, z]) => at(x, 0, z, x + wide, top, z + wide, color));

// Small cubes, joined into rows. paint(x, y, z) gives a colour, or null for nothing. from and to are [x, y, z].
export function cubes(from, to, paint, { size = 1, glows = false } = {}) {
  const boxes = [];
  for (let y = from[1]; y < to[1]; y += size) for (let z = from[2]; z < to[2]; z += size) {
    let start = null, color = null;
    for (let x = from[0]; x <= to[0]; x += size) {
      const next = x < to[0] ? paint(x + size / 2, y + size / 2, z + size / 2) ?? null : null;
      if (next === color) continue;
      if (color !== null) boxes.push(at(start, y, z, x, y + size, z + size, color, glows));
      start = x;
      color = next;
    }
  }
  return merged(merged(boxes, 2), 1);
}
// Joins boxes that touch along one direction (1: up, 2: back) and match in the others, so there is less to draw.
function merged(boxes, along) {
  const ends = new Map(), out = [];
  for (const box of [...boxes].sort((a, b) => a[along] - b[along])) {
    const key = to => box.map((v, i) => (i === along ? to : i === along + 3 ? "" : v)).join(), before = ends.get(key(box[along]));
    if (before) {
      ends.delete(key(box[along]));
      before[along + 3] = box[along + 3];
    } else out.push(box);
    ends.set(key(box[along + 3]), before ?? box);
  }
  return out;
}
// A ball in the middle of the block. paint(x, y, z) gets places from -1 to 1.
export const ball = (r, y, paint, options) => cubes([8 - r, y - r, 8 - r], [8 + r, y + r, 8 + r], (a, b, c) => {
  const d = [(a - 8) / r, (b - y) / r, (c - 8) / r], far = Math.hypot(...d);
  return far <= 1 && far > 1 - 1.9 / r ? (typeof paint === "function" ? paint(...d) : paint) : null; // hollow, since the inside doesn't show
}, options);
// A flat picture on a wall. Seen from the front, x grows to the left, so it is turned around here.
// paint(x, y) counts from the bottom left, as you look at it.
export const picture = (x0, y0, w, h, paint, { z = 15.4, thick = 0.6, size = 1, glows = false } = {}) => {
  const boxes = [];
  for (let j = 0; j < h; j++) {
    let start = 0, color = null;
    for (let i = 0; i <= w; i++) {
      const next = i < w ? paint(i, j) ?? null : null;
      if (next === color) continue;
      if (color !== null) boxes.push(at(x0 + (w - start) * size, y0 + j * size, z, x0 + (w - i) * size, y0 + (j + 1) * size, z + thick, color, glows));
      start = i;
      color = next;
    }
  }
  return boxes;
};
// Pictures drawn with letters, from the top row down
export const drawn = (rows, colors) => (x, y) => colors[rows[rows.length - 1 - y]?.[x]] ?? null;
