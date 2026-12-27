// Clothes to wear, and what's in a clothing shop.
// Saved worlds store the numbers of these blocks, so new ones go at the end of the list.
// slot: where it's worn. wears: its color, or which hat it is. trim: a second color. See villagerModel in models.js.

import { at } from "./shapes.js";

const WHITE = 0xf8f6f0, BLACK = 0x24262c, STEEL = 0xc4cad2, DARK = 0x4a5058, GOLD = 0xe8b83a, RED = 0xd03038, GREEN = 0x3a9a4a, BLUE = 0x3a70d0, SKY = 0x7ac8f0, YELLOW = 0xf8d030, PINK = 0xf08ab8, PURPLE = 0x7a48b8, ORANGE = 0xf08a28, TEAL = 0x2fa89a, WOOD = 0xb07a44, DEEP = 0x6a4524, SKIN = 0xe8d8c4, DENIM = 0x3a5a90;
const LIST = [];
const add = (name, use, cost, shape, more = {}) => LIST.push({ name, use, cost, shape, thin: true, group: "Clothes", ...more });
const wear = (name, slot, wears, shape, more = {}) => add(name, "Press T to put it on", { 6: 4 }, shape, { does: "wear", slot, wears, ...more });

// ---------- Shirts, on a hanger ----------
const hanger = [at(4, 0, 4, 12, 1, 12, DEEP), at(7.4, 1, 7.4, 8.6, 24, 8.6, DEEP), at(3, 21.6, 7.5, 13, 22.4, 8.5, DEEP)];
const shirt = (name, main, trim, art = []) => wear(name, "shirt", main, [...hanger, at(3, 9, 6, 13, 22, 10, main), at(0.6, 16, 6.4, 3, 21.6, 9.6, main), at(13, 16, 6.4, 15.4, 21.6, 9.6, main), at(5.6, 21, 5.9, 10.4, 22.2, 10.1, trim ?? main), ...(trim ? [at(2.9, 13, 5.8, 13.1, 16, 10.2, trim)] : []), ...art], { trim });
shirt("Red T-shirt", RED);
shirt("Yellow T-shirt", YELLOW);
shirt("Green T-shirt", GREEN);
shirt("White T-shirt", WHITE);
shirt("Striped shirt", WHITE, BLUE);
shirt("Pink striped shirt", PINK, WHITE);
shirt("Soccer shirt", 0x2060c8, YELLOW);
shirt("Basketball shirt", ORANGE, BLACK);

// ---------- Pants and shorts ----------
const pants = (name, color, art = []) => wear(name, "trousers", color, [at(4, 0, 4, 12, 1, 12, DEEP), at(7.4, 1, 7.4, 8.6, 20, 8.6, DEEP), at(3, 15, 6, 13, 19, 10, color), at(3, 3, 6, 7.4, 15, 10, color), at(8.6, 3, 6, 13, 15, 10, color), at(2.9, 18, 5.9, 13.1, 19.2, 10.1, DEEP), ...art]);
pants("Blue jeans", DENIM, [at(4, 15, 5.8, 6.4, 17.4, 6, 0x5a7ab0), at(9.6, 15, 5.8, 12, 17.4, 6, 0x5a7ab0)]);
pants("Black pants", BLACK);
pants("Red pants", RED);
pants("Purple pants", PURPLE);
pants("Explorer pants", 0xa89060, [at(2.6, 8, 6.6, 3, 12, 9.4, 0x887048), at(13, 8, 6.6, 13.4, 12, 9.4, 0x887048)]);

// ---------- Dresses ----------
const dress = (name, main, trim, art = []) => wear(name, "dress", main, [at(4, 0, 4, 12, 1, 12, DEEP), at(7.4, 1, 7.4, 8.6, 25, 8.6, DEEP), at(4, 15, 6, 12, 23, 10, main), at(3, 11, 5, 13, 15, 11, main), at(2, 7, 4, 14, 11, 12, main), at(1, 4, 3, 15, 7, 13, main), at(0.9, 3.4, 2.9, 15.1, 4.6, 13.1, trim), at(3.9, 14.6, 5.4, 12.1, 16, 10.4, trim), ...art], { trim });
dress("Pink dress", PINK, WHITE);
dress("Blue ball gown", 0x6aa8f0, 0xd8ecff, [at(6.6, 15, 4.8, 9.4, 17, 5.4, GOLD)]);
dress("Sunflower dress", YELLOW, ORANGE, [[4, 9], [8, 6], [11, 9], [6, 12]].map(([x, y]) => at(x, y, 3.6, x + 1.6, y + 1.6, 5, 0x6a3a1a)));
dress("Red party dress", RED, BLACK);
dress("Rainbow skirt dress", PURPLE, TEAL);

