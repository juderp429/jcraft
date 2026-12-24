// Musical instruments. Each one has a shape, a voice made on the spot, and its own tune.
// Saved worlds store the numbers of these blocks, so keep the order and add new ones at the end.
// Tunes are old ones that belong to everybody, or made up here in the style of the instrument.

import { at, shift } from "./shapes.js";

const WOOD = 0xa8743c, PALE = 0xdcb478, DEEP = 0x6a3c1e, RED = 0xb8452c, BLACK = 0x22242a, WHITE = 0xf6f3ea, GOLD = 0xe8b83a, STEEL = 0xc4cad2, BONE = 0xe8dcc0, SKIN = 0xeadcc0;

// ---------- Shapes ----------
// Strings with a neck, standing up. wide and tall are for the body, neck is how far it sticks up above it.
function lute(color, { wide = 8, tall = 8, neck = 11, deep = 3, waist = true, round = false, neckColor = DEEP, hole = true, pegs = STEEL, thin = 1.6, plate = null, more = [] } = {}) {
  const m = 8, z = 14 - deep, half = wide / 2, boxes = [];
  if (round) boxes.push(at(m - half, tall * 0.2, z, m + half, tall * 0.8, 14, color), at(m - half * 0.7, 0, z, m + half * 0.7, tall, 14, color));
  else if (waist) boxes.push(at(m - half, 0, z, m + half, tall * 0.48, 14, color), at(m - half * 0.68, tall * 0.4, z, m + half * 0.68, tall * 0.62, 14, color), at(m - half * 0.84, tall * 0.58, z, m + half * 0.84, tall, 14, color));
  else boxes.push(at(m - half, 0, z, m + half, tall, 14, color));
  if (plate) boxes.push(at(m - half * 0.7, tall * 0.2, z - 0.3, m + half * 0.7, tall * 0.8, z, plate));
  if (hole) boxes.push(at(m - 1.2, tall * 0.5, z - 0.35, m + 1.2, tall * 0.5 + 2.2, z, BLACK));
  boxes.push(at(m - thin / 2, tall * 0.5, z - 0.6, m + thin / 2, tall + neck, z + 0.8, neckColor), at(m - thin, tall + neck, z - 0.4, m + thin, tall + neck + 2.6, z + 0.8, neckColor), at(m - half * 0.35, tall * 0.18, z - 0.6, m + half * 0.35, tall * 0.18 + 0.7, z, neckColor));
  for (const y of [0.4, 1.6]) boxes.push(at(m - thin - 0.8, tall + neck + y, z, m + thin + 0.8, tall + neck + y + 0.5, z + 0.5, pegs));
  return [...boxes, ...more];
}
const fiddle = (color, size) => lute(color, { wide: 6.5 * size, tall: 9 * size, neck: 6 * size, deep: 2.6 * size, hole: false, pegs: BLACK, neckColor: BLACK, more: [at(13, 0, 12, 13.5, 16 * Math.min(1.4, size), 12.5, PALE), at(13.5, 0.5, 12, 13.8, 15.6 * Math.min(1.4, size), 12.5, WHITE), at(8 - 2 * size, 3 * size, 14 - 2.9 * size, 8 - 1.5 * size, 5.4 * size, 14 - 2.6 * size, BLACK), at(8 + 1.5 * size, 3 * size, 14 - 2.9 * size, 8 + 2 * size, 5.4 * size, 14 - 2.6 * size, BLACK)] });
// A pipe on a small stand, with rings along it.
function pipe(color, { long = 15, thick = 1.6, ring = STEEL, bell = 0, keys = true, more = [] } = {}) {
  const boxes = [at(5.5, 0, 5.5, 10.5, 0.8, 10.5, BLACK), at(8 - thick / 2, 0.8, 8 - thick / 2, 8 + thick / 2, 0.8 + long, 8 + thick / 2, color)];
  if (bell) boxes.push(at(8 - bell, 0.8, 8 - bell, 8 + bell, 2, 8 + bell, color), at(8 - bell * 0.7, 2, 8 - bell * 0.7, 8 + bell * 0.7, 3.4, 8 + bell * 0.7, color));
  if (keys) for (let y = 4; y < long - 2; y += 2) boxes.push(at(7.5, y, 8 - thick / 2 - 0.5, 8.5, y + 0.9, 8 - thick / 2, ring));
  return [...boxes, ...more];
}
// Brass, lying along the block with the bell to one side
function brass(color, { size = 1, tubes = 2, slide = false, valves = 3 } = {}) {
  const y = 4, b = 2.6 * size, boxes = [at(6, 0, 6, 10, 0.8, 10, BLACK), at(7.5, 0.8, 7.5, 8.5, y, 8.5, BLACK)];
  for (let i = 0; i < tubes; i++) boxes.push(at(2, y + i * 2.4 * size, 7.3, 13, y + 1.1 + i * 2.4 * size, 8.7, color));
  boxes.push(at(2, y, 7.3, 3.1, y + 1.1 + (tubes - 1) * 2.4 * size, 8.7, color), at(12, y, 7.3, 13, y + 1.1 + (tubes - 1) * 2.4 * size, 8.7, color));
  const top = y + (tubes - 1) * 2.4 * size + 0.5;
  boxes.push(at(-1, top - b * 0.5, 8 - b * 0.5, 1, top + b * 0.5, 8 + b * 0.5, color), at(-2, top - b, 8 - b, -1, top + b, 8 + b, color), at(13, top - 0.3, 7.6, 16, top + 0.4, 8.4, color), at(16, top - 0.7, 7.2, 16.8, top + 0.8, 8.8, STEEL));
  for (let i = 0; i < valves; i++) boxes.push(at(6 + i * 1.7, y - 0.6, 7.2, 7.2 + i * 1.7, top + 2.4, 8.8, color), at(6.2 + i * 1.7, top + 2.4, 7.5, 7 + i * 1.7, top + 3, 8.5, WHITE));
  if (slide) boxes.push(at(-6, y, 7.5, 2, y + 0.8, 8.5, STEEL), at(-6, y + 2, 7.5, 2, y + 2.8, 8.5, STEEL), at(-6.8, y, 7.5, -6, y + 2.8, 8.5, STEEL));
  return boxes;
}
function drum(color, { wide = 10, tall = 8, y = 0, head = SKIN, hoop = STEEL, legs = false } = {}) {
  const a = 8 - wide / 2, b = 8 + wide / 2, c = wide * 0.2, boxes = [at(a, y, a + c, b, y + tall, b - c, color), at(a + c, y, a, b - c, y + tall, b, color), at(a + c * 0.4, y, a + c * 0.4, b - c * 0.4, y + tall, b - c * 0.4, color)];
  boxes.push(at(a - 0.2, y + tall - 1.2, a + c, b + 0.2, y + tall - 0.2, b - c, hoop), at(a + c, y + tall - 1.2, a - 0.2, b - c, y + tall - 0.2, b + 0.2, hoop), at(a + 0.6, y + tall, a + 0.6 + c * 0.6, b - 0.6, y + tall + 0.4, b - 0.6 - c * 0.6, head), at(a + 0.6 + c * 0.6, y + tall, a + 0.6, b - 0.6 - c * 0.6, y + tall + 0.4, b - 0.6, head));
  if (legs) for (const [x, z] of [[a + c, a + c], [b - c - 1, a + c], [a + c, b - c - 1], [b - c - 1, b - c - 1]]) boxes.push(at(x, 0, z, x + 1, y, z + 1, STEEL));
  return boxes;
}
// Rows of bars to hit, from long to short
const bars = (colors, { n = 9, frame = DEEP, y = 8, legs = true, pipes = null } = {}) => [at(0, y, 2.5, 16, y + 1, 3.8, frame), at(0, y, 11, 16, y + 1, 12.3, frame), ...(legs ? [[0, 2.5], [14.5, 2.5], [0, 11], [14.5, 11]].map(([x, z]) => at(x, 0, z, x + 1.5, y, z + 1.3, frame)) : []),
  ...Array.from({ length: n }, (_, i) => { const w = 15.4 / n, x = 0.4 + i * w, s = i * 3 / n; return [at(x, y + 1, 0.8 + s, x + w * 0.78, y + 1.8, 14 - s, colors[i % colors.length]), ...(pipes ? [at(x + 0.1, y - 6 + s * 1.6, 6.6, x + w * 0.7, y, 8.2, pipes)] : [])]; }).flat()];
const keyboard = (body, { tall = 10, lid = false, two = false, legs = body, white = WHITE, black = BLACK, more = [] } = {}) => [at(0, tall - 3, 2, 16, tall, 16, body), at(0.6, tall, 1.6, 15.4, tall + 0.7, 6, white), ...[1.8, 4, 7.2, 9.4, 11.6, 13.6].map(x => at(x, tall + 0.7, 3.2, x + 1, tall + 1.3, 6, black)), at(0, tall, 6, 16, tall + 2.4, 7.2, body),
  ...(two ? [at(0.6, tall + 2.4, 5, 15.4, tall + 3.1, 9, white), ...[1.8, 4, 7.2, 9.4, 11.6, 13.6].map(x => at(x, tall + 3.1, 6.4, x + 1, tall + 3.7, 9, black))] : []), ...(lid ? [at(0, tall, 15, 16, tall + 11, 16, body)] : []), ...[[0.5, 2.5], [13.5, 2.5], [0.5, 13.5], [13.5, 13.5]].map(([x, z]) => at(x, 0, z, x + 2, tall - 3, z + 2, legs)), ...more];
// Flat boxes with many strings
const zither = (color, { long = 16, wide = 7, y = 6, bridges = true, legs = DEEP } = {}) => [at(8 - long / 2, y, 8 - wide / 2, 8 + long / 2, y + 2.4, 8 + wide / 2, color), at(8 - long / 2, y + 2.4, 8 - wide / 2, 8 - long / 2 + 1, y + 3.2, 8 + wide / 2, DEEP), at(8 + long / 2 - 1, y + 2.4, 8 - wide / 2, 8 + long / 2, y + 3.2, 8 + wide / 2, DEEP),
  ...[0.2, 0.35, 0.5, 0.65, 0.8].map((k, i) => at(8 - long / 2 + 1, y + 3, 8 - wide / 2 + wide * k, 8 + long / 2 - 1, y + 3.15, 8 - wide / 2 + wide * k + 0.2, WHITE)), ...(bridges ? [0.2, 0.35, 0.5, 0.65, 0.8].map((k, i) => at(5 + i * 1.3 - 1, y + 2.4, 7.6 - wide / 2 + wide * k, 5.6 + i * 1.3 - 1, y + 3, 8.6 - wide / 2 + wide * k, WHITE)) : []), ...(y ? [at(2, 0, 6, 3.4, y, 10, legs), at(12.6, 0, 6, 14, y, 10, legs)] : [])];
const squeeze = (color, { wide = 7, tall = 10 } = {}) => [at(1, 0, 8 - wide / 2, 4, tall, 8 + wide / 2, color), at(12, 0, 8 - wide / 2, 15, tall, 8 + wide / 2, color), ...Array.from({ length: 8 }, (_, i) => at(4 + i, 0.6 + (i % 2) * 0.6, 8.6 - wide / 2 + (i % 2) * 0.5, 5 + i, tall - 0.6 - (i % 2) * 0.6, 7.4 + wide / 2 - (i % 2) * 0.5, i % 2 ? BLACK : WHITE)), at(0.4, 1.4, 6, 1, tall - 1.4, 10, WHITE), ...[2, 4, 6].map(y => at(15, y * tall / 10, 6.5, 15.4, y * tall / 10 + 0.8, 7.5, WHITE))];
const bell = (color, size = 1, handle = DEEP) => [at(8 - 4 * size, 0, 8 - 4 * size, 8 + 4 * size, 1.4 * size, 8 + 4 * size, color), at(8 - 3.2 * size, 1.4 * size, 8 - 3.2 * size, 8 + 3.2 * size, 5 * size, 8 + 3.2 * size, color), at(8 - 2.2 * size, 5 * size, 8 - 2.2 * size, 8 + 2.2 * size, 6.6 * size, 8 + 2.2 * size, color), at(8 - 0.8 * size, 6.6 * size, 8 - 0.8 * size, 8 + 0.8 * size, 12 * size, 8 + 0.8 * size, handle)];
const frame = (color, tall = 16) => [at(0, 0, 7, 1.2, tall, 9, color), at(14.8, 0, 7, 16, tall, 9, color), at(0, tall - 1.2, 7, 16, tall, 9, color), at(-0.6, 0, 5, 1.8, 0.8, 11, color), at(14.2, 0, 5, 16.6, 0.8, 11, color)];
const disc = (cx, cy, r, z, color, thick = 0.8) => [at(cx - r, cy - r * 0.45, z, cx + r, cy + r * 0.45, z + thick, color), at(cx - r * 0.45, cy - r, z, cx + r * 0.45, cy + r, z + thick, color), at(cx - r * 0.78, cy - r * 0.78, z + 0.02, cx + r * 0.78, cy + r * 0.78, z + thick - 0.02, color)];
const cymbal = (x, y, z, r) => [at(x - r, y, z - r * 0.5, x + r, y + 0.5, z + r * 0.5, GOLD), at(x - r * 0.5, y, z - r, x + r * 0.5, y + 0.5, z + r, GOLD), at(x - 0.3, 0, z - 0.3, x + 0.3, y + 1.2, z + 0.3, STEEL)];

