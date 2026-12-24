// Food that lies on the ground here and there in Survival. Press T to eat it.
// Saved worlds store the numbers of these blocks, so new ones go where blocks.js says.
// `food`: how much hunger it fills. `sand`: washes up on beaches, too. `tree`: also falls out of leaves when you clear them.

import { at, shift, ball, cubes } from "./shapes.js";

const STEM = 0x6a4524, LEAF = 0x4aa03a, WHITE = 0xf8f6f0, CREAM = 0xf4e8c8, BREAD = 0xd89a50, CRUST = 0xb87434;
const LIST = [];
const add = (name, food, shape, more = {}) => LIST.push({ name, food, shape, use: "Yum", thin: true, group: "Food", meal: name, ...more });

const top = (y, leaf = LEAF) => [at(7.5, y, 7.5, 8.5, y + 2.2, 8.5, STEM), at(8.5, y + 0.8, 7.2, 11, y + 1.5, 8.8, leaf)]; // a stem with a leaf
const round = (r, color, light, leaf) => [...ball(r, r, (x, y, z) => (light && x < -0.2 && y > 0.3 && z < -0.2 ? light : color)), ...top(r * 2 - 0.6, leaf)];
// Any shape that is round when seen from above. wide(y) is how far it reaches at that height.
const turned = (tall, wide, paint) => cubes([1, 0, 1], [15, tall, 15], (x, y, z) => {
  const r = Math.hypot(x - 8, z - 8), w = wide(y);
  return r <= w && (r > w - 1.6 || y > tall - 1.5 || wide(y + 1) < w) ? (typeof paint === "function" ? paint(x, y, z) : paint) : null;
});
// Half a slice, standing on its rind. paint(r) goes from 0 in the middle to 1 at the rind.
const slice = (r, paint) => cubes([8 - r, 0, 6.5], [8 + r, r, 9.5], (x, y) => { const far = Math.hypot(x - 8, y - r) / r; return far <= 1 ? paint(far, x, y) : null; });
// A long thing lying down, curved up at the ends
const curved = (color, end, bend = 0.12) => cubes([1, 0, 6], [15, 10, 10], (x, y, z) => {
  const mid = 2 + (x - 8) ** 2 * bend, r = Math.abs(x - 8) > 5.6 ? 1.2 : 2.1;
  return Math.hypot(y - mid, z - 8) <= r ? (Math.abs(x - 8) > 6 ? end : color) : null;
});
const bunch = (color, light, r = 1.6) => [[8, 1.6, 8], [6, 4.4, 7.4], [9.8, 4.4, 7.4], [8, 4.4, 10], [4.4, 7.4, 8], [8, 7.4, 6.4], [11.4, 7.4, 8], [6.2, 7.4, 10.4], [9.8, 7.4, 10.4]]
  .map(([x, y, z], i) => at(x - r, y - r, z - r, x + r, y + r, z + r, i % 3 ? color : light));

