// Redstone things, superhero figurines, trampolines, kitchen things and candy. Shapes work like the ones in furniture.js:
// [left, bottom, front, right, top, back, tile, colour, glows], in sixteenths of a block.
// Saved worlds store the numbers of these blocks, so keep the order. `hidden` ones are the same thing switched on or off,
// `off` counts back to the block you get when you pick one up. `cost` is the Survival recipe.

import { shift } from "./shapes.js";

const PLAIN = 14; // a white tile, ready to be painted
const at = (x0, y0, z0, x1, y1, z1, color, glows = false) => [x0, y0, z0, x1, y1, z1, PLAIN, color, glows];
const STONE = 0x9a9ea4, WOOD = 0x9a6a3a, IRON = 0xc8ccd2, DARK = 0x33363c, OFF = 0x6a1410, ON = 0xff3a22;

// Redstone dust joins up with whatever is next to it, so its shape is made by dustShape instead.
export function dustShape(on, [left, right, front, back], up = []) {
  const color = on ? ON : OFF, boxes = [at(6, 0, 6, 10, 1, 10, color, on)];
  if (left) boxes.push(at(0, 0, 7, 6, 0.8, 9, color, on));
  if (right) boxes.push(at(10, 0, 7, 16, 0.8, 9, color, on));
  if (front) boxes.push(at(7, 0, 0, 9, 0.8, 6, color, on));
  if (back) boxes.push(at(7, 0, 10, 9, 0.8, 16, color, on));
  // Where it climbs a step, a strip runs up the side.
  if (up[0]) boxes.push(at(0, 0, 7, 0.8, 16, 9, color, on));
  if (up[1]) boxes.push(at(15.2, 0, 7, 16, 16, 9, color, on));
  if (up[2]) boxes.push(at(7, 0, 0, 9, 16, 0.8, color, on));
  if (up[3]) boxes.push(at(7, 0, 15.2, 9, 16, 16, color, on));
  return boxes;
}
const lever = on => [at(4, 0, 3, 12, 3, 13, STONE), ...(on ? [at(7, 3, 9, 9, 6, 11, WOOD), at(7, 6, 11, 9, 9, 13, WOOD), at(6.5, 9, 12.5, 9.5, 12, 15.5, ON, true)] : [at(7, 3, 5, 9, 6, 7, WOOD), at(7, 6, 3, 9, 9, 5, WOOD), at(6.5, 9, 0.5, 9.5, 12, 3.5, OFF)])];
const button = on => [at(3, 0, 3, 13, 3, 13, STONE), at(5, 3, 5, 11, on ? 3.6 : 6, 11, on ? ON : 0xc02a20, on)];
const plate = on => [at(1, 0, 1, 15, on ? 0.6 : 1.6, 15, on ? 0xd0a060 : 0xc0b8a8)];
const torch = on => [at(7, 0, 7, 9, 9, 9, WOOD), at(6.5, 9, 6.5, 9.5, 12, 9.5, on ? ON : OFF, on)];
const gate = open => (open ? [at(0, 0, 6, 1.5, 16, 10, DARK), at(14.5, 0, 6, 16, 16, 10, DARK)] : [at(0, 0, 6, 16, 2, 10, DARK), at(0, 14, 6, 16, 16, 10, DARK), ...[0, 3.5, 7, 10.5, 14].map(x => at(x, 2, 7, x + 2, 14, 9, IRON))]);
const bell = on => [at(1, 0, 6, 3, 16, 10, WOOD), at(13, 0, 6, 15, 16, 10, WOOD), at(1, 14, 6, 15, 16, 10, WOOD), at(5, 5, 5, 11, 12, 11, on ? 0xffe070 : 0xd8a430, on), at(4, 3, 4, 12, 5, 12, on ? 0xffe070 : 0xd8a430, on), at(7, 1, 7, 9, 3, 9, DARK), at(7, 12, 7, 9, 14, 9, DARK)];
const launcher = on => [at(1, 0, 1, 15, 4, 15, DARK), at(4, 4, 4, 12, 13, 12, 0x3f6fc0), at(4, 9, 3.8, 12, 11, 12.2, 0xf4f0e4), at(5, 13, 5, 11, 14, 11, on ? 0xffd040 : DARK, on)];
const blinker = on => [at(2, 0, 2, 14, 3, 14, STONE), at(5, 3, 5, 11, 8, 11, on ? ON : OFF, on), at(3, 3, 3, 4, 6, 4, IRON), at(12, 3, 12, 13, 6, 13, IRON)];