// ---------- Tunes ----------
// Notes with their length in beats after a colon. "-" is a rest.
const TUNES = {
  ode: "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2",
  elise: "E5 D#5 E5 D#5 E5 B4 D5 C5 A4:3 C4 E4 A4 B4:3 E4 G#4 B4 C5:3 E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:3 C4 E4 A4 B4:3 E4 C5 B4 A4:4",
  greensleeves: "A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:2 A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4 A4:4",
  grace: "D4 G4:2 B4:.5 G4:.5 B4:2 A4 G4:2 E4 D4:2 D4 G4:2 B4:.5 G4:.5 B4:2 A4 D5:5 B4 D5:2 B4:.5 G4:.5 B4:2 A4 G4:2 E4 D4:2 D4 G4:2 B4:.5 G4:.5 B4:2 A4 G4:4",
  twinkle: "C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2",
  saints: "C4 E4 F4 G4:4 - C4 E4 F4 G4:4 - C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4 - E4 E4 D4 C4:3 C4 E4:2 G4 G4 F4:3 - E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4",
  susanna: "C4:.5 D4:.5 E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 C4 D4:3 C4:.5 D4:.5 E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 D4 C4:3",
  sakura: "A4 A4 B4:2 A4 A4 B4:2 A4 B4 C5 B4 A4 B4:.5 A4:.5 F4:2 E4 C4 E4 F4 E4 E4:.5 C4:.5 B3:2 A4 B4 C5 B4 A4 B4:.5 A4:.5 F4:2",
  brave: "A4:2 A4:.75 B4:.25 C#5:.75 A4:.25 C#5:.75 E5:.25 A5:2 A5:.75 G#5:.25 A5:.75 E5:.25 C#5:.75 A4:.25 D5:2 F#5:.75 D5:.25 C#5:.75 E5:.25 C#5:.75 A4:.25 B4:2 E5:2 A4:2 A4:.75 B4:.25 C#5:.75 A4:.25 C#5:.75 E5:.25 A5:3",
  toccata: "A5:.25 G5:.25 A5:3 G5:.25 F5:.25 E5:.25 D5:.25 C#5:.75 D5:3 - A4:.25 G4:.25 A4:3 E4:.5 F4:.5 C#4:.75 D4:3 - D3:4 F3:.5 A3:.5 D4:.5 F4:.5 A4:4",
  king: "A3 B3 C4 D4 E4 C4 E4:2 D#4 B3 D#4:2 D4 A#3 D4:2 A3 B3 C4 D4 E4 C4 E4 A4 G4 E4 C4 E4 G4:4 A3 B3 C4 D4 E4 C4 E4:2 D#4 B3 D#4:2 D4 A#3 D4:2 A3 B3 C4 D4 E4 C4 E4 A4 G4 E4 C4 E4 A4:4",
  sugar: "G5:.5 E5:.5 G5 F#5 D#5 E5 D5:.5 D5:.5 D5 C#5:.5 C#5:.5 C#5 C5:.5 C5:.5 C5 B4:.5 E5:.5 C5:.5 E5:.5 B4:2 G4:.5 E4:.5 G4 F#4 C5 B4 G5:.5 G5:.5 G5 F#5:.5 F#5:.5 F#5 E5:.5 E5:.5 E5 D#5:.5 F#5:.5 E5:.5 F#5:.5 D#5:2",
  tell: "G4:.5 G4:.5 G4 G4:.5 G4:.5 G4 G4:.5 G4:.5 C5 D5 E5 G4:.5 G4:.5 G4 G4:.5 G4:.5 C5 E5:.5 E5:.5 D5 B4 G4 G4:.5 G4:.5 G4 G4:.5 G4:.5 G4 G4:.5 G4:.5 C5 D5 E5 C5:.5 E5:.5 G5:3 F5:.5 E5:.5 D5:.5 C5 E5 C5:2",
  kleine: "G4:2 - D4 G4:2 - D4 G4 D4 G4 B4 D5:2 -:2 C5:2 - A4 C5:2 - A4 C5 A4 F#4 A4 D4:2 -:2 G4 - G4:3 B4 A4 G4 G4 F#4 F#4:3 A4 C5 F#4 A4 G4 G4:4",
  spring: "E4 G#4 G#4 G#4 F#4:.5 E4:.5 B4:3 B4:.5 A4:.5 G#4 G#4 G#4 F#4:.5 E4:.5 B4:3 B4:.5 A4:.5 G#4 A4:.5 B4:.5 A4 G#4 F#4 D#4 B3:2 E4 G#4 G#4 G#4 F#4:.5 E4:.5 B4:3 B4:.5 A4:.5 G#4 A4:.5 B4:.5 A4 G#4 F#4 F#4 E4:3",
  swan: "G4 F#4 B3 E4 D4 G3 A3:1.5 B3:.5 C4:4 E3:1.5 F#3:.5 G3:1 A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 F#4:.5 B4:4 G4 F#4 B3 E4 D4 G3 A3:1.5 B3:.5 C4:4",
  jacquesMinor: "D3 E3 F3 D3 D3 E3 F3 D3 F3 G3 A3:2 F3 G3 A3:2 A3:.75 A#3:.25 A3:.5 G3:.5 F3 D3 A3:.75 A#3:.25 A3:.5 G3:.5 F3 D3 D3 A2 D3:2 D3 A2 D3:2",
  canon: "F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A4 G4 B4 A4 G4 F#4 D4 G4 E4 D4:4",
  brahms: "E4:.5 E4:.5 G4:2 E4:.5 E4:.5 G4:2 E4:.5 G4:.5 C5 B4 A4 A4 G4 D4:.5 E4:.5 F4 D4 D4:.5 E4:.5 F4:2 D4:.5 F4:.5 B4:.5 A4:.5 G4 B4 C5:3",
  yankee: "C5 C5 D5 E5 C5 E5 D5 G4 C5 C5 D5 E5 C5:2 B4:2 C5 C5 D5 E5 F5 E5 D5 C5 B4 G4 A4 B4 C5:2 C5:2",
  londonderry: "B3 C4 D4 E4:3 D4 E4 A4 G4 E4 D4 C4 A3:3 - C4 E4 F4 G4:3 A4 G4 E4 C4 E4 D4:4 B3 C4 D4 E4:3 D4 E4 A4 G4 E4 D4 C4 A3:3 B3 C4 D4 E4:3 F4 E4 D4 C4 D4 C4:4",
  koro: "E5:2 B4 C5 D5:2 C5 B4 A4:2 A4 C5 E5:2 D5 C5 B4:3 C5 D5:2 E5:2 C5:2 A4:2 A4:4 D5:3 F5 A5:2 G5 F5 E5:3 C5 E5:2 D5 C5 B4:2 B4 C5 D5:2 E5:2 C5:2 A4:2 A4:3",
  hava: "E4:1.5 E4:2 G#4:.5 F4:.5 E4:.5 G#4:1.5 G#4:2 B4:.5 A4:.5 G#4:.5 A4:1.5 A4:2 C5:.5 B4:.5 A4:.5 G#4 F4 E4:2 E4:1.5 E4:2 G#4:.5 F4:.5 E4:.5 G#4:1.5 G#4:2 B4:.5 A4:.5 G#4:.5 A4 C5:.5 B4:.5 A4:.5 G#4:.5 F4 E4:3",
  jasmine: "E4 E4:.5 G4:.5 A4:.5 C5:.5 C5:.5 A4:.5 G4 G4:.5 A4:.5 G4:2 E4 E4:.5 G4:.5 A4:.5 C5:.5 C5:.5 A4:.5 G4 G4:.5 A4:.5 G4:2 G4 G4 G4 E4:.5 G4:.5 A4 A4 G4:2 E4 D4:.5 E4:.5 G4 E4:.5 D4:.5 C4 C4:.5 D4:.5 C4:2",
  arirang: "D4:1.5 E4:.5 D4:.5 E4:.5 G4:1.5 A4:.5 G4:.5 A4:.5 B4 A4:.5 G4:.5 E4:.5 D4:.5 E4:1.5 D4:.5 E4 G4:1.5 A4:.5 G4:.5 A4:.5 B4:.5 A4:.5 G4:.5 E4:.5 D4:.5 E4:.5 G4:1.5 A4:.5 G4 G4:3",
  lake: "E5:4 A4 B4 C5 D5 E5:3 C5 E5:3 C5 E5:3 A4 C5 A4 F4 C5 A4:4 -:2 D5 C5 B4 E5:4 A4 B4 C5 D5 E5:3 C5 E5:3 C5 E5:3 A4 C5 A4 F4 C5 A4:5",
  minuet: "D5:2 G4 A4 B4 C5 D5:2 G4:2 G4:2 E5:2 C5 D5 E5 F#5 G5:2 G4:2 G4:2 C5:2 D5 C5 B4 A4 B4:2 C5 B4 A4 G4 F#4:2 G4 A4 B4 G4 A4:4",
  jingle: "E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2 E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 G4 G4 F4 D4 C4:4",
  cancan: "C4:2 D4 F4 E4 D4 G4:2 G4:2 G4 A4 E4 F4 D4:2 D4:2 D4 F4 E4 D4 C4 C5 B4 A4 G4 F4 E4 D4 C4:2 D4 F4 E4 D4 G4:2 G4:2 G4 A4 E4 F4 D4:2 D4:2 D4 F4 E4 D4 C4 G4 D4 E4 C4:4",
  danube: "D4 D4 F#4 A4 A4:2 A5 A5:2 F#5 F#5:2 D4 D4 F#4 A4 A4:2 A5 A5:2 G5 G5:2 C#4 C#4 E4 B4 B4:2 B5 B5:2 G5 G5:2 C#4 C#4 E4 B4 B4:2 B5 B5:2 F#5 F#5:3",
  entertainer: "D4:.5 D#4:.5 E4:.5 C5 E4:.5 C5 E4:.5 C5:2.5 C5:.5 D5:.5 D#5:.5 E5:.5 C5:.5 D5:.5 E5 B4:.5 D5 C5:2 D4:.5 D#4:.5 E4:.5 C5 E4:.5 C5 E4:.5 C5:3 A4:.5 G4:.5 F#4:.5 A4:.5 C5:.5 E5 D5:.5 C5:.5 A4:.5 D5:2",
  mary: "E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4",
  buns: "E4:2 D4:2 C4:4 E4:2 D4:2 C4:4 C4 C4 C4 C4 D4 D4 D4 D4 E4:2 D4:2 C4:4",
  taps: "G4:1.5 G4:.5 C5:4 G4:1.5 C5:.5 E5:4 G4 C5 E5:2 G4 C5 E5:2 G4 C5 E5:4 C5:1.5 E5:.5 G5:3 E5:2 C5:2 G4:4 G4:1.5 G4:.5 C5:5",
  sailor: "A4 A4:.5 A4:.5 A4 A4:.5 A4:.5 A4 D4 F4 A4 G4 G4:.5 G4:.5 G4 G4:.5 G4:.5 G4 C4 E4 G4 A4 A4:.5 A4:.5 A4 A4:.5 A4:.5 A4 B4 C5 D5 C5 A4 G4 E4 D4:2 D4:2",
  row: "C4:1.5 C4:1.5 C4 D4:.5 E4:1.5 E4 D4:.5 E4 F4:.5 G4:3 C5:.5 C5:.5 C5:.5 G4:.5 G4:.5 G4:.5 E4:.5 E4:.5 E4:.5 C4:.5 C4:.5 C4:.5 G4 F4:.5 E4 D4:.5 C4:3",
  habanera: "D5:1 C#5:.5 C5:.5 C5:.5 B4:.5 A#4 A4 G#4:.5 G4:.5 F4:.5 G4:.25 F4:.25 E4 F4:.5 G4:.5 F4:.5 E4:.5 D4:2 D5 C#5:.5 C5:.5 C5:.5 B4:.5 A#4 A4 G4:.5 F4:.5 E4:.5 F4:.25 E4:.25 D4:3",
  largo: "E4:1.5 G4:.5 G4:2 E4:1.5 D4:.5 C4:2 D4:1.5 E4:.5 G4:1.5 E4:.5 D4:4 E4:1.5 G4:.5 G4:2 E4:1.5 D4:.5 C4:2 D4:1 E4:1 D4:1.5 C4:.5 C4:4",
  valkyries: "F#3:.5 B3:1.5 F#3:.5 B3 D4:3 B3:3 D4:1.5 B3:.5 D4 F#4:3 D4:3 F#4:1.5 D4:.5 F#4 A4:3 A3:3 D4:1.5 A3:.5 D4 F#4:5",
  morning: "G5 E5 D5 C5 D5 E5 G5 E5 D5 C5 D5:.5 E5:.5 D5:.5 E5:.5 G5 E5 G5 A5 E5 A5 G5 E5 D5 C5:3 G5 E5 D5 C5 D5 E5 G5 E5 D5 C5 D5:.5 E5:.5 D5:.5 E5:.5 G5 E5 G5 A5 E5 G5 C6:4",
  cucaracha: "C4:.5 C4:.5 C4:.5 F4:1.5 A4 C4:.5 C4:.5 C4:.5 F4:1.5 A4:2 F4 F4:.5 E4:.5 E4:.5 D4:.5 D4:.5 C4:2 C4:.5 C4:.5 C4:.5 E4:1.5 G4 C4:.5 C4:.5 C4:.5 E4:1.5 G4:2 C5 D5:.5 C5:.5 A#4:.5 A4:.5 G4:.5 F4:2",
  sun: "A3 A3:2 B3 C4:2 E4 D4:2 A3 A3:3 - A4:2 A4 G4:2 E4 E4:5 - A4:2 A4 G4:2 E4 D4:2 A3 A3:3 - A3:2 A3 G#3:2 B3 A3:4",
  jig: "D5:.5 C5:.5 B4 G4 G4 D4 G4 G4 B4 G4 B4 D5 C5 B4 C5 A4 A4 E4 A4 A4 C5 A4 C5 E5 D5 C5 B4 G4 G4 D4 G4 G4 B4 G4 B4 D5 C5 B4 C5 B4 C5 A4 D5 C5 B4 G4 G4 G4:3",
  london: "G4:1.5 A4:.5 G4 F4 E4 F4 G4:2 D4 E4 F4:2 E4 F4 G4:2 G4:1.5 A4:.5 G4 F4 E4 F4 G4:2 D4:2 G4:2 E4 C4:3",
  jacques: "C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2",
  westminster: "E5 C5 D5 G4:3 G4 D5 E5 C5:3 E5 D5 C5 G4:3 G4 D5 E5 C5:3 C4:3 C4:3 C4:3",
  ghost: "A4 C5 B4 A4 G#4 A4 B4 E4:3 D5 F5 E5 D5 C5 D5 E5 A4:3 E5:2 D#5:2 D5:2 C#5:2 C5:2 B4:2 A4:5",
  moonlight: "G#3 C#4 E4 G#3 C#4 E4 G#3 C#4 E4 G#3 C#4 E4 G#3 C#4 E4 G#3 C#4 E4 G#3 C#4 E4 G#3 C#4 E4 A3 C#4 E4 A3 C#4 E4 A3 D4 F#4 A3 D4 F#4 G#3 C4 F#4 G#3 C#4 E4 G#3 C#4 D#4 F#3 C4 D#4 E3 G#3 C#4:6",
  romance: "B4 B3 G3 B4 B3 G3 B4 B3 G3 B4 B3 G3 A4 B3 G3 G4 B3 G3 G4 B3 G3 F#4 B3 G3 E4 B3 G3 E4 B3 G3 G4 B3 G3 B4 B3 G3 E5 B3 G3 E5 B3 G3 E5 B3 G3 E5 D5 C5 B4 B3 G3 E3:5",
  moo: "C3:3 G3:3 C4:5 G3 E4:3 C4:3 G3:5 C3:3 G3:2 C4:2 E4:3 D4:2 C4:6",
};
// Tunes made up here: a little melody that wanders up and down a scale, always the same way for the same instrument.
const SCALES = { raga: [0, 1, 4, 5, 7, 8, 11], hijaz: [0, 1, 4, 5, 7, 8, 10], penta: [0, 2, 4, 7, 9], minor: [0, 3, 5, 7, 10], slendro: [0, 2.4, 4.8, 7.2, 9.6], pelog: [0, 1.2, 2.7, 6.7, 7.9], major: [0, 2, 4, 5, 7, 9, 11], blues: [0, 3, 5, 6, 7, 10], dorian: [0, 2, 3, 5, 7, 9, 10] };
function wander(scaleName, seed, low = 60) {
  const scale = SCALES[scaleName], random = () => ((seed = (seed * 16807 + 11) % 2147483647) / 2147483647), note = n => low + 12 * Math.floor(n / scale.length) + scale[((n % scale.length) + scale.length) % scale.length];
  const phrase = end => {
    const notes = [];
    let n = Math.floor(random() * 4), beats = 0;
    while (beats < 6) {
      const long = [0.5, 0.5, 0.5, 1, 1, 0.25][Math.floor(random() * 6)], times = long === 0.25 ? 4 : long === 0.5 ? 2 : 1;
      for (let i = 0; i < times; i++) {
        notes.push([note(n), long]);
        n = Math.max(-2, Math.min(scale.length + 3, n + [1, 1, -1, -1, 2, -2, 0][Math.floor(random() * 7)]));
      }
      beats += long * times;
    }
    return [...notes, [note(end), 2]];
  };
  const a = phrase(2), b = phrase(scale.length), c = phrase(0);
  return [...a, ...b, ...a, ...c];
}
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const parse = text => text.split(" ").map(token => {
  const [name, long = "1"] = token.split(":");
  if (name === "-") return [null, Number(long)];
  const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(name);
  return [SEMI[letter] + (sharp ? 1 : 0) + 12 * (Number(octave) + 1), Number(long)];
});

