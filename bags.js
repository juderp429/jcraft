// Bags that hold things. `bag`: how many things fit inside. Press T to open one. Taking a bag down empties it into your hands.
// Saved worlds store the numbers of these blocks, so new ones go where blocks.js says.

import { at } from "./shapes.js";

const GOLD = 0xe8b83a, WHITE = 0xf8f6f0, BLACK = 0x2a2c32, TAN = 0xb07a48, DEEP = 0x6a4524, STEEL = 0xc4cad2, RED = 0xd03038, GREEN = 0x2f8a4a, BLUE = 0x3a70d0, YELLOW = 0xf8c820, PINK = 0xf08ab8, PURPLE = 0x7a48b8, CREAM = 0xf0e4c8;
const LIST = [];
const add = (name, room, cost, shape, more = {}) => LIST.push({ name, use: `Holds ${room} things. Press T to open it`, cost, shape, bag: room, thin: true, group: "Bags", ...more });

const handle = (y, tall, color, x = 4.6, z = 8) => [at(x, y, z - 0.5, x + 1, y + tall, z + 0.5, color), at(15 - x, y, z - 0.5, 16 - x, y + tall, z + 0.5, color), at(x, y + tall, z - 0.5, 16 - x, y + tall + 1, z + 0.5, color)];
const purse = (color, trim, more = []) => [at(2.6, 0, 5, 13.4, 7, 11, color), at(3.4, 7, 5.6, 12.6, 8.6, 10.4, color), at(2.6, 4, 4.7, 13.4, 7.4, 5.1, trim), at(7, 3.2, 4.4, 9, 5, 4.9, GOLD), ...handle(8.4, 4.4, trim), ...more];

// ---------- Purses ----------
add("Red purse", 20, { 6: 4 }, purse(0xc83038, 0x8c1c28));
add("Pink purse", 20, { 6: 4 }, purse(PINK, 0xd85a94));
add("Black purse", 20, { 6: 4 }, purse(BLACK, 0x4a4e58));
add("Blue purse", 20, { 6: 4 }, purse(BLUE, 0x24509c));
add("Purple purse", 20, { 6: 4 }, purse(PURPLE, 0x55308a));
add("Leather purse", 20, { 6: 4 }, purse(TAN, DEEP));
add("Sparkly purse", 20, { 6: 4, iron: 1 }, purse(0xf0d878, GOLD, [[4, 1.4], [7.4, 2], [11, 1.2], [5.6, 6], [10, 5.6]].map(([x, y]) => at(x, y, 4.6, x + 0.8, y + 0.8, 5, WHITE, true))));
add("Heart purse", 15, { 6: 4 }, [at(6.6, 0, 6, 9.4, 2, 10, RED), at(4.8, 2, 6, 11.2, 4, 10, RED), at(3, 4, 6, 13, 9, 10, RED), at(3.8, 9, 6, 7.4, 10.6, 10, RED), at(8.6, 9, 6, 12.2, 10.6, 10, RED), at(4.4, 6.6, 5.8, 6, 8.4, 6.1, 0xf8a0a8), ...handle(10, 4, GOLD)]);
add("Cat purse", 15, { 6: 4 }, [at(3, 0, 5.6, 13, 8, 10.4, BLACK), at(3, 8, 6.4, 5.6, 10.4, 9.6, BLACK), at(10.4, 8, 6.4, 13, 10.4, 9.6, BLACK), at(5, 4.4, 5.3, 6.6, 6, 5.7, 0x8ae060), at(9.4, 4.4, 5.3, 11, 6, 5.7, 0x8ae060), at(7.4, 3, 5.3, 8.6, 3.8, 5.7, PINK), ...handle(8, 5, 0x5a5e68, 6)]);
add("Clutch", 10, { 6: 3 }, [at(2, 0, 6, 14, 6.4, 9, 0x2fa89a), at(2, 3, 5.8, 14, 6.6, 6.2, 0x1f7a70), at(7.2, 2.4, 5.5, 8.8, 4, 6, GOLD)]);
add("Coin purse", 5, { 6: 2 }, [at(4.6, 0, 6, 11.4, 5, 10, 0xe07030), at(4.2, 5, 6.4, 11.8, 6, 9.6, GOLD), at(7, 6, 7.4, 7.9, 7.4, 8.6, GOLD), at(8.1, 6, 7.4, 9, 7.4, 8.6, GOLD)]);
add("Wallet", 5, { 6: 2 }, [at(3.6, 0, 4.6, 12.4, 1.6, 11.4, DEEP), at(3.8, 1.6, 4.8, 12.2, 2, 11.2, TAN), at(11, 0.4, 7, 13, 2.2, 9, 0x4a2e16), at(5, 1.8, 10.8, 11, 2.2, 12.2, 0x7ab86a)]);

