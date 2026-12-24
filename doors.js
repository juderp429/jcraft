// Doors. A door is two blocks tall: the bottom block has the whole shape, and the top one is an invisible helper.
// The list goes: two helpers (shut, open), then each door shut and open. Saved worlds store their numbers.

import { at } from "./shapes.js";

const WOOD = 0x9a6a3a, DEEP = 0x6a4524, GOLD = 0xe8b83a, STEEL = 0xc4cad2, DARK = 0x2a2c32;
// panel: the colour, more: boxes on it. Coordinates are for the shut door, which fills the gap from wall to wall.
const knob = (color = GOLD) => [at(13, 14, 6, 14.4, 15.6, 7, color), at(13, 14, 9, 14.4, 15.6, 10, color)];
const both = (x0, y0, x1, y1, color, glows) => at(x0, y0, 6.7, x1, y1, 9.3, color, glows); // shows on both sides
const panels = color => [both(2, 3, 7, 13, color), both(9, 3, 14, 13, color), both(2, 17, 7, 29, color), both(9, 17, 14, 29, color)];
const plain = (color, more = []) => [at(0, 0, 7, 16, 32, 9, color), ...more];
const framed = (color, inside, more = []) => [at(0, 0, 7, 2, 32, 9, color), at(14, 0, 7, 16, 32, 9, color), at(2, 0, 7, 14, 3, 9, color), at(2, 29, 7, 14, 32, 9, color), ...inside, ...more];
const bars = color => [2, 4.6, 7.2, 9.8, 12.4].map(x => at(x, 0, 7.4, x + 1.2, 32, 8.6, color));

