// Pens, clipboards and beanbags. Saved worlds store the numbers of these blocks, so new ones go where blocks.js says.

import { at } from "./shapes.js";

const WHITE = 0xf8f6f0, BLACK = 0x24262c, STEEL = 0xc4cad2, GOLD = 0xe8b83a, RED = 0xd03038, GREEN = 0x3a9a4a, BLUE = 0x3a70d0, YELLOW = 0xf8d030, PINK = 0xf08ab8, PURPLE = 0x7a48b8, ORANGE = 0xf08a28, WOOD = 0xb07a44, SKY = 0x7ac8f0, LINE = 0xa8c4e8;
const LEAVES = 6, PLANKS = 7;
const LIST = [];
const add = (name, use, cost, shape, more = {}) => LIST.push({ name, use, cost, shape, thin: true, ...more });

// ---------- Pens ----------
const WRITE = { says: ["You signed your name. Very fancy!", "Scribble, scribble... Dear diary, today I built a house.", "You wrote a secret message in code.", "Click, click, click, click. So fun to click.", "You wrote a shopping list: pizza, pizza, pizza."] };
const pen = (color, z = 8, cap = color) => [at(3, 0, z - 1, 11, 1.8, z + 1, color), at(1.4, 0, z - 1.1, 5, 2, z + 1.1, cap), at(2, 2, z - 0.3, 5.6, 2.4, z + 0.3, STEEL), at(11, 0.4, z - 0.6, 13, 1.4, z + 0.6, STEEL), at(13, 0.7, z - 0.3, 14, 1.1, z + 0.3, BLACK)];
const pens = (name, shape, cost = { iron: 1 }, makes = 2) => add(name, "Press T to write", cost, shape, { ...WRITE, makes, group: "School" });
for (const [name, color] of [["Red", RED], ["Green", GREEN], ["Black", BLACK], ["Purple", PURPLE], ["Pink", PINK], ["Orange", ORANGE]]) pens(`${name} pen`, pen(color));
pens("Rainbow pen", [RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE].map((c, i) => at(3 + i * 1.34, 0, 7, 4.34 + i * 1.34, 1.8, 9, c)).concat(pen(WHITE).slice(1)));
pens("Gold pen", [...pen(BLACK, 8, GOLD), at(7, -0.02, 6.9, 7.8, 1.9, 9.1, GOLD)]);
pens("Glow pen", [at(3, 0, 7, 11, 1.8, 9, 0x60ffb0, true), ...pen(BLACK).slice(1)]);
pens("Feather pen", [at(8.6, 0, 7.4, 9.4, 3, 8.2, BLACK), at(8.2, 3, 7.4, 9, 6, 8.2, WHITE), ...[0, 1, 2, 3, 4].map(i => at(6.4 - i * 0.7, 6 + i * 2, 7.6, 9.6 - i * 0.5, 8 + i * 2, 8, i % 2 ? 0xe0e8f4 : WHITE)), at(3, 0, 6, 7, 3, 10, 0x2a3a6a), at(4, 3, 7, 6, 4, 9, STEEL)], { [LEAVES]: 1, coal: 1 }, 1);
pens("Unicorn pen", [at(3, 0, 7, 11, 1.8, 9, 0xd8b8f8), at(1.4, 0, 6.4, 4.4, 3, 9.6, WHITE), at(-0.4, 1, 7.6, 1.4, 1.8, 8.4, GOLD), at(2, 3, 6.6, 3, 4, 7.4, WHITE), at(2, 3, 8.6, 3, 4, 9.4, WHITE), at(4.4, 0.6, 6.8, 6.4, 2.6, 9.2, PINK), at(11, 0.4, 7.4, 13, 1.4, 8.6, STEEL)]);
pens("Highlighters", [YELLOW, PINK, 0x70e860, SKY, ORANGE].flatMap((c, i) => [at(2, 0, 1.6 + i * 2.6, 9, 1.8, 3.6 + i * 2.6, c), at(9, 0, 1.5 + i * 2.6, 13, 2, 3.7 + i * 2.6, BLACK)]));
pens("Pen cup", [at(4, 0, 4, 12, 7, 12, BLACK), ...[[5, 5, BLUE, 13], [8.6, 5.4, RED, 12], [6.6, 8.6, GREEN, 14], [9.6, 9, PURPLE, 12.6]].flatMap(([x, z, c, y]) => [at(x, 7, z, x + 1.4, y, z + 1.4, c), at(x + 0.3, y, z + 0.3, x + 1.1, y + 1, z + 1.1, STEEL)])], { iron: 2 }, 1);