const R = "redstone";
export const CIRCUITS = [
  { name: "Redstone", use: "Carries power along the ground", thin: true, cost: { iron: 1, coal: 1 }, makes: 6, shape: dustShape(true, [1, 1, 1, 1]) },
  { name: "Redstone", thin: true, hidden: true, off: 1, shape: dustShape(true, [1, 1, 1, 1]) },
  { name: "Lever", use: "Press T to switch it on or off", thin: true, cost: { 7: 1, 3: 1 }, shape: lever(false) },
  { name: "Lever", thin: true, hidden: true, off: 1, shape: lever(true) },
  { name: "Button", use: "Press T for a short burst of power", thin: true, cost: { 3: 1 }, shape: button(false) },
  { name: "Button", thin: true, hidden: true, off: 1, shape: button(true) },
  { name: "Pressure plate", use: "Switches on when something stands on it", thin: true, cost: { 3: 2 }, shape: plate(false) },
  { name: "Pressure plate", thin: true, hidden: true, off: 1, shape: plate(true) },
  { name: "Redstone torch", use: "On, until the block under it gets power", thin: true, cost: { 7: 1, [R]: 1 }, shape: torch(true) },
  { name: "Redstone torch", thin: true, hidden: true, off: 1, shape: torch(false) },
  { name: "Redstone lamp", use: "Lights up with power", cost: { [15]: 1, [R]: 2 }, tiles: [67, 67, 67] },
  { name: "Redstone lamp", hidden: true, off: 1, tiles: [68, 68, 68] },
  { name: "Redstone conductor", use: "A solid block that carries power, also up walls", cost: { iron: 1, [R]: 1 }, makes: 4, tiles: [65, 65, 65] },
  { name: "Redstone conductor", hidden: true, off: 1, tiles: [66, 66, 66] },
  { name: "Redstone gate", use: "Opens with power. Stack two for a doorway", cost: { iron: 2, [R]: 1 }, shape: gate(false) },
  { name: "Redstone gate", thin: true, hidden: true, off: 1, shape: gate(true) },
  { name: "Alarm bell", use: "Rings when it gets power", cost: { iron: 2, [R]: 1 }, shape: bell(false) },
  { name: "Alarm bell", hidden: true, off: 1, shape: bell(true) },
  { name: "Firework launcher", use: "Shoots a firework when it gets power", cost: { iron: 1, coal: 2, [R]: 1 }, shape: launcher(false) },
  { name: "Firework launcher", hidden: true, off: 1, shape: launcher(true) },
  { name: "Redstone blinker", use: "Switches itself on and off, again and again", thin: true, cost: { iron: 1, [R]: 2 }, shape: blinker(false) },
  { name: "Redstone blinker", thin: true, hidden: true, off: 1, shape: blinker(true) },
  { name: "TNT", use: "Blows up with power, or press T to light it", cost: { 4: 4, coal: 4 }, tiles: [63, 62, 63] },
  { name: "Redstone block", use: "Always gives power", cost: { [R]: 6 }, tiles: [64, 64, 64] },
  { name: "Practice target", use: "Try your weapons on it", cost: { 7: 3 },
    shape: [at(7, 0, 9, 9, 3, 11, WOOD), at(1, 2, 7, 15, 16, 9, 0xf4f0e4), at(2.5, 3.5, 6.6, 13.5, 14.5, 7, 0xd83a30), at(4.5, 5.5, 6.2, 11.5, 12.5, 6.6, 0xf4f0e4), at(6.5, 7.5, 5.8, 9.5, 10.5, 6.2, 0xd83a30)] },
  { name: "Land mine", use: "Explodes when an enemy steps on it", thin: true, cost: { iron: 1, coal: 2 }, shape: [at(4, 0, 4, 12, 2, 12, 0x4a5a3a), at(6.5, 2, 6.5, 9.5, 3, 9.5, ON, true)] },
];