// ---------- Bags ----------
const tote = (color, art = []) => [at(2.6, 0, 5.4, 13.4, 10, 10.6, color), ...handle(10, 3.6, color, 4.6, 6), ...handle(10, 3.6, color, 4.6, 10), ...art];
add("Tote bag", 30, { 6: 5 }, tote(CREAM, [at(6, 3, 5.2, 10, 7, 5.5, RED), at(5, 4, 5.2, 11, 6, 5.5, RED)]));
add("Beach bag", 30, { 6: 5 }, tote(0xf8d868, [2, 5, 8].map(y => at(2.5, y, 5.3, 13.5, y + 1.4, 10.7, 0x3ab0d8))));
add("Rainbow bag", 30, { 6: 5 }, tote(WHITE, [0xe84848, 0xf09030, 0xf8d030, 0x48b858, 0x3a80e0, 0x8a50d0].map((c, i) => at(2.5, 8.6 - i * 1.6, 5.3, 13.5, 10.1 - i * 1.6, 10.7, c))));
add("Paper bag", 10, { 6: 2 }, [at(4, 0, 5, 12, 11, 11, 0xc89a60), at(4, 11, 4.9, 12, 12, 5.6, 0xb08048), at(4, 11, 10.4, 12, 12, 11.1, 0xb08048)], { makes: 2 });
add("Shopping bag", 20, { 6: 3 }, [at(3, 0, 5, 13, 11, 11, PINK), at(3, 7, 4.9, 13, 9, 11.1, WHITE), ...handle(11, 3, WHITE, 5)], { makes: 2 });
add("Grocery bag", 20, { 6: 3 }, [at(3.4, 0, 4.4, 12.6, 10, 11.6, 0xc89a60), at(4.4, 10, 6, 6.4, 15, 8, 0xd89a50), at(7, 10, 5.4, 10, 12.4, 8.4, RED), at(9.6, 10, 8, 12, 14, 10.4, 0x4aa03a), at(4.6, 10, 8.6, 8, 11.6, 11, YELLOW)]);
const pack = (color, dark, art = []) => [at(3, 0, 6, 13, 13, 12, color), at(4, 13, 6.6, 12, 14.4, 11.6, color), at(4, 1, 4.4, 12, 7, 6, dark), at(4, 6, 4.2, 12, 6.6, 6, GOLD), at(4.4, 1, 12, 6, 12, 13.2, dark), at(10, 1, 12, 11.6, 12, 13.2, dark), at(6.6, 14.4, 8.6, 9.4, 15.6, 9.6, dark), ...art];
add("Blue backpack", 60, { 6: 8 }, pack(BLUE, 0x24509c));
add("Green backpack", 60, { 6: 8 }, pack(GREEN, 0x1d5e30));
add("Pink backpack", 60, { 6: 8 }, pack(PINK, 0xd85a94, [at(6.4, 9, 5.8, 9.6, 11, 6.1, WHITE)]));
add("Dinosaur backpack", 60, { 6: 8 }, pack(0x5ab048, 0x3a8030, [...[2, 5.4, 8.8, 12].map((y, i) => at(7, y, i === 0 ? 3 : i === 1 ? 3 : 4.8, 9, y + 2, 6, YELLOW)), at(4.6, 10, 5.8, 6, 11.6, 6.1, WHITE), at(10, 10, 5.8, 11.4, 11.6, 6.1, WHITE)]));
add("Panda backpack", 60, { 6: 8 }, pack(WHITE, BLACK, [at(3, 13.6, 7.4, 5.6, 16, 10, BLACK), at(10.4, 13.6, 7.4, 13, 16, 10, BLACK), at(4.4, 9.4, 5.8, 6.8, 11.8, 6.1, BLACK), at(9.2, 9.4, 5.8, 11.6, 11.8, 6.1, BLACK), at(7.4, 8, 5.8, 8.6, 9, 6.1, BLACK)]));
add("Gym bag", 50, { 6: 6 }, [at(1, 0.6, 5, 15, 7, 11, 0x2f3a50), at(1.6, 7, 5.6, 14.4, 8.4, 10.4, 0x2f3a50), at(4, 0.5, 4.8, 5.4, 7.4, 11.2, RED), at(10.6, 0.5, 4.8, 12, 7.4, 11.2, RED), ...handle(8, 2.6, RED, 4)]);
add("Messenger bag", 40, { 6: 6 }, [at(2, 0, 6, 14, 9, 10.4, 0x6a7a4a), at(1.8, 3, 5.6, 14.2, 9.4, 6.2, 0x55643a), ...[4, 11].map(x => at(x, 2.4, 5.3, x + 1.2, 4.6, 5.8, STEEL)), at(1.4, 6, 7.4, 2.4, 14, 9, DEEP), at(13.6, 6, 7.4, 14.6, 14, 9, DEEP), at(1.4, 14, 7.4, 14.6, 15, 9, DEEP)]);
add("Doctor's bag", 40, { 6: 6, iron: 1 }, [at(2, 0, 4.6, 14, 7, 11.4, DEEP), at(3, 7, 5.6, 13, 9, 10.4, DEEP), at(3, 9, 7.4, 13, 10, 8.6, GOLD), at(7.2, 2, 4.4, 8.8, 6.4, 4.7, WHITE), at(5.8, 3.4, 4.4, 10.2, 5, 4.7, WHITE), ...handle(10, 2, TAN, 5.4)]);
const suitcase = (color, dark, art = []) => [at(1, 1, 5, 15, 12, 11, color), at(0.9, 6, 4.9, 15.1, 6.8, 11.1, dark), ...[1, 13.4].flatMap(x => [1, 10.8].map(y => at(x - 0.1, y - 0.1, 4.8, x + 1.8, y + 1.4, 11.2, dark))), ...[2, 12.6].map(x => at(x, 0, 6, x + 1.4, 1, 10, BLACK)), ...handle(12, 1.6, dark, 5.4), ...art];
add("Suitcase", 100, { 6: 8, iron: 1 }, suitcase(TAN, DEEP));
add("Red suitcase", 100, { 6: 8, iron: 1 }, suitcase(RED, 0x8c1c28));
add("Traveler's suitcase", 100, { 6: 8, iron: 1 }, suitcase(BLUE, 0x24509c, [[3, 2, YELLOW], [9, 2.4, WHITE], [5, 8, GREEN], [10.4, 8, RED], [7, 3.6, PINK]].map(([x, y, c]) => at(x, y, 4.8, x + 2.4, y + 2, 5.1, c))));
add("Briefcase", 40, { 6: 5, iron: 1 }, [at(1.4, 0, 6, 14.6, 9, 10, BLACK), at(1.3, 5.4, 5.9, 14.7, 6, 10.1, 0x4a4e58), at(4, 4.8, 5.7, 5.4, 6.6, 6.1, GOLD), at(10.6, 4.8, 5.7, 12, 6.6, 6.1, GOLD), ...handle(9, 1.4, 0x4a4e58, 6)]);
add("Treasure sack", 80, { 6: 8, iron: 2 }, [at(3, 0, 3, 13, 8, 13, 0xb89058), at(4, 8, 4, 12, 11, 12, 0xb89058), at(5.4, 11, 5.4, 10.6, 12, 10.6, DEEP), at(4.6, 12, 4.6, 11.4, 14, 11.4, 0xb89058), at(7.2, 2, 2.7, 8.8, 7, 3.1, GOLD), at(5.8, 4, 2.7, 10.2, 5, 3.1, GOLD)]);
add("Picnic basket", 50, { 7: 3, 6: 2 }, [at(2, 0, 4, 14, 7, 12, 0xc08a48), ...[1.4, 3.6, 5.8].map(y => at(1.9, y, 3.9, 14.1, y + 0.7, 12.1, 0x9a6a30)), at(2, 7, 4, 14, 8, 12, WHITE), ...[2, 5, 8, 11].map((x, i) => at(x, 7.2, 4 + i % 2 * 4, x + 3, 8.1, 8 + i % 2 * 4, RED)), ...handle(8, 4, 0x9a6a30, 2)]);

export const BAGS = LIST;
