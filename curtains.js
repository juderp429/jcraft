// Curtains for windows. Each kind comes short (one block) and long (two blocks), and the list has each one open, then shut.
// Saved worlds store the numbers of these blocks, so new ones go where blocks.js says.

import { at } from "./shapes.js";

const GOLD = 0xe8b83a, WHITE = 0xf8f6f0;
const RAINBOW = [0xe84848, 0xf09030, 0xf8d030, 0x48b858, 0x3a80e0, 0x8a50d0];
const darker = c => [16, 8, 0].reduce((n, s) => n | Math.round((c >> s & 255) * 0.84) << s, 0);

// Folds of cloth from x0 to x1. color(i): the colour of each fold.
const folds = (x0, x1, tall, color, wide = 1.6) => Array.from({ length: Math.round((x1 - x0) / wide) }, (_, i) => {
  const x = x0 + i * wide, near = i % 2 === 0, c = color(Math.floor(x / 2.7));
  return at(x, 0.4, near ? 13.6 : 14.2, x + wide, tall - 1.6, 15.4, near ? c : darker(c));
});
const rod = (tall, color) => [at(0, tall - 1.6, 14.2, 16, tall - 0.6, 15.2, color)];
// extra(x0, x1, tall): what is sewn onto the cloth there
const shut = (tall, color, metal, extra) => [...rod(tall, metal), ...folds(0, 16, tall, color), ...extra(0, 16, tall)];
const open = (tall, color, metal, extra) => [...rod(tall, metal), ...[[0, 3.2], [12.8, 16]].flatMap(([a, b]) => [...folds(a, b, tall, color, 0.8), ...extra(a, b, tall), at(a, tall * 0.42, 13.4, b, tall * 0.42 + 1, 15.5, metal)])]; // tied back

const dots = (color, glows) => (x0, x1, tall) => {
  const out = [];
  for (let y = 2.4, row = 0; y < tall - 4; y += 3.6, row++) for (let x = 1 + row % 2 * 2; x < 15; x += 4) if (x >= x0 && x + 1.4 <= x1) out.push(at(x, y, 13.4, x + 1.4, y + 1.4, 13.7, color, glows));
  return out;
};
const stripes = color => (x0, x1, tall) => { const out = []; for (let y = 2; y < tall - 3; y += 4) out.push(at(x0, y, 13.4, x1, y + 1.4, 13.7, color)); return out; };
const fringe = (x0, x1, tall) => [at(x0, 0.4, 13.3, x1, 1.8, 13.7, GOLD), at(x0, tall - 3.4, 13.3, x1, tall - 1.4, 13.7, GOLD)];
const none = () => [];

const KINDS = [
  ["White", () => WHITE, 0x8a6a44], ["Red", () => 0xc83038, 0x8a6a44], ["Blue", () => 0x3a70d0, 0xc4cad2], ["Green", () => 0x3a9a5a, 0x8a6a44], ["Yellow", () => 0xf8d040, 0x8a6a44],
  ["Pink", () => 0xf49ac0, WHITE], ["Purple", () => 0x8a58c8, 0xc4cad2], ["Gray", () => 0x8a929c, 0x3a3e46], ["Black", () => 0x2e3038, 0xc4cad2],
  ["Rainbow", i => RAINBOW[i % 6], WHITE], ["Striped", () => WHITE, 0x3a70d0, stripes(0x3a70d0)], ["Polka dot", () => 0xf8a8c8, WHITE, dots(WHITE)],
  ["Starry", () => 0x24306a, 0xc4cad2, dots(0xffe070, true)], ["Theater", () => 0xa81c2c, GOLD, fringe],
];
export const CURTAINS = KINDS.flatMap(([kind, color, metal, extra = none]) => [["", 16, 3], ["Long ", 32, 6]].flatMap(([size, tall, leaves]) => {
  const name = size ? `${size}${kind.toLowerCase()} curtains` : `${kind} curtains`, both = { name, thin: true, group: "Furniture", does: "curtain" };
  return [
    { ...both, use: "Hang them in front of a window. T opens and shuts them", cost: { 6: leaves, 7: 1 }, shape: open(tall, color, metal, extra) },
    { ...both, hidden: true, off: 1, shut: true, shape: shut(tall, color, metal, extra) },
  ];
}));