// ---------- Superhero figurines ----------
// All of these heroes were made up for jcraft. `says` is what they say when you press T.
const figure = ({ suit, trim, skin = 0xe0b088, boots = trim, cape, hair, mask, wide = 0, small = 0, more = [] }) => {
  const w = wide, k = small ? 0.72 : 1;
  const boxes = [at(2, 0, 3, 14, 1.4, 13, 0x2a2c34), at(3, 1.4, 2.8, 13, 1.5, 3.2, trim),
    at(5 - w / 2, 1.4, 6.5, 7.6, 7, 9.5, suit), at(8.4, 1.4, 6.5, 11 + w / 2, 7, 9.5, suit), at(4.8 - w / 2, 1.4, 5.8, 7.6, 3.4, 9.7, boots), at(8.4, 1.4, 5.8, 11.2 + w / 2, 3.4, 9.7, boots),
    at(4.8 - w, 7, 6, 11.2 + w, 13.4, 10, suit), at(4.7 - w, 7, 5.9, 11.3 + w, 8, 10.1, trim), at(6.6, 9.4, 5.7, 9.4, 12, 6, trim),
    at(2.6 - w, 8, 6.7, 4.7 - w, 13.2, 9.3, suit), at(11.3 + w, 8, 6.7, 13.4 + w, 13.2, 9.3, suit), at(2.5 - w, 7, 6.6, 4.8 - w, 9, 9.4, trim), at(11.2 + w, 7, 6.6, 13.5 + w, 9, 9.4, trim),
    at(5.8, 13.4, 5.8, 10.2, 17.4, 10.2, skin)];
  if (mask) boxes.push(at(5.6, 15, 5.6, 10.4, 16.6, 10.4, mask));
  if (hair) boxes.push(at(5.5, 16.8, 5.5, 10.5, 18.4, 10.5, hair), at(5.5, 14.4, 9.4, 10.5, 17, 10.6, hair));
  boxes.push(at(6.6, 15.5, 5.4, 7.5, 16.2, 5.8, mask ? 0xffffff : 0x18181c), at(8.5, 15.5, 5.4, 9.4, 16.2, 5.8, mask ? 0xffffff : 0x18181c));
  if (cape) boxes.push(at(4.2 - w, 2.6, 10.1, 11.8 + w, 13.6, 10.9, cape));
  return [...boxes, ...more].map(b => (small ? [...b.slice(0, 6).map((v, i) => (i % 3 === 1 ? v * k : 8 + (v - 8) * k)), ...b.slice(6)] : b));
};
const GOLD = 0xf2c23a;
const hero = (name, says, looks) => ({ name: `Figurine: ${name}`, hero: name, says, use: "Superhero figurine. Press T to hear them", thin: true, mini: true, cost: { iron: 1, 7: 2 }, shape: shift(figure(looks), 0, 0, 0, 0.45), look: figure(looks) }); // little, but big in the inventory
export const HEROES = [
  hero("Captain Comet", "Faster than a falling star!", { suit: 0x1f3f8f, trim: 0xff8a2a, cape: 0xff8a2a, hair: 0x5a3a20, mask: 0xff8a2a, more: [at(7.3, 18, 6, 8.7, 20, 7.4, GOLD, true)] }),
  hero("Thunder Queen", "Did somebody order a storm?", { suit: 0x5a2a8a, trim: GOLD, cape: 0x2a1650, skin: 0x7a4a30, hair: 0xf4f0ff, more: [at(13, 8, 5, 14, 17, 6, GOLD, true), at(14, 15, 5, 15.4, 16.4, 6, GOLD, true), at(5.6, 18.2, 5.6, 10.4, 19.4, 6.4, GOLD)] }),
  hero("Robo Knight", "Shields up. Kindness on.", { suit: 0xaab4be, trim: 0x20b8c8, skin: 0xc8d0d8, mask: 0x2a3038, wide: 0.8, more: [at(6.4, 15.4, 5.2, 9.6, 16.2, 5.7, 0x40f0ff, true), at(7, 10, 5.4, 9, 11.6, 5.8, 0x40f0ff, true), at(1, 5, 4.6, 6, 12, 5.4, 0x20b8c8)] }),
  hero("Gecko Girl", "No wall is too tall!", { suit: 0x3aa84a, trim: 0xf0e860, hair: 0x2a1a14, mask: 0x1f6a34, more: [at(7, 5, 10, 9, 7, 13, 0x3aa84a), at(7.3, 3, 12.5, 8.7, 5.6, 15, 0x3aa84a)] }),
  hero("Big Boulder", "Rock beats everything.", { suit: 0x7a7670, trim: 0x5a5650, skin: 0x8a867e, wide: 1.8, more: [at(2, 12.4, 5.6, 5.4, 15, 10.4, 0x8a867e), at(10.6, 12.4, 5.6, 14, 15, 10.4, 0x8a867e), at(6, 17.4, 6.4, 9, 18.6, 9.6, 0x5a5650)] }),
  hero("Frost Fox", "Chill out!", { suit: 0xd8f0fa, trim: 0x4aa8e0, skin: 0xf4faff, mask: 0x4aa8e0, more: [at(5.8, 17.4, 7, 7.2, 19.8, 8.4, 0xd8f0fa), at(8.8, 17.4, 7, 10.2, 19.8, 8.4, 0xd8f0fa), at(6.6, 5, 10, 9.4, 11, 13, 0xd8f0fa), at(6.6, 11, 10.6, 9.4, 13, 13.6, 0x4aa8e0)] }),
  hero("Blaze Racer", "Catch me if you can!", { suit: 0xd8321e, trim: 0xffb020, mask: 0x2a2a30, more: [at(5.6, 17.2, 5.6, 10.4, 18.6, 10.4, 0xd8321e), at(7.2, 18.4, 5.4, 8.8, 19.6, 10.8, 0xffb020, true), at(3.5, 1.4, 10, 5, 4, 12, 0xffb020, true), at(11, 1.4, 10, 12.5, 4, 12, 0xffb020, true)] }),
  hero("Shadow Ninja", "...", { suit: 0x1c1c26, trim: 0xc02a4a, mask: 0xe0b088, skin: 0x1c1c26, more: [at(10.4, 15, 10.4, 11.4, 16.6, 14, 0xc02a4a), at(3, 13, 10, 4.2, 20, 11, 0xc8ccd2), at(2.6, 12, 9.8, 4.6, 13, 11.2, GOLD)] }),
  hero("Leaf Ranger", "The forest has my back.", { suit: 0x5a7a3a, trim: 0x8a5a2a, cape: 0x3a6a2a, skin: 0xb07848, more: [at(5.4, 16.6, 5.4, 10.6, 19, 10.8, 0x3a6a2a), at(1, 5, 5.4, 1.8, 17, 6.2, 0x8a5a2a), at(1.8, 5, 5.4, 3, 6, 6.2, 0x8a5a2a), at(1.8, 16, 5.4, 3, 17, 6.2, 0x8a5a2a)] }),
  hero("Tiny Titan", "Small hero. Giant heart!", { suit: 0xf05a9a, trim: 0x6ae0f0, cape: 0x6ae0f0, hair: 0xf0b040, small: 1 }),
  hero("Star Pup", "Woof! (That means justice.)", { suit: 0xc89058, trim: 0x3060d0, skin: 0xd8a068, cape: 0x3060d0, small: 1, more: [at(7, 14, 4.2, 9, 15.4, 6, 0xf0d8b0), at(7.4, 15, 4, 8.6, 15.8, 4.6, 0x18181c), at(4.8, 14.4, 7, 5.8, 18, 9, 0x7a4a28), at(10.2, 14.4, 7, 11.2, 18, 9, 0x7a4a28)] }),
  hero("Golden Griffin", "Wings out, worries gone!", { suit: 0xf4efe0, trim: GOLD, mask: GOLD, hair: 0x8a4a20, more: [at(0, 9, 10.2, 5, 17, 11, GOLD), at(11, 9, 10.2, 16, 17, 11, GOLD), at(1.4, 6.6, 10.2, 5, 9, 11, 0xd89a20), at(11, 6.6, 10.2, 14.6, 9, 11, 0xd89a20)] }),
  hero("Wave Rider", "Surf's up, villains down!", { suit: 0x1a8a9a, trim: 0xf0f8f8, skin: 0x8a5a3a, hair: 0x18181c, more: [at(13, 1.4, 5.6, 13.9, 17, 6.4, GOLD), at(11.8, 17, 5.6, 15.2, 18, 6.4, GOLD), at(11.8, 18, 5.6, 12.6, 20, 6.4, GOLD), at(13, 18, 5.6, 13.9, 20.6, 6.4, GOLD), at(14.4, 18, 5.6, 15.2, 20, 6.4, GOLD)] }),
  hero("Moon Moth", "The night is my lamp.", { suit: 0x3a3f6a, trim: 0xd8d8f8, mask: 0xd8d8f8, more: [at(-1, 9, 10.2, 5, 18, 10.8, 0xb8b8e8), at(11, 9, 10.2, 17, 18, 10.8, 0xb8b8e8), at(1, 4, 10.2, 5.4, 9, 10.8, 0x8a8ac8), at(10.6, 4, 10.2, 15, 9, 10.8, 0x8a8ac8), at(6.2, 17.4, 7, 6.8, 20.4, 7.6, 0xd8d8f8), at(9.2, 17.4, 7, 9.8, 20.4, 7.6, 0xd8d8f8)] }),
  hero("Professor Tick-Tock", "Your time is up! Mwahaha!", { suit: 0x4a3a2a, trim: 0xb8842a, hair: 0xf0f0f0, mask: 0x6a2a7a, cape: 0x6a2a7a, more: [at(5.4, 18, 5.4, 10.6, 21.4, 10.6, 0x2a2420), at(4, 17.6, 4, 12, 18.2, 12, 0x2a2420), at(6.4, 9.2, 5.4, 9.6, 12.2, 5.8, 0xf4f0e0), at(7.8, 10.6, 5.2, 8.2, 12, 5.5, 0x18181c)] }),
  hero("Baron Bolt", "All your batteries are MINE!", { suit: 0x23262e, trim: 0x9cf02a, skin: 0x9ab8a0, mask: 0x23262e, cape: 0x9cf02a, wide: 0.6, more: [at(4.6, 14.6, 7.2, 5.8, 15.8, 8.6, 0xc8ccd2), at(10.2, 14.6, 7.2, 11.4, 15.8, 8.6, 0xc8ccd2), at(7.2, 17.4, 7, 8.8, 20, 8.4, 0x9cf02a, true)] }),
];

