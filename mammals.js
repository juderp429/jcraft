// What four-legged animals look like: mammals, and the dinosaurs that walk on four legs. Made of parts from sculpt.js.
// Each body shape says how long the legs are, how wide and tall the chest, tummy and hips are, and so on.

import { rgb, mix, hash, skin, tube, ball, both, WHITE, BLACK } from "./sculpt.js";

export const BONE = 0xe8dcc0, IVORY = 0xfaf4e2, HORN = 0x5a4a3c, NOSE = 0x2a2224, PINK = 0xe8a09a;

// An eye with a coloured ring, a pupil and a shine. side is 1 or -1, ahead is how much it looks forward.
export function eye(x, y, z, r, color, side, ahead = 0.55, slit = false) {
  const out = Math.sqrt(1 - ahead * ahead), at = (k, up = 0) => [x + side * out * r * k, y + up * r, z - ahead * r * k];
  return [ball(...at(0), r, r, r, color, { sides: 8 }), ball(...at(0.42), r * (slit ? 0.36 : 0.68), r * 0.7, r * 0.68, BLACK, { sides: 8 }), ball(x + side * out * r * 0.86 - 0.1 * r * side, y + r * 0.38, z - ahead * r * 0.86 - r * 0.16, r * 0.24, r * 0.24, r * 0.24, 0xffffff, { sides: 6 })];
}
const base = { leg: 0.42, L: 0.42, chest: [0.15, 0.18], waist: [0.125, 0.145], rump: [0.14, 0.165], slope: 0, neck: [0.16, 0.15], neckR: [0.11, 0.085], skull: [0.1, 0.095, 0.1], muz: [0.05, 0.048, 0.13], drop: 0.03, legR: 0.038, foot: "paw", ear: "point", earSize: 0.1, tail: "short", iris: 0x8a5a2a, eyeR: 0.026, nose: NOSE };
const SHAPES = {
  horse: { leg: 0.6, L: 0.45, chest: [0.15, 0.2], waist: [0.15, 0.18], rump: [0.165, 0.195], neck: [0.34, 0.25], neckR: [0.13, 0.075], skull: [0.07, 0.09, 0.11], muz: [0.046, 0.052, 0.24], drop: 0.17, legR: 0.038, foot: "hoof", earSize: 0.085, tail: "hair", iris: 0x3a2416 },
  cow: { leg: 0.38, L: 0.5, chest: [0.21, 0.25], waist: [0.235, 0.255], rump: [0.2, 0.225], neck: [0.02, 0.2], neckR: [0.17, 0.11], skull: [0.105, 0.11, 0.11], muz: [0.08, 0.072, 0.17], drop: 0.1, legR: 0.05, foot: "hoof", ear: "side", earSize: 0.13, tail: "tuft", iris: 0x2e1c12 },
  bison: { leg: 0.34, L: 0.46, chest: [0.23, 0.33], waist: [0.18, 0.23], rump: [0.16, 0.19], slope: 0.03, neck: [-0.16, 0.16], neckR: [0.22, 0.16], skull: [0.13, 0.14, 0.13], muz: [0.08, 0.07, 0.13], drop: 0.1, legR: 0.048, foot: "hoof", ear: "side", earSize: 0.09, tail: "tuft", iris: 0x2e1c12 },
  pig: { leg: 0.22, L: 0.42, chest: [0.19, 0.2], waist: [0.215, 0.22], rump: [0.19, 0.2], neck: [-0.03, 0.12], neckR: [0.17, 0.14], skull: [0.125, 0.125, 0.12], muz: [0.066, 0.06, 0.13], drop: 0.05, legR: 0.046, foot: "hoof", ear: "flop", earSize: 0.11, tail: "curl", snout: true, iris: 0x3a5a8a },
  sheep: { leg: 0.32, L: 0.36, chest: [0.2, 0.2], waist: [0.225, 0.22], rump: [0.2, 0.2], neck: [0.1, 0.14], neckR: [0.12, 0.09], skull: [0.08, 0.085, 0.1], muz: [0.05, 0.05, 0.12], drop: 0.06, legR: 0.032, foot: "hoof", ear: "side", earSize: 0.11, tail: "short", wool: 0.16, iris: 0xc8a040, slit: true },
  goat: { leg: 0.4, L: 0.38, chest: [0.135, 0.185], waist: [0.15, 0.175], rump: [0.14, 0.165], neck: [0.19, 0.16], neckR: [0.1, 0.07], skull: [0.07, 0.08, 0.1], muz: [0.045, 0.045, 0.13], drop: 0.07, legR: 0.032, foot: "hoof", ear: "side", earSize: 0.12, beard: true, iris: 0xd8b040, slit: true },
  deer: { leg: 0.58, L: 0.38, chest: [0.115, 0.165], waist: [0.105, 0.135], rump: [0.125, 0.155], neck: [0.31, 0.17], neckR: [0.09, 0.055], skull: [0.065, 0.07, 0.09], muz: [0.036, 0.038, 0.13], drop: 0.05, legR: 0.026, foot: "hoof", ear: "leaf", earSize: 0.13, tail: "flag", iris: 0x2a1a10, eyeR: 0.027 },
  camel: { leg: 0.62, L: 0.42, chest: [0.17, 0.22], waist: [0.15, 0.185], rump: [0.14, 0.17], neck: [0.34, 0.36], dip: 0.17, neckR: [0.11, 0.07], skull: [0.075, 0.08, 0.1], muz: [0.055, 0.055, 0.14], drop: 0.05, legR: 0.04, foot: "pad", ear: "round", earSize: 0.05, tail: "tuft", iris: 0x2a1a10 },
  llama: { leg: 0.48, L: 0.36, chest: [0.17, 0.19], waist: [0.18, 0.19], rump: [0.17, 0.185], neck: [0.52, 0.14], neckR: [0.1, 0.075], skull: [0.075, 0.08, 0.085], muz: [0.045, 0.045, 0.1], drop: 0.02, legR: 0.038, foot: "hoof", ear: "banana", earSize: 0.13, wool: 0.1, iris: 0x2a1a10, eyeR: 0.028 },
  dog: { leg: 0.4, L: 0.37, chest: [0.125, 0.17], waist: [0.098, 0.12], rump: [0.115, 0.14], neck: [0.17, 0.14], neckR: [0.105, 0.085], skull: [0.092, 0.088, 0.095], muz: [0.044, 0.043, 0.135], drop: 0.03, legR: 0.035, tail: "dog" },
  cat: { leg: 0.33, L: 0.37, chest: [0.105, 0.125], waist: [0.1, 0.115], rump: [0.112, 0.13], neck: [0.13, 0.12], neckR: [0.085, 0.08], skull: [0.11, 0.1, 0.1], muz: [0.045, 0.034, 0.045], drop: 0.035, legR: 0.032, tail: "cat", iris: 0x9ac83a, eyeR: 0.034, ahead: 0.82, slit: true, nose: PINK, whiskers: true, earSize: 0.1 },
  lion: { leg: 0.38, L: 0.47, chest: [0.15, 0.18], waist: [0.12, 0.14], rump: [0.135, 0.165], neck: [0.1, 0.16], neckR: [0.13, 0.11], skull: [0.115, 0.11, 0.115], muz: [0.066, 0.052, 0.08], drop: 0.035, legR: 0.05, tail: "cat", ear: "round", earSize: 0.065, iris: 0xd8a830, ahead: 0.8, nose: 0x8a4a42, whiskers: true },
  hyena: { leg: 0.44, L: 0.37, chest: [0.135, 0.19], waist: [0.11, 0.14], rump: [0.105, 0.13], slope: 0.1, neck: [0.14, 0.17], neckR: [0.12, 0.095], skull: [0.1, 0.095, 0.1], muz: [0.055, 0.05, 0.12], drop: 0.035, legR: 0.038, ear: "round", earSize: 0.085, tail: "bush" },
  bear: { leg: 0.32, L: 0.44, chest: [0.21, 0.235], waist: [0.22, 0.235], rump: [0.21, 0.225], neck: [0.02, 0.18], neckR: [0.17, 0.13], skull: [0.135, 0.125, 0.125], muz: [0.06, 0.052, 0.12], drop: 0.04, legR: 0.078, ear: "round", earSize: 0.07, iris: 0x4a2c18 },
  koala: { leg: 0.24, L: 0.28, chest: [0.17, 0.18], waist: [0.2, 0.2], rump: [0.2, 0.19], neck: [0.1, 0.1], neckR: [0.13, 0.12], skull: [0.15, 0.135, 0.12], muz: [0.06, 0.05, 0.03], drop: 0.03, legR: 0.058, ear: "round", earSize: 0.13, iris: 0x4a2c18, bigNose: true, ahead: 0.8 },
  raccoon: { leg: 0.22, L: 0.32, chest: [0.12, 0.135], waist: [0.135, 0.145], rump: [0.145, 0.155], neck: [0.08, 0.11], neckR: [0.1, 0.085], skull: [0.11, 0.095, 0.095], muz: [0.038, 0.035, 0.085], drop: 0.035, legR: 0.034, tail: "bush", iris: 0x3a2416, eyeR: 0.028, ahead: 0.7 },
  lemur: { leg: 0.36, L: 0.3, chest: [0.105, 0.12], waist: [0.105, 0.115], rump: [0.12, 0.14], slope: -0.05, neck: [0.14, 0.1], neckR: [0.085, 0.075], skull: [0.1, 0.09, 0.09], muz: [0.036, 0.033, 0.08], drop: 0.03, legR: 0.028, tail: "ringed", iris: 0xf0a020, eyeR: 0.036, ahead: 0.75 },
  mouse: { leg: 0.12, L: 0.28, chest: [0.11, 0.11], waist: [0.15, 0.16], rump: [0.15, 0.155], neck: [-0.02, 0.1], neckR: [0.11, 0.09], skull: [0.095, 0.09, 0.11], muz: [0.04, 0.038, 0.08], drop: 0.035, legR: 0.024, ear: "disc", earSize: 0.11, tail: "thin", iris: 0x1a1210, eyeR: 0.03, nose: PINK, whiskers: true },
  chubby: { leg: 0.11, L: 0.3, chest: [0.15, 0.15], waist: [0.18, 0.175], rump: [0.175, 0.17], neck: [-0.03, 0.08], neckR: [0.15, 0.13], skull: [0.125, 0.115, 0.12], muz: [0.055, 0.048, 0.05], drop: 0.035, legR: 0.03, ear: "round", earSize: 0.055, tail: "none", iris: 0x1a1210, eyeR: 0.03, nose: PINK, whiskers: true },
  rabbit: { leg: 0.15, L: 0.27, chest: [0.11, 0.13], waist: [0.145, 0.165], rump: [0.155, 0.17], neck: [0.09, 0.09], neckR: [0.1, 0.085], skull: [0.088, 0.09, 0.1], muz: [0.045, 0.042, 0.05], drop: 0.025, legR: 0.03, ear: "long", earSize: 0.3, tail: "puff", iris: 0x4a2a18, eyeR: 0.032, ahead: 0.35, nose: PINK, whiskers: true, haunch: 1.5 },
  squirrel: { leg: 0.16, L: 0.26, chest: [0.1, 0.11], waist: [0.115, 0.13], rump: [0.14, 0.15], neck: [0.1, 0.09], neckR: [0.085, 0.075], skull: [0.085, 0.085, 0.095], muz: [0.038, 0.036, 0.055], drop: 0.025, legR: 0.026, earSize: 0.09, tail: "squirrel", iris: 0x1a1210, eyeR: 0.032, ahead: 0.4, whiskers: true, haunch: 1.4 },
  otter: { leg: 0.15, L: 0.46, chest: [0.11, 0.115], waist: [0.11, 0.115], rump: [0.12, 0.125], neck: [0.07, 0.14], neckR: [0.095, 0.085], skull: [0.092, 0.078, 0.095], muz: [0.045, 0.036, 0.05], drop: 0.02, legR: 0.034, ear: "round", earSize: 0.04, tail: "thick", iris: 0x1a1210, eyeR: 0.022, whiskers: true },
  badger: { leg: 0.16, L: 0.4, chest: [0.15, 0.14], waist: [0.175, 0.16], rump: [0.17, 0.155], neck: [0, 0.14], neckR: [0.13, 0.1], skull: [0.095, 0.085, 0.1], muz: [0.042, 0.038, 0.1], drop: 0.03, legR: 0.042, ear: "round", earSize: 0.045, tail: "bush", iris: 0x1a1210, eyeR: 0.02 },
  hedgehog: { leg: 0.09, L: 0.27, chest: [0.15, 0.15], waist: [0.18, 0.19], rump: [0.155, 0.15], neck: [-0.06, 0.06], neckR: [0.11, 0.09], skull: [0.085, 0.08, 0.09], muz: [0.03, 0.028, 0.09], drop: 0.02, legR: 0.024, ear: "round", earSize: 0.045, tail: "none", iris: 0x1a1210 },
  elephant: { leg: 0.5, L: 0.43, chest: [0.25, 0.29], waist: [0.27, 0.3], rump: [0.235, 0.27], neck: [0.1, 0.16], neckR: [0.21, 0.17], skull: [0.165, 0.19, 0.16], muz: [0.09, 0.1, 0.06], drop: 0.06, legR: 0.09, foot: "pad", ear: "elephant", earSize: 0.3, tail: "tuft", iris: 0x6a4420, eyeR: 0.022, bald: true },
  rhino: { leg: 0.32, L: 0.5, chest: [0.235, 0.255], waist: [0.26, 0.265], rump: [0.23, 0.24], neck: [-0.06, 0.2], neckR: [0.19, 0.14], skull: [0.115, 0.115, 0.13], muz: [0.08, 0.075, 0.2], drop: 0.1, legR: 0.075, foot: "pad", ear: "round", earSize: 0.085, tail: "tuft", iris: 0x3a2416, eyeR: 0.02, bald: true },
  hippo: { leg: 0.2, L: 0.5, chest: [0.25, 0.25], waist: [0.285, 0.275], rump: [0.25, 0.245], neck: [0, 0.16], neckR: [0.21, 0.17], skull: [0.14, 0.125, 0.13], muz: [0.125, 0.1, 0.2], drop: 0.05, legR: 0.075, foot: "pad", ear: "round", earSize: 0.045, tail: "short", iris: 0x3a2416, bald: true, wideNose: true },
  tapir: { leg: 0.3, L: 0.44, chest: [0.18, 0.2], waist: [0.2, 0.205], rump: [0.19, 0.2], neck: [0.06, 0.16], neckR: [0.15, 0.11], skull: [0.095, 0.1, 0.11], muz: [0.05, 0.055, 0.15], drop: 0.06, legR: 0.046, foot: "hoof", ear: "round", earSize: 0.07, tail: "short", droop: true },
  giraffe: { leg: 0.74, L: 0.34, chest: [0.16, 0.23], waist: [0.135, 0.165], rump: [0.125, 0.155], slope: 0.12, neck: [0.98, 0.34], neckR: [0.13, 0.062], skull: [0.072, 0.07, 0.09], muz: [0.045, 0.045, 0.16], drop: 0.06, legR: 0.038, foot: "hoof", ear: "leaf", earSize: 0.1, tail: "tuft", iris: 0x2a1a10, eyeR: 0.026 },
  armadillo: { leg: 0.13, L: 0.34, chest: [0.13, 0.13], waist: [0.17, 0.17], rump: [0.14, 0.13], neck: [-0.05, 0.12], neckR: [0.09, 0.07], skull: [0.07, 0.065, 0.09], muz: [0.03, 0.028, 0.12], drop: 0.04, legR: 0.03, ear: "long", earSize: 0.11, tail: "lizard", iris: 0x1a1210, eyeR: 0.018, bald: true },
  sauropod: { leg: 0.5, L: 0.46, chest: [0.22, 0.25], waist: [0.245, 0.27], rump: [0.21, 0.245], neck: [0.95, 0.72], neckR: [0.15, 0.06], skull: [0.066, 0.062, 0.08], muz: [0.05, 0.038, 0.09], drop: 0.015, legR: 0.082, foot: "pad", tail: "sauropod", iris: 0xd89a30, bald: true },
  horned: { leg: 0.3, L: 0.46, chest: [0.21, 0.23], waist: [0.245, 0.25], rump: [0.21, 0.235], neck: [-0.02, 0.18], neckR: [0.17, 0.14], skull: [0.13, 0.125, 0.14], muz: [0.075, 0.085, 0.16], drop: 0.08, legR: 0.07, foot: "pad", tail: "saur", iris: 0xe0a030, bald: true, beak: true },
  plated: { leg: 0.27, L: 0.48, chest: [0.17, 0.18], waist: [0.23, 0.28], rump: [0.2, 0.22], neck: [-0.14, 0.24], neckR: [0.12, 0.075], skull: [0.066, 0.06, 0.09], muz: [0.042, 0.036, 0.1], drop: 0.03, legR: 0.062, foot: "pad", tail: "saur", iris: 0xe0a030, bald: true },
  armoured: { leg: 0.2, L: 0.5, chest: [0.25, 0.17], waist: [0.32, 0.2], rump: [0.25, 0.17], neck: [-0.02, 0.16], neckR: [0.15, 0.11], skull: [0.12, 0.085, 0.11], muz: [0.075, 0.055, 0.08], drop: 0.03, legR: 0.06, foot: "pad", tail: "saur", iris: 0xe0a030, bald: true },
  duckbill: { leg: 0.46, L: 0.42, chest: [0.15, 0.19], waist: [0.18, 0.215], rump: [0.17, 0.205], slope: -0.05, neck: [0.24, 0.24], neckR: [0.11, 0.075], skull: [0.082, 0.085, 0.1], muz: [0.066, 0.036, 0.16], drop: 0.05, legR: 0.055, foot: "pad", tail: "saur", iris: 0xe0a030, bald: true, duck: true },
};
// Which shape an animal has, from its species and its own name
const WHICH = [
  [/long necks/, "sauropod"], [/Dinosaur: horned/, "horned"], [/duck-billed/, "duckbill"], [/^Mouse.*(Hamster|hamster|Guinea pig|Capybara|vole|Lemming|Mole|Agouti)/, "chubby"], [/^Mouse.*(Jerboa)/, "rabbit"], [/^Mouse/, "mouse"],
  [/Elephant|[Mm]ammoth|Mastodon|Deinotherium/, "elephant"], [/Rhino|[Rr]hinoceros|Elasmotherium|Megacerops|Brontotherium|Uintatherium/, "rhino"], [/Hippo /, "hippo"], [/Dire wolf|Hyaenodon|Thylacine|Raccoon dog/, "dog"], [/Andrewsarchus/, "hyena"], [/Cave bear|ground sloth/, "bear"], [/Smilodon|Cave lion|Thylacoleo/, "lion"],
  [/Glyptodon|Armadillo/, "armadillo"], [/Irish elk|Deer|Antelope|Eohippus/, "deer"], [/Paraceratherium|Indricotherium/, "camel"], [/Entelodont|^Pig|Feral hog|boar/, "pig"], [/Diprotodon/, "bear"], [/Kangaroo/, "kangaroo"], [/Feral goat|Goat/, "goat"], [/Horse|Donkey|donkey|Zebra/, "horse"], [/Bison/, "bison"], [/Cow|buffalo/, "cow"],
  [/Sheep/, "sheep"], [/Llama/, "llama"], [/Camel/, "camel"], [/Hyena/, "hyena"], [/Lion |Tiger|Leopard/, "lion"], [/Cat |Wild cat/, "cat"], [/Dog|Wolf|Fox/, "dog"], [/Koala/, "koala"], [/Giraffe/, "giraffe"], [/Tapir/, "tapir"], [/Lemur/, "lemur"], [/Red panda|Raccoon/, "raccoon"], [/Bear|Sloth|Wombat/, "bear"],
  [/Rabbit|Jerboa/, "rabbit"], [/Squirrel/, "squirrel"], [/Hedgehog/, "hedgehog"], [/Badger|Skunk/, "badger"], [/Weasel|mongoose|mink/, "otter"], [/Hamster|hamster|Guinea pig|Capybara|vole|Lemming|Mole|Agouti|Nutria|Muskrat/, "chubby"], [/\brat\b/, "mouse"],
];
export function shapeName(type) {
  const text = `${type.kin} ${type.name}`, found = WHICH.find(([words]) => words.test(type.number ? type.kin + " " : text))?.[1];
  if (/plated/.test(type.kin)) return type.traits.has("plates") ? "plated" : "armoured";
  return found ?? "dog";
}
// How its markings look
function looks(type, name) {
  const t = type.name, look = { shaded: 0.16 };
  if (/giraffe/i.test(t)) Object.assign(look, { net: true, spots: 7.4 });
  else if (/leopard|[Jj]aguar|Ocelot/.test(t) && name === "lion" || /Ocelot|Bengal cat/.test(t)) Object.assign(look, { rings: true, spots: 9 });
  else if (/Cheetah|Serval|Dalmatian/.test(t)) Object.assign(look, { spots: 11, dot: 0.27 });
  if (/zebra/i.test(t)) Object.assign(look, { stripes: 11, thick: 0.02, plain: true });
  else if (/tiger/i.test(t)) Object.assign(look, { stripes: 10, thick: 0.52 });
  if (name === "cow") look.patches = 3.6;
  if (/panda$/i.test(t) && !/red/i.test(t)) look.special = (zone, x, y, z) => (zone === "leg" || zone === "body" && z < -0.18 && z > -0.36 ? rgb(type.second) : rgb(type.main));
  if (/Malayan tapir/.test(t)) look.special = (zone, x, y, z) => rgb(zone === "body" && z > -0.1 && y > 0.3 ? type.second : type.main);
  if (/Gemsbok/.test(t)) look.special = (zone, x, y, z, nx, ny) => (zone === "body" && Math.abs(ny + 0.35) < 0.18 || zone === "leg" && y > 0.3 ? rgb(type.second) : null);
  if (name === "hyena" || name === "elephant" || name === "rhino") look.plain = true;
  return look;
}

