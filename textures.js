// Draws every block picture in code, side by side in one sheet of 16x16 tiles.
// Each tile's edge colours are repeated on its left and right, so that rounding on the
// graphics card never picks up a neighbouring tile and draws stray lines.

import { MINERALS, GEM_TILES } from "./gems.js";
import { FLOORS, GROUND_TILES } from "./grounds.js";
import { BUILD_TILES, PICTURES } from "./building.js";

export const TILE = 16, PAD = 16, CELL = TILE + PAD * 2, TILES = BUILD_TILES + PICTURES.length;

export function drawSheet() {
  const canvas = document.createElement("canvas");
  canvas.width = CELL * TILES;
  canvas.height = TILE;
  const ctx = canvas.getContext("2d");
  let s = 7;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;

  const px = (tile, x, y, [r, g, b], vary = 0) => {
    const v = (rand() - 0.5) * vary;
    ctx.fillStyle = `rgb(${Math.round(r + v)},${Math.round(g + v)},${Math.round(b + v)})`;
    const left = x === 0 ? 0 : PAD + x, right = x === TILE - 1 ? CELL : PAD + x + 1;
    ctx.fillRect(tile * CELL + left, y, right - left, 1);
  };
  const fill = (tile, pick, vary) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const c = pick(x, y);
      if (c) px(tile, x, y, c, vary);
    }
  };

  const grass = [104, 168, 72], dirt = [134, 96, 67], stone = [128, 130, 134];
  const bark = [104, 78, 48], plank = [178, 140, 88];
  const edge = Array.from({ length: TILE }, () => 3 + Math.floor(rand() * 3));
  fill(0, () => grass, 34);
  fill(1, (x, y) => (y < edge[x] ? grass : dirt), 30);
  fill(2, () => dirt, 34);
  fill(3, (x, y) => ((y + (x >> 2)) % 6 === 0 && rand() < 0.5 ? [108, 110, 114] : stone), 20);
  fill(4, () => [222, 208, 158], 20);
  fill(5, x => (x % 4 === 0 ? [80, 58, 34] : bark), 22);
  fill(6, (x, y) => {
    const ring = Math.floor(Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)));
    return ring === 7 ? bark : ring % 2 ? [150, 116, 70] : [184, 148, 94];
  }, 12);
  fill(7, () => (rand() < 0.16 ? null : [62, 124, 50]), 50); // gaps are see-through
  fill(8, (x, y) => (y % 4 === 3 || x === (y >> 2) * 5 % 16 ? [134, 100, 58] : plank), 14);
  fill(9, (x, y) => (y % 4 === 3 || (x + ((y >> 2) % 2) * 4) % 8 === 7 ? [196, 188, 178] : [164, 74, 58]), 18);
  fill(10, () => (rand() < 0.4 ? [44, 44, 48] : [78, 78, 84]), 20);
  const lumps = color => (x, y) => ([[3, 3], [10, 2], [6, 8], [12, 10], [3, 12]].some(([a, b]) => Math.abs(x - a) + Math.abs(y - b) < 3) ? color : stone);
  fill(11, lumps([42, 42, 46]), 16);
  fill(12, lumps([216, 160, 118]), 16);
  fill(13, (x, y) => ([[3, 4], [11, 3], [7, 9], [13, 12], [3, 13]].some(([a, b]) => x - a >= 0 && x - a < 2 && y - b >= 0 && y - b < 2) ? [208, 44, 62] : [52, 110, 48]), 40);
  const snow = [240, 246, 250], glassEdge = [206, 230, 238], steel = [176, 180, 184];
  fill(14, () => snow, 10);
  fill(15, (x, y) => ((x * 3 + y * 5) % 13 < 3 || (x - y + 16) % 9 === 0 ? [255, 206, 84] : [232, 88, 24]), 26);
  fill(16, (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 || (x + y === 9 && x > 2 && x < 7) ? glassEdge : null), 8);
  fill(17, (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? [196, 140, 60] : [255, 232, 160]), 10);
  fill(18, (x, y) => (y === 15 || x === 15 ? [154, 158, 162] : steel), 8);
  fill(19, () => [70, 72, 78], 14);
  fill(20, (x, y) => (x > 6 && x < 9 && y > 4 && y < 9 ? [236, 200, 84] : x === 0 || y === 0 || x === 15 || y === 15 || y === 6 ? [84, 54, 26] : [164, 108, 50]), 12);
  fill(21, (x, y) => ((x + y * 3) % 11 < 2 ? [84, 150, 214] : [52, 116, 192]), 10);
  const purple = [112, 72, 168], red = [200, 48, 52];
  fill(22, (x, y) => (y > 1 && y < 8 && x > 2 && x < 13 ? ((x * 5 + y * 3) % 7 < 2 ? [255, 220, 90] : [28, 34, 70]) : y === 9 && x > 3 && x < 12 ? (x % 3 ? [40, 40, 48] : [255, 80, 90]) : y > 12 && x > 5 && x < 10 ? [40, 30, 60] : purple), 10);
  fill(23, (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? [190, 198, 204] : (x > 5 && x < 10 && y > 2 && y < 13) || (y > 5 && y < 10 && x > 2 && x < 13) ? red : [246, 248, 250]), 6);
  fill(24, (x, y) => (y < 3 ? [236, 236, 228] : y > 5 && y < 11 && x > 4 && x < 11 ? [80, 190, 110] : [52, 104, 128]), 10);
  fill(25, () => [232, 238, 244], 6);
  fill(26, () => red, 14);
  fill(27, () => purple, 14);
  const frame = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
  fill(28, (x, y) => (y === 5 ? [150, 160, 168] : x > 11 && x < 14 && (y > 1 && y < 5 || y > 6 && y < 11) ? [130, 138, 146] : [232, 238, 242]), 6); // fridge
  fill(29, (x, y) => (y < 4 ? (y === 2 && x % 4 === 2 ? [230, 80, 60] : [70, 74, 80]) : y > 5 && y < 13 && x > 2 && x < 13 ? (y === 6 ? [190, 196, 200] : [34, 30, 34]) : [206, 210, 214]), 6); // oven
  fill(30, (x, y) => (frame(x, y) || y % 5 === 0 ? [96, 64, 34] : y % 5 === 2 && x > 6 && x < 9 ? [236, 200, 84] : [168, 116, 62]), 10); // drawers
  fill(31, (x, y) => (frame(x, y) || y === 5 || y === 10 ? [110, 74, 40] : [[190, 52, 48], [52, 110, 180], [70, 150, 80], [220, 180, 70], [130, 80, 160]][(x + (y > 5 ? 2 : 0) + (y > 10 ? 1 : 0)) % 5]), 14); // books
  fill(32, (x, y) => (x < 2 || x > 13 || y < 4 || y > 11 ? [30, 32, 36] : y > 8 ? [90, 170, 80] : (x - 10) ** 2 + (y - 6) ** 2 < 3 ? [255, 214, 80] : [110, 190, 240]), 6); // TV
  fill(33, (x, y) => (x < 4 || x > 11 || y < 5 || y > 10 ? [40, 42, 48] : y % 2 && x < 5 + (y * 5) % 7 ? [120, 230, 140] : [18, 34, 48]), 4); // computer
  fill(34, () => [58, 104, 160], 16); // sofa cloth
  fill(35, () => [214, 170, 72], 16); // brass
  fill(36, () => [178, 94, 60], 14); // clay
  const round = (x, y, size) => Math.hypot(x - 7.5, y - 7.5) < size;
  fill(37, (x, y) => (round(x, y, 3.5) ? [70, 120, 160] : round(x, y, 5) ? [150, 158, 166] : y < 2 && x > 10 ? [80, 200, 120] : [236, 240, 243]), 6); // washing machine
  fill(38, (x, y) => (!round(x, y, 7) ? [120, 80, 44] : (x === 7 && y > 2 && y < 9) || (y === 8 && x > 6 && x < 12) ? [30, 30, 34] : [246, 244, 236]), 4); // clock
  fill(39, (x, y) => (y > 6 && Math.hypot(x - 4.5, y - 11) < 3 || y > 6 && Math.hypot(x - 10.5, y - 11) < 3 ? [40, 38, 40] : y > 3 && y < 7 && x > 3 && x < 12 ? [250, 226, 150] : [150, 60, 50]), 8); // radio
  fill(40, (x, y) => (x > 1 && x < 10 && y > 6 && y < 14 ? [30, 34, 38] : x > 11 && x < 14 && y % 2 ? [90, 200, 130] : [198, 204, 208]), 4); // microwave
  // Snack packets: a colour, a pale band, and a picture of what's inside
  const packet = (color, snack, inside) => (x, y) => (y < 2 || y > 14 ? color.map(c => c * 0.75) : y > 2 && y < 6 && x > 3 && x < 12 ? [248, 240, 220] : inside(x, y) ? snack : color);
  fill(41, packet([222, 226, 232], [226, 186, 120], (x, y) => y > 6 && y < 13 && x > 4 && x < 11 && (x + y) % 4), 6);
  fill(42, packet([236, 120, 30], [255, 196, 60], (x, y) => y > 7 && y < 14 && (x * 2 + y * 3) % 7 < 3 && x > 3 && x < 12), 8);
  fill(43, packet([190, 40, 44], [246, 176, 60], (x, y) => y > 6 && y < 13 && Math.abs(x - 7.5) < (y - 6) * 0.8), 8);
  fill(44, packet([34, 84, 170], [246, 214, 110], (x, y) => y > 6 && y < 13 && x > 3 && x < 12 && (y + (x >> 1) % 2) % 3), 8);
  fill(45, packet([208, 150, 40], [250, 226, 140], (x, y) => y > 7 && y < 13 && (x + y) % 5 < 2 && x > 3 && x < 12), 8);
  fill(46, packet([240, 204, 60], [252, 238, 170], (x, y) => Math.hypot((x - 7.5) / 1.3, y - 10) < 3), 8);
  fill(47, packet([96, 58, 130], [150, 90, 44], (x, y) => { const d = Math.hypot(x - 7.5, y - 10); return d > 1.6 && d < 3.4; }), 8);
  fill(48, x => ((x >> 1) % 2 ? [208, 44, 48] : [248, 244, 238]), 6);
  fill(49, () => [250, 236, 180], 40);
  fill(50, packet([60, 130, 110], [176, 118, 62], (x, y) => Math.hypot(x - 5.5, y - 10) < 2.4 || Math.hypot(x - 10.5, y - 10) < 2.4), 8);
  fill(51, (x, y) => (x < 4 || x > 11 || y < 2 || y > 13 ? [214, 170, 72] : (x + y) % 9 < 2 ? [236, 246, 252] : [176, 208, 226]), 6); // mirror
  fill(52, (x, y) => (x === 0 || x === 15 || y < 2 || y > 13 ? [120, 80, 44] : y > 9 ? [84, 148, 74] : Math.hypot(x - 11, y - 5) < 2 ? [255, 206, 84] : y > 12 - Math.abs(x - 5) * 1.2 && y > 5 ? [110, 118, 150] : [238, 160, 110]), 10); // painting
  fill(53, (x, y) => ((x * 5 + y * 3) % 17 < 2 && x % 5 > 0 ? [60, 58, 56] : [226, 224, 214]), 14); // birch
  const leaves = color => () => (rand() < 0.16 ? null : color);
  fill(54, leaves([38, 92, 66]), 34);
  fill(55, leaves([246, 170, 200]), 34);
  fill(56, leaves([204, 58, 38]), 50);
  fill(57, leaves([238, 184, 48]), 40);
  fill(58, (x, y) => (y % 5 === 4 ? [150, 70, 44] : y % 5 === 0 ? [214, 124, 78] : [190, 94, 58]), 18); // red rock
  fill(59, () => (rand() < 0.12 ? [92, 60, 54] : [58, 56, 62]), 18); // volcanic rock
  fill(60, () => (rand() < 0.2 ? [66, 74, 40] : [86, 68, 48]), 18); // mud
  fill(61, (x, y) => ((x + y * 2) % 13 === 0 ? [186, 176, 150] : [232, 224, 200]), 10); // bone
  const rim = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;
  fill(62, (x, y) => (y < 2 || y > 13 ? [150, 34, 30] : y > 5 && y < 11 ? ([[3, 4, 5, 7, 10, 12, 13], [4, 7, 8, 10, 13], [4, 7, 9, 10, 13], [4, 7, 10, 13], [4, 7, 10, 13]][y - 6]?.includes(x) ? [30, 30, 34] : [244, 240, 230]) : x % 4 === 3 ? [170, 40, 34] : [214, 58, 46]), 8); // TNT
  fill(63, (x, y) => (Math.hypot(x - 7.5, y - 7.5) < 2 ? [40, 38, 36] : x % 4 === 3 || y % 4 === 3 ? [150, 34, 30] : [214, 58, 46]), 8);
  fill(64, (x, y) => (rim(x, y) ? [120, 10, 8] : (x + y) % 5 === 0 ? [255, 110, 90] : [214, 24, 18]), 18); // redstone block
  const metal = on => (x, y) => (rim(x, y) ? [92, 52, 34] : x > 5 && x < 10 || y > 5 && y < 10 ? (on ? [255, 70, 50] : [84, 26, 22]) : [196, 120, 78]);
  fill(65, metal(false), 10); // copper conductor, off and on
  fill(66, metal(true), 10);
  const bulb = on => (x, y) => (rim(x, y) || x === 7 || x === 8 || y === 7 || y === 8 ? [92, 70, 48] : on ? [255, 224, 140] : [120, 76, 50]);
  fill(67, bulb(false), 10); // redstone lamp, off and on
  fill(68, bulb(true), 10);
  MINERALS.forEach(([, color, light, , , , metal], i) => {
    const [a, b] = [color, light].map(c => [c >> 16, (c >> 8) & 255, c & 255]), dark = a.map(v => v * 0.72);
    const spots = [[4, 4], [11, 3], [7, 9], [13, 11], [3, 13]];
    fill(GEM_TILES + i * 2, (x, y) => { const [d, near] = spots.map(([p, q]) => [Math.abs(x - p) + Math.abs(y - q), x - p + y - q]).sort((m, n) => m[0] - n[0])[0]; return d < 3 ? (near < 0 ? b : a) : stone; }, 12);
    fill(GEM_TILES + i * 2 + 1, metal ? (x, y) => (rim(x, y) ? dark : x === 1 || y === 1 ? b : y % 5 === 0 ? dark : a) : (x, y) => (rim(x, y) ? dark : x + y < 11 ? b : x + y > 19 ? dark : (x - y + 16) % 6 === 0 ? b : a), 10);
  });
  FLOORS.forEach(([name, color, vary], i) => fill(GROUND_TILES + i, name === "Court floor" ? (x, y) => (x % 4 === 3 || y === (x >> 2) * 5 % 16 ? color.map(v => v * 0.86) : color) : name === "Ice rink" ? (x, y) => ((x * 2 + y) % 19 === 0 ? [246, 252, 255] : color) : () => color, vary));
  PICTURES.forEach(([pick, vary], i) => fill(BUILD_TILES + i, pick, vary));
  return canvas;
}

