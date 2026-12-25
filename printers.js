// Printers. Press T, and a page comes out on top. `prints`: which pages it can make.
// Saved worlds store the numbers of these blocks, so new ones go where blocks.js says.

import { at } from "./shapes.js";

const WHITE = 0xf8f6f0, BLACK = 0x24262c, STEEL = 0xc4cad2, GRAY = 0x8a929c, RED = 0xd83038, GREEN = 0x3a9a4a, BLUE = 0x3a70d0, YELLOW = 0xf8d030, PINK = 0xf08ab8, PURPLE = 0x7a48b8, ORANGE = 0xf08a28, BROWN = 0x8a5a30, SKY = 0x7ac8f0;
const INK = { r: RED, g: GREEN, b: BLUE, y: YELLOW, p: PINK, v: PURPLE, o: ORANGE, k: BLACK, n: BROWN, s: SKY, w: WHITE, a: GRAY };
const printer = (name, use, cost, shape, more = {}) => ({ name, use, cost, shape, thin: false, group: "Furniture", does: "print", ...more });

export const PAGE_NAMES = ["cat", "dinosaur", "rainbow", "smiley face", "heart", "rocket", "flower", "ghost", "fish", "pizza"];
const PICTURES = [
  ["..........", ".o......o.", ".oo....oo.", ".oooooooo.", ".okoooko..", ".oooppooo.", ".ookookoo.", "..oooooo..", "..........", ".........."],
  ["..........", ".....gggg.", ".....gkgg.", ".....gggg.", ".g...ggg..", ".gg.gggg..", "..gggggg..", "...gggg...", "...g..g...", ".........."],
  ["..........", "...rrrr...", "..roooor..", ".royyyyor.", ".oyggggyo.", ".ygbbbbgy.", ".gb....bg.", ".b......b.", "..........", ".........."],
  ["..........", "...yyyy...", "..yyyyyy..", ".yykyykyy.", ".yyyyyyyy.", ".ykyyyyky.", "..ykkkky..", "...yyyy...", "..........", ".........."],
  ["..........", "..rr..rr..", ".rrrrrrrr.", ".rrrrrrrr.", ".rrrrrrrr.", "..rrrrrr..", "...rrrr...", "....rr....", "..........", ".........."],
  ["....rr....", "...rrrr...", "...aaaa...", "...assa...", "...aaaa...", "..raaaar..", ".rraaaarr.", "....oo....", "....yy....", ".........."],
  ["..........", "...pp.pp..", "..ppyypp..", "...pyyp...", "..pp..pp..", "....g.....", ".gg.g.gg..", "..gggg....", "....g.....", ".........."],
  ["..........", "...aaaa...", "..aaaaaa..", "..akaaka..", "..aaaaaa..", "..aakkaa..", "..aaaaaa..", "..aaaaaa..", "..a.aa.a..", ".........."],
  ["..........", "..........", "...bbbb..b", "..bbbbbbbb", ".bkbbbbbb.", ".bbbbbbbbb", "..bbbbb..b", "..........", "..s..s....", ".........."],
  ["..........", ".nnnnnnnn.", "..yyyyyy..", "..yryyry..", "...yyyy...", "...yryy...", "....yy....", "....yy....", "..........", ".........."],
];
// On paper lying down, the top is at the back, and left and right are as you see them from the front.
const page = (rows, ink) => rows.flatMap((row, j) => [...row].flatMap((c, i) => (INK[c] === undefined ? [] : [{ i, j, c }])).reduce((runs, { i, c }) => {
  const last = runs.at(-1);
  if (last && last.c === c && last.to === i) last.to++; else runs.push({ from: i, to: i + 1, c });
  return runs;
}, []).map(({ from, to, c }) => at(12.8 - to * 0.96, 0.3, 13 - (j + 1) * 1.04, 12.8 - from * 0.96, 0.4, 13 - j * 1.04, ink ?? INK[c])));
const sheet = at(3, 0, 1.6, 13, 0.3, 14.4, 0xfcfcf8);
const pages = (kind, ink) => PICTURES.map((rows, i) => ({ name: `${kind} ${PAGE_NAMES[i]}`, use: "From a printer", thin: true, group: "Furniture", shape: [sheet, ...page(rows, ink)] }));

export const PRINTERS = [
  printer("Color printer", "Press T to print a picture", { iron: 3, coal: 1 }, [at(1, 0, 3, 15, 8, 14, WHITE), at(2, 8, 4, 14, 9, 13, GRAY), at(3, 8.6, 11, 13, 15, 12.4, 0xfcfcf8), at(2.6, 1, 0.4, 13.4, 1.8, 3.4, GRAY), at(3, 3, 2.8, 13, 4.4, 3.2, BLACK), at(10.6, 5.6, 2.7, 14, 7.4, 3.1, SKY, true), ...[RED, YELLOW, GREEN, BLUE].map((c, i) => at(2 + i * 1.6, 6, 2.7, 3 + i * 1.6, 7, 3.1, c))], { prints: "color" }),
  printer("Black and white printer", "Press T to print a picture", { iron: 2, coal: 1 }, [at(1, 0, 3, 15, 7, 14, 0x3a3e46), at(2, 7, 9, 14, 8, 13, BLACK), at(3, 7, 11, 13, 13.6, 12.4, 0xfcfcf8), at(2.6, 1, 0.4, 13.4, 1.8, 3.4, GRAY), at(3, 2.8, 2.8, 13, 4, 3.2, BLACK), at(12, 5, 2.7, 13.4, 6, 3.1, 0x50e080, true)], { prints: "gray" }),
  printer("Office copier", "Press T to print a picture", { iron: 5, coal: 1 }, [at(0.6, 0, 2, 15.4, 14, 15, 0xe4e6ea), at(0.6, 14, 2, 15.4, 16, 15, GRAY), ...[2, 5.4, 8.8].map(y => at(1.4, y, 1.7, 14.6, y + 2.8, 2.1, 0xc8ccd2)), ...[3.2, 6.6, 10].map(y => at(6.4, y, 1.4, 9.6, y + 0.7, 1.8, BLACK)), at(9.6, 12.4, 1.4, 14.4, 13.8, 2.1, SKY, true)], { prints: "color" }),
  printer("3D printer", "Press T to print a toy", { iron: 6, 15: 1, coal: 1 }, [at(1, 0, 1, 15, 2.4, 15, BLACK), ...[[1, 1], [13.6, 1], [1, 13.6], [13.6, 13.6]].map(([x, z]) => at(x, 2.4, z, x + 1.4, 14, z + 1.4, ORANGE)), at(1, 14, 1, 15, 16, 15, ORANGE), at(3, 2.4, 3, 13, 3, 13, SKY, true), at(2.4, 10, 7.4, 13.6, 11, 8.6, STEEL), at(7, 7.6, 7, 9, 11.6, 9, GRAY), at(7.6, 6.6, 7.6, 8.4, 7.6, 8.4, 0xe8b83a), at(6.4, 3, 6.4, 9.6, 5.6, 9.6, GREEN)], { prints: "toy" }),
  ...pages("Color page:"),
  ...pages("Gray page:", 0x5a606a),
];