const EARS = {
  point: (s, x, y, z, k, out, inside) => [tube([[x * 0.68, y - 0.035, z, k * 0.52, k * 0.2], [x * 0.84, y + k * 0.4, z + 0.005, k * 0.36, k * 0.12], [x * 0.98, y + k * 0.9, z + 0.01, 0.008, 0.007]], out, { sides: 8 }), tube([[x * 0.72, y - 0.01, z - k * 0.16, k * 0.34, 0.01], [x * 0.84, y + k * 0.38, z - k * 0.095, k * 0.22, 0.008], [x * 0.95, y + k * 0.72, z - 0.01, 0.005, 0.004]], inside, { sides: 6 })],
  round: (s, x, y, z, k, out, inside) => [ball(x * 0.95, y + k * 0.25, z, k, k, k * 0.35, out, { sides: 10 }), ball(x * 0.97, y + k * 0.22, z - k * 0.24, k * 0.66, k * 0.66, k * 0.2, inside, { sides: 8 })],
  disc: (s, x, y, z, k, out, inside) => [ball(x + s * k * 0.35, y + k * 0.42, z, k, k, k * 0.14, out, { sides: 12 }), ball(x + s * k * 0.35, y + k * 0.42, z - k * 0.1, k * 0.78, k * 0.78, k * 0.08, inside, { sides: 10 })],
  long: (s, x, y, z, k, out, inside) => [tube([[x * 0.5, y - 0.02, z, 0.028, 0.018], [x * 0.66, y + k * 0.45, z + 0.02, 0.042, 0.016], [x * 0.9, y + k * 0.85, z + 0.05, 0.03, 0.012], [x, y + k, z + 0.06, 0.004, 0.004]], out, { sides: 8 }), tube([[x * 0.52, y + 0.02, z - 0.014, 0.014, 0.006], [x * 0.66, y + k * 0.45, z + 0.006, 0.026, 0.006], [x * 0.9, y + k * 0.83, z + 0.038, 0.012, 0.005]], inside, { sides: 6 })],
  flop: (s, x, y, z, k, out, inside) => [tube([[x * 0.8, y - 0.01, z, 0.02, 0.035], [x + s * k * 0.3, y - k * 0.12, z - 0.01, 0.016, k * 0.42], [x + s * k * 0.42, y - k * 0.75, z - 0.03, 0.014, k * 0.42], [x + s * k * 0.36, y - k * 1.15, z - 0.035, 0.005, 0.01]], out, { sides: 8 })],
  side: (s, x, y, z, k, out, inside) => [tube([[x * 0.8, y - 0.035, z, 0.018, 0.018], [x + s * k * 0.5, y - 0.03, z - 0.01, 0.017, k * 0.32], [x + s * k, y - 0.055, z - 0.005, 0.004, 0.008]], out, { sides: 8 }), tube([[x * 0.95, y - 0.035, z - 0.014, 0.006, 0.01], [x + s * k * 0.5, y - 0.034, z - 0.026, 0.008, k * 0.18], [x + s * k * 0.85, y - 0.05, z - 0.014, 0.003, 0.005]], inside, { sides: 6 })],
  leaf: (s, x, y, z, k, out, inside) => [tube([[x * 0.7, y - 0.03, z, 0.018, 0.016], [x + s * k * 0.42, y + k * 0.34, z, k * 0.27, 0.014], [x + s * k * 0.85, y + k * 0.72, z + 0.01, 0.005, 0.004]], out, { sides: 8 }), tube([[x * 0.8, y - 0.01, z - 0.012, 0.01, 0.005], [x + s * k * 0.42, y + k * 0.34, z - 0.012, k * 0.16, 0.007], [x + s * k * 0.75, y + k * 0.62, z - 0.002, 0.004, 0.003]], inside, { sides: 6 })],
  banana: (s, x, y, z, k, out) => [tube([[x * 0.7, y - 0.02, z, 0.026, 0.02], [x * 0.95, y + k * 0.55, z + 0.01, 0.03, 0.018], [x * 0.72, y + k, z, 0.004, 0.004]], out, { sides: 8 })],
  elephant: (s, x, y, z, k, out, inside) => [tube([[x * 0.8, y - 0.12, z + 0.03, 0.03, 0.12], [x + s * k * 0.4, y - 0.1, z + 0.09, 0.016, k * 0.62], [x + s * k * 0.85, y - 0.12, z + 0.16, 0.012, k * 0.5], [x + s * k * 1.05, y - 0.16, z + 0.19, 0.005, k * 0.2]].map(([a, b, c, w, h]) => [a, b, c, h, w]), out, { sides: 12 })],
};