// A front view of a shaped block, for the hotbar.
export function shapeImage(sheet, shape) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TILE * 3;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.scale(3, 3);
  // Very flat things, like blankets, are seen from above.
  if (shape.every(b => b[4] < 1.6)) shape = shape.map(([x0, , z0, x1, y1, z1, tile, color]) => [x0, 16 - z1, -y1, x1, 16 - z0, 0, tile, color]);
  const top = Math.max(16, ...shape.map(b => b[4]), ...shape.map(b => Math.max(b[3] - 8, 8 - b[0]) * 2));
  for (const [x0, y0, , x1, y1, , tile, color] of [...shape].sort((a, b) => b[2] - a[2])) if (tile >= BUILD_TILES) { // a pattern, dyed
    const k = 16 / top, [w, h] = [x1 - x0, y1 - y0];
    ctx.drawImage(dyed(sheet, tile, color), Math.min(15, x0), Math.max(0, 16 - y1), Math.max(1, Math.min(16, w)), Math.max(1, h), 8 + (x0 - 8) * k, 16 - y1 * k, w * k, h * k);
  } else if (color !== undefined) {
    const k = 16 / top;
    ctx.fillStyle = `#${color.toString(16).padStart(6, "0")}`;
    ctx.fillRect(8 + (x0 - 8) * k, 16 - y1 * k, (x1 - x0) * k, (y1 - y0) * k);
  } else ctx.drawImage(sheet, tile * CELL + PAD + x0, Math.max(0, 16 - y1), x1 - x0, Math.min(16, y1) - y0, x0, Math.max(0, 16 - y1), x1 - x0, Math.min(16, y1) - y0);
  return canvas.toDataURL();
}

