// Flags, more basketball hoops and golf holes, and what sports fields are made of. The fields themselves are in fields.js.
// Saved worlds store the numbers of these blocks, so new ones go at the end of the list.

import { at, cubes } from "./shapes.js";
import { SPORTS } from "./sports.js";
import { GEM_TILES, MINERALS } from "./gems.js";

const WHITE = 0xf8f6f0, BLACK = 0x24262c, STEEL = 0xc4cad2, GOLD = 0xe8b83a, RED = 0xd03038, GREEN = 0x2f9a4a, BLUE = 0x3a70d0, YELLOW = 0xf8d030, PINK = 0xf08ab8, PURPLE = 0x7a48b8, ORANGE = 0xf08a28, SKY = 0x7ac8f0, WOOD = 0xb07a44, DEEP = 0x6a4524;
const LIST = [];
const add = (name, use, cost, shape, more = {}) => LIST.push({ name, use, cost, shape, thin: true, group: "Sports", ...more });

// ---------- What fields are made of: ordinary blocks, with pictures from textures.js ----------
export const GROUND_TILES = GEM_TILES + MINERALS.length * 2;
// name, color, how much it varies, what it's made with
export const FLOORS = [
  ["Field grass", [86, 170, 66], 22, 1], ["Striped field grass", [70, 148, 54], 22, 1], ["White line", [244, 246, 242], 8, 3], ["Ice rink", [206, 232, 246], 8, 14], ["Red line", [214, 52, 56], 10, 3],
  ["Blue line", [52, 104, 210], 10, 3], ["Court floor", [218, 158, 92], 12, 7], ["Blue court", [58, 118, 178], 8, 3], ["Baseball clay", [186, 108, 66], 20, 2], ["Putting green", [120, 206, 88], 10, 1],
];
FLOORS.forEach(([name, , , from], i) => LIST.push({ name, use: "For sports fields", cost: { [from]: 4 }, makes: 4, group: "Sports", tiles: [0, 0, 0].fill(GROUND_TILES + i) }));

// ---------- Flags ----------
const pole = [at(5, 0, 5, 11, 1, 11, STEEL), at(7.2, 1, 7.2, 8.8, 46, 8.8, STEEL), at(6.8, 46, 6.8, 9.2, 48, 9.2, GOLD)];
// paint(x, y) goes from 0 to 18 across, and from 0 to 12 up
const flag = (name, paint, says = "Flap, flap, flap!") => add(name, "Press T to wave it", { 6: 3, 7: 1 }, [...pole, ...cubes([9, 33, 7.5], [27, 45, 8.5], (x, y) => paint(x - 9, y - 33))], { does: "flag", says: [says], group: "Flags", still: false });
flag("Red flag", () => RED);
flag("Blue flag", () => BLUE);
flag("Green flag", () => GREEN);
flag("Yellow flag", () => YELLOW);
flag("White flag", () => WHITE);
flag("Checkered flag", (x, y) => ((Math.floor(x / 3) + Math.floor(y / 3)) % 2 ? BLACK : WHITE), "And that's the finish line!");
flag("Rainbow flag", (x, y) => [PURPLE, BLUE, GREEN, YELLOW, ORANGE, RED][Math.floor(y / 2)]);
flag("Pirate flag", (x, y) => { const d = Math.hypot((x - 9) * 0.9, y - 7); return d < 3.2 && !(Math.abs(Math.abs(x - 9) - 1.5) < 0.8 && Math.abs(y - 7) < 0.8) || Math.abs(x - 9) < 1.6 && y > 3 && y < 5 || Math.abs(Math.abs(x - 9) * 0.35 - Math.abs(y - 2)) < 0.6 && Math.abs(x - 9) < 6 && y < 4 ? WHITE : BLACK; }, "Arrr! All aboard!");
flag("Star flag", (x, y) => (Math.abs(x - 9) + Math.abs(y - 6) < 2.4 || Math.abs(x - 9) < 0.9 && Math.abs(y - 6) < 4.6 || Math.abs(y - 6.6) < 0.9 && Math.abs(x - 9) < 4.6 ? YELLOW : 0x24489a));
flag("Heart flag", (x, y) => { const a = (x - 9) / 3.6, b = (y - 5.4) / 3.4; return (a * a + b * b - 1) ** 3 - a * a * b * b * b < 0 ? RED : PINK; });
flag("jcraft flag", (x, y) => (y > 10 || y < 2 ? 0x6b4a2e : x > 8 && x < 11 && y > 3 && y < 9 || x > 5 && x < 9 && y > 3 && y < 5 || x > 5 && x < 7 && y < 6 && y > 3 || x > 7 && x < 12 && y > 8 && y < 10 ? WHITE : 0x5fae4b), "Hooray for jcraft!");
add("Corner flag", "For the corner of a field", { 6: 1, 7: 1 }, [at(7.4, 0, 7.4, 8.6, 20, 8.6, WHITE), at(8.6, 14, 7.7, 15, 19.6, 8.3, RED)], { group: "Flags", makes: 2 });
add("String of flags", "Hang several in a row", { 6: 3 }, [at(0, 14.6, 7.8, 16, 15, 8.2, WHITE), ...[RED, YELLOW, GREEN, BLUE].flatMap((c, i) => [at(0.5 + i * 4, 12, 7.8, 3.5 + i * 4, 14.6, 8.2, c), at(1 + i * 4, 10, 7.8, 3 + i * 4, 12, 8.2, c), at(1.6 + i * 4, 8.6, 7.8, 2.4 + i * 4, 10, 8.2, c)])], { group: "Flags" });