export function quad(type) {
  const { main, second, traits } = type, has = t => traits.has(t), name = shapeName(type);
  if (name === "kangaroo") return kangaroo(type, has);
  const p = { ...base, ...SHAPES[name] }, t = type.name, saur = has("saur");
  if (name === "horse" && /[Dd]onkey/.test(type.kin + t)) Object.assign(p, { leg: 0.5, neck: [0.24, 0.22], ear: "long", earSize: 0.2, tail: "tuft" });
  if (/Zebra/.test(type.kin)) Object.assign(p, { leg: 0.5, neck: [0.26, 0.22], earSize: 0.11, ear: "leaf" });
  if (/Moose/.test(t)) Object.assign(p, { chest: [0.16, 0.22], muz: [0.06, 0.06, 0.19], neck: [0.16, 0.2] });
  if (/Dachshund|Corgi|Basset/i.test(t)) p.leg = 0.2;
  if (/Pug|Bulldog|bulldog|Boxer|Persian/i.test(t)) Object.assign(p, { muz: [p.muz[0] * 1.2, p.muz[1], 0.05] });
  if (/Greyhound|Cheetah/i.test(t)) Object.assign(p, { leg: p.leg * 1.15, waist: p.waist.map(v => v * 0.82) });
  if (/Fox/.test(type.kin)) Object.assign(p, { leg: 0.34, earSize: 0.14, tail: "fox", muz: [0.034, 0.034, 0.13], skull: [0.088, 0.08, 0.09], iris: 0xd89a30, slit: true });
  if (/Wolf/.test(type.kin)) Object.assign(p, { tail: "fox", iris: 0xe0b040, neckR: [0.125, 0.095] });
  if (/Wild cat/.test(type.kin) || /Cougar/.test(t)) Object.assign(p, { leg: 0.38, earSize: 0.12, tail: /Cougar|Ocelot|Serval/.test(t) ? "cat" : "short" });
  if (/Skunk/.test(type.kin)) p.tail = "squirrel";
  if (/Ringtail|Common raccoon|Red panda/.test(type.kin + t)) p.tail = "ringed";
  if (/Beaver/.test(t)) Object.assign(p, { chest: [0.15, 0.15], waist: [0.18, 0.18], rump: [0.18, 0.17], tail: "paddle" });
  if (/Meerkat/.test(t)) p.tail = "thin";
  if (/bull|[Hh]amster|Koala/.test(t)) p.tail = "none";
  if (/Mara/.test(t)) Object.assign(p, { leg: 0.34, ear: "long", earSize: 0.16 });
  if (/Protoceratops|Psittacosaurus/.test(t)) p.leg = 0.24;
  if (/anteater/.test(t)) Object.assign(p, { ...SHAPES.badger, leg: 0.24, skull: [0.06, 0.06, 0.1], muz: [0.026, 0.026, 0.34], tail: "fox", drop: 0.1 });
  if (/Pangolin/.test(t)) p.tail = "saur";
  if (has("longears")) Object.assign(p, { ear: name === "rabbit" || name === "armadillo" ? "long" : "point", earSize: Math.max(p.earSize, name === "dog" ? 0.22 : 0.13) });
  if (has("bigears") && name !== "elephant" && name !== "mouse" && name !== "koala") Object.assign(p, { ear: "disc", earSize: 0.12 });
  if (has("flop") && !has("pointed") && /dog|rabbit/.test(name)) Object.assign(p, { ear: "flop", earSize: name === "rabbit" ? 0.24 : 0.13 });
  if (has("bushy") && p.tail === "dog") p.tail = "fox";
  if (has("long") && !saur) p.L *= 1.1;
  if (has("low") && !saur) p.leg = Math.min(p.leg, 0.22);
  if (saur && has("long")) p.L *= 1.12;
  const shag = p.wool ?? (has("fluffy") ? 0.13 : 0), puff = has("fluffy") ? 1.1 : 1, look = looks(type, name), paint = skin(has, main, second, look), M = rgb(main), S = rgb(second), tips = has("tips");
  const pale = mix(M, WHITE, 0.5), end = tips ? S : M, face = name === "sheep" && tips ? S : M, inner = saur ? M : mix(mix(M, WHITE, 0.25), rgb(0xe8a8a0), 0.5), R = a => a.map(v => v * puff);
  const [chest, waist, rump] = [R(p.chest), R(p.waist), R(p.rump)], L = p.L, top = p.leg + rump[1] * 1.72, high = top + p.slope, parts = [], limbs = [];
  // Body, from the hips to the chest
  parts.push(tube([[0, top - rump[1], L + 0.03, 0.02, 0.03], [0, top - rump[1], L - 0.015, rump[0] * 0.72, rump[1] * 0.75], [0, top - rump[1], L - 0.13, ...rump], [0, (top + high) / 2 - waist[1] * 1.02, L * 0.05, ...waist], [0, high - chest[1], -L + 0.17, ...chest], [0, high - chest[1] * 0.96, -L + 0.03, chest[0] * 0.78, chest[1] * 0.82], [0, high - chest[1] * 0.9, -L - 0.04, chest[0] * 0.3, chest[1] * 0.36]],
    paint("body"), { sides: has("spots") ? 32 : has("stripes") ? 26 : 18, smooth: has("spots") || has("stripes") ? 8 : 4, shag }));
  // Neck
  const hy = high + p.neck[0], hz = -L - p.neck[1], [n0, n1] = p.neckR.map(v => v * (name === "sheep" ? 1 : puff)), from = [0, high - chest[1] * 0.72, -L + 0.12], mid = p.dip ? [0, high - 0.12, -L - p.neck[1] * 0.62] : [0, (from[1] + hy) / 2 + (saur ? 0 : 0.01), (from[2] + hz) / 2 + (p.neck[0] > 0.25 ? 0.035 : 0)];
  parts.push(tube([[...from, n0 * 1.1, n0 * 1.3], [...mid, (n0 + n1) / 2, (n0 + n1) / 2 * 1.14], [0, hy - 0.005, hz + p.skull[2] * 0.4, n1, n1 * 1.06]], paint("neck"), { sides: has("spots") ? 18 : 14, smooth: p.neck[0] > 0.4 ? 14 : 6, shag: shag * 0.8 }));
  // Head: skull, muzzle, jaw and nose
  const [sw, sh, sd] = p.skull, [mw, mh, ml] = p.muz, front = hz - sd * 0.62, ny = hy - p.drop - sh * 0.2, nz = front - ml, nose = tips || has("patches") && /dog|cow/.test(name) && !saur ? S : saur || p.bald ? M : mix(M, pale, name === "lion" || name === "cat" ? 1 : 0.55), headPaint = paint("head"), facePaint = name === "sheep" && tips ? S : headPaint;
  const mask = /Common raccoon|Ringtail|Raccoon dog/.test(t) ? "raccoon" : /Siamese/.test(t) ? "siamese" : null;
  parts.push(ball(0, hy, hz, sw, sh, sd, facePaint, { sides: 14, smooth: 2, shag: shag * 0.3 }));
  if (name !== "elephant") {
    parts.push(tube([[0, hy - sh * 0.1, hz - sd * 0.35, sw * 0.78, sh * 0.78], [0, (hy + ny) / 2 - sh * 0.06, front - ml * 0.18, mw * 1.28, mh * 1.3], [0, ny, front - ml * 0.7, mw * (p.duck ? 1.5 : 1.02), mh], [0, ny - 0.004, nz, mw * (p.duck ? 1.35 : 0.84), mh * 0.78], [0, ny - 0.006, nz - 0.022, mw * 0.3, mh * 0.3]], p.beak ? (x, y, z, ...n) => (z < front - ml * 0.55 ? rgb(0x4a4438) : headPaint(x, y, z, ...n)) : nose === M ? headPaint : (x, y, z, ...n) => (z < front - ml * 0.12 || y < ny - mh * 0.2 ? nose : headPaint(x, y, z, ...n)), { sides: 12, smooth: 3 }));
    parts.push(tube([[0, ny - mh * 0.75, hz - sd * 0.4, mw * 0.95, mh * 0.5], [0, ny - mh * 0.98, front - ml * 0.45, mw * 0.82, mh * 0.42], [0, ny - mh * 0.9, nz + ml * 0.2, mw * (p.duck ? 1.05 : 0.5), mh * 0.28], [0, ny - mh * 0.8, nz + ml * 0.13, 0.008, 0.006]], saur || p.bald ? mix(M, pale, 0.35) : mix(nose, p.foot === "hoof" ? M : WHITE, 0.25), { sides: 10 }));
  }
  const nc = rgb(p.nose);
  if (p.snout) parts.push(tube([[0, ny, nz + 0.01, mw * 1.02, mh * 1.02], [0, ny, nz - 0.03, mw * 1.08, mh * 1.06], [0, ny, nz - 0.036, mw * 0.5, mh * 0.5]], mix(M, rgb(0xf0a0a0), 0.4), { sides: 14, smooth: 1 }), ...both(s => [ball(s * mw * 0.42, ny, nz - 0.036, mw * 0.2, mh * 0.34, 0.008, mix(M, BLACK, 0.75), { sides: 8 })]));
  else if (p.foot === "hoof" || p.bald) { if (name !== "elephant") parts.push(...both(s => [ball(s * mw * (p.duck ? 0.5 : 0.48), ny + mh * (p.wideNose ? 0.75 : 0.28), nz + (p.wideNose ? 0.03 : -0.006), mw * 0.2, mh * 0.2, 0.012, mix(nose, BLACK, 0.8), { sides: 8 })])); if (name === "cow" || name === "bison") parts.push(ball(0, ny + mh * 0.1, nz - 0.012, mw * 0.72, mh * 0.62, 0.02, mix(nose, rgb(0x6a4a48), 0.6), { sides: 12 })); }
  else parts.push(p.bigNose ? ball(0, ny + 0.03, nz - 0.015, 0.035, 0.055, 0.03, nc) : ball(0, ny + mh * 0.5, nz - 0.008, mw * 0.46, mh * 0.34, 0.018, nc, { sides: 8 }));
  if (p.whiskers) parts.push(...both(s => [-1, 0, 1].map(k => tube([[s * mw * 0.7, ny - mh * 0.15, nz + 0.02, 0.0025, 0.0025], [s * (mw + 0.11), ny - mh * 0.1 + k * 0.028, nz + 0.03 + Math.abs(k) * 0.01, 0.0012, 0.0012]], 0xd8d4cc, { sides: 4, smooth: 1 }))));
  if (p.droop) parts.push(tube([[0, ny + 0.01, nz + 0.05, mw, mh], [0, ny - 0.015, nz - 0.04, mw * 0.72, mh * 0.7], [0, ny - 0.07, nz - 0.07, mw * 0.55, mh * 0.5]], headPaint));
  // Eyes
  const ahead = p.ahead ?? 0.5, er = p.eyeR, ex = sw * (ahead > 0.65 ? 0.5 : 0.8), ez = hz - sd * (ahead > 0.65 ? 0.78 : 0.5), ey = hy + sh * 0.22;
  parts.push(...both(s => eye(s * ex, ey, ez, er, /Siamese|husky|White tiger|Snow leopard/i.test(t) ? 0x58a8e8 : p.iris, s, ahead, p.slit)));
  if (/Giant panda/.test(t)) parts.push(...both(s => [ball(s * ex * 1.02, ey - 0.008, ez + 0.01, er * 1.5, er * 1.9, er * 0.9, S)]));
  if (mask) parts.push(...both(s => [ball(s * ex * 0.95, ey - 0.006, ez + 0.012, er * 1.8, er * 1.25, er * 1.1, BLACK)]));
  if (/Cheetah/.test(t)) parts.push(...both(s => [tube([[s * ex * 0.72, ey - 0.02, ez - 0.012, 0.007, 0.007], [s * mw * 0.9, ny, front - ml * 0.3, 0.007, 0.007]], BLACK, { sides: 5 })]));
  if (!saur && !p.bald) parts.push(...both(s => [tube([[s * ex * 0.55, ey + er * 1.15, ez - er * 0.55, 0.004, 0.004], [s * ex, ey + er * 1.3, ez - er * 0.35, er * 0.55, er * 0.34], [s * ex * 1.25, ey + er * 0.9, ez + er * 0.4, 0.004, 0.004]], tips ? M : mix(M, BLACK, 0.12), { sides: 6 })])); // brows
  // Ears and horns
  const up = hy + sh * 0.82;
  if (!saur) parts.push(...both(s => EARS[p.ear](s, s * sw * 0.8, p.ear === "elephant" ? hy + sh * 0.5 : p.ear === "side" ? hy + sh * 0.55 : up, hz + sd * 0.15, p.earSize, tips || /Giant panda|patches/.test(t) || (has("patches") && name === "dog") ? S : /Giant panda/.test(t) ? S : name === "elephant" ? mix(M, BLACK, 0.06) : face, inner)));
  const horn = (s, path, r, color = HORN) => tube(path.map(([a, b, c], i) => [s * a, hy + b, hz + c, r * (1 - i / path.length * 0.92), r * (1 - i / path.length * 0.92)]), color, { sides: 7, smooth: 4 });
  const cut = has("bighorn") || has("curl") || has("antlers");
  if (has("horns") && !cut && !saur) parts.push(...both(s => [name === "giraffe" ? tube([[s * 0.03, up, hz + 0.02, 0.014, 0.014], [s * 0.036, up + 0.09, hz + 0.04, 0.012, 0.012], [s * 0.037, up + 0.105, hz + 0.044, 0.02, 0.02], [s * 0.037, up + 0.12, hz + 0.046, 0.004, 0.004]], (x, y) => (y > up + 0.085 ? BLACK : M), { sides: 8, smooth: 1 })
    : name === "deer" ? horn(s, [[0.03, sh * 0.8, 0], [0.055, sh + 0.12, 0.05], [0.075, sh + 0.24, 0.05], [0.07, sh + 0.36, 0.02]], 0.016, 0x2e2622) : name === "goat" ? horn(s, [[0.03, sh * 0.8, 0], [0.045, sh + 0.12, 0.05], [0.07, sh + 0.17, 0.14], [0.09, sh + 0.14, 0.22]], 0.02) : horn(s, /longhorn/.test(t) ? [[0.07, sh * 0.6, 0.02], [0.25, sh * 0.7, 0], [0.42, sh + 0.02, -0.02], [0.52, sh + 0.14, -0.04]] : [[0.07, sh * 0.6, 0.02], [0.16, sh * 0.65, 0], [0.215, sh + 0.06, -0.03], [0.2, sh + 0.15, -0.05]], name === "bison" ? 0.028 : 0.024, 0xd8ccb0)]));
  if (has("curl")) parts.push(...both(s => [tube(Array.from({ length: 9 }, (_, i) => { const a = i * 0.72 - 0.6, r = 0.1 - i * 0.004; return [s * (sw * 0.7 + i * 0.013), hy + sh * 0.35 + Math.cos(a) * r, hz + 0.05 + Math.sin(a) * r, 0.034 - i * 0.0034, 0.034 - i * 0.0034]; }), 0xc8b48c, { sides: 7, smooth: 2 })]));
  else if (has("bighorn") && !saur) parts.push(...both(s => (/Moose|elk/.test(t) ? [tube([[s * 0.04, up - 0.02, hz, 0.02, 0.02], [s * 0.16, up + 0.05, hz, 0.02, 0.03], [s * 0.3, up + 0.16, hz + 0.02, 0.02, 0.12], [s * 0.4, up + 0.3, hz + 0.02, 0.014, 0.08]].map(([a, b, c, w, h]) => [a, b, c, h, w]), BONE, { sides: 8 }), ...[0, 1, 2, 3].map(k => tube([[s * (0.2 + k * 0.06), up + 0.1 + k * 0.05, hz - 0.01, 0.014, 0.014], [s * (0.22 + k * 0.09), up + 0.22 + k * 0.06, hz - 0.05, 0.004, 0.004]], BONE, { sides: 5 }))] : [horn(s, [[0.04, sh * 0.8, -0.02], [0.07, sh + 0.14, 0.04], [0.11, sh + 0.2, 0.16], [0.14, sh + 0.14, 0.28], [0.15, sh + 0.02, 0.33]], 0.03)])));
  else if (has("antlers")) parts.push(...both(s => [tube([[s * 0.035, up - 0.02, hz, 0.014, 0.014], [s * 0.09, up + 0.1, hz + 0.06, 0.013, 0.013], [s * 0.17, up + 0.24, hz + 0.05, 0.011, 0.011], [s * 0.15, up + 0.4, hz - 0.03, 0.004, 0.004]], BONE, { sides: 6 }), ...[[0.06, 0.05, 0.03, 0.07, 0.14, -0.08], [0.12, 0.16, 0.06, 0.15, 0.28, -0.04], [0.165, 0.25, 0.05, 0.27, 0.36, 0.03]].map(([a, b, c, d, e, f]) => tube([[s * a, up + b, hz + c, 0.01, 0.01], [s * d, up + e, hz + f, 0.003, 0.003]], BONE, { sides: 5 }))]));
  if (has("nosehorn") && !saur) parts.push(tube([[0, ny + mh * 0.6, nz + 0.05, 0.045, 0.05], [0, ny + mh + 0.1, nz + 0.01, 0.03, 0.032], [0, ny + mh + 0.25, nz + 0.04, 0.004, 0.004]], 0xb0a48c, { sides: 8 }), tube([[0, ny + mh * 0.95, nz + 0.14, 0.034, 0.04], [0, ny + mh + 0.12, nz + 0.14, 0.004, 0.004]], 0xb0a48c, { sides: 8 }));
  // Trunk and tusks
  if (name === "elephant") {
    parts.push(tube([[0, hy - 0.02, hz - 0.08, 0.1, 0.11], [0, hy - 0.1, hz - 0.17, 0.075, 0.08], [0, hy - 0.26, hz - 0.215, 0.056, 0.058], [0, hy - 0.42, hz - 0.22, 0.044, 0.044], [0, hy - 0.54, hz - 0.255, 0.036, 0.036], [0, hy - 0.58, hz - 0.33, 0.03, 0.03]], (x, y, z, ...n) => { const c = headPaint(x, y, z, ...n), k = Math.sin(y * 110) > 0.55 ? 0.86 : 1; return c.map(v => v * k); }, { smooth: 7 }), ball(0, hy - 0.16, hz - 0.1, 0.07, 0.05, 0.08, M));
    if (has("tusk")) parts.push(...both(s => [tube([[s * 0.075, hy - 0.13, hz - 0.13, 0.024, 0.024], [s * 0.1, hy - 0.25, hz - 0.22, 0.022, 0.022], ...(has("fluffy") || /mammoth/.test(t) ? [[s * 0.15, hy - 0.34, hz - 0.36, 0.018, 0.018], [s * 0.1, hy - 0.26, hz - 0.5, 0.005, 0.005]] : [[s * 0.1, hy - 0.27, hz - 0.37, 0.005, 0.005]])], IVORY, { sides: 8, smooth: 4 })]));
    if (has("fluffy")) parts.push(ball(0, hy + sh * 0.9, hz, 0.1, 0.08, 0.1, mix(M, S, 0.4), { shag: 0.3 }));
  } else if (has("tusk")) parts.push(...both(s => [/Smilodon|Thyl/.test(t) ? tube([[s * mw * 0.6, ny - mh * 0.3, nz + 0.03, 0.013, 0.016], [s * mw * 0.62, ny - 0.11, nz + 0.03, 0.01, 0.012], [s * mw * 0.6, ny - 0.18, nz + 0.05, 0.003, 0.003]], IVORY, { sides: 7 }) : tube([[s * mw * 0.85, ny - mh * 0.55, nz + 0.05, 0.013, 0.013], [s * (mw + 0.03), ny - 0.01, nz + 0.025, 0.01, 0.01], [s * (mw + 0.03), ny + 0.05, nz + 0.04, 0.003, 0.003]], IVORY, { sides: 7 })]));
  if (p.beard || /Goat|goat/.test(t)) parts.push(tube([[0, ny - mh, nz + 0.06, 0.02, 0.022], [0, ny - mh - 0.1, nz + 0.055, 0.003, 0.003]], mix(M, WHITE, 0.3), { sides: 6 }));
  // Manes, humps and wool
  if (has("bigmane")) parts.push(tube([[0, hy + 0.01, hz - sd * 0.25, sw * 1.2, sh * 1.25], [0, hy + 0.005, hz + 0.03, sw + 0.1, sh + 0.11], [0, hy - 0.07, hz + 0.13, sw + 0.1, sh + 0.15], [0, high - chest[1] * 0.85, -L + 0.12, chest[0] * 1.02, chest[1] * 1.05]], (x, y, z, nx, ny) => mix(S, BLACK, 0.25 * Math.max(0, -ny) + 0.12 * Math.sin(x * 90 + y * 70)), { sides: 18, shag: 0.22, smooth: 3 }));
  if (has("mane")) {
    const spiky = name === "horse", zebra = /Zebra/.test(type.kin), mc = zebra ? (x, y, z) => (Math.sin(z * 60 + y * 40) > 0 ? S : M) : mix(S, BLACK, 0.1), line = [0, 0.25, 0.5, 0.75, 1].map(k => [0, hy + sh * 0.75 + (high - 0.01 - hy - sh * 0.75) * k + Math.sin(k * 3.14) * (spiky ? -0.005 : 0.02), hz + 0.02 + (-L + 0.16 - hz - 0.02) * k]);
    parts.push(tube(line.map(([x, y, z], i) => [x, y + 0.03, z + 0.03, 0.022, i === 4 ? 0.02 : 0.055]), mc, { sides: 8, shag: 0.25 }));
    if (spiky && !zebra) parts.push(tube([[0, hy + sh * 0.9, hz + 0.03, 0.03, 0.03], [0.01, hy + sh * 0.75, hz - sd * 0.75, 0.026, 0.018], [0.015, hy + sh * 0.1, hz - sd * 1.05, 0.006, 0.006]], mc, { sides: 7 }));
  }
  if (name === "bison") parts.push(tube([[0, high - chest[1] * 0.9, -L + 0.3, chest[0] * 0.95, chest[1] * 0.95], [0, high - chest[1] * 0.86, -L + 0.14, chest[0] * 1.1, chest[1] * 1.07], [0, hy + 0.05, hz + 0.1, 0.2, 0.22], [0, hy + 0.06, hz + 0.01, 0.13, 0.14]], S, { sides: 16, shag: 0.16 }), tube([[0, ny - mh, hz - 0.03, 0.05, 0.05], [0, ny - 0.2, hz - 0.03, 0.01, 0.01]], S, { shag: 0.2 }));
  if (has("hump") && name === "camel") for (const z of has("twohump") ? [-0.16, 0.16] : [0]) parts.push(tube([[0, top - 0.08, z, 0.13, 0.17], [0, top + 0.06, z, 0.1, 0.13], [0, top + 0.16, z + 0.01, 0.055, 0.07], [0, top + 0.2, z + 0.015, 0.01, 0.01]], has("twohump") ? mix(M, S, 0.6) : paint("body"), { sides: 14, shag }));
  if (name === "sheep") parts.push(ball(0, up + 0.01, hz + 0.05, sw * 1.05, 0.05, sd * 0.8, M, { shag: 0.25 }));
  if (name === "cow" && !/bull|buffalo/.test(t)) parts.push(ball(0, p.leg - 0.01, L - 0.2, 0.09, 0.06, 0.1, 0xf0b0a8), ...both(s => [0, 1].map(k => tube([[s * 0.04, p.leg - 0.05, L - 0.24 + k * 0.08, 0.012, 0.012], [s * 0.04, p.leg - 0.09, L - 0.24 + k * 0.08, 0.009, 0.009]], 0xe89a92, { sides: 6, smooth: 1 }))));
  if (has("shell")) { // bands of armour
    const plate = mix(S, M, 0.25);
    parts.push(tube([[0, top - 0.16, L + 0.05, 0.07, 0.07], [0, top - 0.13, L - 0.06, rump[0] * 1.15, rump[1] * 1.15], [0, top - waist[1] * 0.92, 0, waist[0] * 1.14, waist[1] * 1.18], [0, top - 0.12, -L + 0.12, chest[0] * 1.2, chest[1] * 1.25], [0, top - 0.13, -L - 0.01, chest[0] * 0.9, chest[1] * 0.9]], (x, y, z) => (Math.sin(z * (name === "armadillo" ? 75 : 50)) > 0.72 ? mix(plate, BLACK, 0.3) : Math.sin(x * 60) * Math.sin(z * 75) > 0.5 ? mix(plate, WHITE, 0.18) : plate), { sides: 20, smooth: 7 }));
  }
  if (has("spiny") && !saur) for (let i = 0; i < 150; i++) { // prickles
    const z = L * (1 - (i + hash(i, 1, 2)) / 150 * 1.95), a = (hash(i, 5, 7) - 0.5) * 2.9, k = Math.sqrt(Math.max(0.1, 1 - (z / (L * 1.2)) ** 2)), x0 = Math.sin(a) * waist[0] * k, y0 = top - waist[1] + Math.cos(a) * waist[1] * k, l = /Porcupine/.test(t) ? 0.22 : 0.075;
    parts.push(tube([[x0 * 0.93, y0 - 0.005, z, 0.01, 0.01], [x0 + Math.sin(a) * l, y0 + Math.cos(a) * l, z + l * 0.7, 0.002, 0.002]], i % 3 ? S : mix(S, BLACK, 0.5), { sides: 4, smooth: 1 }));
  }
  // Dinosaur details
  const scute = (x, y, z, w, h, d, c, back = 0.04) => tube([[x, y - 0.02, z, w, d], [x, y + h * 0.45, z + back * 0.4, w * 0.8, d * 0.95], [x, y + h, z + back, 0.004, 0.006]], c, { sides: 8 });
  if (has("frill")) {
    const fw = /Protoceratops|Psittacosaurus/.test(t) ? 0.2 : 0.31;
    parts.push(tube([[0, hy + 0.0, hz + 0.02, sw, sh], [0, hy + 0.08, hz + 0.08, fw * 0.8, fw * 0.66], [0, hy + 0.14, hz + 0.14, fw, fw * 0.86], [0, hy + 0.15, hz + 0.165, fw * 0.96, fw * 0.82], [0, hy + 0.13, hz + 0.16, fw * 0.3, fw * 0.3]], (x, y) => { const r = Math.hypot(x / fw, (y - hy - 0.14) / (fw * 0.86)); return r > 0.9 ? S : r > 0.45 && Math.hypot(Math.abs(x) - fw * 0.5, y - hy - 0.2) < 0.08 ? mix(S, WHITE, 0.15) : M; }, { sides: 24, smooth: 3 }),
      ...Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * 3.5, l = has("spiny") ? 0.2 - Math.abs(i - 6) * 0.012 : 0.05; return tube([[Math.sin(a) * fw * 0.94, hy + 0.14 + Math.cos(a) * fw * 0.8, hz + 0.15, 0.026, 0.02], [Math.sin(a) * (fw + l), hy + 0.14 + Math.cos(a) * (fw * 0.86 + l), hz + 0.17 + l * 0.3, 0.003, 0.003]], BONE, { sides: 6 }); }));
    if (has("bighorn") || has("horns")) parts.push(...both(s => [tube([[s * 0.075, hy + sh * 0.7, hz - 0.03, 0.034, 0.034], [s * 0.11, hy + sh + 0.11, hz - 0.14, 0.024, 0.024], [s * 0.1, hy + sh + 0.16, hz - 0.34, 0.003, 0.003]], BONE, { sides: 8, smooth: 5 })]));
    if (has("nosehorn")) parts.push(tube([[0, ny + mh * 0.8, nz + 0.06, 0.03, 0.034], [0, ny + mh + 0.13, nz + 0.01, 0.003, 0.003]], BONE, { sides: 8 }));
  }
  if (has("crest")) parts.push(/Parasaurolophus/.test(t) ? tube([[0, up - 0.03, hz - 0.05, 0.035, 0.045], [0, up + 0.1, hz + 0.1, 0.032, 0.04], [0, up + 0.2, hz + 0.3, 0.026, 0.032], [0, up + 0.19, hz + 0.42, 0.012, 0.014]], S, { sides: 9 }) : ball(0, up + 0.04, hz + 0.02, 0.022, 0.13, 0.13, S, { sides: 12 }));
  if (has("dome")) parts.push(ball(0, up - 0.005, hz - 0.01, sw * 0.9, 0.09, sd * 0.9, S), ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.28, x = Math.cos(a) * sw * 0.92, z = hz + Math.sin(a) * sd * 0.95, l = has("spiny") && Math.sin(a) > 0 ? 0.09 : 0.03; return tube([[x, up - 0.03, z, 0.014, 0.014], [x * 1.2, up - 0.01 + l, z + Math.sin(a) * l, 0.003, 0.003]], BONE, { sides: 5 }); }));
  if (has("plates")) for (let i = 0; i < 9; i++) {
    const k = i / 8, z = -L - 0.05 + k * (L * 2 + 0.3), y = z > L ? top - 0.06 - (z - L) * 0.25 : top - 0.03 + Math.sin(Math.min(1, (z + L) / (2 * L)) * 3.14) * (waist[1] * 0.5 - 0.06), h = [0.09, 0.14, 0.2, 0.27, 0.3, 0.27, 0.2, 0.14, 0.09][i], x = i % 2 ? 0.045 : -0.045;
    parts.push(/Kentro|Huayang|Tuojiang/.test(t) && i > 4 ? tube([[x, y, z, 0.03, 0.03], [x * 2.4, y + 0.26, z + 0.1, 0.003, 0.003]], BONE, { sides: 6 }) : tube([[x, y - 0.02, z, 0.02, h * 0.22], [x * 1.3, y + h * 0.4, z + 0.01, 0.022, h * 0.42], [x * 1.45, y + h * 0.75, z + 0.02, 0.016, h * 0.26], [x * 1.5, y + h, z + 0.03, 0.004, 0.005]], (px, py) => mix(mix(S, M, 0.25), S, Math.min(1, (py - y) / h * 1.5)), { sides: 10 }));
  }
  if (has("sail")) for (let i = 0; i < 12; i++) { const k = i / 11, z = -L + 0.06 + k * L * 1.9, h = 0.08 + Math.sin(k * 3.14) * 0.3; parts.push(tube([[0, top - 0.07, z, 0.016, 0.055], [0, top + h * 0.8, z + 0.02, 0.012, 0.055], [0, top + h, z + 0.025, 0.004, 0.03]], i % 2 ? S : mix(S, M, 0.35), { sides: 6 })); }
  if (has("spiny") && saur && !has("frill") && !has("dome")) {
    if (name === "sauropod") for (let i = 0; i < 12; i++) { const k = i / 11, y = from[1] + (hy - from[1]) * k, z = from[2] + (hz - from[2]) * k; parts.push(...both(s => [tube([[s * 0.03, y + 0.07, z + 0.06, 0.016, 0.016], [s * 0.05, y + 0.25 - k * 0.12, z + 0.2, 0.003, 0.003]], S, { sides: 5 })])); }
    else {
      for (let r = 0; r < 7; r++) for (let c = -2; c <= 2; c++) { const z = -L + 0.1 + r * L * 0.29, k = Math.cos(c * 0.5); parts.push(scute(Math.sin(c * 0.5) * waist[0] * 0.95, top - waist[1] + k * waist[1] * 0.98 - (r === 0 || r === 6 ? 0.03 : 0), z, 0.032, 0.06, 0.045, c % 2 ? S : mix(S, WHITE, 0.25))); }
      parts.push(...both(s => [0, 1, 2, 3, 4].map(i => tube([[s * waist[0] * 0.85, top - waist[1], -L * 0.7 + i * L * 0.34, 0.03, 0.045], [s * (waist[0] + 0.13), top - waist[1] + 0.01, -L * 0.7 + i * L * 0.34 + 0.05, 0.003, 0.004]], BONE, { sides: 6 }))));
    }
  }
  // Tail
  const ty = top - rump[1] * 0.45, tz = L - 0.03, tp = paint("tail"), tail = [], dark = mix(S, BLACK, 0.1);
  if (p.tail === "dog") tail.push(tube([[0, 0, 0, 0.034, 0.034], [0, 0.03, 0.13, 0.028, 0.028], [0, 0.13, 0.25, 0.022, 0.022], [0, 0.22, 0.28, 0.006, 0.006]], tips ? (x, y, z) => (y > ty + 0.13 ? S : M) : tp, { sides: 8, shag }));
  if (p.tail === "thick") tail.push(tube([[0, -0.03, -0.06, 0.07, 0.07], [0, -0.08, 0.14, 0.045, 0.045], [0, -0.13, 0.32, 0.028, 0.028], [0, -0.14, 0.46, 0.005, 0.005]], tips ? (x, y, z) => (z > tz + 0.25 ? S : M) : tp, { sides: 10, shag: 0.05 }));
  if (p.tail === "fox") tail.push(tube([[0, 0, 0, 0.03, 0.03], [0, -0.05, 0.12, 0.066, 0.066], [0, -0.1, 0.28, 0.075, 0.075], [0, -0.1, 0.4, 0.045, 0.045], [0, -0.09, 0.47, 0.004, 0.004]], (x, y, z, ...n) => (z > tz + 0.33 ? mix(S, WHITE, /Fox/.test(type.kin) ? 0.5 : 0) : tp(x, y, z, ...n)), { sides: 10, shag: 0.14, smooth: 4 }));
  if (p.tail === "bush") tail.push(tube([[0, 0, 0, 0.03, 0.03], [0, -0.07, 0.08, 0.05, 0.05], [0, -0.18, 0.13, 0.045, 0.045], [0, -0.28, 0.14, 0.006, 0.006]], (x, y) => (y < ty - 0.14 ? dark : M), { sides: 8, shag: 0.2 }));
  if (p.tail === "ringed") tail.push(tube([[0, 0, 0, 0.03, 0.03], [0, 0.02, 0.12, 0.05, 0.05], [0, 0.1, 0.28, 0.055, 0.055], [0, 0.24, 0.38, 0.05, 0.05], [0, 0.36, 0.38, 0.008, 0.008]], (x, y, z) => (Math.sin((z + y) * 58) > 0 ? M : dark), { sides: 10, shag: 0.1, smooth: 7 }));
  if (p.tail === "cat") { const big = name === "lion", r = big ? 0.026 : 0.021; tail.push(tube([[0, 0, 0, r * 1.2, r * 1.2], [0, -0.1, 0.13, r, r], [0, -0.2, 0.26, r, r], [0, -0.17, 0.4, r, r], [0, -0.05, 0.47, r * 0.8, r * 0.8]], tp, { sides: 8, shag: shag * 1.5, smooth: 8 })); if (/Lion/.test(type.kin)) tail.push(ball(0, -0.02, 0.47, 0.04, 0.05, 0.04, dark, { shag: 0.2 })); }
  if (p.tail === "hair") tail.push(tube([[0, 0.02, 0, 0.035, 0.035], [0, 0, 0.07, 0.045, 0.04], [0, -0.16, 0.12, 0.055, 0.045], [0, -0.36, 0.11, 0.045, 0.035], [0, -0.5, 0.09, 0.008, 0.008]], mix(S, BLACK, 0.08), { sides: 9, shag: 0.18 }));
  if (p.tail === "tuft") tail.push(tube([[0, 0.01, 0, 0.022, 0.022], [0, -0.03, 0.05, 0.016, 0.016], [0, -0.3, 0.07, 0.011, 0.011]], M, { sides: 7 }), tube([[0, -0.28, 0.07, 0.016, 0.016], [0, -0.35, 0.07, 0.032, 0.032], [0, -0.42, 0.07, 0.004, 0.004]], dark, { sides: 7, shag: 0.2 }));
  if (p.tail === "thin") tail.push(tube([[0, -0.06, 0, 0.018, 0.018], [0, -0.13, 0.15, 0.013, 0.013], [0, -0.14, 0.33, 0.009, 0.009], [0, -0.09, 0.48, 0.003, 0.003]], name === "mouse" ? mix(S, rgb(0xd89a90), 0.4) : M, { sides: 6 }));
  if (p.tail === "short") tail.push(tube([[0, 0.01, 0, 0.03, 0.025], [0, -0.05, 0.06, 0.026, 0.02], [0, -0.13, 0.065, 0.006, 0.006]], end, { sides: 7, shag }));
  if (p.tail === "flag") tail.push(tube([[0, 0.02, 0, 0.026, 0.022], [0, 0, 0.06, 0.034, 0.018], [0, -0.1, 0.075, 0.006, 0.006]], (x, y, z, nx, ny, nz) => (nz > 0.2 || ny > 0 ? M : WHITE), { sides: 8 }));
  if (p.tail === "puff") tail.push(ball(0, -0.02, 0.03, 0.06, 0.06, 0.055, mix(S, WHITE, 0.5), { shag: 0.2 }));
  if (p.tail === "curl") tail.push(tube(Array.from({ length: 9 }, (_, i) => [Math.sin(i * 0.95) * 0.03, 0.02 + Math.cos(i * 0.95) * 0.03, i * 0.016, 0.012 - i * 0.0008, 0.012 - i * 0.0008]), M, { sides: 6 }));
  if (p.tail === "squirrel") tail.push(tube([[0, -0.08, 0, 0.03, 0.03], [0, -0.06, 0.12, 0.06, 0.06], [0, 0.08, 0.2, 0.085, 0.085], [0, 0.26, 0.19, 0.095, 0.085], [0, 0.38, 0.25, 0.07, 0.06], [0, 0.38, 0.33, 0.01, 0.01]], /Skunk/.test(type.kin) ? (x, y, z, nx, ny, nz) => (Math.abs(nx) < 0.55 ? S : M) : (x, y, z, nx, ny, nz) => mix(M, pale, nz < -0.2 ? 0.1 : 0.3), { sides: 11, shag: 0.18, smooth: 4 }));
  if (p.tail === "paddle") tail.push(tube([[0, -0.1, 0, 0.05, 0.03], [0, -0.14, 0.12, 0.1, 0.018], [0, -0.15, 0.28, 0.1, 0.015], [0, -0.15, 0.36, 0.03, 0.01]], (x, y, z) => (Math.sin(x * 130) * Math.sin(z * 130) > 0.2 ? dark : mix(S, WHITE, 0.08)), { sides: 12, smooth: 6 }));
  if (p.tail === "lizard") tail.push(tube([[0, -0.07, 0, 0.05, 0.05], [0, -0.13, 0.15, 0.03, 0.03], [0, -0.15, 0.36, 0.004, 0.004]], (x, y, z) => (Math.sin(z * 90) > 0.5 ? mix(S, BLACK, 0.3) : S), { sides: 8, smooth: 6 }));
  if (p.tail === "saur" || p.tail === "sauropod") {
    const far = p.tail === "sauropod" ? 1.25 : 0.8, r = rump[0] * 0.8, droop = name === "duckbill" ? 0.02 : 0.16;
    tail.push(tube([[0, -0.07, -0.14, r, rump[1] * 0.78], [0, -0.06, 0.08, r * 0.78, r * 0.86], [0, -droop * 0.7, far * 0.4, r * 0.45, r * 0.5], [0, -droop, far * 0.75, r * 0.2, r * 0.22], [0, -droop + 0.03, far, 0.008, 0.008]], tp, { sides: 14, smooth: has("stripes") || has("spots") ? 8 : 5 }));
    if (has("club")) tail.push(ball(0, -droop + 0.03, far - 0.02, 0.12, 0.085, 0.11, S), ...both(s => [ball(s * 0.1, -droop + 0.03, far - 0.06, 0.06, 0.06, 0.07, mix(S, BLACK, 0.15))]));
    if (has("plates")) tail.push(...both(s => [0.72, 0.88].map(k => tube([[s * 0.01, -droop, far * k, 0.02, 0.02], [s * 0.2, -droop + 0.11, far * k + 0.09, 0.003, 0.003]], BONE, { sides: 7 }))));
  }
  if (tail.length) limbs.push({ at: [0, ty, tz], axis: "y", way: saur ? 0.28 : 0.5, boxes: tail });
  // Legs: a strong thigh or shoulder, a knee, and a foot
  const r = p.legR, hoof = p.foot === "hoof", sock = tips || has("patches") && name === "dog", lp = paint("leg"), ground = -p.leg;
  const legPaint = (x, y, z, ...n) => ((tips || sock) && y < p.leg * (name === "horse" || name === "deer" ? 0.3 : 0.45) && !look.special ? S : lp(x, y, z, ...n));
  const legColor = name === "sheep" ? (tips ? S : M) : legPaint;
  [[1, -1], [-1, 1], [-1, -1], [1, 1]].forEach(([s, back], i) => {
    const hind = back > 0, body = hind ? rump : chest, cx = s * Math.max(r, body[0] * 0.92 - r * 1.15), cz = hind ? L - 0.15 : -L + 0.15, lift = hind ? 0 : p.slope, thick = (hind ? p.haunch ?? 1 : 1), toes = name === "elephant" ? 0.9 : 1;
    const up = Math.min(0.14, body[1] * 0.75) + lift, k = p.leg;
    const path = p.foot === "pad" ? [[0, up, 0, r * 1.25, r * 1.5], [s * 0.005, -k * 0.2, hind ? -0.01 : 0, r * 1.12, r * 1.25], [s * 0.004, -k * 0.55, hind ? 0.02 : 0.005, r * 0.86, r * 0.9], [0, -k * 0.84, 0, r * 0.9, r * 0.92], [0, ground + 0.012, -0.006, r * 1.06, r * 1.1], [0, ground, -0.006, r * 0.98, r]]
      : hind ? [[-s * r * 0.2, up, -0.01, r * 1.45 * thick, r * 2.3 * thick], [0, up * 0.2 - k * 0.08, -0.02, r * 1.45 * thick, r * 2.15 * thick], [0, -k * 0.4, -0.02, r * 0.95, r * 1.25], [0, -k * 0.6, 0.045, r * 0.66, r * 0.8], [0, -k * 0.84, 0.02, r * 0.62, r * 0.66], [0, ground + 0.03, 0, r * 0.7, r * 0.72]]
        : [[-s * r * 0.2, up, 0, r * 1.25, r * 1.9], [0, -k * 0.06, 0, r * 1.15, r * 1.5], [0, -k * 0.45, -0.006, r * 0.8, r * 0.88], [0, -k * 0.54, -0.006, r * 0.84, r * 0.9], [0, -k * 0.85, 0.004, r * 0.62, r * 0.66], [0, ground + 0.03, 0, r * 0.7, r * 0.72]];
    const leg = [tube(path, legColor, { sides: has("spots") || has("stripes") ? 14 : 10, smooth: has("spots") || has("stripes") ? 6 : 3, shag: shag * (name === "sheep" ? 0 : 0.6) })];
    if (hoof) leg.push(tube([[0, ground + 0.05, 0, r * 0.74, r * 0.8], [0, ground + 0.02, -0.006, r * 0.98, r * 1.1], [0, ground, -0.01, r * 1.08, r * 1.28]], name === "pig" ? 0x8a6a5c : 0x2e2826, { sides: 10, smooth: 1 }));
    else if (p.foot === "pad") leg.push(...[-1, 0, 1].map(a => ball(a * r * 0.62 * toes, ground + 0.022, -r * (a ? 0.86 : 1.02), r * 0.24, 0.022, r * 0.22, saur ? BONE : mix(M, WHITE, 0.5), { sides: 7 })));
    else {
      const fc = sock || tips ? S : mix(M, pale, 0.25), long = /rabbit|squirrel/.test(name) && hind ? 2.1 : 1.25;
      leg.push(ball(0, ground + r * 0.55, -r * long * 0.5, r * 1.06, r * 0.56, r * long, legPaint), ...[-1, 0, 1].map(a => ball(a * r * 0.58, ground + r * 0.4, -r * long * 1.35 + Math.abs(a) * r * 0.2, r * 0.36, r * 0.4, r * 0.42, fc, { sides: 7 })));
      if (/bear|badger|lion/.test(name) && !/Panther|panther/.test(t)) leg.push(...[-1, 0, 1].map(a => tube([[a * r * 0.58, ground + r * 0.42, -r * long * 1.6, 0.008, 0.008], [a * r * 0.6, ground + r * 0.1, -r * long * 1.6 - 0.035, 0.002, 0.002]], 0x3a322c, { sides: 5 })));
    }
    limbs.push({ at: [cx, p.leg, cz], axis: "x", way: i < 2 ? 1 : -1, boxes: leg });
  });
  return { boxes: parts, limbs };
}