// ---------- Fruit ----------
add("Apple", 4, round(4, 0xd42c30, 0xf06060), { tree: true });
add("Green apple", 4, round(4, 0x84c038, 0xb0e060), { tree: true });
add("Orange", 4, round(4, 0xf08a20, 0xf8b050), { tree: true });
add("Coconut", 6, [...ball(5, 5, (x, y, z) => (z < -0.7 && [[0, 0.35], [-0.3, -0.1], [0.3, -0.1]].some(([a, b]) => Math.hypot(x - a, y - b) < 0.17) ? 0x2a1a10 : Math.floor(y * 5) % 2 ? 0x7a5030 : 0x68422a))], { sand: true });
add("Coconut half", 4, turned(5, y => 3.4 + y * 0.6, (x, y, z) => (y > 3 && Math.hypot(x - 8, z - 8) < 5.2 ? WHITE : 0x7a5030)), { sand: true });
add("Watermelon slice", 5, slice(7, (far, x, y) => (far > 0.88 ? 0x2f8a3a : far > 0.76 ? 0xd8f0c0 : (Math.floor(x) * 3 + Math.floor(y) * 5) % 11 === 0 ? 0x24262c : 0xe83848)));
add("Strawberry", 3, [...turned(8, y => Math.min(1.2 + y * 0.55, 4.2), (x, y, z) => ((Math.floor(x) + Math.floor(z) * 2 + Math.floor(y) * 3) % 5 ? 0xe02838 : 0xf8d060)), at(5, 8, 7, 11, 9, 9, LEAF), at(7, 8, 5, 9, 9, 11, LEAF), at(7.5, 9, 7.5, 8.5, 10.6, 8.5, LEAF)]);
add("Banana", 4, curved(0xf8d838, 0x7a5a24));
add("Pear", 4, [...turned(10, y => (y < 5 ? 4 - Math.abs(y - 2.8) * 0.3 : 4 - (y - 4) * 0.42), 0xb8c840), ...top(9.6)], { tree: true });
add("Peach", 4, round(4, 0xf8a068, 0xf87858), { tree: true });
add("Plum", 3, round(3, 0x6a2a78, 0x9850a8), { tree: true });
add("Cherries", 3, [...shift(ball(2, 2, 0xc01830), -3), ...shift(ball(2, 2, 0xd82840), 3), at(4.6, 4, 7.6, 5.4, 8, 8.4, LEAF), at(5.2, 7.6, 7.6, 8, 8.6, 8.4, LEAF), at(10.6, 4, 7.6, 11.4, 8, 8.4, LEAF), at(8, 7.6, 7.6, 10.8, 8.6, 8.4, LEAF), at(7, 8.4, 6.6, 9, 9.4, 9.4, 0x3a8a34)], { tree: true });
add("Grapes", 4, [...bunch(0x7038a0, 0x9058c0), at(7.5, 8.8, 7.5, 8.5, 12, 8.5, STEM), at(8, 9.6, 6.8, 11.4, 10.4, 9.4, LEAF)]);
add("Green grapes", 4, [...bunch(0x98c848, 0xb8e070), at(7.5, 8.8, 7.5, 8.5, 12, 8.5, STEM), at(8, 9.6, 6.8, 11.4, 10.4, 9.4, LEAF)]);
add("Lemon", 2, [...turned(6, y => 3.4 - Math.abs(y - 3) * 0.5, 0xf8e040), at(7, 6, 7, 9, 7, 9, 0xe8c830)], { tree: true });
add("Lime", 2, round(3, 0x68b830, 0x98d858), { tree: true });
add("Mango", 5, [...turned(8, y => 4.4 - Math.abs(y - 3.6) * 0.42, (x, y) => (x + y < 11 ? 0xf8b030 : 0xe86838)), ...top(7.6)], { sand: true });
add("Kiwi", 3, turned(4, y => 3.2 + y * 0.3, (x, y, z) => { const r = Math.hypot(x - 8, z - 8); return y < 3 || r > 3.6 ? 0x8a6a3a : r < 1.2 ? CREAM : r < 2.4 && (Math.floor(x) + Math.floor(z)) % 2 ? 0x24262c : 0x88c840; }));
add("Avocado", 4, turned(4, y => 4 + y * 0.3, (x, y, z) => { const r = Math.hypot(x - 8, z - 8); return y < 3 || r > 4.2 ? 0x3a5a28 : r < 1.8 ? 0x7a4a24 : 0xd0e078; }));
add("Raspberries", 3, [[-3, 0], [3, 1], [0, -3]].flatMap(([x, z], i) => shift(ball(2, 2, (a, b) => ((a > 0) === (b > 0) ? 0xe03868 : 0xc82050)), x, 0, z)));

// ---------- Vegetables and nuts ----------
add("Potato", 3, turned(5, y => 4 - Math.abs(y - 2.2) * 0.5, (x, y, z) => ((Math.floor(x) * 5 + Math.floor(z) * 3 + Math.floor(y)) % 13 ? 0xc89a5a : 0x9a7038)));
add("Broccoli", 3, [at(6.6, 0, 6.6, 9.4, 6, 9.4, 0x9ac860), ...shift(ball(4, 4, (x, y, z) => (Math.floor(y * 4 + 9) % 2 ? 0x3a8a34 : 0x2f7a2c)), 0, 4)]);
add("Cucumber", 3, curved(0x3f8a38, 0x6aa84c, 0));
add("Bell pepper", 3, [...turned(8, y => (y < 6 ? 3.6 + y * 0.12 : 3.4), (x, y, z) => (Math.abs(x - 8) < 0.6 || Math.abs(z - 8) < 0.6 ? 0xc02020 : 0xe03830)), at(7.2, 8, 7.2, 8.8, 10.4, 8.8, LEAF)]);
add("Peanuts", 3, [[-3, -2], [2, 3], [3, -3]].flatMap(([x, z]) => [at(5.4 + x, 0, 6.8 + z, 7.8 + x, 2.4, 9.2 + z, 0xd8a860), at(7.6 + x, 0.3, 7.2 + z, 8.4 + x, 2, 8.8 + z, 0xb88840), at(8.2 + x, 0, 6.8 + z, 10.6 + x, 2.4, 9.2 + z, 0xd8a860)]));