// ---------- Hats, on a stand ----------
const block = [at(5, 0, 5, 11, 1, 11, DEEP), at(7, 1, 7, 9, 5, 9, DEEP), at(4.6, 5, 4.6, 11.4, 9, 11.4, SKIN)];
const hat = (name, kind, shape) => wear(name, "topper", kind, [...block, ...shape]);
hat("Top hat", "top hat", [at(2, 9, 2, 14, 10, 14, BLACK), at(4.4, 10, 4.4, 11.6, 17, 11.6, BLACK), at(4.3, 10, 4.3, 11.7, 11.6, 11.7, RED)]);
hat("Cowboy hat", "cowboy hat", [at(1, 9, 2.6, 15, 10, 13.4, 0x9a6a3a), at(0, 9.6, 3.6, 1.4, 11.4, 12.4, 0x9a6a3a), at(14.6, 9.6, 3.6, 16, 11.4, 12.4, 0x9a6a3a), at(4.4, 10, 4.4, 11.6, 14.4, 11.6, 0x9a6a3a), at(4.3, 10, 4.3, 11.7, 11, 11.7, DEEP)]);
hat("Beanie", "beanie", [at(4.2, 8.4, 4.2, 11.8, 10, 11.8, WHITE), at(4.4, 10, 4.4, 11.6, 13, 11.6, RED), at(6.6, 13, 6.6, 9.4, 15.6, 9.4, WHITE)]);
hat("Golden crown", "crown", [at(4.2, 9, 4.2, 11.8, 11, 11.8, GOLD), ...[4.2, 7.2, 10.2].flatMap(x => [4.2, 10.4].map(z => at(x, 11, z, x + 1.6, 14, z + 1.4, GOLD))), at(7.2, 9.4, 3.9, 8.8, 10.6, 4.3, RED)]);
hat("Party hat", "party hat", [at(4.6, 9, 4.6, 11.4, 11, 11.4, PINK), at(5.6, 11, 5.6, 10.4, 14, 10.4, YELLOW), at(6.6, 14, 6.6, 9.4, 17, 9.4, SKY), at(7.2, 17, 7.2, 8.8, 18.6, 8.8, WHITE)]);
hat("Sun hat", "sun hat", [at(0, 9, 0, 16, 9.8, 16, 0xf0dca0), at(4.4, 9.8, 4.4, 11.6, 13, 11.6, 0xf0dca0), at(4.3, 9.8, 4.3, 11.7, 11.2, 11.7, PINK)]);
hat("Baseball cap", "cap", [at(4.4, 9, 4.4, 11.6, 12.4, 11.6, BLUE), at(4.6, 9, 0.6, 11.4, 9.8, 4.4, WHITE)]);
hat("Bunny ears", "bunny ears", [at(4.2, 9, 7, 11.8, 10, 9, WHITE), ...[4.8, 9.2].flatMap(x => [at(x, 10, 7, x + 2, 18, 9, WHITE), at(x + 0.5, 11, 6.8, x + 1.5, 17, 7.1, PINK)])]);

// ---------- Shoes and sunglasses ----------
const shoes = (name, color, sole, more = []) => wear(name, "shoes", color, [...[2, 9].flatMap(x => [at(x, 0, 2, x + 5, 1.2, 14, sole), at(x, 1.2, 2.6, x + 5, 3.6, 14, color), at(x, 3.6, 8, x + 5, 6.4, 14, color)]), ...more]);
shoes("Red sneakers", RED, WHITE, [2, 9].flatMap(x => [4.4, 6].map(z => at(x + 1, 3.6, z, x + 4, 4, z + 0.8, WHITE))));
shoes("Blue sneakers", BLUE, WHITE);
shoes("Rain boots", YELLOW, BLACK, [2, 9].map(x => at(x, 6.4, 8, x + 5, 11, 14, YELLOW)));
shoes("Cowboy boots", 0x8a5028, DEEP, [2, 9].map(x => at(x, 6.4, 8, x + 5, 12, 14, 0x8a5028)));
shoes("Golden shoes", GOLD, 0xc89020);
const glasses = (name, color, frame) => wear(name, "glasses", color, [at(5, 0, 5, 11, 1, 11, DEEP), at(7, 1, 7, 9, 5, 9, DEEP), at(1.6, 5, 5, 7, 9, 6, color), at(9, 5, 5, 14.4, 9, 6, color), at(1.6, 8.6, 4.8, 14.4, 9.6, 6.2, frame), at(1.6, 8.4, 6, 2.4, 9.4, 13, frame), at(13.6, 8.4, 6, 14.4, 9.4, 13, frame)]);
glasses("Sunglasses", BLACK, BLACK);
glasses("Pink sunglasses", PINK, WHITE);