// The picture of a weapon, made from its boxes and tilted. Guns are seen from the side.
export function partsImage(parts, side = false) {
  const size = 48, canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"), a = side ? 2 : 0, x = side ? 6 : 4;
  canvas.width = canvas.height = size;
  const turn = side ? 0.9 : 0.75, sin = Math.sin(turn), cos = Math.cos(turn), corners = parts.flatMap(p => [-1, 1].flatMap(i => [-1, 1].map(j => { const u = p[x] + i * p[a] / 2, v = p[5] + j * p[1] / 2; return [u * cos + v * sin, v * cos - u * sin]; })));
  const low = [0, 1].map(i => Math.min(...corners.map(c => c[i]))), high = [0, 1].map(i => Math.max(...corners.map(c => c[i]))), scale = (size - 4) / Math.max(high[0] - low[0], high[1] - low[1], 0.2);
  ctx.translate(size / 2, size / 2);
  ctx.scale(scale, -scale);
  ctx.translate(-(low[0] + high[0]) / 2, -(low[1] + high[1]) / 2);
  ctx.rotate(-turn);
  for (const p of parts) {
    ctx.fillStyle = `#${p[3].toString(16).padStart(6, "0")}`;
    const w = Math.max(p[a], 0.02), h = Math.max(p[1], 0.02);
    ctx.fillRect(p[x] - w / 2, p[5] - h / 2, w, h);
  }
  return canvas.toDataURL();
}