// ---------- The list ----------
// Voices: pluck, bow, reed, flute, brass, organ, bell, bars, synth. See `voice` below.
const LIST = [];
const add = (name, shape, voice, tune, { up = 0, bpm = 110, solid = false, cost = { 7: 4 }, drone = null, twice = false } = {}) => LIST.push({ name, shape, voice, tune, up, bpm, solid, cost, drone, twice });
const metal = { iron: 3 };

// Strings you pluck
add("Electric guitar", lute(0xd02828, { wide: 9, tall: 7, deep: 1.6, hole: false, neck: 13, neckColor: DEEP, plate: WHITE, more: [at(5, 6, 12.4, 6.6, 9, 14, 0xd02828), at(9.4, 6, 12.4, 11, 8.4, 14, 0xd02828)] }), ["pluck", 0.997, 0.9, "fuzz"], ["blues", 7, 52], { bpm: 126, cost: { 7: 3, iron: 2 } });
add("Bass guitar", lute(0x2c4fa8, { wide: 8.6, tall: 7, deep: 1.6, hole: false, neck: 16, neckColor: PALE, plate: BLACK }), ["pluck", 0.998, 0.35], ["blues", 21, 36], { bpm: 104, cost: { 7: 3, iron: 2 } });
add("Twelve-string guitar", lute(PALE, { wide: 9, tall: 9, neck: 11, neckColor: BLACK }), ["pluck", 0.997, 0.8], "sun", { bpm: 170, twice: true });
add("Ukulele", lute(WOOD, { wide: 6, tall: 6, neck: 6, deep: 2.4 }), ["pluck", 0.99, 0.6], "row", { up: 12, bpm: 150 });
add("Banjo", lute(WHITE, { wide: 8, tall: 8, neck: 12, deep: 2, round: true, hole: false, more: [at(3.6, 1.5, 12.4, 4, 6.5, 14.2, STEEL), at(12, 1.5, 12.4, 12.4, 6.5, 14.2, STEEL)] }), ["pluck", 0.985, 1], "susanna", { up: 12, bpm: 190 });
add("Mandolin", lute(RED, { wide: 6.6, tall: 7, neck: 7, deep: 2.6, round: true }), ["pluck", 0.99, 0.9], ["minor", 33, 69], { bpm: 170, twice: true });
add("Lute", lute(PALE, { wide: 8, tall: 9, neck: 7, deep: 4, round: true, more: [at(6.8, 17, 13, 9.2, 18.6, 18, DEEP)] }), ["pluck", 0.993, 0.5], "greensleeves", { bpm: 160 });
add("Oud", lute(DEEP, { wide: 9.4, tall: 9.6, neck: 5, deep: 5, round: true, plate: PALE }), ["pluck", 0.993, 0.4], ["hijaz", 41, 50], { bpm: 120 });
add("Sitar", lute(0xc07a34, { wide: 7, tall: 6.6, neck: 18, deep: 4.6, round: true, thin: 2.6, hole: false, pegs: WHITE, more: [at(6, 20, 13.6, 10, 23, 16.6, 0xc07a34)] }), ["pluck", 0.998, 1, "buzz"], ["raga", 5, 60], { bpm: 116, drone: [48, 55] });
add("Balalaika", [at(3, 0, 11, 13, 2.4, 14, RED), at(4.2, 2.4, 11, 11.8, 4.8, 14, RED), at(5.4, 4.8, 11, 10.6, 7, 14, RED), at(6.6, 7, 11, 9.4, 9, 14, RED), at(7.2, 3, 10.4, 8.8, 20, 11.6, DEEP), at(6.6, 20, 10.6, 9.4, 22.6, 11.8, DEEP), at(7.3, 4, 10.2, 8.7, 5.4, 11, BLACK)], ["pluck", 0.988, 0.8], "koro", { bpm: 280, twice: true });
add("Bouzouki", lute(0x8a4a26, { wide: 7, tall: 8, neck: 15, deep: 4, round: true, plate: PALE }), ["pluck", 0.992, 0.95], ["hijaz", 77, 62], { bpm: 150, twice: true });
add("Charango", lute(PALE, { wide: 5.4, tall: 5.4, neck: 6.6, deep: 2.4 }), ["pluck", 0.989, 0.9], ["penta", 91, 69], { bpm: 190, twice: true });
add("Shamisen", lute(0x9a2c20, { wide: 6.4, tall: 6.4, neck: 15, deep: 2.6, waist: false, hole: false, thin: 1.2, plate: WHITE, pegs: BONE }), ["pluck", 0.982, 0.9], ["pelog", 19, 57], { bpm: 132 });
add("Pipa", lute(PALE, { wide: 7.6, tall: 11, neck: 5, deep: 2.6, round: true, hole: false }), ["pluck", 0.988, 0.8], ["penta", 44, 57], { bpm: 172, twice: true });
add("Kora", [...drum(0xb88444, { wide: 9, tall: 6, head: SKIN, hoop: DEEP }), at(7.4, 4, 7.4, 8.6, 27, 8.6, DEEP), at(4.4, 5, 5.6, 5.2, 14, 6.4, DEEP), at(10.8, 5, 5.6, 11.6, 14, 6.4, DEEP), ...[0, 1, 2, 3].map(i => at(7.2, 14 + i * 3, 7.2, 8.8, 14.8 + i * 3, 8.8, SKIN))], ["pluck", 0.994, 0.5], ["major", 63, 60], { bpm: 168 });
add("Harp", [at(1, 0, 6, 15, 1.6, 10, GOLD), at(1, 1.6, 7, 3, 28, 9, GOLD), at(3, 26, 7, 8, 28.4, 9, GOLD), at(7, 24, 7, 11.4, 26.6, 9, GOLD), at(10.6, 22, 7, 14, 24.6, 9, GOLD), at(12.6, 1.6, 6.4, 15, 22.6, 9.6, 0xc8962c), ...[4, 5.4, 6.8, 8.2, 9.6, 11].map((x, i) => at(x, 1.6, 7.9, x + 0.25, 26 - i, 8.1, WHITE))], ["pluck", 0.996, 0.3], "canon", { bpm: 132, solid: true, cost: { 7: 6, iron: 2 } });
add("Lyre", [at(4, 0, 7, 12, 4, 9.6, GOLD), at(3, 3, 7.4, 4.6, 13, 9, GOLD), at(11.4, 3, 7.4, 13, 13, 9, GOLD), at(2.4, 13, 7.4, 13.6, 14.2, 9, GOLD), ...[5.6, 6.8, 8, 9.2, 10.4].map(x => at(x, 4, 8, x + 0.2, 13, 8.2, WHITE))], ["pluck", 0.993, 0.4], ["dorian", 15, 62], { bpm: 128 });
add("Zither", zither(PALE, { long: 14, wide: 7, y: 0, bridges: false }), ["pluck", 0.996, 0.7], ["major", 28, 62], { bpm: 140 });
add("Koto", zither(WOOD, { long: 22, wide: 6, y: 4 }), ["pluck", 0.994, 0.7], "sakura", { bpm: 104, solid: true });
add("Guzheng", zither(DEEP, { long: 22, wide: 7, y: 7 }), ["pluck", 0.996, 0.8], "jasmine", { bpm: 100, solid: true });
add("Gayageum", zither(0xc89a5c, { long: 20, wide: 6, y: 2 }), ["pluck", 0.991, 0.45], "arirang", { bpm: 104 });
add("Qanun", zither(0xc8944c, { long: 14, wide: 10, y: 5, bridges: false }), ["pluck", 0.993, 0.9], ["hijaz", 88, 62], { bpm: 176, solid: true, twice: true });
add("Hammered dulcimer", [...zither(RED, { long: 16, wide: 10, y: 8, bridges: false }), at(5, 11.4, 1, 5.5, 11.9, 9, PALE), at(10, 11.4, 2, 10.5, 11.9, 10, PALE)], ["pluck", 0.997, 1], ["dorian", 52, 62], { bpm: 184, solid: true });