// ---------- Lunch ----------
add("Loaf of bread", 6, [at(2, 0, 5, 14, 5, 11, BREAD), at(2.6, 5, 5.4, 13.4, 6.4, 10.6, CRUST), ...[4, 7.4, 10.8].map(x => at(x, 6.2, 5.8, x + 1, 6.7, 10.2, CREAM))]);
add("Sandwich", 6, [at(3, 0, 3, 13, 1.6, 13, CREAM), at(2.6, 1.6, 2.6, 13.4, 2.2, 13.4, 0x7ac84a), at(3, 2.2, 3, 13, 2.8, 13, 0xe83820), at(2.8, 2.8, 2.8, 13.2, 3.4, 13.2, 0xf8c838), at(3, 3.4, 3, 13, 5, 13, CREAM), at(2.9, 3.4, 12.4, 13.1, 5, 13.1, CRUST)]);
add("Hamburger", 8, [...turned(2, () => 5, BREAD), ...shift(turned(1, () => 5.4, 0x6a3a20), 0, 2), ...shift(turned(1, () => 5.6, 0x7ac84a), 0, 3), ...shift(turned(3, y => 5.4 - y * 0.7, (x, y, z) => ((Math.floor(x) * 3 + Math.floor(z) * 5) % 7 || y < 1 ? BREAD : CREAM)), 0, 4)]);
add("Hot dog", 7, [at(2, 0, 5, 14, 2, 11, BREAD), at(2, 2, 5, 14, 4, 6.6, BREAD), at(2, 2, 9.4, 14, 4, 11, BREAD), at(1, 2, 6.7, 15, 4.6, 9.3, 0xb84830), ...[0, 1, 2, 3, 4, 5].map(i => at(2 + i * 2, 4.6, i % 2 ? 7 : 8, 4 + i * 2, 5, i % 2 ? 8 : 9, 0xf8d030))]);
add("Taco", 6, [at(2, 0, 5.6, 14, 6, 6.6, 0xf0c050), at(3.4, 6, 5.6, 12.6, 8, 6.6, 0xf0c050), at(2, 0, 9.4, 14, 6, 10.4, 0xf0c050), at(3.4, 6, 9.4, 12.6, 8, 10.4, 0xf0c050), at(2.4, 0, 6.6, 13.6, 5, 9.4, 0x7a4424), at(2.8, 5, 6.6, 13.2, 8.4, 9.4, 0x6ab83a), ...[4, 7, 10.4].map(x => at(x, 8.2, 7, x + 1.6, 9.4, 8.8, 0xe83820))]);
add("Cheese", 4, [at(3, 0, 4, 13, 6, 12, 0xf8c838), ...[[4.4, 1.4], [8.6, 3], [10.8, 0.8]].map(([x, y]) => at(x, y, 3.9, x + 1.6, y + 1.6, 4.2, 0xd89a20)), ...[[5, 6], [9.4, 9]].map(([x, z]) => at(x, 5.8, z, x + 1.8, 6.1, z + 1.8, 0xd89a20))]);
add("Donut", 4, cubes([2, 0, 2], [14, 4, 14], (x, y, z) => { const r = Math.hypot(x - 8, z - 8); return r < 2 || r > (y > 1 && y < 3 ? 6 : 5.4) ? null : y < 2 ? BREAD : y > 3 && (Math.floor(x) * 7 + Math.floor(z) * 4) % 9 === 0 ? 0x68a8f0 : 0xf490b8; }));