// Kangaroos stand up on big back legs and lean on their tail.
function kangaroo({ main, second, name }, has) {
  const paint = skin(has, main, second), M = rgb(main), pale = mix(M, WHITE, 0.55), inner = mix(pale, rgb(0xe8a8a0), 0.5), k = has("low") ? 0.85 : 1, hy = 1.12 * k, hz = -0.3;
  const boxes = [tube([[0, 0.34, 0.24, 0.05, 0.05], [0, 0.4, 0.17, 0.17, 0.17], [0, 0.56, 0.04, 0.165, 0.175], [0, 0.78 * k, -0.1, 0.12, 0.13], [0, 0.93 * k, -0.19, 0.1, 0.1], [0, 1.0 * k, -0.22, 0.07, 0.07]], paint("body"), { sides: 16, smooth: 4 }),
    tube([[0, 0.9 * k, -0.18, 0.09, 0.09], [0, hy, hz + 0.05, 0.06, 0.065]], paint("neck")), ball(0, hy, hz, 0.075, 0.08, 0.1, paint("head")), tube([[0, hy - 0.01, hz - 0.03, 0.06, 0.06], [0, hy - 0.04, hz - 0.12, 0.04, 0.042], [0, hy - 0.05, hz - 0.2, 0.034, 0.034], [0, hy - 0.05, hz - 0.225, 0.01, 0.01]], mix(M, pale, 0.5)), ball(0, hy - 0.03, hz - 0.215, 0.02, 0.016, 0.016, NOSE),
    ...both(s => [...eye(s * 0.06, hy + 0.02, hz - 0.055, 0.024, 0x3a2416, s, 0.5), ...EARS.long(s, s * 0.06, hy + 0.06, hz + 0.03, 0.2, M, inner)]), ball(0, 0.52, -0.1, 0.1, 0.09, 0.05, pale)];
  const limbs = [{ at: [0, 0.4, 0.26], axis: "x", way: 0.15, boxes: [tube([[0, 0, -0.04, 0.11, 0.11], [0, -0.14, 0.14, 0.075, 0.075], [0, -0.32, 0.36, 0.05, 0.05], [0, -0.36, 0.72, 0.016, 0.016]], paint("tail"), { sides: 12, smooth: 4 })] }];
  for (const s of [1, -1]) {
    limbs.push({ at: [s * 0.15, 0.46, 0.06], axis: "x", way: 0.7, boxes: [tube([[0, 0.06, 0, 0.08, 0.14], [0, -0.06, -0.03, 0.085, 0.14], [0, -0.2, -0.05, 0.05, 0.07], [0, -0.33, 0.07, 0.034, 0.04], [0, -0.43, 0.06, 0.034, 0.04]], paint("leg")), tube([[0, -0.43, 0.1, 0.03, 0.022], [0, -0.43, -0.08, 0.04, 0.026], [0, -0.445, -0.24, 0.03, 0.016], [0, -0.45, -0.28, 0.006, 0.006]], mix(M, BLACK, 0.35), { sides: 8 })] });
    limbs.push({ at: [s * 0.11, 0.86 * k, -0.17], axis: "x", way: -0.5, boxes: [tube([[0, 0.02, 0, 0.034, 0.04], [0, -0.12, -0.02, 0.026, 0.03], [0, -0.17, -0.1, 0.02, 0.02], [0, -0.19, -0.17, 0.02, 0.02]], paint("leg")), ball(0, -0.2, -0.19, 0.024, 0.02, 0.028, mix(M, BLACK, 0.5))] });
  }
  return { boxes, limbs };
}