// ---------- More hoops ----------
const hoop = SPORTS.find(b => b.name === "Basketball hoop"), paint = (shape, colors) => shape.map(b => b.map((v, i) => (i === 7 ? colors[v] ?? v : v)));
const lower = (shape, by) => shape.map(b => b.map((v, i) => (i === 1 || i === 4 ? v - by : v)));
const score = (by = 0) => ({ goal: "hoop", box: [1, 24 - by, -2, 15, 33 - by, 10], still: false });
add("Blue basketball hoop", "Shoot a basketball at it", { iron: 3, 7: 2 }, paint(hoop.shape, { [RED]: BLUE, 0xe85a20: BLUE }), score());
add("Golden basketball hoop", "Shoot a basketball at it", { iron: 6 }, paint(hoop.shape, { [WHITE]: 0xfff0b0, [RED]: GOLD, 0xe85a20: GOLD }), score());
add("Wall basketball hoop", "Put it up high on a wall", { iron: 2, 7: 1 }, [...lower(hoop.shape.slice(3), 24), at(6, 8, 9.4, 10, 16, 16, STEEL)], score(24));
add("Mini basketball hoop", "A low one, for easy dunks", { iron: 2, 7: 1 }, [at(7, 0, 12, 9, 22, 14, BLUE), at(3, 0, 10, 13, 1.4, 16, BLACK), at(7.2, 16, 9.4, 8.8, 18, 12, BLUE), ...lower(hoop.shape.slice(3), 16)], score(16));
add("Ball rack", "Press T to pick a ball", { iron: 3 }, [...[0, 14.8].flatMap(x => [4, 11].map(z => at(x, 0, z, x + 1.2, 18, z + 1.2, STEEL))), ...[3, 11].flatMap(y => [4, 11].map(z => at(0, y, z, 16, y + 1, z + 1, STEEL))), ...[[RED, ORANGE, WHITE], [YELLOW, 0xe07a28, BLUE]].flatMap((r, j) => r.flatMap((c, i) => [at(1.6 + i * 4.4, 4.4 + j * 8, 6, 5.4 + i * 4.4, 7.6 + j * 8, 10, c), at(2.2 + i * 4.4, 4 + j * 8, 6.6, 4.8 + i * 4.4, 8 + j * 8, 9.4, c)]))], { says: ["Boing! Pick a ball, any ball.", "One is flat. It's always the one you pick first."] });

// ---------- More golf ----------
const cup = (green, color, tall = 26) => [at(2, 0, 2, 14, 0.4, 14, green), at(5.6, 0.4, 5.6, 10.4, 0.6, 10.4, BLACK), at(7.6, 0.4, 7.6, 8.4, tall, 8.4, WHITE), at(8.4, tall - 6, 7.8, 15, tall - 0.4, 8.2, color)];
const golf = { goal: "hole", box: [-2, 0, -2, 18, 12, 18] };
for (const [name, color] of [["Blue", BLUE], ["Yellow", YELLOW], ["Checkered", null]])
  add(`Golf hole with a ${name.toLowerCase()} flag`, "Hit a golf ball into it", { 7: 1, 6: 2 }, color ? cup(0x78ce58, color) : [...cup(0x78ce58, WHITE), at(8.4, 20, 7.7, 11.7, 22.8, 8.3, BLACK), at(11.7, 22.8, 7.7, 15, 25.6, 8.3, BLACK)], golf);
