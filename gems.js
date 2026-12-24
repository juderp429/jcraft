// Gems and metals: the ore in the rock, the thing itself, and a block made of it.
// Saved worlds store their numbers. New ones go where blocks.js says.

import { at } from "./shapes.js";

// name, colour, light colour, how rare (chance among ores), how deep it starts, pickaxe, metal
export const MINERALS = [
  ["Copper", 0xd07a48, 0xf4b088, 16, 13, 1, true], ["Silver", 0xc8d0d8, 0xf4f8fc, 9, 11, 2, true], ["Gold", 0xf0b820, 0xffe880, 7, 9, 2, true], ["Iron", 0xd8d4cc, 0xf8f6f2, 0, 0, 2, true],
  ["Emerald", 0x18b060, 0x80f0b0, 5, 8, 2], ["Ruby", 0xd01838, 0xff7a90, 5, 8, 2], ["Sapphire", 0x1c4ad0, 0x80a8ff, 5, 8, 2], ["Diamond", 0x8ae8f0, 0xe8ffff, 3, 5, 3], ["Amethyst", 0x9a48d8, 0xd8a8ff, 8, 11, 1],
  ["Topaz", 0xf09020, 0xffd080, 6, 10, 2], ["Opal", 0xe0e8f0, 0xffc8e8, 4, 7, 2], ["Jade", 0x50a878, 0xa8e0c0, 6, 10, 2], ["Garnet", 0x8a1830, 0xd05870, 6, 10, 2], ["Aquamarine", 0x58c8d0, 0xb8f4f4, 5, 9, 2],
  ["Turquoise", 0x28b8b0, 0x90ece0, 7, 11, 1], ["Lapis lazuli", 0x2038a0, 0x6080e8, 8, 12, 1], ["Rose quartz", 0xf0a0b8, 0xffd8e4, 8, 12, 1], ["Onyx", 0x24222c, 0x686478, 5, 9, 2], ["Peridot", 0x98c830, 0xdcf890, 6, 10, 2], ["Amber", 0xe08818, 0xffc860, 6, 12, 1],
];
export const GEM_TILES = 69; // in textures.js: an ore and a block for each
const ingot = (color, light, x, y, z) => [at(x, y, z, x + 7, y + 2.4, z + 3.4, color), at(x + 0.7, y + 2.4, z + 0.5, x + 6.3, y + 2.9, z + 2.9, light)];
const jewel = (color, light) => [at(6.5, 0, 6.5, 9.5, 1.4, 9.5, color), at(5, 1.4, 5, 11, 3.2, 11, color), at(3.6, 3.2, 3.6, 12.4, 5.4, 12.4, color), at(4.4, 5.4, 4.4, 11.6, 6.8, 11.6, light), at(4.6, 3.6, 3.4, 7, 5, 3.6, light), at(9, 1.8, 4.8, 10.4, 2.8, 5, light)];

export const GEMS = [
  ...MINERALS.flatMap(([name, color, light, , , pick, metal], i) => {
    const small = metal ? `${name} bar` : name;
    return [
      { name: `${name} ore`, tiles: [0, 0, 0].fill(GEM_TILES + i * 2), pick, mine: 2, group: "Gems and metals", hidden: name === "Iron", gem: 1 }, // iron has its own ore already
      { name: small, use: metal ? "Shiny metal" : "A sparkling gem", thin: true, group: "Gems and metals", gem: 2, cost: name === "Iron" ? { iron: 1 } : undefined,
        shape: metal ? [...ingot(color, light, 1, 0, 4), ...ingot(color, light, 8.4, 0, 8), ...ingot(color, light, 4.6, 2.9, 6)] : jewel(color, light) },
      { name: `${name} block`, tiles: [0, 0, 0].fill(GEM_TILES + 1 + i * 2), use: "Fancy to build with", pick: 1, mine: 1.6, group: "Gems and metals", gem: 3, made: 4 },
    ];
  }),
  { name: "Crystal cluster", use: "Glows softly", thin: true, cost: { 3: 3, coal: 1 }, group: "Gems and metals", shape: [at(3, 0, 3, 13, 1.6, 13, 0x6a6a72), at(6.6, 1, 6.6, 9.4, 13, 9.4, 0xb070f0, true), at(7.2, 13, 7.2, 8.8, 15, 8.8, 0xe0c0ff, true), at(3.6, 1, 6, 5.8, 8, 8.2, 0x9a58e0, true), at(10, 1, 8, 12, 9.4, 10, 0xc890ff, true), at(8, 1, 3.4, 10, 6, 5.4, 0x9a58e0, true), at(5.4, 1, 10, 7, 5, 11.6, 0xc890ff, true)] },
  { name: "Treasure pile", use: "All that glitters", thin: true, cost: { iron: 3 }, group: "Gems and metals", shape: [at(1, 0, 1, 15, 2, 15, 0xf0b820), at(3, 2, 3, 13, 4, 13, 0xf8cc40), at(5, 4, 5, 11, 6, 11, 0xf0b820), at(6, 6, 6, 8, 7.4, 8, 0xd01838), at(9, 5.6, 6, 10.6, 7, 7.6, 0x18b060), at(3, 4, 4, 4.6, 5.4, 5.6, 0x1c4ad0), at(11.4, 4, 10, 13, 5.4, 11.6, 0x8ae8f0), at(5, 5, 11, 7, 9, 12, 0xffe880), at(1.6, 2, 9, 3, 3.4, 10.4, 0x9a48d8)] },
  { name: "Crown", use: "For a king or queen", thin: true, cost: { iron: 3 }, group: "Gems and metals", shape: [at(3, 0, 3, 13, 4, 4.4, 0xf0b820), at(3, 0, 11.6, 13, 4, 13, 0xf0b820), at(3, 0, 4.4, 4.4, 4, 11.6, 0xf0b820), at(11.6, 0, 4.4, 13, 4, 11.6, 0xf0b820), ...[[3, 3], [7.2, 3], [11.4, 3], [3, 11.4], [7.2, 11.4], [11.4, 11.4]].map(([x, z]) => at(x, 4, z, x + 1.6, 7.4, z + 1.6, 0xf0b820)), at(7.2, 1.2, 2.6, 8.8, 2.8, 3, 0xd01838), at(4.4, 1.4, 2.6, 5.6, 2.6, 3, 0x1c4ad0), at(10.4, 1.4, 2.6, 11.6, 2.6, 3, 0x18b060)] },
  { name: "Ring", use: "Will you be my friend?", thin: true, cost: { iron: 1 }, group: "Gems and metals", shape: [at(5, 0, 7.4, 11, 1.2, 8.6, 0xf0b820), at(4, 1, 7.4, 5.4, 6, 8.6, 0xf0b820), at(10.6, 1, 7.4, 12, 6, 8.6, 0xf0b820), at(5, 5.6, 7.4, 11, 7, 8.6, 0xf0b820), at(6.4, 7, 6.6, 9.6, 9.4, 9.4, 0x8ae8f0), at(7, 9.4, 7.2, 9, 10.2, 8.8, 0xe8ffff)] },
];