// Strings you bow
add("Violin", fiddle(0xb0602a, 1), ["bow", 2600], "spring", { up: 12, bpm: 176, cost: { 7: 5 } });
add("Viola", fiddle(0x9a4c22, 1.12), ["bow", 1900], "londonderry", { bpm: 126 });
add("Cello", fiddle(0x8a3c1c, 1.7), ["bow", 1300], "swan", { bpm: 84, solid: true, cost: { 7: 7 } });
add("Double bass", fiddle(0x7a3418, 2), ["bow", 800], "jacquesMinor", { up: -12, bpm: 104, solid: true, cost: { 7: 9 } });
add("Erhu", [at(6, 0, 6, 10, 4, 10, 0x6a241a), at(7.6, 4, 7.6, 8.4, 24, 8.4, DEEP), at(6, 20, 7.6, 7.6, 20.8, 8.4, DEEP), at(6, 22, 7.6, 7.6, 22.8, 8.4, DEEP), at(10.4, 2, 5, 10.8, 18, 5.4, PALE)], ["bow", 2200, "slide"], ["penta", 12, 62], { bpm: 84 });
add("Hurdy-gurdy", [at(2, 2, 5, 13, 7, 11, WOOD), at(13, 3.6, 7.4, 16, 4.6, 8.6, STEEL), at(15.4, 3.6, 7.4, 16.2, 8, 8.6, STEEL), at(1, 4, 6, 4, 9, 10, DEEP), ...[4, 5.6, 7.2, 8.8].map(x => at(x, 7, 5.4, x + 1, 7.8, 7, WHITE)), ...disc(11, 6, 2.6, 7.6, PALE), at(3, 0, 6, 5, 2, 10, DEEP), at(10, 0, 6, 12, 2, 10, DEEP)], ["bow", 1700], ["dorian", 71, 62], { bpm: 150, drone: [50, 57] });

// Pipes and other things you blow
add("Flute", pipe(STEEL, { long: 17, thick: 1.2, ring: WHITE }), ["flute", 0.05], "morning", { bpm: 132, cost: metal });
add("Piccolo", pipe(BLACK, { long: 9, thick: 1 }), ["flute", 0.03], "yankee", { up: 12, bpm: 200 });
add("Recorder", pipe(PALE, { long: 12, thick: 1.6, keys: false, bell: 1.2, more: [at(7.6, 5, 7, 8.4, 5.6, 7.3, BLACK), at(7.6, 7, 7, 8.4, 7.6, 7.3, BLACK), at(7.6, 9, 7, 8.4, 9.6, 7.3, BLACK)] }), ["flute", 0.02], "buns", { up: 12, bpm: 160, cost: { 7: 2 } });
add("Tin whistle", pipe(0x3f9a58, { long: 11, thick: 0.9, keys: false, more: [at(7.2, 11, 7.2, 8.8, 13, 8.8, RED)] }), ["flute", 0.04], "jig", { up: 12, bpm: 300, cost: { iron: 1 } });
add("Fife", pipe(DEEP, { long: 10, thick: 1.1, ring: GOLD }), ["flute", 0.07], "london", { up: 12, bpm: 170 });
add("Shakuhachi", pipe(0xc8a45c, { long: 14, thick: 2, keys: false, bell: 1.5, more: [at(7.6, 5, 6.8, 8.4, 5.8, 7, BLACK), at(7.6, 8, 6.8, 8.4, 8.8, 7, BLACK)] }), ["flute", 0.16, "slide"], ["pelog", 8, 62], { bpm: 66, cost: { 7: 2 } });
add("Bansuri", pipe(0xe0c078, { long: 16, thick: 1.4, ring: RED }), ["flute", 0.1, "slide"], ["raga", 31, 67], { bpm: 88, drone: [43, 50] });
add("Ney", pipe(0xd8b46a, { long: 15, thick: 1.1, keys: false, more: [at(7.2, 14, 7.2, 8.8, 16.4, 8.8, BLACK)] }), ["flute", 0.2, "slide"], ["hijaz", 23, 62], { bpm: 72 });
add("Panpipes", [at(1.4, 5, 7, 14.6, 6.4, 9, DEEP), ...Array.from({ length: 8 }, (_, i) => at(1.8 + i * 1.6, 10 - 9.4 + i * 0.9, 7.3, 3.1 + i * 1.6, 11, 8.7, i % 2 ? 0xd8b060 : 0xc89c4c))], ["flute", 0.18], ["penta", 17, 69], { bpm: 120, cost: { 7: 2 } });
add("Ocarina", [at(3, 0, 5, 12, 4, 11, 0x3a80c8), at(4, 4, 6, 11, 5.4, 10, 0x3a80c8), at(12, 1, 7, 14.4, 3, 9, 0x3a80c8), ...[[5, 6.6], [7, 6.4], [9, 6.6], [6, 8.6], [8.4, 8.6]].map(([x, z]) => at(x, 5.4, z, x + 0.9, 5.6, z + 0.9, BLACK))], ["flute", 0.02], ["major", 36, 72], { bpm: 118, cost: { 2: 3 } });
add("Clarinet", pipe(BLACK, { long: 16, thick: 1.5, bell: 2 }), ["reed", "square", 1700], "hava", { bpm: 168 });
add("Bass clarinet", pipe(BLACK, { long: 21, thick: 1.9, bell: 1.4, more: [at(4, 0.8, 7, 8, 2.4, 9, STEEL), at(3, 0.8, 6, 5, 6, 10, STEEL), at(8, 21, 7.4, 12, 22, 8.6, STEEL)] }), ["reed", "square", 800], ["minor", 82, 41], { bpm: 92 });
add("Oboe", pipe(BLACK, { long: 15, thick: 1.3, bell: 1.4, more: [at(7.7, 15.8, 7.7, 8.3, 18, 8.3, PALE)] }), ["reed", "sawtooth", 1500, 1100], "lake", { bpm: 190 });
add("English horn", pipe(BLACK, { long: 18, thick: 1.5, bell: 1.7, ring: GOLD, more: [at(7.7, 18.8, 7.7, 8.3, 21, 8.3, STEEL)] }), ["reed", "sawtooth", 1200, 900], "largo", { bpm: 72 });
add("Bassoon", pipe(0x7a2c1c, { long: 24, thick: 2.2, more: [at(9.1, 1, 7.2, 10.6, 17, 8.8, 0x7a2c1c), at(10, 16, 7.6, 13, 16.8, 8.4, STEEL), at(6.6, 24, 6.6, 9.4, 25.4, 9.4, WHITE)] }), ["reed", "sawtooth", 700, 500], "king", { up: -12, bpm: 200, cost: { 7: 5, iron: 1 } });
add("Duduk", pipe(0xb0703c, { long: 11, thick: 1.6, keys: false, more: [at(7, 11.8, 7.4, 9, 16, 8.6, PALE)] }), ["reed", "triangle", 1100, 700], ["hijaz", 57, 57], { bpm: 60, drone: [45] });
add("Shehnai", pipe(DEEP, { long: 12, thick: 1.3, bell: 3, ring: GOLD }), ["reed", "sawtooth", 2600, 1500], ["raga", 73, 67], { bpm: 116 });
const sax = (k, color = GOLD) => shift([at(5, 0, 5, 11, 0.8, 11, BLACK), at(9, 1.6, 7, 11, 15, 9, color), at(6, 0.8, 7, 11, 3, 9, color), at(5, 2, 6.6, 7.4, 7, 9.4, color), at(3.6, 7, 5.6, 8, 9.4, 10.4, color), at(8, 15, 7.4, 11, 16.2, 8.6, color), at(6, 15.4, 7.5, 8, 16.4, 8.5, BLACK), ...[5, 7, 9, 11].map(y => at(9.4, y, 6.4, 10.6, y + 1, 7, WHITE))], 0, 0, 0, k);
add("Soprano saxophone", pipe(GOLD, { long: 15, thick: 1.6, bell: 2.2, ring: WHITE, more: [at(7.4, 15.8, 7.4, 8.6, 17.6, 8.6, BLACK)] }), ["reed", "sawtooth", 2400, 1200], ["blues", 48, 69], { bpm: 108, cost: metal });
add("Alto saxophone", sax(0.95), ["reed", "sawtooth", 1900, 900], "habanera", { bpm: 104, cost: metal });
add("Tenor saxophone", sax(1.2), ["reed", "sawtooth", 1400, 650], ["blues", 14, 53], { bpm: 116, cost: metal });
add("Baritone saxophone", sax(1.5), ["reed", "sawtooth", 1000, 450], ["blues", 3, 41], { bpm: 124, cost: metal });
add("Bagpipes", [at(3, 2, 5, 12, 9, 11, 0x9a2430), at(4, 1, 6, 11, 10, 10, 0x1f4a34), at(5, 9, 7, 6, 24, 8, BLACK), at(7.4, 9, 7.6, 8.4, 21, 8.6, BLACK), at(9.6, 9, 7, 10.6, 21, 8, BLACK), at(4.8, 22, 6.8, 6.2, 25, 8.2, WHITE), at(7.2, 20, 7.4, 8.6, 22, 8.8, WHITE), at(9.4, 20, 6.8, 10.8, 22, 8.2, WHITE), at(11.5, 0, 7.4, 12.7, 6, 8.6, BLACK), at(1, 7, 7.5, 4, 8, 8.5, BLACK)], ["reed", "sawtooth", 3000, 1300], "brave", { bpm: 116, drone: [45, 57], cost: { 7: 3, 6: 4 } });
add("Didgeridoo", [at(6.4, 0, 6.4, 9.6, 6, 9.6, 0x8a4a22), at(6.8, 6, 6.8, 9.2, 22, 9.2, 0x9a5a2c), at(6.7, 9, 6.7, 9.3, 10.4, 9.3, WHITE), at(6.7, 13, 6.7, 9.3, 14.4, 9.3, GOLD), at(6.7, 17, 6.7, 9.3, 18.4, 9.3, WHITE)], ["didge"], "x-x-xx-xx--xx-x-x-xxx-x-xx-x-xx-", { bpm: 96, cost: { 5: 4 } });
add("Kazoo", [at(3, 0, 6.6, 13, 2.4, 9.4, RED), at(13, 0.4, 7, 14.4, 2, 9, RED), at(5.6, 2.4, 7, 8.6, 4, 9, GOLD)], ["reed", "sawtooth", 3600, 2000], "mary", { bpm: 190, cost: { iron: 1 } });
add("Harmonica", [at(2, 0, 6, 14, 1.2, 10, STEEL), at(2.4, 1.2, 6.2, 13.6, 2.4, 9.8, DEEP), at(2, 2.4, 6, 14, 3.4, 10, STEEL), ...[3.4, 5.4, 7.4, 9.4, 11.4].map(x => at(x, 1.3, 5.9, x + 1, 2.3, 6.3, BLACK))], ["organ", [1, 0.6, 0.5, 0.3, 0.2], 5], ["blues", 95, 60], { bpm: 100, cost: { iron: 1 } });
add("Accordion", squeeze(0xc02830), ["organ", [1, 0.7, 0.6, 0.45, 0.4, 0.25], 4], "danube", { bpm: 190, cost: { 7: 4, iron: 2 } });
add("Concertina", squeeze(0x5a2a1c, { wide: 6, tall: 6 }), ["organ", [1, 0.4, 0.6, 0.3, 0.3], 2], "sailor", { bpm: 190 });
add("Bandoneon", squeeze(BLACK, { wide: 7, tall: 8 }), ["organ", [1, 0.8, 0.3, 0.5, 0.2], 3], ["minor", 66, 57], { bpm: 122 });
add("Melodica", keyboard(0x2c8a9a, { tall: 3.4, legs: 0x2c8a9a, more: [at(-2, 1, 3, 0, 2, 4, WHITE)] }), ["organ", [1, 0.5, 0.5, 0.35, 0.3, 0.2], 1], "jacques", { up: 12, bpm: 170 });

