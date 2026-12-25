// Saws that stand in the world. The ones you hold are in weapons.js. Saved worlds store the numbers of these blocks, so new ones go at the end.

import { at } from "./shapes.js";

const STEEL = 0xc4cad2, SHINE = 0xe6ecf2, DARK = 0x2c2f36, WOOD = 0xb07a44, BROWN = 0x7a5028, RED = 0xd03038, YELLOW = 0xf0b820, ORANGE = 0xf08a28, DUST = 0xe0b878;
const PLANKS = 7;
const add = (name, use, cost, shape, more = {}) => ({ name, use, cost, shape, thin: true, group: "Tools and basics", ...more });
// A round blade with teeth, facing sideways
const disc = (x, y, z, r) => [at(x - 0.3, y - r, z - r * 0.45, x + 0.3, y + r, z + r * 0.45, STEEL), at(x - 0.3, y - r * 0.45, z - r, x + 0.3, y + r * 0.45, z + r, STEEL), at(x - 0.28, y - r * 0.78, z - r * 0.78, x + 0.28, y + r * 0.78, z + r * 0.78, SHINE), at(x - 0.6, y - 0.8, z - 0.8, x + 0.6, y + 0.8, z + 0.8, RED)];
const hand = (x, y, z, color) => [at(x, y, z, x + 3, y + 3.4, z + 0.8, color), at(x + 0.9, y + 1, z - 0.1, x + 2.1, y + 2.4, z + 0.9, DARK), at(x + 3, y + 0.6, z + 0.2, x + 10, y + 3.2, z + 0.6, STEEL), ...[0, 1, 2, 3, 4, 5].map(i => at(x + 3.3 + i * 1.1, y + 0.1, z + 0.2, x + 3.9 + i * 1.1, y + 0.6, z + 0.6, SHINE))];

export const SAWS = [
  add("Table saw", "Hold wood and press T to cut it into planks", { [PLANKS]: 4, iron: 4 }, [...[[1, 1], [13, 1], [1, 13], [13, 13]].map(([x, z]) => at(x, 0, z, x + 2, 9, z + 2, DARK)), at(0, 9, 0, 16, 11, 16, STEEL), at(4, 4, 4, 12, 9, 12, YELLOW), ...disc(8, 11, 8, 4), at(12, 11, 1, 13, 12.6, 15, ORANGE), at(1.4, 11, 0.6, 3.4, 12, 2.6, RED)], { does: "saw" }),
  add("Sawhorse", "Press T to try it out", { [PLANKS]: 3 }, [at(0, 10, 6, 16, 12.6, 10, WOOD), ...[1.4, 12.6].flatMap(x => [at(x, 0, 2, x + 2, 5, 4.4, BROWN), at(x, 5, 4, x + 2, 10, 6.4, BROWN), at(x, 0, 11.6, x + 2, 5, 14, BROWN), at(x, 5, 9.6, x + 2, 10, 12, BROWN)])], { says: ["Giddy up! Oh. It isn't that kind of horse.", "Good for holding a board still while you saw it."] }),
  add("Saw rack", "Press T to look at the saws", { [PLANKS]: 3, iron: 3 }, [at(0, 1, 15, 16, 15, 16, WOOD), ...hand(1.4, 10.6, 14, BROWN), ...hand(1.4, 6, 14, RED), at(3, 2, 14, 13, 3, 14.6, DARK), at(3, 3, 14, 3.8, 4.8, 14.6, DARK), at(12.2, 3, 14, 13, 4.8, 14.6, DARK), at(3, 4.4, 14.1, 13, 4.8, 14.5, SHINE)], { says: ["A hand saw, a red saw and a hacksaw. Everything's in its place."] }),
  add("Sawdust pile", "Press T to touch it", { [PLANKS]: 1 }, [at(1, 0, 2, 15, 1.4, 14, DUST), at(3, 1.4, 4, 13, 3, 12.6, 0xd8ac68), at(5.4, 3, 6, 10.6, 4.4, 10.4, DUST)], { says: ["Soft and tickly. It smells like a forest.", "Achoo!"] }),
];