add("Windmill golf hole", "Hit a golf ball through the little door", { 7: 5, 6: 3 }, [at(-2, 0, 5, 4, 20, 15, WHITE), at(12, 0, 5, 18, 20, 15, WHITE), at(4, 9, 5, 12, 20, 15, WHITE), at(-3, 20, 4, 19, 23, 16, RED), at(0, 23, 5, 16, 27, 15, RED), at(4, 27, 7, 12, 31, 13, RED), at(3.4, 0, 4.7, 4.2, 9.6, 5.2, DEEP), at(11.8, 0, 4.7, 12.6, 9.6, 5.2, DEEP), at(3.4, 9, 4.7, 12.6, 9.8, 5.2, DEEP), at(4, 0, 6, 12, 0.6, 14, BLACK),
  at(7, 20, 2.6, 9, 22, 4, GOLD), at(7.3, 6, 2, 8.7, 36, 2.8, WOOD), at(-7, 20.3, 2, 23, 21.7, 2.8, WOOD), at(8.7, 25, 2.2, 12, 35, 2.6, SKY), at(4, 7, 2.2, 7.3, 17, 2.6, SKY), at(-6, 21.7, 2.2, 4, 25, 2.6, SKY), at(12, 17, 2.2, 22, 20.3, 2.6, SKY)], { ...golf, still: false });
add("Golf tee", "Put a golf ball on it", { 7: 1 }, [at(1, 0, 1, 15, 0.5, 15, 0x78ce58), at(2, 0.5, 2, 4, 2.4, 4, RED), at(12, 0.5, 2, 14, 2.4, 4, RED)], { makes: 2 });

// ---------- Bits of fields ----------
add("Football goalpost", "Throw a football over the bar", { iron: 5 }, [at(6.6, 0, 6.6, 9.4, 24, 9.4, YELLOW), at(-24, 24, 7, 40, 26, 9, YELLOW), at(-24, 26, 7, -22, 72, 9, YELLOW), at(38, 26, 7, 40, 72, 9, YELLOW), at(-22.4, 68, 7.8, -18, 72, 8.2, RED), at(40, 68, 7.8, 44, 72, 8.2, RED)], { goal: "posts", box: [-22, 26, 2, 38, 76, 14], still: false });
add("Base", "Run here next!", { 6: 1 }, [at(2, 0, 2, 14, 1, 14, WHITE)], { says: ["Safe!", "Out! No, wait... safe!"], makes: 3 });