// Brass and horns
add("Trumpet", brass(GOLD), ["brass", 3200], "saints", { up: 12, bpm: 190, cost: metal });
add("Cornet", brass(0xd8a048, { size: 0.85 }), ["brass", 2400], ["major", 39, 67], { bpm: 126, cost: metal });
add("Bugle", brass(0xc88a34, { valves: 0 }), ["brass", 2600], "taps", { bpm: 88, cost: { iron: 2 } });
add("Trombone", brass(GOLD, { slide: true, valves: 0, size: 1.1 }), ["brass", 1500, "slide"], "valkyries", { bpm: 210, cost: metal });
add("French horn", [...disc(8, 7, 6, 7, GOLD), ...disc(8, 7, 3.4, 6.8, 0x5a4418, 1.2), at(3, 0, 5, 9, 4.6, 7, GOLD), at(2, -0.01, 3.6, 10, 5.6, 5, GOLD), at(12, 11, 7.2, 15.6, 12, 8.2, GOLD), ...[6.4, 8, 9.6].map(x => at(x, 12, 7, x + 1, 14, 8.2, STEEL))], ["brass", 1100], "tell", { up: -5, bpm: 230, cost: metal });
add("Euphonium", shift(brass(GOLD, { size: 1.25, tubes: 2 }), 0, 0, 0, 1), ["brass", 900], "grace", { up: -7, bpm: 96, cost: metal });
add("Tuba", [at(3.6, 0, 5, 12.4, 13, 11, GOLD), at(5.4, 2, 4.6, 10.6, 10, 11.4, 0x8a6a20), at(4.6, 13, 5, 9.4, 17, 11, GOLD), at(2.6, 17, 3, 11.4, 19.4, 13, GOLD), at(12.4, 9, 7.4, 15, 10.2, 8.6, GOLD), ...[6, 7.6, 9.2].map(x => at(x, 9, 3.8, x + 1, 11, 4.8, STEEL))], ["brass", 520], ["major", 6, 36], { bpm: 112, solid: true, cost: { iron: 5 } });
add("Sousaphone", [...disc(8, 7, 7, 6.6, WHITE, 2.6), ...disc(8, 7, 4, 6.4, BLACK, 3), at(6.6, 13, 7, 9.4, 20, 9.6, WHITE), at(3, 19, 4, 13, 26, 6.4, WHITE), at(4, 20, 3.6, 12, 25, 4.4, GOLD)], ["brass", 600], ["major", 54, 41], { bpm: 140, solid: true, cost: { iron: 5 } });
add("Alphorn", [at(7.2, 6, 10, 8.8, 7.4, 17, PALE), at(7, 3, 2, 9, 5, 10, PALE), at(6.6, 1, -4, 9.4, 3.8, 2, PALE), at(6, 0, -8, 10, 4, -4, PALE), at(5, 3, -9, 11, 6.6, -7, PALE)], ["brass", 900], "moo", { bpm: 120, cost: { 5: 4 } });
add("Conch shell", [at(4, 0, 5, 12, 5, 11, 0xf0c8a8), at(5, 5, 6, 11, 7.4, 10, 0xe8b090), at(6.4, 7.4, 7, 9.6, 9.4, 9, 0xf0c8a8), at(2.6, 0, 4, 6, 3.6, 7, 0xf49a9a), at(12, 1, 7, 14, 3, 9, 0xe8b090)], ["brass", 700, "slide"], "G3:3 - C4:4 - G3:2 C4:2 E4:5", { bpm: 100, cost: { 4: 4 } });
add("Shofar", [at(2, 0, 7, 6, 2.4, 9.4, 0x9a7a54), at(5, 1, 7, 9, 4, 9.6, 0xb8986c), at(8, 3, 7, 11.6, 6.6, 9.8, 0xcdb088), at(10.6, 5.6, 6.6, 14, 10, 10.2, BONE)], ["brass", 1700, "slide"], "C4 G4:3 - C4:.5 G4:.5 C4:.5 G4:.5 C4:.5 G4:.5 G4:.5 - C4 G4:7", { bpm: 120, cost: { 3: 2 } });
add("Vuvuzela", [at(1, 3, 7.2, 5, 5, 8.8, 0x30b050), at(5, 2.6, 6.8, 10, 5.4, 9.2, 0x30b050), at(10, 1.8, 6, 13, 6.2, 10, 0x30b050), at(13, 1, 5, 14.6, 7, 11, 0x30b050), at(6, 0, 7, 9, 2.6, 9, BLACK)], ["brass", 1500], "A#3:3 - A#3:.5 A#3:.5 A#3 - A#3:4", { bpm: 130, cost: { iron: 1 } });

// Keyboards and electric things
add("Grand piano", [at(0, 7, 2, 16, 10, 22, BLACK), at(0.6, 10, 1.6, 15.4, 10.7, 6, WHITE), ...[1.8, 4, 7.2, 9.4, 11.6, 13.6].map(x => at(x, 10.7, 3.2, x + 1, 11.3, 6, BLACK)), at(0, 10, 6, 16, 12, 7, BLACK), at(0, 10, 7, 1, 25, 22, BLACK), at(1, 10, 7, 15, 10.4, 21, GOLD), at(1, 0, 3, 3, 7, 5, BLACK), at(13, 0, 3, 15, 7, 5, BLACK), at(7, 0, 19, 9, 7, 21, BLACK)], ["piano"], "elise", { bpm: 280, solid: true, cost: { 7: 10, iron: 3 } });
add("Honky-tonk piano", keyboard(0x8a5228, { tall: 9, lid: true, more: [at(2, 14, 14.8, 7, 18, 15.1, GOLD), at(9, 14, 14.8, 14, 18, 15.1, GOLD)] }), ["piano", 14], "entertainer", { bpm: 172, solid: true, cost: { 7: 8, iron: 2 } });
add("Toy piano", keyboard(0xe03a4a, { tall: 5, lid: false }), ["bars", 5, 0.5], "twinkle", { up: 12, bpm: 170, cost: { 7: 2 } });
add("Harpsichord", keyboard(0x2f6a54, { tall: 10, lid: true, two: true, white: BLACK, black: WHITE, legs: GOLD, more: [at(1, 13, 14.8, 15, 19, 15.1, GOLD)] }), ["pluck", 0.994, 1], "minuet", { bpm: 220, solid: true, cost: { 7: 8, iron: 2 } });
add("Pipe organ", [...keyboard(DEEP, { tall: 9, two: true }), ...[0.4, 2.4, 4.4, 6.4, 8.4, 10.4, 12.4, 14].map((x, i) => at(x, 9, 12.6, x + 1.6, 30 - Math.abs(i - 3.5) * 3, 14.4, GOLD)), at(0, 9, 14.4, 16, 20, 16, DEEP)], ["organ", [1, 0.8, 0.6, 0.7, 0.3, 0.4, 0.1, 0.5], 1], "toccata", { bpm: 76, solid: true, cost: { 7: 10, iron: 8 } });
add("Celesta", keyboard(0xf4eee0, { tall: 10, more: [at(0, 10, 8, 16, 15, 16, 0xf4eee0), at(2, 11, 7.8, 14, 14, 8, GOLD)] }), ["bars", 4, 1.1], "sugar", { up: 12, bpm: 122, solid: true, cost: { 7: 6, iron: 3 } });
add("Synthesizer", keyboard(0x30343e, { tall: 9, legs: STEEL, more: [...[2, 4, 6, 8, 10].map((x, i) => at(x, 9, 9, x + 1, 10, 10, [0xff4a6a, 0x4ad8ff, 0xffd84a, 0x7aff8a, 0xc88aff][i], true)), at(11.6, 9, 8.6, 15, 9.4, 12, 0x40e0c0, true)] }), ["synth", "sawtooth"], ["minor", 27, 57], { bpm: 132, solid: true, cost: { iron: 4, 15: 1 } });
add("Keytar", [at(2, 4, 11, 12, 9, 13, 0xe8387a), at(2.6, 5, 10.6, 11.4, 7.4, 11, WHITE), at(12, 5.6, 11.4, 20, 7.4, 12.6, 0xe8387a), at(5, 0, 11, 9, 4, 13, BLACK)], ["synth", "square"], ["blues", 59, 64], { bpm: 138, cost: { iron: 3, 15: 1 } });
add("Theremin", [at(3, 8, 6, 13, 11, 11, DEEP), at(12, 11, 8, 12.4, 24, 8.4, STEEL), at(-1, 9, 8, 3, 9.5, 8.5, STEEL), at(-1, 9, 5, -0.5, 9.5, 8.5, STEEL), at(7.4, 0, 8, 8.6, 8, 9.2, STEEL), at(5, 0, 6, 11, 0.8, 11, BLACK), at(5, 9, 5.8, 6, 10, 6, 0x60ff90, true)], ["theremin"], "ghost", { bpm: 100, cost: { iron: 3, 15: 1 } });
add("Turntables", [at(0, 6, 3, 16, 9, 14, BLACK), at(1, 9, 4, 6.6, 9.6, 12, 0x2a2c34), at(9.4, 9, 4, 15, 9.6, 12, 0x2a2c34), at(3, 9.6, 7, 4.6, 9.8, 9, 0xff5a3a), at(11.4, 9.6, 7, 13, 9.8, 9, 0x4ad8ff), at(7.2, 9, 5, 8.8, 10, 11, STEEL), at(1, 0, 4, 2.4, 6, 13, STEEL), at(13.6, 0, 4, 15, 6, 13, STEEL)], ["beat", "scratch"], "k-h-s-hzk-hkszzhk-h-s-hzkkhksz-z", { bpm: 100, solid: true, cost: { iron: 5 } });
add("Music sequencer", [at(1, 0, 4, 15, 2.4, 12, 0x3a3e48), ...[0, 1, 2, 3].flatMap(i => [0, 1, 2, 3].map(j => at(2 + i * 3, 2.4, 5 + j * 1.7, 4.2 + i * 3, 2.9, 6.3 + j * 1.7, [0xff5a7a, 0x5ad8ff, 0xffd85a, 0x8aff8a][(i + j) % 4], true)))], ["synth", "triangle"], ["penta", 40, 72], { bpm: 196, cost: { iron: 3, 15: 1 } });