// ---------- Clipboards ----------
const clipboard = (name, color, more = [], paper = WHITE) => add(name, "Press T to write on it", { [PLANKS]: 1, [LEAVES]: 1 }, [at(2, 0, 0.6, 14, 0.7, 15.4, color), at(3, 0.7, 1.2, 13, 1, 13.4, paper), at(5, 0.7, 13, 11, 1.6, 15, STEEL), at(6.6, 1, 14.4, 9.4, 2, 16, STEEL), ...more],
  { does: "write", group: "School", sign: { text: "", ink: "#1c2a50", flat: true, x: 3.4, y: 1.14, z: 1.6, w: 9.2, h: 11 } });
clipboard("Clipboard", WOOD);
for (const [name, color] of [["Red", RED], ["Blue", BLUE], ["Green", GREEN], ["Pink", PINK], ["Purple", PURPLE], ["Black", BLACK]]) clipboard(`${name} clipboard`, color);
clipboard("Lined clipboard", WOOD, Array.from({ length: 7 }, (_, i) => at(3.2, 1, 2 + i * 1.5, 12.8, 1.05, 2.25 + i * 1.5, LINE)));
add("Checklist clipboard", "Press T to check something off", { [PLANKS]: 1, [LEAVES]: 1 }, [at(2, 0, 0.6, 14, 0.7, 15.4, BLUE), at(3, 0.7, 1.2, 13, 1, 13.4, WHITE), at(5, 0.7, 13, 11, 1.6, 15, STEEL), at(6.6, 1, 14.4, 9.4, 2, 16, STEEL), ...[2.2, 5, 7.8, 10.6].flatMap((z, i) => [at(10.6, 1, z, 12.2, 1.1, z + 1.6, i > 0 ? GREEN : 0xc8ccd2), at(4, 1, z + 0.6, 9.8, 1.1, z + 1, 0x8a929c)])],
  { group: "School", says: ["Check! Build a house: done.", "Check! Pet a llama: done.", "Check! Eat a snack: done.", "Check! Find the clipboard: done."] });
add("Coach's clipboard", "Press T to see the plan", { [PLANKS]: 1, [LEAVES]: 1 }, [at(2, 0, 0.6, 14, 0.7, 15.4, BLACK), at(3, 0.7, 1.2, 13, 1, 13.4, 0x4aa85a), at(5, 0.7, 13, 11, 1.6, 15, STEEL), at(6.6, 1, 14.4, 9.4, 2, 16, STEEL), at(3, 1, 7, 13, 1.06, 7.4, WHITE), ...[[4, 3, RED], [10, 4, RED], [7, 9, YELLOW], [11, 11, YELLOW], [4.4, 10, YELLOW]].map(([x, z, c]) => at(x, 1, z, x + 1.4, 1.1, z + 1.4, c)), at(5.4, 1, 3.6, 10, 1.08, 4, WHITE)],
  { group: "School", says: ["The plan: run really fast, then score!", "The plan: pass to the llama. Nobody expects the llama."] });