const STYLES = [
  ["Wooden door", { 7: 4 }, plain(WOOD, [...panels(0x7e5229), ...knob()])],
  ["Dark wooden door", { 7: 4 }, plain(DEEP, [...panels(0x4a2e16), ...knob()])],
  ["White door", { 7: 4 }, plain(0xf2f0ea, [...panels(0xdcd8ce), ...knob()])],
  ["Red front door", { 7: 4 }, plain(0xc03030, [both(3, 23, 13, 29, 0xffe8a0, true), both(7.4, 23, 8.6, 29, 0xc03030), both(5, 13.6, 11, 15.2, GOLD), both(2, 3, 14, 11, 0x9a2222), ...knob()])],
  ["Blue door", { 7: 4 }, plain(0x2f62b0, [...panels(0x244c8c), ...knob()])],
  ["Green door", { 7: 4 }, plain(0x2f7a4a, [...panels(0x225c38), ...knob()])],
  ["Yellow door", { 7: 4 }, plain(0xf0c030, [...panels(0xd8a620), ...knob(STEEL)])],
  ["Pink door", { 7: 4 }, plain(0xf09ac0, [both(5, 19, 7.6, 24, 0xffffff), both(8.4, 19, 11, 24, 0xffffff), both(6, 16.6, 10, 21, 0xffffff), ...knob()])],
  ["Purple door", { 7: 4 }, plain(0x7a48b8, [both(7, 18, 9, 28, 0xffe060), both(3, 22, 13, 24, 0xffe060), ...knob()])],
  ["Rainbow door", { 7: 5 }, [0xe84848, 0xf09030, 0xf8d030, 0x48b858, 0x3a80e0, 0x8a50d0].map((c, i) => at(0, 32 - (i + 1) * 5.34, 7, 16, Math.min(32, 32 - i * 5.34), 9, c)).concat(knob(0xffffff))],
  ["Iron door", { iron: 4 }, plain(0xb4bac2, [...[[1.4, 1.4], [13.4, 1.4], [1.4, 29.4], [13.4, 29.4], [1.4, 15], [6, 1.4], [6, 29.4]].map(([x, y]) => both(x, y, x + 1.2, y + 1.2, 0x7e858e)), both(4, 21, 12, 26, 0x6a727c), ...knob(DARK)])],
  ["Bank vault door", { iron: 8 }, plain(0x9aa2ac, [both(3, 9, 13, 23, 0x7a828c), both(5, 7, 11, 25, 0x7a828c), at(7.2, 11, 5.6, 8.8, 21, 10.4, GOLD), at(3.6, 15.2, 5.6, 12.4, 16.8, 10.4, GOLD), at(7, 14.6, 5, 9, 17.4, 11, STEEL)])],
  ["Glass door", { [15]: 3, iron: 1 }, framed(STEEL, [at(7.6, 3, 7.7, 8.4, 29, 8.3, STEEL)], [at(11.4, 11, 6, 12.4, 20, 7, STEEL), at(11.4, 11, 9, 12.4, 20, 10, STEEL)])],
  ["Garden door", { 7: 3, [15]: 2 }, framed(0xf4f2ec, [at(7.4, 3, 7.4, 8.6, 29, 8.6, 0xf4f2ec), ...[9, 15.4, 22].map(y => at(2, y, 7.4, 14, y + 1.2, 8.6, 0xf4f2ec))], knob())],
  ["Paper screen door", { 7: 2, 6: 3 }, framed(DEEP, [at(2, 3, 7.7, 14, 29, 8.3, 0xfaf4e2), at(5.6, 3, 7.4, 6.4, 29, 8.6, DEEP), at(9.6, 3, 7.4, 10.4, 29, 8.6, DEEP), ...[9, 15.6, 22].map(y => at(2, y, 7.4, 14, y + 0.8, 8.6, DEEP))])],
  ["Castle door", { 7: 6, iron: 2 }, plain(0x7a5230, [...[3.8, 7.8, 11.8].map(x => both(x, 0, x + 0.4, 32, DARK)), ...[5, 24].map(y => at(0, y, 6.4, 13, y + 2, 9.6, 0x4a5058)), at(12, 13, 5.8, 14.6, 17, 6.6, STEEL), at(12, 13, 9.4, 14.6, 17, 10.2, STEEL)])],
  ["Jail door", { iron: 5 }, [...bars(0x6a727c), at(0, 0, 7, 16, 1.6, 9, 0x5a626c), at(0, 15, 7, 16, 17, 9, 0x5a626c), at(0, 30.4, 7, 16, 32, 9, 0x5a626c), at(12, 13, 6, 15, 19, 10, 0x4a5058)]],
  ["Saloon doors", { 7: 3 }, [at(0, 9, 7, 7.7, 24, 9, 0xa8683a), at(8.3, 9, 7, 16, 24, 9, 0xa8683a), ...[11, 13.6, 16.2, 18.8, 21.4].flatMap(y => [both(1.4, y, 6.4, y + 1.2, 0x7e4a24), both(9.6, y, 14.6, y + 1.2, 0x7e4a24)])]],
  ["Barn door", { 7: 5 }, plain(0xa83028, [both(0, 0, 16, 2, 0xf4f0e6), both(0, 15, 16, 17, 0xf4f0e6), both(0, 30, 16, 32, 0xf4f0e6), both(0, 2, 2, 30, 0xf4f0e6), both(14, 2, 16, 30, 0xf4f0e6), ...[0, 1, 2, 3, 4, 5].flatMap(i => [both(2 + i * 2, 2 + i * 2.1, 4 + i * 2, 4.4 + i * 2.1, 0xf4f0e6), both(2 + i * 2, 17 + i * 2.1, 4 + i * 2, 19.4 + i * 2.1, 0xf4f0e6)])])],
  ["Spaceship door", { iron: 4, [15]: 1 }, plain(0x4a5568, [at(7.6, 0, 6.8, 8.4, 32, 9.2, DARK), both(1, 26, 15, 27.4, 0x40e0ff, true), both(1, 4, 15, 5.4, 0x40e0ff, true), both(3, 12, 6, 20, 0x6a7890), both(10, 12, 13, 20, 0x6a7890), at(13.6, 14, 6, 15, 17, 10, 0x60ff90, true)])],
  ["Candy door", { 7: 3, 6: 3 }, plain(0xf8b8d8, [both(0, 0, 2, 32, 0xffffff), both(14, 0, 16, 32, 0xffffff), ...[[4, 5, 0xe83a8a], [10, 9, 0x3a8ae8], [5, 13, 0xf8c020], [10, 19, 0x3ac04a], [4, 22, 0x9a4ae0], [9, 26, 0xe85a20]].map(([x, y, c]) => both(x, y, x + 3, y + 3, c)), ...knob(0xe83a3a)])],
  ["Spooky door", { 7: 4 }, plain(0x2e2a38, [both(3, 19, 6, 23, 0xff8a20, true), both(10, 19, 13, 23, 0xff8a20, true), both(4, 12, 12, 14, 0xff8a20, true), both(5, 14, 6.4, 15.4, 0xff8a20, true), both(9.6, 14, 11, 15.4, 0xff8a20, true), ...knob(0x9a3ae0)])],
  ["Hedge door", { 6: 6 }, plain(0x3a7a34, [...[[2, 4], [9, 7], [4, 13], [11, 17], [3, 21], [9, 26]].map(([x, y]) => both(x, y, x + 3, y + 2.4, 0x5aa04a)), ...[[6, 9], [12, 23], [6, 27]].map(([x, y]) => both(x, y, x + 1.6, y + 1.6, 0xf08ab8))])],
];
// Swung open, the door lies along the side of the gap.
const swing = shape => shape.map(([a, b, c, d, e, f, tile, ...rest]) => [c - 6, b, 16 - d, f - 6, e, 16 - a, tile, ...rest]);
export const DOORS = [
  { name: "Door", hidden: true, shape: [], doorTop: 1, group: "Doors" },
  { name: "Door", hidden: true, shape: [], thin: true, doorTop: 2, group: "Doors" },
  ...STYLES.flatMap(([name, cost, shape]) => [
    { name, use: "Press T to open and shut it", cost, shape, door: 1, group: "Doors" },
    { name, hidden: true, off: 1, thin: true, shape: swing(shape), door: 2, group: "Doors" },
  ]),
];