// ---------- In the shop ----------
const says = (...lines) => ({ says: lines });
const row = (colors, low = 9) => colors.map((c, i) => at(1.6 + i * 1.86, low - (i % 3), 4.4, 3 + i * 1.86, 22, 11.6, c));
const rail = [at(0, 0, 4, 1.2, 25, 5.2, STEEL), at(0, 0, 10.8, 1.2, 25, 12, STEEL), at(14.8, 0, 4, 16, 25, 5.2, STEEL), at(14.8, 0, 10.8, 16, 25, 12, STEEL), at(0, 23, 7.4, 16, 24, 8.6, STEEL)];
add("Clothes rack", "Press T to look through the clothes", { iron: 3, 6: 4 }, [...rail, ...row([RED, SKY, YELLOW, PURPLE, WHITE, GREEN, ORANGE])], says("Swish, swish, swish. So many shirts!", "Ooh, this one's soft.", "This one still has a sandwich in the pocket."));
add("Dress rack", "Press T to look through the dresses", { iron: 3, 6: 4 }, [...rail, ...row([PINK, TEAL, 0xf8b8d0, BLUE, RED, YELLOW, PURPLE], 4)], says("Twirly ones, sparkly ones, and one with pockets!", "Which one is best for dancing?"));
add("Folded shirts", "Press T to unfold one", { 7: 4, 6: 3 }, [at(0, 8, 1, 16, 9.4, 15, WOOD), ...[[0.6, 1.6], [14, 1.6], [0.6, 13], [14, 13]].map(([x, z]) => at(x, 0, z, x + 1.4, 8, z + 1.4, DEEP)), ...[[RED, WHITE, BLUE], [YELLOW, GREEN, PINK]].flatMap((s, i) => s.map((c, y) => at(1.4 + i * 7, 9.4 + y * 1.5, 3, 7.4 + i * 7, 10.8 + y * 1.5, 12, c)))], { ...says("You unfold one... and now you can't fold it back. Run!", "So neat! It took someone all morning."), thin: false });
add("Shoe shelf", "Press T to look at the shoes", { 7: 4 }, [at(0, 0, 7, 1.2, 28, 16, WOOD), at(14.8, 0, 7, 16, 28, 16, WOOD), at(0, 0, 15, 16, 28, 16, DEEP), ...[0, 7, 14, 21, 27].map(y => at(1.2, y, 7, 14.8, y + 1, 15, WOOD)), ...[[RED, SKY, BLACK], [YELLOW, PINK, WHITE], [BLACK, GREEN, ORANGE], [PURPLE, GOLD, BLUE]].flatMap((r, i) => r.flatMap((c, k) => [at(2 + k * 4.4, 1 + i * 7, 8, 5 + k * 4.4, 2.8 + i * 7, 14, c), at(2 + k * 4.4, 2.8 + i * 7, 11, 5 + k * 4.4, 4.6 + i * 7, 14, c)]))], says("Do they have these in extra bouncy?", "Two left shoes! Perfect for dancing badly."));
add("Hat rack", "Press T to look at the hats", { 7: 4 }, [at(3, 0, 3, 13, 1.2, 13, DEEP), at(7, 1.2, 7, 9, 30, 9, DEEP), ...[[1, 24, RED], [10, 24, BLUE], [1, 16, YELLOW], [10, 16, GREEN], [1, 8, PINK], [10, 8, WHITE]].flatMap(([x, y, c]) => [at(x - 0.6, y, 4.6, x + 5.6, y + 0.8, 11.4, c), at(x + 0.6, y + 0.8, 5.8, x + 4.4, y + 3.6, 10.2, c)]), at(5, 30, 5, 11, 33, 11, BLACK), at(3, 29.4, 3, 13, 30.2, 13, BLACK)], says("Hats for every kind of head!", "You try on six hats at once. Fancy!"));
const mannequin = (name, top, bottom, art = []) => add(name, "Press T to say hello", { 7: 3, 6: 3 }, [at(3, 0, 4, 13, 1, 12, STEEL), at(4.6, 1, 6, 7.4, 13, 10, bottom), at(8.6, 1, 6, 11.4, 13, 10, bottom), at(4, 12, 5.6, 12, 23, 10.4, top), at(1.4, 13, 6.4, 4, 22.6, 9.6, top), at(12, 13, 6.4, 14.6, 22.6, 9.6, top), at(1.6, 11, 6.6, 3.8, 13, 9.4, SKIN), at(12.2, 11, 6.6, 14.4, 13, 9.4, SKIN), at(7, 23, 7, 9, 24, 9, SKIN), at(4.6, 24, 4.8, 11.4, 31, 11.4, SKIN), ...art], says("It says nothing. It is a mannequin.", "Did it just blink? No... it couldn't have.", "Great outfit!"));
mannequin("Mannequin", TEAL, DENIM, [at(4.4, 30, 4.6, 11.6, 32.6, 11.6, RED), at(4.6, 30, 2, 11.4, 30.8, 4.6, RED), at(4, 21, 5, 12, 23, 11, YELLOW)]);
mannequin("Mannequin in a dress", PINK, SKIN, [at(3, 9, 4.4, 13, 13, 11.6, PINK), at(2, 5, 3.4, 14, 9, 12.6, PINK), at(1.9, 4.6, 3.3, 14.1, 5.8, 12.7, WHITE), at(1.6, 30, 1.8, 14.4, 30.8, 14.4, 0xf0dca0), at(4.6, 30.8, 4.8, 11.4, 33.4, 11.4, 0xf0dca0)]);
mannequin("Mannequin in a suit", BLACK, BLACK, [at(6, 14, 5.3, 10, 23, 5.7, WHITE), at(7.4, 15, 5, 8.6, 22, 5.4, RED), at(3, 30, 3.2, 13, 31, 13, BLACK), at(4.8, 31, 5, 11.2, 36, 11.2, BLACK)]);
add("Changing room", "Press T to try on a surprise outfit", { 7: 6, 6: 4 }, [at(0, 0, 2, 1, 32, 16, WHITE), at(15, 0, 2, 16, 32, 16, WHITE), at(0, 0, 15, 16, 32, 16, WHITE), at(0, 31, 1, 16, 32.4, 16, PURPLE), at(0, 28, 2.2, 16, 28.8, 3, STEEL), ...[0, 1, 2, 3, 4].map(i => at(1 + i * 1.9, 3, 2 + (i % 2) * 0.6, 2.9 + i * 1.9, 28.4, 2.8 + (i % 2) * 0.6, i % 2 ? 0xe070a0 : PINK)), at(11, 8, 14.6, 14.6, 26, 15, SKY)], { does: "outfit" });
add("Clothes counter", "Press T to ring the bell", { 7: 5 }, [at(0, 0, 4, 16, 11, 16, WHITE), at(-0.01, 11, 3, 16.01, 12.2, 16, PURPLE), at(1, 2, 3.7, 15, 9, 4.1, PINK), at(2, 12.2, 7, 8, 15, 13, DARK), at(2, 15, 10, 8, 19, 13, DARK), at(2.6, 15.6, 9.7, 7.4, 18.4, 10.1, 0x7af0a0), at(11, 12.2, 6, 13.6, 13, 8.6, GOLD), at(10, 12.2, 10, 14.6, 18, 13, 0xf8b8d0)], { ...says("Ding! \"Welcome! Everything is free today. It's free every day.\"", "Ding ding! \"That color looks wonderful on you.\""), thin: false });
add("Sale sign", "Everything must go!", { 7: 2 }, [at(7, 0, 9, 9, 10, 11, DEEP), at(4, 0, 6, 12, 1, 14, DEEP), at(0, 9, 8, 16, 21, 9.4, RED), at(1, 10, 7.7, 15, 20, 8.1, YELLOW), ...[[11.6, 12, 14, 13], [11.6, 13, 12.6, 15], [11.6, 15, 14, 16], [13, 16, 14, 17], [11.6, 17, 14, 18], [10, 12, 11, 18], [8, 12, 9, 18], [9, 17, 10, 18], [9, 14.4, 10, 15.4], [6.4, 12, 7.4, 18], [5, 12, 6.4, 13], [3.6, 12, 4.6, 18], [2, 12, 3.6, 13], [2, 14.6, 3.6, 15.6], [2, 17, 3.6, 18]].map(([a, b, c, d]) => at(a, b, 7.4, c, d, 7.8, RED))], says("SALE! Buy one, get one. That's just how shopping works."));

export const CLOTHES = LIST;