const candy = (name, food, shape) => ({ name, food, thin: true, use: "Candy", shape });
// Buckets aren't blocks: you hold them. parts: [width, height, depth, colour, x, y, z], in blocks, like the weapons.
const pail = inside => [[0.3, 0.05, 0.3, 0x8a9096, 0, 0.02, 0], [0.34, 0.26, 0.04, 0xb8bec6, 0, 0.17, 0.15], [0.34, 0.26, 0.04, 0xc8ccd2, 0, 0.17, -0.15], [0.04, 0.26, 0.3, 0xb0b6be, 0.15, 0.17, 0], [0.04, 0.26, 0.3, 0xb0b6be, -0.15, 0.17, 0],
  [0.03, 0.2, 0.03, 0x6a7076, 0.16, 0.38, 0], [0.03, 0.2, 0.03, 0x6a7076, -0.16, 0.38, 0], [0.35, 0.03, 0.03, 0x6a7076, 0, 0.48, 0], ...(inside ? [[0.27, 0.03, 0.27, inside, 0, 0.27, 0], [0.24, 0.05, 0.05, inside, 0, 0.32, -0.15]] : [])];
export const BUCKETS = {
  bucket: { name: "Empty bucket", parts: pail(null) },
  waterbucket: { name: "Water bucket", parts: pail(0x3a80e8), pours: 13 }, // the block numbers of water and lava
  lavabucket: { name: "Lava bucket", parts: pail(0xff7a20), pours: 20 },
};