// Things to hit that play notes
add("Xylophone", bars([0xe84848, 0xf09030, 0xf8d030, 0x48b858, 0x3a80e0, 0x8a50d0], { y: 4 }), ["bars", 3, 0.28], "ode", { up: 12, bpm: 180, solid: true });
add("Marimba", bars([0x9a5428, 0x8a4820], { y: 9, pipes: GOLD }), ["bars", 4, 0.6], "cucaracha", { bpm: 170, solid: true, cost: { 7: 6, iron: 2 } });
add("Vibraphone", bars([0xd8dce4, 0xc4cad4], { y: 9, pipes: STEEL, frame: BLACK }), ["bars", 4, 1.8, "wobble"], ["dorian", 13, 65], { bpm: 116, solid: true, cost: { iron: 6 } });
add("Glockenspiel", bars([STEEL], { y: 1, legs: false, frame: 0x3a5ab0, n: 11 }), ["bars", 2.76, 1.2], "jacques", { up: 24, bpm: 170, cost: metal });
add("Balafon", [...bars([WOOD, 0x8a5a2c], { y: 5, n: 8 }), ...[1, 5, 9, 13].map(x => at(x, 1, 6, x + 3, 4.6, 10, 0xd0a050))], ["bars", 3.4, 0.3, "buzz"], ["penta", 72, 60], { bpm: 200, solid: true });
add("Tubular bells", [...frame(BLACK, 26), ...[2, 4.4, 6.8, 9.2, 11.6].map((x, i) => at(x, 4 + i * 1.8, 7.3, x + 1.5, 24.6, 8.7, GOLD))], ["bell", 2.6], "westminster", { bpm: 100, solid: true, cost: { iron: 6 } });
add("Handbells", [...shift(bell(GOLD, 0.8), -4, 0, 0, 0.9), ...shift(bell(GOLD, 0.65), 1, 0, 0, 0.9), ...shift(bell(GOLD, 0.5), 5, 0, 0, 0.9)], ["bell", 1.6], "brahms", { up: 12, bpm: 110, cost: metal });
add("Sleigh bells", [at(1, 3, 7, 13, 4.6, 9, RED), at(13, 3, 7, 16, 4.6, 9, DEEP), ...[1.6, 4.4, 7.2, 10].flatMap(x => [at(x, 1, 5.4, x + 2, 3, 7.4, GOLD), at(x, 4.6, 7.4, x + 2, 6.4, 9.6, GOLD)])], ["bell", 0.5], "jingle", { up: 24, bpm: 200, cost: { iron: 2 } });
add("Steel drum", [...drum(STEEL, { wide: 13, tall: 6, y: 7, head: 0xa8b0ba, legs: true }), ...[[4, 5], [10, 5], [4, 10], [10, 10], [7, 7.4]].map(([x, z]) => at(x, 13.4, z, x + 2, 13.7, z + 1.8, 0x7a838e))], ["bars", 2, 0.7, "wobble"], ["major", 90, 65], { bpm: 184, solid: true, cost: { iron: 5 } });
add("Kalimba", [at(4, 0, 4, 12, 2.4, 13, WOOD), at(6.6, 2.4, 9.6, 9.4, 2.6, 12, BLACK), at(4.4, 2.4, 7.6, 11.6, 3.2, 8.4, STEEL), ...[4.8, 5.8, 6.8, 7.8, 8.8, 9.8, 10.8].map((x, i) => at(x - 0.2, 3.2, 2.6 + Math.abs(i - 3) * 0.6, x + 0.4, 3.5, 8.6, STEEL))], ["bars", 5.4, 0.8], ["penta", 25, 67], { bpm: 160, cost: { 7: 2, iron: 1 } });
add("Gamelan", [...bars([GOLD, 0xd8a030], { y: 4, n: 6, frame: 0x9a2420 }), at(-0.6, 0, 2, 0.6, 9, 13, 0x9a2420), at(15.4, 0, 2, 16.6, 9, 13, 0x9a2420)], ["bell", 1.4], ["slendro", 11, 65], { bpm: 172, solid: true, cost: { iron: 4 } });
add("Singing bowl", [at(4, 0, 4, 12, 1.4, 12, RED), at(4.4, 1.4, 4.4, 11.6, 4, 11.6, GOLD), at(3.6, 4, 3.6, 12.4, 7, 5, GOLD), at(3.6, 4, 11, 12.4, 7, 12.4, GOLD), at(3.6, 4, 5, 5, 7, 11, GOLD), at(11, 4, 5, 12.4, 7, 11, GOLD), at(12.6, 0, 6, 13.6, 1, 14, DEEP)], ["bell", 5], "C4:4 G4:4 C4:2 E4:2 G3:6", { bpm: 80, cost: { iron: 2 } });
add("Timpani", [...drum(0xc87a3c, { wide: 13, tall: 7, y: 4, legs: true }), at(5, 2.4, 5, 11, 4, 11, 0xb06a30)], ["bars", 1.5, 0.9, "boom"], "G2 G2 C3:2 G2:.5 G2:.5 G2 C3:2 C3:.5 C3:.5 G2:.5 G2:.5 C3 G2 C3:.25 C3:.25 C3:.25 C3:.25 C3:.25 C3:.25 C3:.25 C3:.25 G2:.25 G2:.25 G2:.25 G2:.25 G2:.25 G2:.25 G2:.25 G2:.25 C3:4", { bpm: 118, solid: true, cost: { iron: 4 } });