// ---------- Beanbags ----------
const beanbag = (name, a, b = a, more = [], extra = {}) => add(name, "Press T to flop onto it", { [LEAVES]: 8 }, [at(2, 0, 1, 14, 1, 15, b), at(1, 1, 2, 15, 5, 15, a), at(2, 5, 4, 14, 8, 15, a), at(3.4, 8, 8, 12.6, 11, 14.6, a), at(6, 11, 10, 10, 12.4, 13, b), ...more], { does: "flomp", group: "Furniture", ...extra });
for (const [name, color, dark] of [["Red", RED, 0x9a2028], ["Blue", BLUE, 0x24509c], ["Green", GREEN, 0x2a7236], ["Purple", PURPLE, 0x55308a], ["Pink", PINK, 0xd85a94], ["Yellow", YELLOW, 0xd8a820], ["Black", 0x34363e, BLACK], ["White", WHITE, 0xd8d4c8]]) beanbag(`${name} beanbag`, color, dark);
beanbag("Rainbow beanbag", ORANGE, RED, [at(0.9, 1, 1.9, 15.1, 3, 15.1, RED), at(1.9, 5, 3.9, 14.1, 6.6, 15.1, YELLOW), at(1.9, 6.6, 3.9, 14.1, 8.1, 15.1, GREEN), at(3.3, 8, 7.9, 12.7, 9.6, 14.7, BLUE), at(3.3, 9.6, 7.9, 12.7, 11.1, 14.7, PURPLE)]);
beanbag("Soccer beanbag", WHITE, BLACK, [at(5.6, 1.6, 1.8, 10.4, 4.4, 2, BLACK), ...[0.9, 14.9].map(x => at(x, 2, 6, x + 0.2, 4.6, 10, BLACK)), at(2.6, 7.9, 4.6, 6, 8.1, 7.4, BLACK), at(10, 7.9, 4.6, 13.4, 8.1, 7.4, BLACK), at(6, 9, 7.8, 10, 11.1, 8.1, BLACK)]);
beanbag("Bear beanbag", 0x9a6a3a, 0x7a5028, [at(3, 11, 10, 6, 14, 13, 0x9a6a3a), at(10, 11, 10, 13, 14, 13, 0x9a6a3a), at(4.6, 9, 7.7, 5.8, 10.2, 8.1, BLACK), at(10.2, 9, 7.7, 11.4, 10.2, 8.1, BLACK), at(6.6, 8, 7.2, 9.4, 9.4, 8.1, 0xd8b080), at(7.4, 9, 7, 8.6, 9.8, 7.4, BLACK)]);
beanbag("Frog beanbag", 0x5ab84a, 0x3a8a30, [at(3, 11, 9, 6.4, 14, 12.4, 0x5ab84a), at(9.6, 11, 9, 13, 14, 12.4, 0x5ab84a), at(3.8, 11.8, 8.8, 5.6, 13.4, 9.1, WHITE), at(10.4, 11.8, 8.8, 12.2, 13.4, 9.1, WHITE), at(4.4, 12, 8.6, 5.2, 13, 8.9, BLACK), at(10.8, 12, 8.6, 11.6, 13, 8.9, BLACK), at(4.4, 9, 7.8, 11.6, 9.6, 8.1, 0x2a5a24)]);
beanbag("Galaxy beanbag", 0x2a2050, 0x1a1438, [[3, 2, 1.8], [8, 3.4, 1.8], [12, 1.8, 1.8], [4, 6.4, 3.8], [10, 5.8, 3.8], [6, 9, 7.8], [9.6, 9.8, 7.8]].map(([x, y, z], i) => at(x, y, z, x + 0.9, y + 0.9, z + 0.3, i % 2 ? 0xffe070 : 0xa0d8ff, true)));
add("Giant beanbag", "Press T to flop onto it", { [LEAVES]: 16 }, [at(-6, 0, -6, 22, 7, 16, 0x38b0a8), at(-4, 7, -3, 20, 12, 16, 0x38b0a8), at(-1, 12, 3, 17, 16, 15.6, 0x38b0a8), at(5, 16, 7, 11, 18, 13, 0x248880)], { does: "flomp", group: "Furniture" });

export const OFFICE = LIST;