const WHITE = 0xf8f6f0, SOFT = 0xf0c0d4;
// A bed in any colour. The pillow is at the back.
const bed = (frame, cover, fold, more = []) => [at(0, 0, 0, 16, 4, 16, frame), at(0.4, 4, 0.4, 15.6, 8, 15.6, WHITE), at(0, 4.5, 0, 16, 9, 10, cover), at(0, 4.6, 10, 16, 9.3, 12, fold), at(2, 8, 12, 14, 10.4, 15.4, WHITE), at(0, 4, 15.2, 16, 13, 16, frame), ...more];
const sleeps = (name, use, cost, shape) => ({ name, use: use || "Press T to sleep until morning", cost, shape, bed: true });
const pillow = (color, trim) => [at(2, 0, 4, 14, 4, 12, color), at(3, 0.5, 3.4, 13, 3.4, 12.6, color), at(3.4, 4, 5.2, 12.6, 5, 10.8, color), at(1.2, 1, 3.4, 2.6, 2.6, 4.8, trim), at(13.4, 1, 3.4, 14.8, 2.6, 4.8, trim), at(1.2, 1, 11.2, 2.6, 2.6, 12.6, trim), at(13.4, 1, 11.2, 14.8, 2.6, 12.6, trim)];
const folded = (a, b) => [at(2, 0, 3, 14, 2, 13, a), at(2.2, 2, 3.2, 13.8, 4, 13, b), at(2, 4, 3, 14, 6, 13, a), at(6.5, 0, 2.8, 9.5, 6.1, 13.1, b)];
const nightlight = (name, shape) => ({ name: `${name} nightlight`, use: "Glows softly in the dark", thin: true, cost: { coal: 1, [15]: 1 }, shape: [at(5, 0, 5, 11, 1.4, 11, WHITE), ...shape] });
const posts = (color, top, wide = 1.4) => [[0, 0], [16 - wide, 0], [0, 16 - wide], [16 - wide, 16 - wide]].map(([x, z]) => at(x, 0, z, x + wide, top, z + wide, color));
const BEDROOM = [
  sleeps("Blue bed", "", { 7: 3, 6: 6 }, bed(WOOD, 0x3a6fd0, 0xa8c8f4)),
  sleeps("Pink bed", "", { 7: 3, 6: 6 }, bed(0xf4f0ea, 0xf08ab8, 0xfad4e4)),
  sleeps("Green bed", "", { 7: 3, 6: 6 }, bed(0x6a4a2c, 0x3f9a58, 0xb8e4c0)),
  sleeps("Purple bed", "", { 7: 3, 6: 6 }, bed(0x33363c, 0x7a48c8, 0xd0b8f4)),
  sleeps("Rainbow bed", "", { 7: 3, 6: 8 }, bed(0xf4f0ea, 0xe84848, 0xfafafa, [0xf09030, 0xf8d030, 0x48b858, 0x3a80e0, 0x8a50d0].map((c, i) => at(-0.05, 4.6, 1.7 + i * 1.7, 16.05, 9.1, 3.4 + i * 1.7, c)))),
  sleeps("Canopy bed", "Fit for royalty. Press T to sleep", { 7: 6, 6: 10 }, bed(0xe8c860, 0xc05ab0, 0xf4d0ec, [...posts(0xe8c860, 27), at(0, 27, 0, 16, 28.4, 16, SOFT), at(0, 24, 0, 16, 27, 0.5, SOFT), at(0, 13, 1.4, 0.5, 27, 5, SOFT), at(15.5, 13, 1.4, 16, 27, 5, SOFT), at(0, 13, 11, 0.5, 27, 14.6, SOFT), at(15.5, 13, 11, 16, 27, 14.6, SOFT)])),
  sleeps("Bunk bed", "Two beds in one. Press T to sleep", { 7: 6, 6: 12 }, [...posts(WOOD, 28), ...[[2, 0xd84040], [17, 0x3a6fd0]].flatMap(([y, c]) => [at(0, y, 0, 16, y + 2, 16, WOOD), at(0.6, y + 2, 0.6, 15.4, y + 5, 15.4, WHITE), at(0.5, y + 2.4, 0.5, 15.5, y + 5.6, 11, c), at(3, y + 5, 12, 13, y + 6.8, 15, WHITE)]), at(5, 23.6, 0, 16, 25, 1, WOOD), ...[5, 9, 13].map(y => at(1.4, y, -0.4, 5, y + 1, 0.6, WOOD)), at(4.4, 2, -0.4, 5.4, 26, 0.6, WOOD)]),
  sleeps("Race car bed", "Vroom, zzz... Press T to sleep", { 7: 3, 6: 6, iron: 1 }, [at(1, 2, 0, 15, 7, 16, 0xd82828), at(0.8, 4, 3, 15.2, 5.4, 13, 0xf8d030), at(2, 7, 1.5, 14, 8.6, 11, 0x2c4fa8), at(2, 7, 11, 14, 8, 15, WHITE), at(3, 8, 11.6, 13, 10, 14.6, WHITE), at(1, 7, 14.8, 15, 14, 16, 0xd82828), ...[[0, 1], [14, 1], [0, 11], [14, 11]].map(([x, z]) => at(x, 0, z, x + 2, 5, z + 4, 0x1c1e26)), at(2.5, 4, -0.4, 5, 6, 0, 0xfff0a0, true), at(11, 4, -0.4, 13.5, 6, 0, 0xfff0a0, true)]),
  sleeps("Sleeping bag", "For camping. Press T to sleep", { 6: 6 }, [at(2, 0, 0, 14, 3, 16, 0x2f8f7a), at(3, 3, 0.6, 13, 4, 10.6, 0x38a88f), at(7.6, 3.6, 1, 8.4, 4.2, 10.6, 0xf8d030), at(3, 3, 11.4, 13, 5, 15.4, 0xf0e8d0)]),
  { name: "Crib", use: "Press T to rock it", cost: { 7: 5, 6: 2 }, shape: [...posts(WHITE, 15), at(0, 13, 0, 16, 14.4, 1, WHITE), at(0, 13, 15, 16, 14.4, 16, WHITE), at(0, 13, 0, 1, 14.4, 16, WHITE), at(15, 13, 0, 16, 14.4, 16, WHITE), at(0.6, 3, 0.6, 15.4, 4.4, 15.4, WHITE), at(1, 4.4, 1, 15, 6, 15, 0xfdf4d8), at(1, 6, 1, 15, 6.8, 9.5, 0x9ad0f0), at(4, 6, 11, 12, 7.4, 14.4, WHITE),
    ...[3, 5.6, 8.2, 10.8].map(x => [at(x, 4, 0.2, x + 1, 13, 0.8, WHITE), at(x, 4, 15.2, x + 1, 13, 15.8, WHITE), at(0.2, 4, x + 0.6, 0.8, 13, x + 1.6, WHITE), at(15.2, 4, x + 0.6, 15.8, 13, x + 1.6, WHITE)]).flat()] },
  { name: "Baby mobile", use: "Hang it above a crib", thin: true, cost: { 7: 1, 6: 2 }, shape: [at(7.7, 10, 7.7, 8.3, 16, 8.3, WHITE), at(2, 9.4, 7.5, 14, 10.2, 8.5, WOOD), at(7.5, 9.4, 2, 8.5, 10.2, 14, WOOD), ...[[2.2, 8, 0xf8d030], [13.8, 8, 0x5aa8f0], [8, 2.2, 0xf08ab8], [8, 13.8, 0x68c878]].flatMap(([x, z, c], i) => [at(x - 0.15, 6 - i % 2, z - 0.15, x + 0.15, 9.4, z + 0.15, WHITE), at(x - 1.4, 3 - i % 2, z - 0.8, x + 1.4, 6 - i % 2, z + 0.8, c), at(x - 0.7, 2.4 - i % 2, z - 0.7, x + 0.7, 6.6 - i % 2, z + 0.7, c)])] },
  { name: "High chair", use: "For a baby", cost: { 7: 4 }, shape: [...[[2, 2], [12.6, 2], [2, 12.6], [12.6, 12.6]].map(([x, z]) => at(x, 0, z, x + 1.4, 9, z + 1.4, WOOD)), at(2, 9, 3, 14, 10.4, 14, WOOD), at(2.6, 10.4, 12.4, 13.4, 19, 14, 0x9ad0f0), at(1, 13, 0.6, 15, 14, 6, WHITE), at(1.4, 10, 5, 2.4, 13, 13, WOOD), at(13.6, 10, 5, 14.6, 13, 13, WOOD), at(5, 14, 2, 9, 15, 5, 0xf08ab8)] },
  { name: "Rattle", use: "A baby toy", thin: true, cost: { 7: 1 }, shape: [at(7.2, 0.6, 7, 8.8, 2, 14, WHITE), at(6, 0, 3, 10, 3.6, 7, 0xf08ab8), at(5.6, 1.2, 4.4, 10.4, 2.4, 5.6, 0xf8d030), at(6.4, 0.4, 13.4, 9.6, 2.4, 14.6, 0x5aa8f0)] },
  { name: "White pillow", use: "Fluffy", thin: true, cost: { 6: 3 }, shape: pillow(WHITE, 0xd8d4ca) },
  { name: "Blue pillow", use: "Fluffy", thin: true, cost: { 6: 3 }, shape: pillow(0x4a80d8, 0xf8d030) },
  { name: "Pink pillow", use: "Fluffy", thin: true, cost: { 6: 3 }, shape: pillow(0xf08ab8, WHITE) },
  { name: "Pillow pile", use: "Walk right into it", thin: true, cost: { 6: 8 }, shape: [at(0, 0, 2, 9, 4, 9, 0x4a80d8), at(7.5, 0, 6, 16, 4, 14, 0xf08ab8), at(1, 0, 9.4, 8, 4, 16, 0xf8d030), at(3, 4, 4, 12, 8, 11, WHITE), at(5, 8, 5, 11.6, 11.4, 10, 0x8a50d0)] },
  { name: "Folded blanket", use: "Soft and warm", thin: true, cost: { 6: 4 }, shape: folded(0x3f8fa8, 0xf4ead0) },
  { name: "Red blanket", use: "Spread out on the floor", thin: true, cost: { 6: 4 }, shape: [at(0, 0, 0, 16, 0.9, 16, 0xc83838), ...[3, 7.4, 11.8].flatMap(x => [at(x, 0.9, 0, x + 1.2, 1, 16, 0xf4ead0), at(0, 0.9, x, 16, 1.05, x + 1.2, 0x2c2f3a)])] },
  { name: "Patchwork quilt", use: "Spread out on the floor", thin: true, cost: { 6: 5 }, shape: [0, 4, 8, 12].flatMap((x, i) => [0, 4, 8, 12].map((z, j) => at(x, 0, z, x + 4, 1, z + 4, [0xf08ab8, 0x5aa8f0, 0xf8d030, 0x68c878, 0xb088e8, 0xf4ead0][(i * 2 + j * 3) % 6]))) },
  nightlight("Moon", [at(6, 1.4, 7, 10, 3, 9, 0xfff0a8, true), at(8.5, 3, 7, 11.5, 5, 9, 0xfff0a8, true), at(10, 5, 7, 12.5, 10, 9, 0xfff0a8, true), at(8.5, 10, 7, 11.5, 12, 9, 0xfff0a8, true), at(6, 12, 7, 10, 13.6, 9, 0xfff0a8, true)]),
  nightlight("Star", [at(6, 4, 7, 10, 10, 9, 0xffe060, true), at(2.6, 7, 7, 13.4, 9.4, 9, 0xffe060, true), at(7, 9, 7, 9, 13, 9, 0xffe060, true), at(4, 1.4, 7, 7, 5, 9, 0xffe060, true), at(9, 1.4, 7, 12, 5, 9, 0xffe060, true)]),
  nightlight("Mushroom", [at(6.4, 1.4, 6.4, 9.6, 6, 9.6, 0xfff4dc, true), at(3, 6, 3, 13, 9, 13, 0xff6a5a, true), at(4.4, 9, 4.4, 11.6, 11, 11.6, 0xff6a5a, true), ...[[4, 2.8], [9.6, 2.8], [7, 12.4]].map(([x, z]) => at(x, 7, z, x + 2, 8.6, z + 0.8, 0xffffff, true)), at(6.6, 11, 6.6, 9.4, 11.3, 9.4, 0xffffff, true)]),
  nightlight("Bunny", [at(5, 1.4, 5.4, 11, 6, 11, 0xffe4f0, true), at(5.4, 6, 5, 10.6, 10, 9.6, 0xffe4f0, true), at(5.8, 10, 6.8, 7.2, 14.4, 8, 0xffe4f0, true), at(8.8, 10, 6.8, 10.2, 14.4, 8, 0xffe4f0, true), at(6.2, 8, 4.8, 7, 9, 5, DARK), at(9, 8, 4.8, 9.8, 9, 5, DARK), at(7.6, 7, 4.7, 8.4, 7.6, 5, 0xf06a9a)]),
  { name: "Nightstand", use: "Goes beside a bed", cost: { 7: 3 }, shape: [at(1, 2, 2, 15, 15, 16, WOOD), at(0, 15, 1, 16, 16, 16, 0xb8834c), ...[4, 9.6].flatMap(y => [at(2, y, 1.6, 14, y + 4.4, 2, 0xb8834c), at(7.2, y + 1.8, 1.1, 8.8, y + 2.8, 1.6, GOLD)]), ...[[1, 2], [13, 2], [1, 14], [13, 14]].map(([x, z]) => at(x, 0, z, x + 2, 2, z + 2, DARK))] },
  { name: "Wardrobe", use: "For clothes, and hide and seek", cost: { 7: 8 }, shape: [at(0.4, 0, 2, 15.6, 30, 16, WOOD), at(0, 30, 1.4, 16, 31.6, 16, 0xb8834c), at(1, 2, 1.5, 7.8, 29, 2, 0xb8834c), at(8.2, 2, 1.5, 15, 29, 2, 0xb8834c), at(6.6, 14, 1, 7.4, 17, 1.5, GOLD), at(8.6, 14, 1, 9.4, 17, 1.5, GOLD)] },
  { name: "Alarm clock", use: "Press T to see the time", thin: true, cost: { iron: 1 }, shape: [at(4, 1, 6, 12, 9, 10, 0xd83a3a), at(5, 2, 5.6, 11, 8, 6, WHITE), at(7.7, 5, 5.3, 8.3, 7.4, 5.6, DARK), at(8, 4.8, 5.3, 10, 5.4, 5.6, DARK), at(4, 9, 7, 7, 11, 9, GOLD), at(9, 9, 7, 12, 11, 9, GOLD), at(7.5, 9, 7.6, 8.5, 12, 8.4, DARK), at(4.6, 0, 7, 6, 1, 9, DARK), at(10, 0, 7, 11.4, 1, 9, DARK)] },
  { name: "Music box", use: "Press T for a lullaby", thin: true, cost: { 7: 2, iron: 1 }, shape: [at(3, 0, 4, 13, 5, 12, 0x8a4a9a), at(2.6, 5, 3.6, 13.4, 5.8, 12.4, GOLD), at(3, 5.8, 11, 13, 13, 12, 0x8a4a9a), at(4, 6.6, 10.8, 12, 12, 11, 0xd8eef8), at(7.2, 5.8, 6.6, 8.8, 8.6, 8.2, SOFT), at(6, 8, 6, 10, 8.8, 8.8, 0xfad4e4), at(7.3, 8.8, 6.8, 8.7, 11.4, 8.2, SOFT), at(13, 2, 7.4, 14.6, 3, 8.4, GOLD)] },
  { name: "Rocking horse", use: "Press T to ride", cost: { 7: 4 }, shape: [at(4, 0, 0, 5.4, 1.4, 16, 0xc83838), at(10.6, 0, 0, 12, 1.4, 16, 0xc83838), ...[[4.2, 3], [10.4, 3], [4.2, 11], [10.4, 11]].map(([x, z]) => at(x, 1.4, z, x + 1.4, 6, z + 1.6, WOOD)), at(4.6, 6, 2.6, 11.4, 10.6, 13, WOOD), at(5, 10.6, 6, 11, 11.6, 11, 0x3a6fd0), at(6, 9, 0.6, 10, 15, 4, WOOD), at(6.2, 12.4, -2, 9.8, 15.4, 1, WOOD), at(7.2, 10, 3.6, 8.8, 16.4, 5, 0xf4ead0), at(7.2, 5, 13, 8.8, 10, 14.4, 0xf4ead0), at(5.9, 13.6, 0, 6.2, 14.4, 0.8, DARK), at(9.8, 13.6, 0, 10.1, 14.4, 0.8, DARK)] },
  { name: "Dollhouse", use: "A toy", cost: { 7: 5 }, shape: [at(1, 0, 4, 15, 12, 15, 0xf8c8d8), at(0, 12, 3, 16, 13.4, 16, 0x8a50d0), at(2, 13.4, 4, 14, 15, 15, 0x8a50d0), at(5, 15, 5, 11, 16.4, 14, 0x8a50d0), at(6.6, 0, 3.6, 9.4, 5, 4, 0x8a4a2c), ...[[2.4, 1.6], [10.8, 1.6], [2.4, 7.4], [6.6, 7.4], [10.8, 7.4]].map(([x, y]) => at(x, y, 3.7, x + 2.8, y + 3, 4, 0xfff0a8, true))] },
  { name: "Toy chest", use: "Keeps toys tidy", cost: { 7: 4 }, shape: [at(1, 0, 3, 15, 8, 14, 0x3a80c8), at(0.6, 8, 2.6, 15.4, 10, 14.4, 0xf8d030), at(7, 6, 2.2, 9, 9, 2.8, 0xf4f0ea), at(2, 2, 2.7, 6, 6, 3, 0xe84848), at(10, 2, 2.7, 14, 6, 3, 0x48b858)] },
  { name: "Dream catcher", use: "Hang it on a wall", thin: true, cost: { 6: 3, 7: 1 }, shape: [at(5, 14, 15, 11, 15, 16, WOOD), at(5, 6, 15, 11, 7, 16, WOOD), at(3.6, 7, 15, 4.8, 14, 16, WOOD), at(11.2, 7, 15, 12.4, 14, 16, WOOD), at(4.8, 10.2, 15.4, 11.2, 10.7, 15.7, WHITE), at(7.7, 7, 15.4, 8.2, 14, 15.7, WHITE), at(7, 9.6, 15, 9, 11.4, 15.6, 0x40b8c8), ...[[4.6, 1.6], [7.4, 0], [10.2, 1.6]].map(([x, y]) => at(x, y, 15.3, x + 1.2, y + 4.4, 15.7, 0x40b8c8))] },
  { name: "Bunny slippers", use: "For cold floors", thin: true, cost: { 6: 2 }, shape: [2.5, 9].flatMap(x => [at(x, 0, 4, x + 4.5, 1, 13, 0xd890b0), at(x, 1, 4, x + 4.5, 3.6, 8.4, 0xf8dce8), at(x + 0.6, 3.6, 6.6, x + 1.6, 6.6, 7.4, 0xf8dce8), at(x + 2.9, 3.6, 6.6, x + 3.9, 6.6, 7.4, 0xf8dce8), at(x + 1, 2.2, 3.8, x + 1.6, 2.8, 4, DARK), at(x + 2.9, 2.2, 3.8, x + 3.5, 2.8, 4, DARK)]) },
];

