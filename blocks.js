// Every kind of block, and the number that stands for it.

import { FURNITURE } from "./furniture.js";

// tiles: [top, side, bottom] picture numbers in the texture sheet (see textures.js)
export const BLOCKS = [
  null, // 0 is air
  { name: "Grass", tiles: [0, 1, 2] },
  { name: "Dirt", tiles: [2, 2, 2] },
  { name: "Stone", tiles: [3, 3, 3] },
  { name: "Sand", tiles: [4, 4, 4] },
  { name: "Wood", tiles: [6, 5, 6] },
  { name: "Leaves", tiles: [7, 7, 7] },
  { name: "Planks", tiles: [8, 8, 8] },
  { name: "Brick", tiles: [9, 9, 9] },
  { name: "Bedrock", tiles: [10, 10, 10], unbreakable: true },
  // Add new blocks at the end: saved worlds store these numbers.
  { name: "Coal ore", tiles: [11, 11, 11] },
  { name: "Iron ore", tiles: [12, 12, 12] },
  { name: "Berry bush", tiles: [13, 13, 13] },
  { name: "Water", tiles: [21, 21, 21] },
  { name: "Snow", tiles: [14, 14, 14] },
  { name: "Glass", tiles: [16, 16, 16] },
  { name: "Lamp", tiles: [17, 17, 17] },
  { name: "Concrete", tiles: [18, 18, 18] },
  { name: "Road", tiles: [19, 19, 19] },
  { name: "Chest", tiles: [8, 20, 8] },
  { name: "Lava", tiles: [15, 15, 15] },
  { name: "Arcade machine", tiles: [27, 22, 27] },
  { name: "First-aid station", tiles: [23, 23, 23] },
  { name: "Shop counter", tiles: [24, 24, 24] },
  { name: "Screen", tiles: [25, 25, 25] },
  { name: "Red block", tiles: [26, 26, 26] },
  { name: "Purple block", tiles: [27, 27, 27] },
  ...FURNITURE,
];
export const GRASS = 1, DIRT = 2, STONE = 3, SAND = 4, WOOD = 5, LEAVES = 6, PLANKS = 7, BRICK = 8, BEDROCK = 9,
  COAL_ORE = 10, IRON_ORE = 11, BUSH = 12, WATER = 13, SNOW = 14, GLASS = 15, LAMP = 16, CONCRETE = 17, ROAD = 18, CHEST = 19, LAVA = 20,
  ARCADE = 21, FIRST_AID = 22, COUNTER = 23, SCREEN = 24, RED = 25, PURPLE = 26;

// Furniture comes last, in the order of the list in furniture.js.
export const [FRIDGE, OVEN, SINK, LANTERN, CHANDELIER, DRAWERS, BED, PHONE, TABLE, CHAIR, SOFA, TV, COMPUTER, BOOKSHELF, TOILET, PLANT,
  SPIN_CHAIR, TEDDY, TOY_CAR, BALL, TOY_BLOCKS, POT, FLOWER, CACTUS, COOKING_POT, CLAY_POT, FLOOR_LAMP, RADIO, BATHTUB, RUG, CLOCK, WASHER,
  MICROWAVE, BIN, SALTINES, PUFFS, NACHOS, RIDGED, CORN, POTATO, PRETZELS, POPCORN, COOKIES,
  HEADPHONES, EARBUDS, SHOWER, WREATH, WINDOW, ROCKING_CHAIR, MIRROR, PAINTING, PIANO, GUITAR, MAILBOX, BACKPACK, CANDLE, CONSOLE, SKATEBOARD] = FURNITURE.map((_, i) => PURPLE + 1 + i);