// A spawn egg in an animal's colours.
export function eggImage(main, second, crown = false) {
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"), css = c => `#${c.toString(16).padStart(6, "0")}`;
  canvas.width = canvas.height = TILE;
  for (let y = 1; y < 16; y++) for (let x = 0; x < 16; x++) {
    const up = (9.4 - y) / (y < 9.4 ? 8.4 : 6), out = (x - 7.5) / 5.6;
    if (up * up + out * out > 1) continue;
    ctx.fillStyle = css((x * 7 + y * 5) % 11 < 2 || (x * 3 + y * 11) % 13 === 0 ? second : main);
    ctx.fillRect(x, y, 1, 1);
    if (x < 6 && y < 7 && x + y < 10) { ctx.fillStyle = "#ffffff50"; ctx.fillRect(x, y, 1, 1); }
  }
  if (crown) { // a gold crown and glowing eyes, for the final boss
    for (const [color, x, y, w, h] of [["#f0c030", 3, 2, 10, 3], ["#f0c030", 3, 0, 2, 2], ["#f0c030", 7, 0, 2, 2], ["#f0c030", 11, 0, 2, 2], ["#ff3050", 7, 3, 2, 1], ["#ff5a20", 4, 8, 3, 2], ["#ff5a20", 9, 8, 3, 2]]) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
  }
  return canvas.toDataURL();
}

export const tileImage = (sheet, tile, color = 0xffffff) => dyed(sheet, tile, color).toDataURL();
function dyed(sheet, tile, color) {
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"), draw = () => ctx.drawImage(sheet, tile * CELL + PAD, 0, TILE, TILE, 0, 0, TILE, TILE);
  canvas.width = canvas.height = TILE;
  draw();
  if (color === 0xffffff) return canvas;
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = `#${color.toString(16).padStart(6, "0")}`;
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.globalCompositeOperation = "destination-in"; // the holes stay holes
  draw();
  return canvas;
}