// ---------- Whole courts and fields, to build at once ----------
// court: which one it is in fields.js. The pictures are seen from above, so everything is flat.
const court = (name, kind, color, art) => add(name, "Press S on open ground to build it, players and all", /Arena/.test(kind) ? { 7: 20, 3: 30 } : { 7: 10, 3: 10 }, [at(2, 0, 0, 14, 1, 16, color), ...art.map(([x0, z0, x1, z1, c = WHITE], i) => at(x0, 1, z0, x1, 1.1 + i * 0.03, z1, c))], { court: kind, group: "Courts, fields and arenas" });
const edge = [[3, 1, 13, 1.6], [3, 14.4, 13, 15], [3, 1, 3.6, 15], [12.4, 1, 13, 15]], half = [3, 7.7, 13, 8.3];
court("Soccer field", "soccer", 0x4a9a3a, [...edge, half, [6, 1, 10, 3.6], [6.6, 1.6, 9.4, 3, 0x4a9a3a], [6, 12.4, 10, 15], [6.6, 13, 9.4, 14.4, 0x4a9a3a], [7, 7, 9, 9]]);
court("Football field", "football", 0x4a9a3a, [...edge, half, [3.6, 1.6, 12.4, 3.4, RED], [3.6, 12.6, 12.4, 14.4, BLUE], [3, 5, 13, 5.5], [3, 10.5, 13, 11], [7, 7, 9, 9, 0x8a4a24]]);
court("Ice hockey rink", "hockey", 0xcee8f6, [...edge, [3.6, 7.6, 12.4, 8.4, RED], [3.6, 5, 12.4, 5.6, BLUE], [3.6, 10.4, 12.4, 11, BLUE], [7.2, 7.2, 8.8, 8.8, BLACK]]);
court("Baseball field", "baseball", 0x4a9a3a, [[4, 2, 11, 9, 0xba6c42], [5.4, 3.4, 9.6, 7.6, 0x4a9a3a], [4, 2, 4.6, 14], [4, 2, 13, 2.6], [6.8, 4.8, 8.2, 6.2, 0xba6c42], [3.4, 1.4, 5, 3], [10, 8, 11.4, 9.4]]);
court("Basketball court", "basketball", 0xda9e5c, [...edge, half, [6, 1.6, 10, 4.6, BLUE], [6, 11.4, 10, 14.4, BLUE], [6.8, 6.8, 9.2, 9.2, ORANGE]]);
court("Tennis court", "tennis", 0x3a76b2, [...edge, [3, 4.4, 13, 5], [3, 11, 13, 11.6], [7.7, 4.4, 8.3, 11.6], [2, 7.6, 14, 8.4, BLACK], [9.4, 12, 11, 13.6, 0xc8e838]]);
court("Beach volleyball court", "volleyball", 0xded09e, [...edge, [2, 7.6, 14, 8.4, BLACK], [6, 10, 8.6, 12.6, YELLOW]]);
court("Golf course", "golf", 0x4a9a3a, [[3, 10, 7, 14, 0x78ce58], [9, 9, 13, 13, 0x78ce58], [4, 4, 7, 7, 0x78ce58], [8, 3, 11, 5.6, 0xded09e], [8, 6.4, 10, 8, BLUE], [4.6, 11.4, 5.4, 12.2, BLACK], [5.4, 11, 7, 12, RED], [10.6, 10.6, 11.4, 11.4, BLACK], [11.4, 10.2, 13, 11.2, YELLOW]]);
court("Ice skating rink", "skating", 0xcee8f6, [...edge, [5, 5, 11, 5.6, BLUE], [5, 10.4, 11, 11, BLUE], [5, 5, 5.6, 11, BLUE], [10.4, 5, 11, 11, BLUE], [7.4, 7.4, 8.6, 8.6, RED]]);
court("Roller skating rink", "roller", 0xda9e5c, [...edge, ...[3.6, 8].flatMap(x => [1.6, 5.8, 10].map((z, i) => [x + (i % 2) * 2.2, z, x + 2.2 + (i % 2) * 2.2, z + 4.2, PURPLE])), [7, 7, 9, 9, 0xffe08a]]);
// Arenas have seats all around, and a wall
const arena = (name, kind, wall, seats, floor, art = []) => court(name, kind, wall, [[3, 1, 13, 15, seats], [3.8, 2, 12.2, 14, 0xa8acb0], [4.4, 2.8, 11.6, 13.2, seats], [5.2, 3.6, 10.8, 12.4, floor], ...art, [7.2, 0, 8.8, 3.6, 0xa8acb0], [7.2, 12.4, 8.8, 16, 0xa8acb0]]);
arena("Soccer arena", "soccerArena", 0xc4c8cc, BLUE, 0x4a9a3a, [[5.2, 7.7, 10.8, 8.3], [7.2, 7.2, 8.8, 8.8]]);
arena("Basketball arena", "basketballArena", 0xa44a3a, PURPLE, 0xda9e5c, [[5.2, 7.7, 10.8, 8.3], [7.2, 7.2, 8.8, 8.8, ORANGE]]);
arena("Ice hockey arena", "hockeyArena", 0xc4c8cc, RED, 0xcee8f6, [[5.2, 7.7, 10.8, 8.3, RED], [7.4, 7.4, 8.6, 8.6, BLACK]]);
arena("Boxing arena", "boxingArena", PURPLE, RED, WHITE, [[5.2, 3.6, 6.4, 4.8, RED], [9.6, 11.2, 10.8, 12.4, BLUE]]);
arena("Battle arena", "battleArena", 0xbe5e3a, 0xded09e, 0xe8d8a8, [[7.6, 5, 8.4, 11, STEEL], [6.2, 9, 9.8, 9.8, GOLD]]);

export const GROUNDS = LIST;
