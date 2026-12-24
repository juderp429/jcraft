// A stuffed animal of every type of every animal. Their numbers follow the order of the list in animals.js,
// starting at 5000, so new animals must go at the end of that list or stuffed ones in saved worlds would change.

import { BLOCKS } from "./blocks.js";
import { SPECIES } from "./animals.js";
import { animalBoxes } from "./creatures.js";

const soft = c => [16, 8, 0].reduce((sum, n) => sum | Math.round(((c >> n) & 255) * 0.86 + 34) << n, 0); // a little paler, like cloth
function sew(type) {
  const boxes = animalBoxes(type), low = [0, 1, 2].map(i => Math.min(...boxes.map(b => b[i]))), high = [0, 1, 2].map(i => Math.max(...boxes.map(b => b[i + 3])));
  const k = Math.min(15 / (high[0] - low[0]), 15 / (high[1] - low[1]), 16 / (high[2] - low[2]));
  const x = v => 8 + (v - (low[0] + high[0]) / 2) * k, y = v => (v - low[1]) * k, z = v => 8 + (v - (low[2] + high[2]) / 2) * k;
  return boxes.map(([a, b, c, d, e, f, color]) => [x(a), y(b), z(c), x(d), y(e), z(f), 14, soft(color), false]);
}

export const STUFFED_FROM = 5000;
export const STUFFED = SPECIES.flatMap(species => species.types.map(type => ({ species, type })));
STUFFED.forEach(({ species, type }, i) => {
  let shape;
  BLOCKS[STUFFED_FROM + i] = {
    name: `Stuffed: ${type.name}`, kind: species.name, use: "Press T to hug it", thin: true, stuffed: true, cost: { 6: 5 }, group: "Stuffed animals",
    get shape() { return (shape ??= sew(type)); }, // there are over a thousand, so each is made when it's first seen
    get look() { return this.shape.map(([a, b, c, d, e, f, ...rest]) => [c, b, 16 - d, f, e, 16 - a, ...rest]); }, // the picture is from the side
  };
});