export const EXTRAS = [
  { name: "Trampoline", use: "Boing! Hold Space to bounce higher", cost: { iron: 2, 6: 4 },
    shape: [at(0, 13, 0, 16, 16, 2, 0x2f6fd0), at(0, 13, 14, 16, 16, 16, 0x2f6fd0), at(0, 13, 2, 2, 16, 14, 0x2f6fd0), at(14, 13, 2, 16, 16, 14, 0x2f6fd0), at(2, 14, 2, 14, 15.4, 14, 0x1c1e26),
      ...[[1, 1], [13, 1], [1, 13], [13, 13]].map(([x, z]) => at(x, 0, z, x + 2, 13, z + 2, IRON))] },
  { name: "Spoon", use: "For soup and cereal", thin: true, cost: { iron: 1 }, makes: 2, shape: [at(7.3, 0, 6, 8.7, 0.8, 15, IRON), at(6, 0, 1.5, 10, 0.6, 6, IRON), at(5.6, 0.4, 2, 6.2, 1.2, 5.6, IRON), at(9.8, 0.4, 2, 10.4, 1.2, 5.6, IRON), at(6, 0.4, 1, 10, 1.2, 1.6, IRON)] },
  { name: "Fork", use: "For spaghetti", thin: true, cost: { iron: 1 }, makes: 2, shape: [at(7.3, 0, 6.5, 8.7, 0.8, 15, IRON), at(5.6, 0, 5, 10.4, 0.8, 6.5, IRON), ...[5.6, 7, 8.4, 9.8].map(x => at(x, 0, 1, x + 0.6, 0.8, 5, IRON))] },
  { name: "Dishwasher", use: "Press T to wash up", cost: { iron: 3 },
    shape: [at(0, 0, 1, 16, 14, 16, 0xe4e8ec), at(0, 14, 0, 16, 16, 16, 0x6a5a4a), at(1, 1.5, 0.4, 15, 11, 1, 0xf6f8fa), at(1, 11.5, 0.4, 15, 13.5, 1, DARK), at(3, 9.4, 0, 13, 10.2, 0.4, 0x8a9298), at(11, 12, 0.2, 12, 13, 0.4, 0x4cf06a, true)] },
  { name: "Coffee machine", use: "Press T for a coffee that makes you run faster", cost: { iron: 2 },
    shape: [at(2, 0, 3, 14, 2, 14, DARK), at(2, 2, 9, 14, 14, 14, 0xb8322a), at(2, 11, 3, 14, 15, 14, 0xb8322a), at(6.5, 9.5, 5, 9.5, 11, 8, 0xc8ccd2), at(6, 2, 4.5, 10, 5.5, 8, 0xf6f4ee), at(6.5, 5.5, 5, 9.5, 5.7, 7.5, 0x5a3418), at(3.5, 12.4, 2.7, 5, 13.8, 3, 0x4cf06a, true), at(11, 12.4, 2.7, 12.5, 13.8, 3, 0xffc040, true)] },
  { name: "Kitchen island", use: "Place several in a row", cost: { 7: 5, 3: 2 },
    shape: [at(1, 0, 1, 15, 13, 15, 0x3f5f78), at(0, 13, 0, 16, 16, 16, 0xeeeae2), ...[1.8, 8.6].map(x => at(x, 1.5, 0.6, x + 5.6, 11.8, 1, 0x4d7290)), ...[1.8, 8.6].map(x => at(x, 1.5, 15, x + 5.6, 11.8, 15.4, 0x4d7290)), at(6.4, 9, 0.2, 7, 11, 0.6, GOLD), at(9, 9, 0.2, 9.6, 11, 0.6, GOLD), at(6.4, 9, 15.4, 7, 11, 15.8, GOLD), at(9, 9, 15.4, 9.6, 11, 15.8, GOLD)] },
  candy("Lollipop", 2, [at(7.5, 0, 7.5, 8.5, 8, 8.5, 0xfafafa), at(4, 8, 7, 12, 15, 9, 0xf04a7a), at(5, 7.4, 7.1, 11, 15.6, 8.9, 0xf04a7a), at(6, 9.5, 6.8, 10, 13.5, 9.2, 0xfad0e0), at(7, 10.5, 6.6, 9, 12.5, 9.4, 0xf04a7a)]),
  candy("Candy cane", 2, [...[0, 2, 4, 6, 8, 10].map((y, i) => at(9, y, 7, 11, y + 2, 9, i % 2 ? 0xfafafa : 0xe03030)), at(8, 12, 7, 10.6, 14, 9, 0xfafafa), at(6, 12.6, 7, 8, 14.6, 9, 0xe03030), at(4.6, 10.6, 7, 6.6, 13, 9, 0xfafafa)]),
  candy("Gummy bears", 3, [[3, 3, 0xe83a3a], [9, 4, 0x3ac04a], [5.5, 9.5, 0xf8c020]].flatMap(([x, z, c]) => [at(x, 0, z, x + 3.6, 3.4, z + 2.6, c), at(x + 0.4, 3.4, z, x + 3.2, 6, z + 2.4, c), at(x + 0.2, 5.8, z + 0.6, x + 1.2, 6.8, z + 1.6, c), at(x + 2.4, 5.8, z + 0.6, x + 3.4, 6.8, z + 1.6, c)])),
  candy("Chocolate bar", 4, [at(3, 0, 2, 13, 2, 14, 0x5a3018), ...[3.5, 6.7, 9.9].flatMap(x => [2.6, 5.4].map(z => at(x, 2, z, x + 2.6, 2.8, z + 2.2, 0x6e3e22))), at(2.7, -0.1, 8.4, 13.3, 2.6, 14.3, 0x8a2ac0), at(2.7, 2.6, 10, 13.3, 2.7, 12, GOLD)]),
  candy("Jelly beans", 3, [at(3, 0, 3, 13, 1, 13, 0xf6f4ee), ...[[4, 4, 0xe83a8a], [7, 5, 0x3a8ae8], [10, 4, 0xf8c020], [4.5, 7.5, 0x3ac04a], [8, 8, 0xe85a20], [10.4, 7.6, 0x9a4ae0], [5, 10.5, 0xf8f8f8], [8.6, 10.8, 0xe83a3a]].map(([x, z, c]) => at(x, 1, z, x + 2, 2.6, z + 1.4, c))]),
  candy("Cotton candy", 3, [at(7.3, 0, 7.3, 8.7, 7, 8.7, 0xfafafa), at(5, 6, 5, 11, 9, 11, 0xf8a8d8), at(3.6, 8, 3.6, 12.4, 13, 12.4, 0xfab8e0), at(5, 13, 5, 11, 15.6, 11, 0xa8d8fa)]),
  candy("Gumballs", 2, [at(4, 0, 4, 12, 4, 12, 0xd82a2a), at(6.6, 1, 3.6, 9.4, 3, 4, 0xc8ccd2), ...[[4.4, 4, 4.4, 0xf8c020], [8.2, 4, 4.4, 0x3a8ae8], [4.4, 4, 8.2, 0x3ac04a], [8.2, 4, 8.2, 0xe83a8a], [6, 7.4, 6, 0xe85a20], [4.6, 7.2, 5, 0x9a4ae0], [8, 7.2, 7, 0xf6f4ee]].map(([x, y, z, c]) => at(x, y, z, x + 3.4, y + 3.4, z + 3.4, c)), at(5.5, 11, 5.5, 10.5, 12.4, 10.5, 0xd82a2a)]),
  candy("Wrapped toffee", 2, [at(5, 0, 6, 11, 4, 10, 0xf0a020), at(6.6, 0, 5.9, 9.4, 4.1, 10.1, 0xfae0a0), at(2, 0.4, 6, 5, 3.6, 10, 0xf8c860), at(11, 0.4, 6, 14, 3.6, 10, 0xf8c860)]),
  ...BEDROOM,
];
