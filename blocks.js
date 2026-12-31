// Every kind of block, and the number that stands for it.

import { FURNITURE } from "./furniture.js";
import { PLANTS } from "./plants.js";
import { CIRCUITS, HEROES, EXTRAS } from "./gadgets.js";
import { SPACE } from "./space.js";
import { DOORS } from "./doors.js";
import { INSTRUMENTS } from "./instruments.js";
import { THINGS } from "./things.js";
import { GEMS, MINERALS } from "./gems.js";
import { FOODS } from "./foods.js";
import { SCHOOL } from "./school.js";
import { CURTAINS } from "./curtains.js";
import { BAGS } from "./bags.js";
import { SPORTS } from "./sports.js";
import { PRINTERS } from "./printers.js";
import { OFFICE } from "./office.js";
import { SAWS } from "./saws.js";
import { NUCLEAR } from "./nuclear.js";
import { COZY } from "./cozy.js";
import { CLOTHES } from "./clothes.js";
import { GROUNDS } from "./grounds.js";
import { BUILDING } from "./building.js";

// The newest lists. Add anything new at the very end of this one, or the numbers of the others would change.
export const MORE = [...SPACE, ...DOORS, ...INSTRUMENTS, ...THINGS, ...GEMS, ...FOODS, ...SCHOOL, ...CURTAINS, ...BAGS, ...SPORTS, ...PRINTERS, ...OFFICE, ...SAWS, ...NUCLEAR, ...COZY, ...CLOTHES, ...GROUNDS, ...BUILDING];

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
  // Saved worlds store these numbers.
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
  ...PLANTS,
  { name: "Birch wood", tiles: [6, 53, 6] },
  { name: "Pine needles", tiles: [54, 54, 54], clear: true },
  { name: "Cherry blossom", tiles: [55, 55, 55], clear: true },
  { name: "Red maple leaves", tiles: [56, 56, 56], clear: true },
  { name: "Golden aspen leaves", tiles: [57, 57, 57], clear: true },
  { name: "Red rock", tiles: [58, 58, 58] },
  { name: "Volcanic rock", tiles: [59, 59, 59] },
  { name: "Swamp mud", tiles: [60, 60, 60] },
  { name: "Fossil bone", tiles: [61, 61, 61] },
  ...CIRCUITS,
  ...HEROES,
  ...EXTRAS,
  ...MORE, // new things go at the end of this list. Numbers from 5000 are for stuffed.js.
];
export const GRASS = 1, DIRT = 2, STONE = 3, SAND = 4, WOOD = 5, LEAVES = 6, PLANKS = 7, BRICK = 8, BEDROCK = 9,
  COAL_ORE = 10, IRON_ORE = 11, BUSH = 12, WATER = 13, SNOW = 14, GLASS = 15, LAMP = 16, CONCRETE = 17, ROAD = 18, CHEST = 19, LAVA = 20,
  ARCADE = 21, FIRST_AID = 22, COUNTER = 23, SCREEN = 24, RED = 25, PURPLE = 26;

export const PLANTS_FROM = PURPLE + 1 + FURNITURE.length;
export const [BIRCH, PINE, CHERRY, MAPLE, ASPEN, RED_ROCK, BLACK_ROCK, MUD, BONE] = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => PLANTS_FROM + PLANTS.length + i);
export const [DUST, DUST_ON, LEVER, LEVER_ON, BUTTON, BUTTON_ON, PLATE, PLATE_ON, TORCH, TORCH_OFF, RED_LAMP, RED_LAMP_ON, CONDUCTOR, CONDUCTOR_ON,
  GATE, GATE_OPEN, BELL, BELL_ON, LAUNCHER, LAUNCHER_ON, BLINKER, BLINKER_ON, TNT, RED_BLOCK, TARGET, MINE] = CIRCUITS.map((_, i) => BONE + 1 + i);
export const HEROES_FROM = MINE + 1;
export const [TRAMPOLINE, SPOON, FORK, DISHWASHER, COFFEE, ISLAND] = EXTRAS.map((_, i) => HEROES_FROM + HEROES.length + i);
export const extra = name => TRAMPOLINE + EXTRAS.findIndex(b => b.name === name);
export const SPACE_FROM = TRAMPOLINE + EXTRAS.length; // where the lists in MORE begin
export const DOOR_TOP = SPACE_FROM + SPACE.length, INSTRUMENTS_FROM = DOOR_TOP + DOORS.length, THINGS_FROM = INSTRUMENTS_FROM + INSTRUMENTS.length, GEMS_FROM = THINGS_FROM + THINGS.length;
export const HELIPAD = THINGS_FROM + THINGS.findIndex(b => b.pad && !b.hidden);
export const FOODS_FROM = GEMS_FROM + GEMS.length, SCHOOL_FROM = FOODS_FROM + FOODS.length;
const COZY_FROM = SPACE_FROM + MORE.indexOf(COZY[0]);
export const cozyThing = name => COZY_FROM + COZY.findIndex(b => b.name === name);
export const named = name => { // the number of anything in the newest lists, or an ordinary block
  const i = MORE.findIndex(b => b.name === name && !b.hidden);
  return i < 0 ? BLOCKS.findIndex(b => b?.name === name) : SPACE_FROM + i;
};
export const schoolThing = name => SCHOOL_FROM + SCHOOL.findIndex(b => b.name === name);
// The ores in the rock: [block, how common, how high up]
export const ORES = MINERALS.map(([, , , common, top], i) => [GEMS_FROM + i * 3, common, top]).filter(([, common]) => common);
export const BEDS = [...BLOCKS.keys()].filter(b => BLOCKS[b]?.bed); // the first kind of bed, BED, is in furniture.js
export const EGG = PLANTS_FROM + PLANTS.findIndex(p => p.name === "Dinosaur egg");

// Furniture comes next, in the order of the list in furniture.js.
export const [FRIDGE, OVEN, SINK, LANTERN, CHANDELIER, DRAWERS, BED, PHONE, TABLE, CHAIR, SOFA, TV, COMPUTER, BOOKSHELF, TOILET, PLANT,
  SPIN_CHAIR, TEDDY, TOY_CAR, BALL, TOY_BLOCKS, POT, FLOWER, CACTUS, COOKING_POT, CLAY_POT, FLOOR_LAMP, RADIO, BATHTUB, RUG, CLOCK, WASHER,
  MICROWAVE, BIN, SALTINES, PUFFS, NACHOS, RIDGED, CORN, POTATO, PRETZELS, POPCORN, COOKIES,
  HEADPHONES, EARBUDS, SHOWER, WREATH, WINDOW, ROCKING_CHAIR, MIRROR, PAINTING, PIANO, GUITAR, MAILBOX, BACKPACK, CANDLE, CONSOLE, SKATEBOARD] = FURNITURE.map((_, i) => PURPLE + 1 + i);
