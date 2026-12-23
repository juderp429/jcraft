// Redstone things, superhero figurines, trampolines, kitchen things and candy. Shapes work like the ones in furniture.js:
// [left, bottom, front, right, top, back, tile, colour, glows], in sixteenths of a block.
// Saved worlds store the numbers of these blocks, so keep the order. `hidden` ones are the same thing switched on or off,
// `off` counts back to the block you get when you pick one up. `cost` is the Survival recipe.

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
const hero = (name, says, looks) => ({ name: `Figurine: ${name}`, hero: name, says, use: "Superhero figurine. Press T to hear them", thin: true, cost: { iron: 1, 7: 2 }, shape: figure(looks) });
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
];
