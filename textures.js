// Draws every block picture in code, side by side in one sheet of 16x16 tiles.
// Each tile's edge colours are repeated on its left and right, so that rounding on the
// graphics card never picks up a neighbouring tile and draws stray lines.

export const TILE = 16, PAD = 16, CELL = TILE + PAD * 2, TILES = 22;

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
  return canvas;
}

export function tileImage(sheet, tile) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TILE;
  canvas.getContext("2d").drawImage(sheet, tile * CELL + PAD, 0, TILE, TILE, 0, 0, TILE, TILE);
  return canvas.toDataURL();
}