// Things to hit, shake and scrape. o is the low sound, x the high one, and big letters are louder.
add("Drum kit", [...shift(drum(0xc82838, { wide: 9, tall: 6, y: 0 }), 0, 1, 2), ...disc(8, 5, 4.4, 3.4, WHITE), ...shift(drum(WHITE, { wide: 6, tall: 3, y: 6, legs: true }), -5, 0, -1), ...shift(drum(0xc82838, { wide: 6, tall: 5, y: 3, legs: true }), 5.6, 0, 0), ...shift(drum(0xc82838, { wide: 5, tall: 3.6 }), -2, 9, 3, 0.9), ...shift(drum(0xc82838, { wide: 5, tall: 3.6 }), 3, 9, 3, 0.9), ...cymbal(-0.5, 15, 10, 4), ...cymbal(15.5, 17, 10, 4.4)], ["beat"], "k-h-s-h-k-k-s-h-k-h-s-hkk-tts-c-k-h-s-h-k-k-s-hkttTTstTTk-------", { bpm: 118, solid: true, cost: { 7: 4, iron: 4 } });
add("Snare drum", drum(WHITE, { wide: 11, tall: 5, y: 5, legs: true, hoop: 0xb03030 }), ["hits", { o: [190, 150, 0.1, 0.8, 1800], x: [210, 170, 0.06, 0.4, 2500] }], "O-xxO-xxO-O-Oxxxxxxxxxxxxxxxxxxx O-xxO-xxO-O-O---".replace(" ", ""), { bpm: 112, solid: true });
add("Bass drum", [...disc(8, 7.6, 7.4, 4, 0x2c5ab0, 8), ...disc(8, 7.6, 6.4, 3.7, SKIN, 0.4), at(3, 0, 5, 5, 2, 11, DEEP), at(11, 0, 5, 13, 2, 11, DEEP)], ["hits", { o: [75, 38, 0.6, 0.1, 300], x: [100, 50, 0.3, 0.2, 500] }], "O---O---O-O-O---O---O--xO-xxO---", { bpm: 104, solid: true });
add("Bongos", [...shift(drum(WOOD, { wide: 7, tall: 7, hoop: STEEL }), -4), ...shift(drum(WOOD, { wide: 8.4, tall: 7.4, hoop: STEEL }), 4)], ["hits", { o: [260, 210, 0.16, 0.1, 900], x: [420, 370, 0.09, 0.2, 1800] }], "XxoxXxoxXxxoXoxxXxoxXxoxxxXoxoOO", { bpm: 126 });
add("Congas", [...shift(drum(0xb84a24, { wide: 7.4, tall: 17, hoop: STEEL }), -4), ...shift(drum(0xb84a24, { wide: 7.4, tall: 16, hoop: STEEL }), 4)], ["hits", { o: [150, 125, 0.3, 0.08, 600], x: [230, 200, 0.12, 0.25, 1500] }], "x-X-x-OOx-X-xOOOx-X-x-OOxXx-OxOO", { bpm: 108, solid: true });
add("Djembe", [at(5.4, 0, 5.4, 10.6, 7, 10.6, DEEP), ...drum(DEEP, { wide: 10, tall: 7, y: 7, hoop: 0xd8a040 })], ["hits", { o: [95, 65, 0.4, 0.05, 400], x: [320, 280, 0.09, 0.35, 2000] }], "O-xxO-xxO-xxOoxxO-XxO-XxOoxxOOX-", { bpm: 118, solid: true });
add("Taiko drum", [...disc(8, 10, 7, 4, 0x8a2a1c, 8), ...disc(8, 10, 6, 3.6, SKIN, 0.5), ...disc(8, 10, 2, 3.4, BLACK, 0.3), at(2, 0, 4, 4, 6, 12, DEEP), at(12, 0, 4, 14, 6, 12, DEEP)], ["hits", { o: [82, 45, 0.7, 0.25, 350], x: [700, 600, 0.05, 0.4, 2500] }], "O---O---O-O-O-O-OxxxOxxxOxOxOOOO", { bpm: 126, solid: true });
add("Tabla", [...shift(drum(0x8a5a30, { wide: 6.4, tall: 8, hoop: PALE }), -4), ...shift(drum(STEEL, { wide: 8, tall: 7, hoop: PALE }), 4), at(3.2, 8.4, 7.2, 4.8, 8.7, 8.8, BLACK), at(11, 7.4, 7, 13, 7.7, 9, BLACK)], ["hits", { o: [90, 140, 0.35, 0.03, 400], x: [390, 385, 0.22, 0.05, 1500] }], "O-xxx-o-x-xxo-xxO-xxxxoxx-xxoxxX", { bpm: 132 });
add("Bodhran", [...disc(8, 7, 6.8, 7, DEEP, 3), ...disc(8, 7, 6, 6.6, SKIN, 0.5), at(13, 0, 5, 13.8, 7, 5.8, PALE)], ["hits", { o: [110, 80, 0.25, 0.1, 500], x: [150, 120, 0.12, 0.15, 900] }], "OxxoxxOxxoxxOxxoxxOoxOox", { bpm: 124 });
add("Talking drum", [...shift(drum(0xb8743c, { wide: 9, tall: 3 }), 0, 0), at(6, 3, 6, 10, 9, 10, 0xb8743c), ...shift(drum(0xb8743c, { wide: 9, tall: 3 }), 0, 9), ...[[4, 4], [11.4, 4], [4, 11.4], [11.4, 11.4]].map(([x, z]) => at(x, 2, z, x + 0.6, 10, z + 0.6, BONE))], ["hits", { o: [130, 210, 0.3, 0.04, 500], x: [250, 160, 0.25, 0.05, 700] }], "O--xO-x-OxO-x---O--xOxx-OxO-X---", { bpm: 110 });
add("Cajon", [at(3, 0, 3, 13, 16, 13, WOOD), at(3.4, 0.6, 2.8, 12.6, 15.4, 3, PALE), ...disc(8, 9, 2, 12.9, BLACK, 0.3)], ["hits", { o: [85, 55, 0.3, 0.1, 400], x: [230, 190, 0.09, 0.6, 2200] }], "O--xO-OxO--xOOxxO--xO-OxO-xxX-X-", { bpm: 108, solid: true });
add("Tambourine", [...disc(8, 6, 6, 7, RED, 2), ...disc(8, 6, 5, 6.8, SKIN, 0.4), ...[[2, 6], [13, 6], [7.5, 0.4], [7.5, 11]].map(([x, y]) => at(x, y, 6.4, x + 1.2, y + 1.2, 9.6, GOLD))], ["hits", { o: [3000, 2900, 0.02, 0.6, 5000], x: [4000, 3900, 0.01, 0.3, 7000] }], "O-x-O-xxO-x-OxxxO-x-O-xxOxxxOxOx", { bpm: 124 });
add("Triangle", [at(2, 0, 7.4, 14, 1, 8.4, STEEL), at(2, 1, 7.4, 4, 4, 8.4, STEEL), at(4, 4, 7.4, 6, 7.6, 8.4, STEEL), at(6, 7.6, 7.4, 8.6, 11, 8.4, STEEL), at(8.2, 7.6, 7.4, 10, 9.6, 8.4, STEEL), at(10, 4, 7.4, 12, 7.6, 8.4, STEEL), at(7.4, 11, 7.6, 7.8, 16, 8.2, WHITE)], ["bell", 1.8], "A6 -:.5 A6:.5 A6 - A6:.5 A6:.5 A6:.5 A6:.5 A6:2 A6 -:.5 A6:.5 A6 - A6:.25 A6:.25 A6:.25 A6:.25 A6:.25 A6:.25 A6:.25 A6:.25 A6:3", { bpm: 112, cost: { iron: 1 } });
add("Cymbals", [...disc(5.6, 7, 6, 6, GOLD), ...disc(10.4, 7, 6, 9, GOLD), at(4.6, 6, 4.4, 6.6, 8, 6, DEEP), at(9.4, 6, 9.8, 11.4, 8, 11.4, DEEP)], ["hits", { o: [410, 400, 1.4, 1, 4000], x: [500, 490, 0.12, 0.5, 6000] }], "O-------O-------x-x-x-x-O-------", { bpm: 118, cost: metal });
add("Gong", [...frame(0x8a2018, 18), ...disc(8, 9, 6.6, 7.6, GOLD), ...disc(8, 9, 2, 7.3, 0xd8a030, 0.4), at(7.8, 15, 7.8, 8.2, 17, 8.2, WHITE)], ["bell", 5, "low"], "C2:5 C2:3 G1:2 C2:6", { bpm: 90, solid: true, cost: { iron: 5 } });
add("Maracas", [at(3, 6, 6, 7, 11, 10, 0xe8a030), at(4.4, 0, 7.4, 5.6, 6, 8.6, DEEP), at(9, 6, 6, 13, 11, 10, 0x30a878), at(10.4, 0, 7.4, 11.6, 6, 8.6, DEEP), at(2.9, 8, 5.9, 7.1, 9, 10.1, RED), at(8.9, 8, 5.9, 13.1, 9, 10.1, GOLD)], ["shake", 5200, 0.05], "X-xxX-xxX-xxXxxxX-xxX-xxXxXxX-X-", { bpm: 132, cost: { 7: 2 } });
add("Castanets", [at(3, 0, 5, 8, 1.6, 10, 0x6a2418), at(3, 2.2, 5, 8, 3.8, 10, 0x6a2418), at(9, 0, 6, 14, 1.6, 11, 0x6a2418), at(9, 2.2, 6, 14, 3.8, 11, 0x6a2418), at(5, 1.6, 9.6, 6, 2.2, 11, RED), at(11, 1.6, 10.6, 12, 2.2, 12, RED)], ["hits", { o: [1500, 1300, 0.05, 0.2, 3000], x: [2100, 1900, 0.03, 0.2, 4000] }], "O-xxxOx-O-xxxOx-OxOxxxxxO-O-O---", { bpm: 126, cost: { 7: 2 } });
add("Cowbell", [at(5, 0, 5.6, 11, 3, 10.4, STEEL), at(5.6, 3, 6, 10.4, 8, 10, STEEL), at(7, 8, 7, 9, 9.6, 9, STEEL)], ["hits", { o: [560, 555, 0.22, 0.02, 2000, 845], x: [560, 555, 0.08, 0.02, 2000, 845] }], "O-O-O-OxO-O-OxOxO-O-O-OxOxOxO-O-", { bpm: 124, cost: { iron: 1 } });
add("Claves", [at(3, 0, 5, 13, 1.6, 6.6, RED), at(4, 0, 9, 14, 1.6, 10.6, RED)], ["hits", { o: [2450, 2400, 0.07, 0, 3000], x: [2450, 2400, 0.04, 0, 3000] }], "O--O--O---O-O---O--O--O---O-O---", { bpm: 116, cost: { 7: 1 } });
add("Wood block", [at(3, 0, 5, 13, 5, 11, WOOD), at(4, 2, 4.9, 12, 3, 5.1, BLACK), at(12, 5, 4, 12.6, 5.6, 13, PALE)], ["hits", { o: [820, 780, 0.08, 0.02, 2000], x: [1200, 1150, 0.06, 0.02, 2500] }], "O-x-O-x-OxOxO-x-O-x-OxxxOxOxO-O-", { bpm: 132, cost: { 7: 1 } });
add("Guiro", [at(2, 0, 6, 14, 4, 10, 0xd0a050), ...[4, 5.4, 6.8, 8.2, 9.6, 11].map(x => at(x, 4, 6.4, x + 0.6, 4.4, 9.6, DEEP)), at(6, 5, 3, 6.5, 5.5, 13, PALE)], ["shake", 2600, 0.22], "X---x-x-X---x-x-X---x-x-X-X-X---", { bpm: 116, cost: { 7: 1 } });
add("Cabasa", [at(4, 5, 5, 12, 10, 11, STEEL), at(4.6, 4.4, 5.6, 11.4, 10.6, 10.4, GOLD), at(7.4, 0, 7.4, 8.6, 4.4, 8.6, DEEP)], ["shake", 7000, 0.08], "XxXxX-xxXxXxX-X-XxXxX-xxXxxxXxX-", { bpm: 120, cost: { iron: 1 } });
add("Rainstick", [at(2, 2, 7, 14, 4.4, 9.4, 0xc89a54), at(1.4, 1.8, 6.8, 2.4, 4.6, 9.6, RED), at(13.6, 1.8, 6.8, 14.6, 4.6, 9.6, RED), at(3, 0, 6, 4.4, 2, 10.4, DEEP), at(11.6, 0, 6, 13, 2, 10.4, DEEP), at(6, 1.9, 6.9, 7, 4.5, 9.5, 0x3a80c8), at(9, 1.9, 6.9, 10, 4.5, 9.5, 0x3a80c8)], ["rain"], "X", { bpm: 60, cost: { 7: 2 } });
add("Vibraslap", [at(3, 1, 6, 6, 5, 10, WOOD), at(5, 5, 7.6, 5.6, 11, 8.2, STEEL), at(5, 10.4, 7.6, 12, 11, 8.2, STEEL), at(11, 8, 6.6, 14, 11, 9.4, RED), at(3, 0, 6, 9, 1, 10, BLACK)], ["rattle"], "X-------X-------X---X---X-------", { bpm: 110, cost: { iron: 1 } });
add("Washboard", [at(3, 0, 7, 13, 1.4, 9, WOOD), at(3, 1.4, 7, 4.4, 18, 9, WOOD), at(11.6, 1.4, 7, 13, 18, 9, WOOD), at(4.4, 13, 7, 11.6, 16, 9, WOOD), ...Array.from({ length: 8 }, (_, i) => at(4.4, 2 + i * 1.4, 7.4, 11.6, 2.8 + i * 1.4, 8.4, STEEL))], ["shake", 3600, 0.07], "XxxXxxX-XxxXxxX-XxxXxxXxXxXxX-X-", { bpm: 140, cost: { 7: 1, iron: 1 } });
add("Mouth harp", [at(4, 0, 7, 5.4, 6, 8.4, STEEL), at(10.6, 0, 7, 12, 6, 8.4, STEEL), at(4, 6, 7, 12, 7.4, 8.4, STEEL), at(6.6, 7.4, 7, 9.4, 11, 8.4, STEEL), at(7.7, -0.01, 7.4, 8.3, 9, 8, GOLD), at(7.7, 0, 5, 8.3, 0.6, 7.6, GOLD)], ["twang"], "X-xxX-x-XxxxX-x-X-xxX-x-XxXxX---", { bpm: 124, cost: { iron: 1 } });

const PLACED = LIST.length;
// The first piano and guitar are older blocks, in furniture.js. They come last here, without a block of their own.
add("Piano", [], ["piano"], "moonlight", { bpm: 170 });
add("Guitar", [], ["pluck", 0.996, 0.45], "romance", { bpm: 270 });
export const OLD_PIANO = PLACED, OLD_GUITAR = PLACED + 1;

export const INSTRUMENTS = LIST.slice(0, PLACED).map(({ name, shape, solid, cost }) => ({ name, use: "Press T to hear its own tune", thin: !solid, cost, shape, group: "Instruments" }));