// ---------- Even more ----------
const plate = at(1.6, 0, 1.6, 14.4, 0.8, 14.4, WHITE);
const lying = (color, tip, r = 1.8) => [at(3, 0, 8 - r, 13, r * 2, 8 + r, color), at(13, r * 0.4, 8 - r * 0.6, 14.6, r * 1.6, 8 + r * 0.6, tip), at(1.4, r * 0.4, 8 - r * 0.6, 3, r * 1.6, 8 + r * 0.6, color)];
add("Tangerine", 3, round(3, 0xf87a18, 0xf8a048), { tree: true });
add("Grapefruit", 4, round(4, 0xf09870, 0xf8b890), { tree: true });
add("Pomegranate", 4, [...ball(4, 4, 0xb82848), at(6.4, 7.6, 6.4, 9.6, 9.4, 9.6, 0xd85868)], { tree: true });
add("Fig", 3, [...turned(7, y => (y < 4 ? 3.4 : 3.4 - (y - 3) * 0.6), 0x583068), at(7.4, 7, 7.4, 8.6, 8.6, 8.6, 0x7aa050)], { tree: true });
add("Dragon fruit", 5, [...turned(9, y => 4.4 - Math.abs(y - 4) * 0.4, 0xe83890), ...[[3, 3, 8], [12.4, 4, 8], [8, 5, 3], [8, 3, 12.4]].map(([x, y, z]) => at(x - 0.8, y, z - 0.8, x + 0.8, y + 2.6, z + 0.8, 0x78c048)), at(6.6, 9, 6.6, 9.4, 11.4, 9.4, 0x78c048)], { sand: true });
add("Papaya", 5, slice(6, far => (far > 0.86 ? 0xd8b030 : far < 0.42 ? 0x2a2a2a : 0xf88848)), { sand: true });
add("Star fruit", 4, [at(6, 0, 6, 10, 3, 10, 0xf0d840), at(6.8, 0, 2, 9.2, 3, 6, 0xf0d840), at(1.6, 0, 6.4, 6, 3, 8.8, 0xf0d840), at(10, 0, 6.4, 14.4, 3, 8.8, 0xf0d840), at(3.6, 0, 10, 6.6, 3, 13.6, 0xf0d840), at(9.4, 0, 10, 12.4, 3, 13.6, 0xf0d840)], { sand: true });
add("Cantaloupe", 5, [...ball(5, 5, (x, y) => (Math.abs(x) < 0.12 || Math.abs(y) < 0.12 ? 0xb8b070 : 0xe0c890)), at(7.4, 9.6, 7.4, 8.6, 11, 8.6, STEM)]);
add("Blackberries", 3, [[-3, 0], [3, 1], [0, -3]].flatMap(([x, z]) => shift(ball(2, 2, a => (a > 0 ? 0x3a2450 : 0x2a1a3c)), x, 0, z)));
add("Cranberries", 3, [[4, 5], [8, 3.4], [11, 6], [6, 9], [10, 10.4]].map(([x, z]) => at(x, 0, z, x + 2.4, 2.4, z + 2.4, 0xc02038)));
add("Tomato", 3, [...ball(3.5, 3.5, 0xe83020), at(5.6, 6.6, 7.4, 10.4, 7.3, 8.6, LEAF), at(7.4, 6.6, 5.6, 8.6, 7.3, 10.4, LEAF)]);
add("Onion", 2, [...ball(3.5, 3.5, x => (Math.abs(x) < 0.3 ? 0xe0a860 : 0xd09048)), at(7.2, 6.6, 7.2, 8.8, 9.6, 8.8, 0xc09050)]);
add("Radish", 2, [...ball(3, 3.6, (x, y) => (y < -0.5 ? WHITE : 0xe02868)), at(6, 6.4, 7.4, 7.4, 11, 8.6, LEAF), at(8.6, 6.4, 7.4, 10, 11.6, 8.6, LEAF)]);
add("Beet", 3, [...ball(3.5, 3.5, 0x8a1c48), at(6, 6.6, 7.4, 7.2, 12, 8.6, 0xb83060), at(8.8, 6.6, 7.4, 10, 12, 8.6, 0xb83060), at(5, 10, 7, 11, 13, 9, LEAF)]);
add("Eggplant", 4, lying(0x4a2468, LEAF, 2.4));
add("Zucchini", 3, lying(0x4a8a3a, 0x8ab060));
add("Sweet potato", 4, lying(0xc06838, 0xa85028, 2.2));
add("Chili pepper", 2, curved(0xe02818, LEAF, 0.06));
add("Asparagus", 3, [5, 7.4, 9.8].flatMap((z, i) => [at(2 + i, 0, z, 12 + i, 1.4, z + 1.4, 0x7ab850), at(12 + i, 0, z - 0.3, 14 + i * 0.6, 1.7, z + 1.7, 0x4a8a48)]));
add("Peas", 3, [at(1.6, 0, 6, 14.4, 1.6, 10, 0x5aa83a), ...[3, 5.4, 7.8, 10.2].map(x => at(x, 1.4, 7, x + 2, 3.4, 9, 0x8ad850))]);
add("Cauliflower", 3, [at(3, 0, 3, 13, 3, 13, 0x6aa850), ...shift(ball(4, 4, 0xf8f4e4), 0, 1.6)]);
add("Garlic", 1, [...turned(5, y => 3.2 - Math.abs(y - 1.8) * 0.4, 0xf4f0e4), at(7.3, 5, 7.3, 8.7, 8, 8.7, 0xe8e0cc)]);
add("Sushi", 5, [plate, ...[3, 7, 11].flatMap((x, i) => [at(x - 0.6, 0.8, 5, x + 2.6, 3.2, 11, WHITE), at(x - 0.8, 3.2, 4.6, x + 2.8, 4.4, 11.4, [0xf88860, 0xe84848, 0xf8c040][i])])]);
add("French fries", 5, [at(4, 0, 6, 12, 7, 10, 0xd82828), ...[4.4, 6, 7.6, 9.2, 10.6].flatMap((x, i) => [at(x, 6, 6.6, x + 1, 10 + i * 7 % 4, 7.6, 0xf8d050), at(x, 6, 8.4, x + 1, 9.4 + i * 5 % 4, 9.4, 0xf0c040)])]);
add("Burrito", 7, [at(2, 0, 5.4, 9, 5, 10.6, 0xe8d0a0), at(9, 0, 5.2, 14.4, 5.4, 10.8, 0xc4ccd4), at(1.6, 1, 6.4, 2, 4, 9.6, 0x8a4a28)]);
add("Fried egg", 4, [at(2, 0, 4, 14, 0.8, 12, WHITE), at(4, 0, 2, 11, 0.8, 14, WHITE), at(6, 0.8, 6, 10, 2.4, 10, 0xf8b820)]);
add("Waffle", 5, [at(2, 0, 2, 14, 1.6, 14, 0xc88838), ...[2, 5.6, 9.2, 12.8].flatMap(a => [at(a, 1.6, 2, a + 1.2, 2.6, 14, 0xe0a850), at(2, 1.6, a, 14, 2.6, a + 1.2, 0xe0a850)]), at(6.6, 2.4, 6.6, 9.4, 3.6, 9.4, 0xf8e068)]);
add("Cupcake", 4, [at(4.6, 0, 4.6, 11.4, 5, 11.4, 0x68a8e0), at(3.8, 5, 3.8, 12.2, 7.4, 12.2, 0xf8a8c8), at(5.2, 7.4, 5.2, 10.8, 9.4, 10.8, 0xf8b8d4), at(6.8, 9.4, 6.8, 9.2, 11.6, 9.2, 0xd82838)]);
add("Ice cream cone", 4, [at(7, 0, 7, 9, 2.4, 9, 0xc88838), at(6, 2.4, 6, 10, 5, 10, 0xd89848), at(5, 5, 5, 11, 7, 11, 0xe0a858), ...shift(ball(3, 3, 0xf8a8c8), 0, 6.4), at(7, 12, 7, 9, 13.6, 9, 0xd82838)]);
add("Popsicle", 3, [at(5, 4.6, 6.8, 11, 8, 9.2, 0xe84848), at(5, 8, 6.8, 11, 11, 9.2, WHITE), at(5, 11, 6.8, 11, 14.4, 9.2, 0x3a80e0), at(7.3, 0, 7.4, 8.7, 4.6, 8.6, 0xe0b878)]);
add("Slice of pie", 5, [at(3, 0, 4, 13, 1.4, 12, BREAD), at(3.6, 1.4, 4.2, 12.6, 4, 11.8, 0xc83048), at(3, 4, 4, 13, 5.2, 12, 0xe0a858), at(12, 0, 4, 14, 6.2, 12, CRUST)]);
add("Croissant", 4, [at(5, 0, 5, 11, 5, 9.4, BREAD), at(3, 0, 6, 5, 4, 10.6, CRUST), at(11, 0, 6, 13, 4, 10.6, CRUST), at(1.8, 0, 8.4, 3.4, 2.8, 12, BREAD), at(12.6, 0, 8.4, 14.2, 2.8, 12, BREAD)]);

export const FOODS = LIST;