// ---------- Playing ----------
const cached = new Map(); // plucked strings, by their pitch and sound
let hissing = null;
const hiss = audio => {
  if (hissing?.sampleRate !== audio.sampleRate) {
    hissing = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = hissing.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return hissing;
};
const hz = note => 440 * 2 ** ((note - 69) / 12);

// A plucked string: a burst of noise going round and round, a little softer each time.
function string(audio, note, keep, bright) {
  const key = `${note} ${keep} ${bright} ${audio.sampleRate}`;
  if (cached.has(key)) return cached.get(key);
  const rate = audio.sampleRate, period = rate / hz(note), size = Math.floor(period - 0.5), part = period - 0.5 - size, buffer = audio.createBuffer(1, Math.floor(rate * 2.2), rate), out = buffer.getChannelData(0), line = new Float32Array(size + 1);
  let soft = 0, sum = 0;
  for (let i = 0; i <= size; i++) { soft += (Math.random() * 2 - 1 - soft) * (0.15 + bright * 0.8); line[i] = soft; sum += soft; }
  for (let i = 0; i <= size; i++) line[i] -= sum / (size + 1);
  let place = 0, top = 0.001;
  for (let i = 0; i < out.length; i++) {
    const next = (place + 1) % (size + 1), a = line[place], b = line[next];
    out[i] = a;
    line[place] = keep * (a * (0.5 + part * 0.2) + b * (0.5 - part * 0.2)); // part keeps it in tune
    place = next;
    top = Math.max(top, Math.abs(a));
  }
  for (let i = 0; i < out.length; i++) out[i] *= Math.min(1, i / 40) * Math.min(1, (out.length - i) / 2000) / top;
  if (cached.size > 400) cached.clear();
  cached.set(key, buffer);
  return buffer;
}

export class Player {
  constructor(audio, output) {
    this.audio = audio;
    this.out = audio.createGain();
    const limit = audio.createDynamicsCompressor();
    this.out.connect(limit).connect(output);
  }
  stop() { // quickly, but without a click
    this.out.gain.setTargetAtTime(0, this.audio.currentTime, 0.04);
    setTimeout(() => this.out.disconnect(), 400);
  }

  // One wave: type, pitch in Hz, start, length, loudness.
  wave(type, f, at, long, loud, { attack = 0.01, release = 0.08, fade = false, cutoff = 0, open = 0, peak = 0, vibrato = 0, from = 0, detune = 0, to = this.out } = {}) {
    const { audio } = this, osc = audio.createOscillator(), gain = audio.createGain(), end = at + long;
    osc.type = type;
    osc.detune.value = detune;
    osc.frequency.setValueAtTime(from || f, at);
    if (from) osc.frequency.exponentialRampToValueAtTime(f, at + Math.min(0.12, long * 0.5));
    if (vibrato && long > 0.25) {
      const shake = audio.createOscillator(), depth = audio.createGain();
      shake.frequency.value = 5.4;
      depth.gain.setValueAtTime(0, at);
      depth.gain.linearRampToValueAtTime(f * vibrato, at + Math.min(0.5, long));
      shake.connect(depth).connect(osc.frequency);
      shake.start(at);
      shake.stop(end + release);
    }
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(loud, at + Math.min(attack, long * 0.6));
    if (fade) gain.gain.exponentialRampToValueAtTime(0.0001, end);
    else {
      gain.gain.setValueAtTime(loud, Math.max(at + Math.min(attack, long * 0.6), end - 0.02));
      gain.gain.linearRampToValueAtTime(0.0001, end + release);
    }
    let last = osc;
    if (cutoff) {
      const filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.Q.value = 1;
      filter.frequency.setValueAtTime(open || cutoff, at);
      if (open) filter.frequency.linearRampToValueAtTime(cutoff, at + 0.09);
      last = last.connect(filter);
    }
    if (peak) {
      const filter = audio.createBiquadFilter();
      filter.type = "peaking";
      filter.frequency.value = peak;
      filter.gain.value = 9;
      last = last.connect(filter);
    }
    last.connect(gain).connect(to);
    osc.start(at);
    osc.stop(end + release + 0.02);
  }
  noise(at, long, loud, pitch, type = "highpass", attack = 0.002) {
    const { audio } = this, source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    source.buffer = hiss(audio);
    source.loop = true;
    filter.type = type;
    filter.frequency.value = pitch;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(loud, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
    source.connect(filter).connect(gain).connect(this.out);
    source.start(at, Math.random());
    source.stop(at + long + 0.02);
  }
  hit([from, to, long, noisy, pitch, second], at, loud) { // drums
    const { audio } = this, osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = second ? "square" : "sine";
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + long * 0.6);
    gain.gain.setValueAtTime(loud * (second ? 0.2 : 0.8), at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
    osc.connect(gain).connect(this.out);
    osc.start(at);
    osc.stop(at + long + 0.02);
    if (second) this.wave("square", second, at, long, loud * 0.15, { attack: 0.002, fade: true });
    if (noisy) this.noise(at, Math.max(0.03, long), loud * noisy * 0.6, pitch);
  }

  // One note on an instrument
  note([kind, a, b, c], note, at, long, last) {
    const f = hz(note), slide = [a, b, c].includes("slide") && last ? hz(last) : 0;
    if (kind === "pluck") {
      const source = this.audio.createBufferSource(), gain = this.audio.createGain();
      source.buffer = string(this.audio, note, a, b);
      gain.gain.value = c === "fuzz" ? 1.4 : 0.55;
      let end = gain;
      if (c) { // fuzz for electric guitars, a buzz for sitars
        const shaper = this.audio.createWaveShaper(), filter = this.audio.createBiquadFilter(), after = this.audio.createGain(), hard = c === "fuzz" ? 9 : 2.5, lean = c === "buzz" ? 0.25 : 0;
        shaper.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * hard + lean) - Math.tanh(lean));
        filter.frequency.value = c === "fuzz" ? 3200 : 6500;
        after.gain.value = c === "fuzz" ? 0.22 : 0.4;
        end = gain.connect(shaper).connect(filter).connect(after);
      }
      source.connect(gain);
      end.connect(this.out);
      source.start(at);
      source.stop(at + Math.min(2.2, Math.max(0.5, long * 1.8)));
    } else if (kind === "bow") {
      for (const detune of [-5, 5]) this.wave("sawtooth", f, at, long * 0.96, 0.13, { attack: 0.07, release: 0.1, cutoff: a, open: a * 0.5, vibrato: 0.006, from: slide, detune });
      this.noise(at, Math.min(0.12, long), 0.02, 2500);
    } else if (kind === "reed") {
      this.wave(a, f, at, long * 0.94, a === "triangle" ? 0.4 : 0.17, { attack: 0.03, release: 0.05, cutoff: b, peak: c ?? 0, vibrato: 0.004, from: slide });
    } else if (kind === "flute") {
      this.wave("sine", f, at, long * 0.95, 0.32, { attack: 0.05, release: 0.07, vibrato: 0.005, from: slide });
      this.wave("sine", f * 2, at, long * 0.95, 0.05, { attack: 0.06, release: 0.05, vibrato: 0.005, from: slide * 2 });
      this.noise(at, Math.max(0.1, long), a, f * 2, "bandpass", 0.03);
    } else if (kind === "brass") {
      for (const detune of [-3, 3]) this.wave("sawtooth", f, at, long * 0.92, 0.14, { attack: 0.035, release: 0.06, cutoff: a, open: a * 0.25, vibrato: 0.003, from: slide, detune });
    } else if (kind === "organ") {
      a.forEach((loud, i) => this.wave("sine", f * (i + 1), at, long * 0.95, loud * 0.12, { attack: 0.03, release: 0.06, detune: i % 2 ? b : -b }));
    } else if (kind === "piano") {
      const ring = Math.max(0.7, Math.min(2.4, 500 / f));
      for (const detune of a ? [-a, a] : [-1, 1]) [1, 0.5, 0.28, 0.14, 0.08].forEach((loud, i) => this.wave("sine", f * (i + 1) * (1 + 0.0004 * i * i), at, ring / (1 + i * 0.5), loud * 0.17, { attack: 0.004, fade: true, detune }));
      this.noise(at, 0.03, 0.05, 1800);
    } else if (kind === "bars") {
      const boom = c === "boom", ring = b * Math.min(1.6, Math.sqrt(500 / f));
      this.wave("sine", f, at, ring, 0.45, { attack: 0.003, fade: true, vibrato: c === "wobble" ? 0.004 : 0, from: boom ? f * 1.3 : 0 });
      this.wave("sine", f * a, at, ring * 0.3, 0.14, { attack: 0.002, fade: true });
      if (c === "buzz") this.wave("sawtooth", f, at, ring * 0.7, 0.07, { attack: 0.004, fade: true, cutoff: 2500 });
      this.noise(at, 0.02, boom ? 0.15 : 0.06, boom ? 200 : 2500);
    } else if (kind === "bell") {
      const shapes = b === "low" ? [[1, 0.3], [1.48, 0.22], [2.02, 0.2], [2.71, 0.14], [3.9, 0.1], [5.3, 0.06]] : [[0.5, 0.08], [1, 0.3], [1.19, 0.08], [2, 0.14], [2.74, 0.08], [4.1, 0.05]];
      shapes.forEach(([k, loud], i) => this.wave("sine", f * k, at, a / (1 + i * 0.35), loud, { attack: b === "low" ? 0.03 : 0.002, fade: true }));
      if (b === "low") this.noise(at, a * 0.5, 0.05, 1800, "bandpass", 0.2);
    } else if (kind === "synth") {
      this.wave(a, f, at, long * 0.9, 0.12, { cutoff: 900, open: 5200, release: 0.12 });
      this.wave(a, f, at, long * 0.9, 0.1, { cutoff: 1400, open: 4000, release: 0.12, detune: 9 });
      this.wave("sine", f / 2, at, long * 0.9, 0.16);
    } else if (kind === "theremin") {
      this.wave("sine", f, at, long * 1.02, 0.36, { attack: 0.06, release: 0.05, vibrato: 0.014, from: last ? hz(last) : 0 });
      this.wave("triangle", f, at, long * 1.02, 0.06, { attack: 0.06, release: 0.05, vibrato: 0.014, from: last ? hz(last) : 0 });
    }
  }
  // One hit of a rhythm
  strike([kind, a, b], mark, at) {
    const big = mark === mark.toUpperCase(), loud = big ? 1 : 0.6, low = mark.toLowerCase() === "o";
    if (kind === "hits") this.hit(low ? a.o : a.x, at, loud * 0.8);
    else if (kind === "shake") this.noise(at, b * (big ? 1.3 : 1), loud * 0.5, a, "bandpass", b * 0.25);
    else if (kind === "rattle") for (let i = 0; i < 24; i++) this.hit([1900, 1800, 0.02, 0.3, 3000], at + i * 0.028 + i * i * 0.0004, 0.5 * 0.9 ** i);
    else if (kind === "rain") for (let i = 0; i < 260; i++) this.hit([1500 + Math.random() * 3500, 1400, 0.03, 0.15, 5000], at + Math.random() ** 0.8 * 5, 0.06 + Math.random() * 0.12);
    else if (kind === "twang") this.wave("sawtooth", 98, at, 0.34, 0.3, { attack: 0.004, fade: true, cutoff: big ? 900 : 1700, open: big ? 3600 : 700, peak: big ? 1600 : 2300 });
    else if (kind === "didge") {
      this.wave("sawtooth", 65, at, 0.34, big ? 0.3 : 0.24, { attack: 0.05, release: 0.14, cutoff: 420, open: 1300, peak: 500 });
      this.wave("sine", 65, at, 0.36, 0.3, { attack: 0.04, release: 0.14 });
    } else if (kind === "beat") {
      if (mark === "k") this.hit([150, 45, 0.28, 0.1, 800], at, 0.9);
      if (mark === "s") this.hit([200, 150, 0.16, 0.9, 1600], at, 0.6);
      if (mark === "h") this.noise(at, 0.05, 0.16, 7500);
      if (mark === "c") this.noise(at, 1.1, 0.35, 5000);
      if (mark === "t") this.hit([180, 120, 0.25, 0.08, 900], at, 0.75);
      if (mark === "T") this.hit([110, 75, 0.32, 0.08, 700], at, 0.85);
      if (mark === "z") this.wave("sawtooth", 1100, at, 0.11, 0.16, { from: 240, cutoff: 3000, peak: 1400 });
    }
  }

  // Plays instrument number i, and returns how many seconds it takes.
  play(i, at) {
    const { voice, tune, up, bpm, drone, twice } = LIST[i], beat = 60 / bpm;
    if (["hits", "shake", "rattle", "rain", "twang", "didge", "beat"].includes(voice[0])) {
      const step = beat / 2 / (voice[0] === "didge" ? 1 : 2) * (tune.length < 30 && tune.length > 1 ? 1.33 : 1), rounds = voice[0] === "rain" ? 1 : tune.length > 40 ? 1 : 2;
      for (let round = 0; round < rounds; round++) [...tune].forEach((mark, n) => { if (mark !== "-") this.strike(voice, mark, at + (round * tune.length + n) * step); });
      if (voice[0] === "didge") this.wave("sawtooth", 65.4, at, rounds * tune.length * step, 0.1, { attack: 0.2, cutoff: 260 });
      return voice[0] === "rain" ? 5.4 : rounds * tune.length * step + 0.4;
    }
    const notes = Array.isArray(tune) ? wander(...tune) : parse(TUNES[tune] ?? tune);
    let now = 0, last = null;
    for (const [note, beats] of notes) {
      const long = beats * beat;
      if (note !== null) {
        // Some strings come in pairs, or are played with a fast back-and-forth.
        const times = twice && beats >= 1 && bpm > 140 ? Math.max(2, Math.round(long / 0.12)) : 1;
        for (let n = 0; n < times; n++) this.note(voice, note + up, at + now + n * long / times, long / times, last);
        if (twice && times === 1) this.note(voice, note + up + 12, at + now + 0.012, long, last);
      }
      last = note === null ? null : note + up;
      now += long;
    }
    for (const note of drone ?? []) {
      if (voice[0] === "pluck") for (let t = 0; t < now; t += beat * 2) this.note(voice, note, at + t, beat * 3);
      else this.wave(voice[0] === "flute" ? "triangle" : "sawtooth", hz(note), at, now, 0.05, { attack: 0.3, release: 0.4, cutoff: 700 });
    }
    return now + 0.6;
  }
}
// What each one plays, for the message on the screen
const TITLES = { moonlight: "Moonlight Sonata", romance: "Spanish Romance", ode: "Ode to Joy", elise: "Für Elise", greensleeves: "Greensleeves", grace: "Amazing Grace", twinkle: "Twinkle, Twinkle, Little Star", saints: "When the Saints Go Marching In", susanna: "Oh! Susanna", sakura: "Sakura", brave: "Scotland the Brave", toccata: "Toccata in D minor", king: "In the Hall of the Mountain King", sugar: "Dance of the Sugar Plum Fairy", tell: "William Tell", kleine: "Eine kleine Nachtmusik", spring: "Spring, by Vivaldi", swan: "The Swan", jacquesMinor: "Frère Jacques, but gloomy", canon: "Canon in D", brahms: "Brahms' Lullaby", yankee: "Yankee Doodle", londonderry: "Londonderry Air", koro: "Korobeiniki", hava: "Hava Nagila", jasmine: "Jasmine Flower", arirang: "Arirang", lake: "Swan Lake", minuet: "Minuet in G", jingle: "Jingle Bells", danube: "The Blue Danube", entertainer: "The Entertainer", mary: "Mary Had a Little Lamb", buns: "Hot Cross Buns", taps: "Taps", sailor: "Drunken Sailor", row: "Row, Row, Row Your Boat", habanera: "Habanera", largo: "Largo, by Dvořák", valkyries: "Ride of the Valkyries", morning: "Morning Mood", cucaracha: "La Cucaracha", sun: "House of the Rising Sun", jig: "The Irish Washerwoman", london: "London Bridge", jacques: "Frère Jacques", westminster: "the clock chimes" };
export const titleOf = i => TITLES[LIST[i].tune] ?? null;
