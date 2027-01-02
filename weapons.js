// Every weapon: what it does and what it looks like, and everything that flies through the air or explodes.
// Drawing happens in effects.js and game.js.

import { BLOCKS, WATER, LAVA, TNT, TARGET, MINE } from "./blocks.js";

// ---------- Things that fly ----------
// speed in blocks per second. gravity pulls it down. boom: size of the explosion. fuse: seconds until it goes off by itself.
// bounce, stick: what it does when it lands. effect: what it does to an enemy. life: seconds before it's gone.
const GOLD = 0xe8b830, IRON = 0xc4cad2, STEEL = 0xe6ecf2, WOOD = 0x8a5c30, DARK = 0x2c2f36, LEATHER = 0x5a3a24, RED = 0xd8382c, GREEN = 0x4a5e34, STONE = 0x8f949a;
export const SHOTS = {
  arrow: { speed: 36, gravity: 12, damage: 4, parts: [[0.03, 0.6, 0.03, WOOD, 0, 0, 0], [0.07, 0.1, 0.07, IRON, 0, 0.33, 0], [0.12, 0.12, 0.02, 0xf0f0f0, 0, -0.28, 0]], sound: "twang", stick: true },
  bolt: { speed: 48, gravity: 8, damage: 6, parts: [[0.05, 0.4, 0.05, DARK, 0, 0, 0], [0.08, 0.1, 0.08, IRON, 0, 0.23, 0]], sound: "twang", stick: true },
  pebble: { speed: 28, gravity: 16, damage: 2, parts: [[0.14, 0.14, 0.14, STONE, 0, 0, 0]], sound: "twang" },
  dart: { speed: 32, gravity: 6, damage: 2, parts: [[0.03, 0.26, 0.03, WOOD, 0, 0, 0], [0.09, 0.09, 0.09, RED, 0, -0.14, 0]], effect: "sleep", sound: "whoosh", stick: true },
  thrown: { speed: 27, gravity: 9, spin: 16, sound: "whoosh" }, // looks like the weapon it came from
  loaded: { speed: 13, gravity: 18, damage: 1, spin: 7, life: 8, sound: "pop" }, // out of a blaster box
  spear: { speed: 30, gravity: 11, sound: "whoosh", stick: true },
  boomerang: { speed: 20, gravity: 0, spin: 18, returns: true, life: 2.4, sound: "whoosh" },
  snowball: { speed: 24, gravity: 16, damage: 1, parts: [[0.2, 0.2, 0.2, 0xffffff, 0, 0, 0]], splat: 0xffffff, sound: "whoosh" },
  splash: { speed: 20, gravity: 16, damage: 1, parts: [[0.26, 0.28, 0.26, 0x3a8ae8, 0, 0, 0], [0.08, 0.08, 0.08, 0x2a6ac8, 0, 0.17, 0]], splat: 0x5ab0ff, sound: "whoosh" },
  pie: { speed: 18, gravity: 14, damage: 2, parts: [[0.4, 0.08, 0.4, 0xd8a050, 0, 0, 0], [0.34, 0.1, 0.34, 0xfff6e0, 0, 0.07, 0]], splat: 0xfff6e0, sound: "whoosh" },
  paint: { speed: 44, gravity: 6, damage: 1, parts: [[0.13, 0.13, 0.13, 0xff4ab0, 0, 0, 0]], splat: "rainbow", glow: true, sound: "pop" },
  ball: { speed: 75, gravity: 2, damage: 8, parts: [[0.1, 0.1, 0.1, DARK, 0, 0, 0]], sound: "bang", smoke: true },
  bullet: { speed: 80, gravity: 0, damage: 3, parts: [[0.05, 0.4, 0.05, 0xffe08a, 0, 0, 0]], glow: true, sound: "shot" },
  foam: { speed: 34, gravity: 6, damage: 1, parts: [[0.08, 0.26, 0.08, 0x3a80f0, 0, 0, 0], [0.09, 0.08, 0.09, 0xff8a20, 0, 0.15, 0]], sound: "pop" },
  bubble: { speed: 7, gravity: -0.6, damage: 0.5, life: 3, parts: [[0.22, 0.22, 0.22, 0xbfefff, 0, 0, 0], [0.06, 0.06, 0.24, 0xffffff, 0.05, 0.06, 0]], splat: 0xd8f4ff, sound: "pop" },
  marshmallow: { speed: 26, gravity: 12, damage: 2, bounce: 0.5, life: 2, parts: [[0.17, 0.17, 0.17, 0xfff8f4, 0, 0, 0]], splat: 0xffffff, sound: "pop" },
  laser: { speed: 90, gravity: 0, damage: 5, parts: [[0.06, 1.4, 0.06, 0xff3a4a, 0, 0, 0]], glow: true, splat: 0xff3a4a, sound: "laser" },
  plasma: { speed: 40, gravity: 0, damage: 6, parts: [[0.3, 0.3, 0.3, 0x5affa0, 0, 0, 0], [0.18, 0.5, 0.18, 0xd0ffe4, 0, 0, 0]], glow: true, splat: 0x5affa0, sound: "laser" },
  ice: { speed: 60, gravity: 0, damage: 2, parts: [[0.12, 0.9, 0.12, 0x9af0ff, 0, 0, 0]], glow: true, splat: 0xc8f8ff, effect: "freeze", sound: "laser" },
  flame: { speed: 15, gravity: -2, damage: 1.2, life: 0.5, parts: [[0.24, 0.24, 0.24, 0xff8a20, 0, 0, 0]], glow: true, splat: 0xffb040, sound: "fire" },
  zap: { speed: 100, gravity: 0, damage: 7, parts: [[0.08, 1.6, 0.08, 0xfff06a, 0, 0, 0], [0.2, 0.2, 0.2, 0xffffff, 0.08, 0.3, 0], [0.2, 0.2, 0.2, 0xffffff, -0.08, -0.3, 0]], glow: true, splat: 0xfff06a, effect: "stun", sound: "zap" },
  magic: { speed: 26, gravity: 0, damage: 6, parts: [[0.26, 0.26, 0.26, 0xc060ff, 0, 0, 0], [0.14, 0.4, 0.14, 0xf0d0ff, 0, 0, 0]], glow: true, splat: 0xc060ff, sound: "zap" },
  hook: { speed: 30, gravity: 6, damage: 2, parts: [[0.06, 0.3, 0.06, IRON, 0, 0, 0], [0.3, 0.06, 0.06, IRON, 0, 0.12, 0]], effect: "pull", sound: "whoosh", stick: true },
  bb: { speed: 52, gravity: 5, damage: 2, bounce: 0.45, life: 2.5, parts: [[0.07, 0.07, 0.07, 0xe8a050, 0, 0, 0]], splat: 0xe8a050, sound: "pop" },
  // Thrown by enemies
  iceball: { by: "Frost Golem", speed: 17, gravity: 9, damage: 1, slow: 2, parts: [[0.34, 0.34, 0.34, 0xc8ecff, 0, 0, 0], [0.2, 0.46, 0.2, 0x8ad0f8, 0, 0, 0], [0.46, 0.2, 0.2, 0x8ad0f8, 0, 0, 0]], splat: 0xd8f4ff, sound: "whoosh" },
  web: { by: "Robo-Spider", speed: 15, gravity: 6, damage: 0, slow: 3.5, parts: [[0.36, 0.05, 0.05, 0xf4f4f8, 0, 0, 0], [0.05, 0.36, 0.05, 0xf4f4f8, 0, 0, 0], [0.05, 0.05, 0.36, 0xf4f4f8, 0, 0, 0], [0.2, 0.2, 0.2, 0xe0e4ec, 0, 0, 0]], splat: 0xf4f4f8, sound: "whoosh" },
  doom: { by: "Doomzolt", speed: 17, gravity: 2, damage: 2, trail: true, parts: [[0.6, 0.6, 0.6, 0xff4a20, 0, 0, 0], [0.36, 0.84, 0.36, 0xffd040, 0, 0, 0], [0.84, 0.36, 0.36, 0xa030e0, 0, 0, 0]], glow: true, splat: 0xff6a30, sound: "fire" },
  poisonspit: { by: "Pentadrake", speed: 15, gravity: 6, damage: 0.5, trail: true, poison: 3, parts: [[0.34, 0.34, 0.34, 0x8ae030, 0, 0, 0], [0.2, 0.5, 0.2, 0xc8ff60, 0, 0, 0], [0.5, 0.2, 0.2, 0x4a9a20, 0, 0, 0]], glow: true, splat: 0x8ae030, sound: "whoosh" },
  icebreath: { by: "Pentadrake", speed: 17, gravity: 4, damage: 1, trail: true, slow: 3, parts: [[0.34, 0.34, 0.34, 0x9ae8ff, 0, 0, 0], [0.2, 0.5, 0.2, 0xffffff, 0, 0, 0], [0.5, 0.2, 0.2, 0x5ab0e0, 0, 0, 0]], glow: true, splat: 0x9ae8ff, sound: "whoosh" },
  firebreath: { by: "Pentadrake", speed: 16, gravity: 3, damage: 2, trail: true, parts: [[0.34, 0.34, 0.34, 0xff6a20, 0, 0, 0], [0.2, 0.5, 0.2, 0xffd040, 0, 0, 0], [0.5, 0.2, 0.2, 0xffa020, 0, 0, 0]], glow: true, splat: 0xff6a20, sound: "fire" },
  venomspit: { by: "Pentadrake", speed: 15, gravity: 6, damage: 1, trail: true, venom: 6, parts: [[0.34, 0.34, 0.34, 0xa040e0, 0, 0, 0], [0.2, 0.5, 0.2, 0xff60f0, 0, 0, 0], [0.5, 0.2, 0.2, 0x6a20a0, 0, 0, 0]], glow: true, splat: 0xa040e0, sound: "whoosh" },
  shuriken: { by: "Ninja Starfish", speed: 20, gravity: 3, damage: 1, spin: 30, parts: [[0.34, 0.08, 0.03, 0xd0d8e0, 0, 0, 0], [0.08, 0.34, 0.03, 0xd0d8e0, 0, 0, 0], [0.16, 0.16, 0.035, 0x9aa4b0, 0, 0, 0]], splat: 0xd0d8e0, sound: "whoosh" },
  gear: { by: "Professor Tick-Tock", speed: 16, gravity: 7, damage: 1.5, spin: 14, parts: [[0.46, 0.11, 0.09, 0xd8a030, 0, 0, 0], [0.11, 0.46, 0.09, 0xd8a030, 0, 0, 0], [0.3, 0.3, 0.11, 0xa86828, 0, 0, 0], [0.1, 0.1, 0.13, 0x2a2420, 0, 0, 0]], splat: 0xd8a030, sound: "whoosh" },
  toxin: { by: "Poison Piranha", speed: 12, gravity: 0, damage: 0.5, poison: 2, life: 2, parts: [[0.28, 0.28, 0.28, 0x8ae030, 0, 0, 0], [0.16, 0.42, 0.16, 0xd0ff70, 0, 0, 0], [0.42, 0.16, 0.16, 0x7a30b0, 0, 0, 0]], glow: true, splat: 0x9aff30, sound: "pop" },
  rock: { by: "Boulder Brute", speed: 18, gravity: 12, damage: 2, parts: [[0.4, 0.36, 0.38, 0x8a8e94, 0, 0, 0], [0.3, 0.44, 0.32, 0x74787e, 0.03, 0.02, 0], [0.46, 0.24, 0.28, 0x9ca0a4, 0, -0.03, 0.03]], splat: 0x8a8e94, sound: "whoosh", spin: 7 },
  bamboo: { by: "Panda King", speed: 17, gravity: 8, damage: 1.5, parts: [[0.12, 0.7, 0.12, 0x86c850, 0, 0, 0], [0.16, 0.05, 0.16, 0x4a8a30, 0, 0.15, 0], [0.16, 0.05, 0.16, 0x4a8a30, 0, -0.15, 0]], splat: 0x86c850, sound: "whoosh" },
  ink: { by: "Ink Kraken", speed: 11, gravity: 0, damage: 1, slow: 2.5, life: 2, parts: [[0.34, 0.34, 0.34, 0x1c1030, 0, 0, 0], [0.2, 0.5, 0.2, 0x3a2060, 0, 0, 0], [0.5, 0.2, 0.2, 0x3a2060, 0, 0, 0]], splat: 0x241440, sound: "splash" },
  ember: { by: "Ember Dragon", speed: 14, gravity: 3, damage: 1.5, trail: true, parts: [[0.34, 0.34, 0.34, 0xff7a18, 0, 0, 0], [0.2, 0.52, 0.2, 0xffd040, 0, 0, 0], [0.52, 0.2, 0.2, 0xffa020, 0, 0, 0]], glow: true, splat: 0xff9a30, sound: "fire" },
  grenade: { speed: 17, gravity: 18, boom: 2.6, fuse: 2.2, bounce: 0.45, parts: [[0.2, 0.26, 0.2, GREEN, 0, 0, 0], [0.1, 0.08, 0.1, IRON, 0, 0.16, 0]], sound: "whoosh" },
  sticky: { speed: 16, gravity: 16, boom: 2.8, fuse: 2.5, glue: true, parts: [[0.24, 0.24, 0.24, 0x7ae04a, 0, 0, 0], [0.08, 0.1, 0.08, RED, 0, 0.16, 0]], sound: "whoosh" },
  dynamite: { speed: 15, gravity: 18, boom: 3.2, fuse: 2.6, bounce: 0.2, parts: [[0.1, 0.4, 0.1, RED, -0.06, 0, 0], [0.1, 0.4, 0.1, RED, 0.06, 0, 0], [0.24, 0.05, 0.13, DARK, 0, 0, 0], [0.03, 0.12, 0.03, 0xffe08a, 0, 0.26, 0]], sound: "fuse" },
  bomb: { speed: 13, gravity: 18, boom: 4, fuse: 2.8, bounce: 0.25, parts: [[0.36, 0.36, 0.36, DARK, 0, 0, 0], [0.12, 0.1, 0.12, IRON, 0, 0.22, 0], [0.04, 0.14, 0.04, 0xffa040, 0, 0.32, 0]], sound: "fuse" },
  smoke: { speed: 17, gravity: 18, cloud: 4, fuse: 1.2, bounce: 0.3, parts: [[0.18, 0.3, 0.18, 0x8a9298, 0, 0, 0], [0.19, 0.06, 0.19, 0x3a8ae8, 0, 0.03, 0]], sound: "whoosh" },
  rocket: { speed: 30, gravity: 0, damage: 4, boom: 2.8, trail: true, parts: [[0.14, 0.5, 0.14, 0xf0f0ea, 0, 0, 0], [0.1, 0.14, 0.1, RED, 0, 0.31, 0], [0.3, 0.12, 0.03, RED, 0, -0.2, 0], [0.03, 0.12, 0.3, RED, 0, -0.2, 0]], sound: "rocket" },
  shell: { speed: 50, gravity: 7, damage: 10, boom: 3, trail: true, parts: [[0.18, 0.4, 0.18, GOLD, 0, 0, 0], [0.12, 0.12, 0.12, DARK, 0, 0.25, 0]], sound: "cannon" },
  missile: { speed: 42, gravity: 0, damage: 6, boom: 3.2, trail: true, parts: [[0.2, 0.9, 0.2, 0xdfe4e8, 0, 0, 0], [0.14, 0.2, 0.14, RED, 0, 0.55, 0], [0.5, 0.2, 0.04, DARK, 0, -0.35, 0], [0.04, 0.2, 0.5, DARK, 0, -0.35, 0]], sound: "rocket" },
  bigbomb: { speed: 1, gravity: 20, damage: 8, boom: 4.4, parts: [[0.4, 0.9, 0.4, GREEN, 0, 0, 0], [0.26, 0.2, 0.26, GREEN, 0, 0.5, 0], [0.7, 0.24, 0.05, DARK, 0, -0.5, 0], [0.05, 0.24, 0.7, DARK, 0, -0.5, 0]], sound: "whistle" },
  boulder: { speed: 25, gravity: 14, damage: 8, boom: 2.2, parts: [[0.6, 0.6, 0.6, STONE, 0, 0, 0], [0.66, 0.3, 0.4, 0x7c8086, 0, 0, 0]], sound: "twang" },
  nuke: { speed: 26, gravity: 9, damage: 12, boom: 6, nuke: true, trail: true, parts: [[0.26, 0.5, 0.26, GREEN, 0, 0, 0], [0.28, 0.08, 0.28, 0xf8d020, 0, 0.08, 0], [0.16, 0.14, 0.16, 0x5aff50, 0, 0.3, 0, true], [0.42, 0.14, 0.04, DARK, 0, -0.24, 0], [0.04, 0.14, 0.42, DARK, 0, -0.24, 0]], sound: "cannon" },
  firework: { speed: 15, gravity: -4, burst: true, fuse: 1.3, trail: true, parts: [[0.12, 0.4, 0.12, 0x4a6af0, 0, 0, 0], [0.13, 0.08, 0.13, 0xfff0a0, 0, 0.1, 0], [0.09, 0.12, 0.09, RED, 0, 0.25, 0]], sound: "whistle" },
};
// The Pentadrake's breaths belong to the smaller dragons as well
for (const [name, from, by] of [["toxicbreath", "poisonspit", "Toxic Dragon"], ["frostbreath", "icebreath", "Frost Dragon"], ["venombreath", "venomspit", "Venom Dragon"]]) SHOTS[name] = { ...SHOTS[from], by };

// ---------- What they look like in your hand ----------
// Boxes [width, height, depth, x, y, z of the middle, colour, glows]. The hand is at 0, 0, 0 and the business end points up.
const b = (w, h, d, color, x, y, z = 0, glow = false) => [w, h, d, color, x, y, z, glow];
const grip = (color = LEATHER, h = 0.2) => b(0.05, h, 0.05, color, 0, 0);
const LOOKS = {
  sword: (blade, guard, long = 0.8, wide = 0.09) => [grip(), b(0.07, 0.06, 0.07, guard, 0, -0.12), b(wide * 3, 0.05, 0.07, guard, 0, 0.12), b(wide, long, 0.03, blade, 0, 0.14 + long / 2), b(wide * 0.3, long * 0.9, 0.036, 0xffffff, 0, 0.14 + long / 2), b(wide * 0.6, 0.08, 0.03, blade, 0, 0.17 + long)],
  curved: (blade, guard, long = 0.8, wide = 0.08) => [grip(DARK, 0.26), b(0.13, 0.03, 0.1, guard, 0, 0.14), ...Array.from({ length: 10 }, (_, i) => b(wide, long / 10 + 0.015, 0.03, blade, i * i * 0.0018, 0.16 + (i + 0.5) * long / 10)), b(wide * 0.5, 0.06, 0.03, blade, 0.17, 0.18 + long)],
  pole: (long, wood = WOOD) => [b(0.05, long, 0.05, wood, 0, long * 0.2)],
  axe: (head, big) => [b(0.055, 0.95, 0.055, WOOD, 0, 0.3), b(0.16, 0.26, 0.05, head, 0.1, 0.66), b(0.08, 0.36, 0.045, STEEL, 0.2, 0.66), ...(big ? [b(0.16, 0.26, 0.05, head, -0.1, 0.66), b(0.08, 0.36, 0.045, STEEL, -0.2, 0.66)] : [b(0.08, 0.1, 0.06, head, -0.06, 0.68)])],
  hammer: (head, size) => [b(0.06, 0.95, 0.06, WOOD, 0, 0.3), b(size * 2, size, size, head, 0, 0.8), b(size * 0.3, size * 1.12, size * 1.12, GOLD, size * 0.8, 0.8), b(size * 0.3, size * 1.12, size * 1.12, GOLD, -size * 0.8, 0.8)],
  ball: (color, y, size, spikes) => [b(size, size, size, color, 0, y), ...(spikes ? [b(size * 1.6, 0.05, 0.05, STEEL, 0, y), b(0.05, size * 1.6, 0.05, STEEL, 0, y), b(0.05, 0.05, size * 1.6, STEEL, 0, y)] : [])],
  tip: (color, y, w = 0.1, h = 0.24) => [b(w, h * 0.6, 0.04, color, 0, y), b(w * 0.5, h, 0.04, color, 0, y + h * 0.3)],
  bow: (wood, big = 1) => [b(0.05, 0.26, 0.06, LEATHER, 0, 0), ...[1, -1].flatMap(s => [b(0.045, 0.24, 0.05, wood, -0.03, s * 0.23 * big), b(0.04, 0.2, 0.045, wood, -0.1, s * 0.4 * big), b(0.035, 0.12, 0.04, wood, -0.18, s * 0.52 * big)]), b(0.012, 1.08 * big, 0.012, 0xf0f0f0, -0.2, 0)],
  // Guns are drawn lying along the y axis, with the handle towards +z.
  gun: (barrel, long, body, wide = 0.08, handle = WOOD, more = []) => [b(wide, long, wide, barrel, 0, 0.1 + long / 2, -0.04), b(wide * 1.15, 0.3, wide * 1.7, body, 0, 0.08, 0), b(wide * 0.9, 0.1, 0.24, handle, 0, -0.02, 0.14), ...more],
  shot: name => SHOTS[name].parts.map(([w, h, d, color, x, y, z]) => b(w, h, d, color, x, y + 0.08, z)),
};
const { sword, curved, pole, axe, hammer, ball, tip, bow, gun, shot } = LOOKS;

const teeth = (long, x, from) => Array.from({ length: Math.round(long / 0.1) }, (_, i) => b(0.05, 0.045, 0.036, DARK, x + 0.02, from + 0.06 + i * 0.1));
const sawBlade = (handle, long, wide, metal = IRON) => [b(0.09, 0.24, 0.07, handle, -0.06, 0), b(0.09, 0.24, 0.07, handle, 0.1, 0), b(0.24, 0.07, 0.07, handle, 0.02, 0.12), b(0.24, 0.07, 0.07, handle, 0.02, -0.12), ...[0, 1, 2, 3].map(i => b(wide * (1 - i * 0.17), long / 4 + 0.01, 0.03, metal, wide * i * 0.085, 0.16 + long * (i + 0.5) / 4)), ...teeth(long, wide / 2, 0.14)];

// ---------- The weapons ----------
// Close ones: harm, reach, wait (seconds between hits). far: which SHOTS it fires. ammo: used up with every shot in Survival.
// once: the weapon itself is used up. cost: the Survival recipe. push: knocks enemies back harder. side: draw its picture from the side.
const near = (name, harm, reach, wait, cost, use, parts, more) => ({ name, harm, reach, wait, cost, use, parts, ...more });
const far = (name, fires, wait, cost, use, parts, more) => ({ name, fires, wait, cost, use, parts, ...more });
const W = 7, S = 3, R = "redstone"; // planks, stone
export const WEAPONS = {
  // Saws. strokes: how many it takes to cut down a tree
  handsaw: near("Hand saw", 5, 3.4, 0.35, { iron: 2, [W]: 1 }, "Cuts down a whole tree in 5 strokes", sawBlade(WOOD, 0.8, 0.2), { strokes: 5 }),
  goldsaw: near("Golden saw", 6, 3.4, 0.28, { iron: 4, coal: 2 }, "Shiny! Cuts down a tree in 4 strokes", sawBlade(0x5a3a78, 0.8, 0.2, GOLD), { strokes: 4 }),
  bigsaw: near("Lumberjack saw", 8, 4, 0.5, { iron: 5, [W]: 2 }, "Long and strong. Cuts down a tree in 3 strokes", [...sawBlade(RED, 1.15, 0.24), b(0.06, 0.26, 0.06, WOOD, 0, 1.38)], { strokes: 3 }),
  buzzsaw: near("Buzz saw", 11, 3.5, 0.25, { iron: 6, [R]: 3 }, "A round, spinning blade", [b(0.12, 0.3, 0.14, 0xf0b820, 0, 0), b(0.2, 0.2, 0.18, DARK, 0, 0.2), b(0.62, 0.24, 0.03, IRON, 0, 0.56), b(0.24, 0.62, 0.03, IRON, 0, 0.56), b(0.46, 0.46, 0.04, STEEL, 0, 0.56), b(0.1, 0.1, 0.08, RED, 0, 0.56)], { strokes: 2, buzz: true }),
  chainsaw: near("Chainsaw", 13, 3.8, 0.2, { iron: 8, coal: 4 }, "Vrrrm! Cuts down a tree right away", [b(0.26, 0.34, 0.24, 0xf07020, 0, 0.06), b(0.3, 0.06, 0.06, DARK, 0, -0.14), b(0.06, 0.3, 0.06, DARK, -0.18, 0.08), b(0.18, 0.95, 0.04, IRON, 0, 0.7), b(0.1, 0.85, 0.05, STEEL, 0, 0.68), ...teeth(0.95, 0.09, 0.24), ...teeth(0.95, -0.13, 0.24)], { strokes: 1, buzz: true }),
  // Swords and knives
  knight: near("Knight's sword", 9, 3.6, 0.45, { iron: 5, [W]: 1 }, "A trusty all-round sword", sword(IRON, GOLD)),
  katana: near("Katana", 8, 3.6, 0.3, { iron: 5, coal: 2 }, "Very fast", curved(STEEL, GOLD, 0.85)),
  claymore: near("Claymore", 14, 4.2, 0.85, { iron: 8, [W]: 2 }, "Huge and heavy", sword(IRON, DARK, 1.15, 0.13), { push: 1.5 }),
  rapier: near("Rapier", 7, 4, 0.3, { iron: 4 }, "Quick, with a long reach", [...sword(STEEL, GOLD, 0.95, 0.035), b(0.18, 0.04, 0.18, GOLD, 0, 0.1)]),
  cutlass: near("Pirate cutlass", 8, 3.4, 0.38, { iron: 4, [W]: 1 }, "Arrr!", [...curved(IRON, GOLD, 0.65, 0.11), b(0.03, 0.24, 0.05, GOLD, -0.09, 0.02)]),
  scimitar: near("Scimitar", 8, 3.5, 0.36, { iron: 4, coal: 1 }, "A wide curved blade", curved(STEEL, RED, 0.72, 0.12)),
  golden: near("Golden sword", 10, 3.6, 0.42, { iron: 8, coal: 4 }, "Fit for royalty", sword(0xffd84a, RED)),
  crystal: near("Crystal sword", 12, 3.7, 0.4, { 15: 8, iron: 6 }, "Sharp as ice", sword(0x7ae8ff, 0x3a6ac8, 0.85, 0.11)),
  uraniumsword: near("Uranium sword", 14, 3.7, 0.38, { iron: 8, [R]: 8 }, "Glows green in the dark", [grip(DARK), b(0.28, 0.06, 0.09, 0xf8d020, 0, 0.12), b(0.11, 0.85, 0.05, 0x5aff50, 0, 0.56, 0, true), b(0.05, 0.12, 0.05, 0xc8ff90, 0, 1.04, 0, true)]),
  energy: near("Energy sword", 13, 3.8, 0.32, { iron: 8, [R]: 6 }, "Hums when you swing it", [b(0.07, 0.3, 0.07, IRON, 0, 0), b(0.075, 0.05, 0.075, DARK, 0, 0.1), b(0.07, 0.95, 0.07, 0x4aff8a, 0, 0.64, 0, true), b(0.035, 0.95, 0.08, 0xe8fff0, 0, 0.64, 0, true)]),
  flameblade: near("Flaming sword", 12, 3.7, 0.42, { iron: 7, coal: 8 }, "Too hot to touch", [grip(), b(0.28, 0.05, 0.08, DARK, 0, 0.12), b(0.1, 0.75, 0.04, 0xff7a1a, 0, 0.52, 0, true), b(0.04, 0.7, 0.05, 0xffe08a, 0, 0.5, 0, true), b(0.06, 0.14, 0.04, 0xffb040, 0.05, 0.94, 0, true)]),
  dagger: near("Dagger", 5, 2.8, 0.2, { iron: 2 }, "Tiny but lightning fast", sword(STEEL, DARK, 0.32, 0.07)),
  sai: near("Sai", 6, 2.9, 0.24, { iron: 3 }, "Three-pointed ninja dagger", [grip(RED), b(0.03, 0.5, 0.03, STEEL, 0, 0.36), b(0.22, 0.03, 0.03, STEEL, 0, 0.12), b(0.03, 0.16, 0.03, STEEL, -0.1, 0.2), b(0.03, 0.16, 0.03, STEEL, 0.1, 0.2)]),
  // Spears and other long ones
  spear: near("Spear", 8, 5, 0.55, { [W]: 3, iron: 2 }, "Reaches further than a sword", [...pole(1.5), ...tip(IRON, 1.02)]),
  trident: near("Trident", 10, 5, 0.6, { iron: 6 }, "Three points, from the bottom of the sea", [...pole(1.4, GOLD), b(0.32, 0.04, 0.05, GOLD, 0, 0.98), ...[-0.14, 0, 0.14].map(x => b(0.04, x ? 0.22 : 0.3, 0.04, GOLD, x, x ? 1.1 : 1.14))]),
  halberd: near("Halberd", 12, 4.8, 0.75, { [W]: 3, iron: 5 }, "An axe and a spear in one", [...pole(1.5), ...tip(IRON, 1.02), b(0.2, 0.26, 0.04, IRON, 0.13, 0.82), b(0.12, 0.06, 0.04, IRON, -0.08, 0.84)]),
  lance: near("Jousting lance", 11, 5.6, 0.95, { [W]: 5, iron: 2 }, "The longest reach of all", [b(0.1, 0.5, 0.1, RED, 0, 0.05), b(0.24, 0.06, 0.24, IRON, 0, 0.24), b(0.12, 0.5, 0.12, 0xf4f0e4, 0, 0.5), b(0.09, 0.45, 0.09, RED, 0, 0.94), b(0.05, 0.25, 0.05, IRON, 0, 1.25)], { push: 1.8 }),
  scythe: near("Scythe", 11, 4.2, 0.7, { [W]: 3, iron: 4 }, "Sweeps wide", [...pole(1.4), b(0.2, 0.08, 0.04, IRON, 0.1, 0.96), b(0.2, 0.07, 0.04, STEEL, 0.28, 0.92), b(0.14, 0.06, 0.04, STEEL, 0.42, 0.85), b(0.08, 0.06, 0.04, STEEL, 0.5, 0.78)]),
  staff: near("Quarterstaff", 6, 4.4, 0.35, { [W]: 4 }, "A good strong stick", [...pole(1.5), b(0.07, 0.1, 0.07, GOLD, 0, 1.0), b(0.07, 0.1, 0.07, GOLD, 0, -0.4)]),
  pitchfork: near("Pitchfork", 7, 4.6, 0.55, { [W]: 3, iron: 2 }, "From the farm", [...pole(1.3), b(0.24, 0.04, 0.04, IRON, 0, 0.92), ...[-0.1, -0.03, 0.04, 0.11].map(x => b(0.02, 0.24, 0.03, IRON, x, 1.05))]),
  // Heavy ones
  battleaxe: near("Battle axe", 14, 3.6, 0.85, { [W]: 2, iron: 7 }, "Two blades", axe(IRON, true), { push: 1.4 }),
  hatchet: near("Hatchet", 7, 3.2, 0.42, { [W]: 2, iron: 2 }, "Small and handy", axe(IRON)),
  warhammer: near("War hammer", 16, 3.5, 1, { [W]: 2, iron: 8 }, "Sends enemies flying", hammer(STONE, 0.24), { push: 2.6 }),
  mace: near("Mace", 10, 3.3, 0.6, { [W]: 1, iron: 5 }, "Heavy, with spikes", [b(0.05, 0.7, 0.05, WOOD, 0, 0.2), ...ball(IRON, 0.62, 0.18, true)], { push: 1.4 }),
  flail: near("Flail", 11, 4.2, 0.7, { [W]: 2, iron: 6 }, "A spiky ball on a chain", [b(0.05, 0.5, 0.05, WOOD, 0, 0.12), ...[0, 1, 2, 3].map(i => b(0.04, 0.05, 0.04, STEEL, 0.05 + i * 0.06, 0.42 + i * 0.03)), ...ball(DARK, 0.5, 0.18, true).map(p => [...p.slice(0, 4), 0.34, ...p.slice(5)])], { push: 1.5 }),
  club: near("Wooden club", 6, 3.1, 0.5, { [W]: 4 }, "Bonk!", [b(0.06, 0.3, 0.06, WOOD, 0, 0), b(0.1, 0.3, 0.1, WOOD, 0, 0.28), b(0.16, 0.36, 0.16, 0x76491f, 0, 0.58)], { push: 1.6 }),
  nunchucks: near("Nunchucks", 6, 3.1, 0.2, { [W]: 3, iron: 1 }, "Spin them like a ninja", [b(0.06, 0.36, 0.06, RED, 0, 0), ...[0, 1, 2].map(i => b(0.03, 0.04, 0.03, STEEL, 0.03 + i * 0.05, 0.2)), b(0.06, 0.36, 0.06, RED, 0.18, 0.02)]),
  whip: near("Whip", 5, 6, 0.5, { 6: 8, [W]: 1 }, "Cracks from far away", [b(0.05, 0.26, 0.05, LEATHER, 0, 0), ...[0, 1, 2, 3, 4, 5, 6].map(i => b(0.03, 0.13, 0.03, 0x7a4a28, Math.sin(i * 0.9) * 0.1, 0.18 + i * 0.12))]),
  fryingpan: near("Frying pan", 8, 3.1, 0.45, { iron: 3 }, "Clang!", [b(0.05, 0.4, 0.04, DARK, 0, 0.05), b(0.34, 0.34, 0.05, DARK, 0, 0.4), b(0.27, 0.27, 0.02, 0x4a4e56, 0, 0.4, -0.03)], { push: 1.8 }),
  giantspoon: near("Giant spoon", 9, 4, 0.55, { iron: 4 }, "Served hot", [b(0.06, 0.9, 0.04, IRON, 0, 0.25), b(0.26, 0.34, 0.05, IRON, 0, 0.84), b(0.18, 0.25, 0.02, 0x9aa2aa, 0, 0.84, -0.03)], { push: 1.8 }),
  giantfork: near("Giant fork", 10, 4.4, 0.55, { iron: 4 }, "Stick a fork in it", [b(0.06, 0.8, 0.04, IRON, 0, 0.2), b(0.28, 0.12, 0.04, IRON, 0, 0.66), ...[-0.12, -0.04, 0.04, 0.12].map(x => b(0.04, 0.3, 0.04, IRON, x, 0.86))]),
  // Thrown
  javelin: far("Javelin", "spear", 0.8, { [W]: 2, iron: 1 }, "Throw it far", [...pole(1.2), ...tip(IRON, 0.86, 0.08)], { harm: 8 }),
  throwknife: far("Throwing knives", "thrown", 0.3, { iron: 2 }, "As many as you can throw", sword(STEEL, DARK, 0.26, 0.06), { harm: 4 }),
  shuriken: far("Throwing stars", "thrown", 0.22, { iron: 2 }, "Quick as a ninja", [b(0.3, 0.05, 0.03, IRON, 0, 0.1), b(0.05, 0.3, 0.03, IRON, 0, 0.1), b(0.13, 0.13, 0.035, DARK, 0, 0.1)], { harm: 3 }),
  tomahawk: far("Tomahawk", "thrown", 0.55, { [W]: 1, iron: 2 }, "A throwing axe", [b(0.05, 0.6, 0.05, WOOD, 0, 0.15), b(0.18, 0.18, 0.04, IRON, 0.08, 0.38), b(0.06, 0.1, 0.03, RED, -0.05, 0.2)], { harm: 6 }),
  boomerang: far("Boomerang", "boomerang", 0.7, { [W]: 3 }, "Comes back to you", [b(0.08, 0.36, 0.04, WOOD, -0.06, 0.1), b(0.36, 0.08, 0.04, WOOD, 0.09, 0.28), b(0.08, 0.06, 0.045, RED, -0.06, -0.05), b(0.06, 0.08, 0.045, RED, 0.24, 0.28)], { harm: 4 }),
  snowball: far("Snowballs", "snowball", 0.25, { [14]: 1 }, "Snowball fight!", shot("snowball")),
  waterballoon: far("Water balloons", "splash", 0.35, { 6: 2 }, "Splash!", shot("splash"), { push: 1.6 }),
  pie: far("Cream pies", "pie", 0.5, { berries: 2 }, "Right in the face", shot("pie")),
  // Bows and blowers
  bow: far("Bow", "arrow", 0.55, { [W]: 3, 6: 3 }, "Shoots arrows", bow(WOOD), { ammo: "arrow" }),
  longbow: far("Longbow", "arrow", 0.9, { [W]: 5, iron: 1 }, "Hits twice as hard as a bow", bow(0x5a3418, 1.35), { ammo: "arrow", harm: 9 }),
  crossbow: far("Crossbow", "bolt", 0.8, { [W]: 4, iron: 3 }, "Straight and strong", [b(0.07, 0.75, 0.07, WOOD, 0, 0.22), b(0.6, 0.05, 0.06, DARK, 0, 0.52), b(0.05, 0.08, 0.06, DARK, -0.3, 0.46), b(0.05, 0.08, 0.06, DARK, 0.3, 0.46), b(0.58, 0.012, 0.012, 0xf0f0f0, 0, 0.42), b(0.06, 0.1, 0.2, WOOD, 0, 0, 0.12)], { ammo: "arrow", gun: true }),
  slingshot: far("Slingshot", "pebble", 0.35, { [W]: 2 }, "Fires little stones", [grip(WOOD, 0.3), b(0.26, 0.05, 0.05, WOOD, 0, 0.17), b(0.05, 0.2, 0.05, WOOD, -0.11, 0.27), b(0.05, 0.2, 0.05, WOOD, 0.11, 0.27), b(0.22, 0.025, 0.02, RED, 0, 0.34)]),
  blowgun: far("Blowgun", "dart", 0.6, { [W]: 2, 6: 2 }, "Darts that send enemies to sleep", [b(0.06, 1.1, 0.06, 0xc8a860, 0, 0.45), b(0.07, 0.05, 0.07, RED, 0, 0.3), b(0.07, 0.05, 0.07, RED, 0, 0.7)], { gun: true }),
  // Blasters and launchers
  flintlock: far("Pirate pistol", "ball", 1.1, { [W]: 2, iron: 3 }, "One big shot at a time", gun(IRON, 0.32, WOOD, 0.07, WOOD, [b(0.09, 0.05, 0.09, GOLD, 0, 0.3, -0.04)]), { ammo: "coal", gun: true }),
  musket: far("Musket", "ball", 1.5, { [W]: 4, iron: 5 }, "Slow, but very strong", gun(IRON, 0.95, WOOD, 0.06, WOOD, [b(0.07, 0.6, 0.06, WOOD, 0, 0.35, 0.03)]), { ammo: "coal", harm: 14, gun: true }),
  paintball: far("Paintball blaster", "paint", 0.12, { iron: 3, berries: 2 }, "Splats every colour", gun(DARK, 0.45, 0xf08a20, 0.08, DARK, [b(0.14, 0.18, 0.14, 0x4ab0f0, 0, 0.12, -0.14)]), { gun: true }),
  laser: far("Laser blaster", "laser", 0.28, { iron: 6, [R]: 4 }, "Pew pew!", gun(0xe8ecf0, 0.4, 0x3a4a8a, 0.09, DARK, [b(0.05, 0.3, 0.02, 0xff3a4a, 0, 0.3, -0.1, true)]), { gun: true }),
  raygun: far("Ray gun", "plasma", 0.5, { iron: 6, [R]: 6 }, "From outer space", gun(0x9aa8b8, 0.3, 0x7a3ac0, 0.1, 0x4a2a7a, [b(0.2, 0.03, 0.2, 0x5affa0, 0, 0.26, -0.04, true), b(0.16, 0.03, 0.16, 0x5affa0, 0, 0.34, -0.04, true), b(0.1, 0.08, 0.1, 0x5affa0, 0, 0.44, -0.04, true)]), { gun: true }),
  sixshooter: far("Six-shooter", "bullet", 0.35, { iron: 4, [W]: 1 }, "Howdy, partner!", gun(STEEL, 0.34, STEEL, 0.06, WOOD, [b(0.12, 0.14, 0.12, IRON, 0, 0.12, -0.04)]), { harm: 6, ammo: "coal", gun: true }),
  goldpistol: far("Golden pistol", "bullet", 0.25, { iron: 8, coal: 2 }, "Very fancy", gun(0xffd84a, 0.3, 0xf0b820, 0.07, 0xf6f0e0), { harm: 6, ammo: "coal", gun: true }),
  rifle: far("Hunting rifle", "bullet", 0.9, { iron: 5, [W]: 3 }, "Hits hard from far away", gun(IRON, 0.9, WOOD, 0.055, WOOD, [b(0.08, 0.5, 0.07, WOOD, 0, 0.3, 0.02)]), { harm: 12, ammo: "coal", gun: true }),
  sniper: far("Sniper rifle", "ball", 1.4, { iron: 9, [15]: 2 }, "One shot, a long way off", gun(DARK, 1.1, 0x4a5a3a, 0.055, 0x4a5a3a, [b(0.08, 0.3, 0.08, DARK, 0, 0.18, -0.16), b(0.09, 0.03, 0.09, 0x7ac8ff, 0, 0.34, -0.16, true)]), { harm: 22, ammo: "coal", gun: true }),
  shotgun: far("Shotgun", "bullet", 0.85, { iron: 6, [W]: 2 }, "Seven shots at once. Best up close", gun(IRON, 0.7, WOOD, 0.09, WOOD, [b(0.11, 0.2, 0.09, WOOD, 0, 0.4, 0.02)]), { harm: 3, pellets: 7, spread: 0.07, ammo: "coal", gun: true }),
  blunderbuss: far("Blunderbuss", "ball", 1.3, { iron: 5, [W]: 3 }, "An old pirate gun that fires a whole handful", gun(GOLD, 0.45, WOOD, 0.08, WOOD, [b(0.2, 0.12, 0.2, GOLD, 0, 0.6, -0.04)]), { harm: 4, pellets: 5, spread: 0.1, ammo: "coal", gun: true }),
  machinegun: far("Machine gun", "bullet", 0.09, { iron: 10, coal: 4 }, "Hold it down", gun(DARK, 0.6, 0x4a5058, 0.08, DARK, [b(0.08, 0.1, 0.3, DARK, 0, 0.2, 0.14)]), { harm: 2.5, spread: 0.02, gun: true }),
  minigun: far("Minigun", "bullet", 0.045, { iron: 16, [R]: 4 }, "Brrrrrrrt!", [...[[-0.05, 0.03], [0.05, 0.03], [-0.05, -0.07], [0.05, -0.07]].map(([x, z]) => b(0.05, 0.7, 0.05, STEEL, x, 0.5, z)), b(0.2, 0.05, 0.2, DARK, 0, 0.74, -0.02), b(0.22, 0.3, 0.22, DARK, 0, 0.05, -0.02), b(0.08, 0.1, 0.26, 0xf0b820, 0, 0, 0.18)], { harm: 2, spread: 0.04, gun: true }),
  laserrifle: far("Laser rifle", "laser", 0.14, { iron: 9, [R]: 8 }, "Fast and bright", gun(0x3a4458, 0.75, 0xe8ecf0, 0.08, 0x3a4458, [b(0.03, 0.6, 0.1, 0x40e0ff, 0, 0.45, -0.06, true)]), { harm: 5, gun: true }),
  railgun: far("Railgun", "zap", 1.2, { iron: 12, [R]: 10 }, "Charged with lightning", gun(0x5a6478, 1, 0x2a2e3a, 0.05, DARK, [b(0.04, 0.95, 0.04, 0x7a60ff, 0.07, 0.6, -0.04, true), b(0.04, 0.95, 0.04, 0x7a60ff, -0.07, 0.6, -0.04, true)]), { harm: 26, gun: true }),
  plasmacannon: far("Plasma cannon", "plasma", 0.7, { iron: 12, [R]: 8 }, "Three blobs of green goo", gun(0x2a5a4a, 0.55, 0x3a7a64, 0.18, DARK, [b(0.2, 0.06, 0.2, 0x5affa0, 0, 0.66, -0.04, true)]), { harm: 7, pellets: 3, spread: 0.06, gun: true }),
  grenadelauncher: far("Grenade launcher", "grenade", 0.8, { iron: 10, coal: 6 }, "Bouncy, then boomy", gun(0x4a5a3a, 0.45, 0x3a4a2c, 0.14, WOOD, [b(0.22, 0.2, 0.22, DARK, 0, 0.16, -0.04)]), { ammo: "coal", gun: true }),
  dartblaster: far("Foam dart blaster", "foam", 0.2, { iron: 2, 6: 2 }, "Orange, blue, and lots of fun", gun(0xff8a20, 0.35, 0x2a70e0, 0.1, 0xffd040, [b(0.12, 0.08, 0.12, 0xff8a20, 0, 0.48, -0.04)]), { gun: true }),
  watergun: far("Water blaster", "splash", 0.1, { iron: 2 }, "Splish splash!", gun(0x40c0ff, 0.5, 0xff5a9a, 0.09, 0xffd040, [b(0.18, 0.26, 0.16, 0x7ae060, 0, 0.12, -0.18)]), { gun: true }),
  bubblegun: far("Bubble gun", "bubble", 0.1, { iron: 2, 6: 1 }, "Pop, pop, pop", gun(0xff8ad0, 0.25, 0xa070ff, 0.1, 0x60d8ff, [b(0.2, 0.05, 0.2, 0xffe060, 0, 0.38, -0.04)]), { spread: 0.12, gun: true }),
  confetti: far("Confetti cannon", "paint", 0.8, { iron: 3, 6: 3 }, "It's party time!", gun(0xff4ab0, 0.4, 0xffd040, 0.16, 0x6a40d0, [b(0.2, 0.06, 0.2, 0x40e0ff, 0, 0.52, -0.04)]), { pellets: 14, spread: 0.18, harm: 1, gun: true }),
  marshmallow: far("Marshmallow shooter", "marshmallow", 0.25, { iron: 2, [W]: 1 }, "Soft and squishy ammo", gun(0xf8f8f8, 0.6, 0xf8f8f8, 0.08, 0xf08ab8, [b(0.16, 0.16, 0.16, 0xf8d8e8, 0, 0.1, -0.16)]), { gun: true }),
  snowcannon: far("Snowball cannon", "snowball", 0.12, { iron: 4, [14]: 6 }, "Winter wins", gun(0x9ad8f8, 0.5, 0xe8f4fc, 0.15, 0x3a70c0), { spread: 0.03, harm: 2, gun: true }),
  bbpistol: far("BB pistol", "bb", 0.2, { iron: 2 }, "Little BBs that bounce", gun(DARK, 0.3, 0x4a5058, 0.065, 0x6a4428, [b(0.07, 0.04, 0.07, 0xff8a20, 0, 0.41, -0.04)]), { gun: true }),
  bbrifle: far("BB rifle", "bb", 0.4, { iron: 3, [W]: 2 }, "Great for target practice", gun(0x3a4048, 0.85, WOOD, 0.05, WOOD, [b(0.08, 0.36, 0.07, WOOD, 0, 0.32, 0.02), b(0.03, 0.16, 0.12, GOLD, 0, 0.02, 0.12), b(0.06, 0.04, 0.06, 0xff8a20, 0, 0.96, -0.04)]), { harm: 3, gun: true }),
  bbpump: far("Pump BB gun", "bb", 0.9, { iron: 4, [W]: 2 }, "Sprays seven BBs at once", gun(DARK, 0.7, 0x3a6a4a, 0.09, 0x3a6a4a, [b(0.13, 0.22, 0.13, 0x2a4a34, 0, 0.42, 0), b(0.1, 0.04, 0.1, 0xff8a20, 0, 0.81, -0.04)]), { pellets: 7, spread: 0.06, harm: 2, gun: true }),
  bbauto: far("Rapid BB blaster", "bb", 0.07, { iron: 5, [R]: 3 }, "Hold it down for a stream of BBs", gun(DARK, 0.5, 0xd8433b, 0.08, DARK, [b(0.16, 0.18, 0.16, 0xe8a050, 0, 0.24, -0.2), b(0.09, 0.04, 0.09, 0xff8a20, 0, 0.61, -0.04)]), { harm: 1.5, spread: 0.03, gun: true }),
  freeze: far("Freeze ray", "ice", 0.45, { iron: 5, [14]: 10 }, "Freezes enemies on the spot", gun(0xc8f4ff, 0.4, 0x3a8ac8, 0.1, DARK, [b(0.14, 0.1, 0.14, 0x9af0ff, 0, 0.5, -0.04, true)]), { gun: true }),
  flamethrower: far("Flamethrower", "flame", 0.05, { iron: 6, coal: 10 }, "Hold it down for a wall of fire", gun(DARK, 0.6, RED, 0.08, DARK, [b(0.2, 0.34, 0.16, RED, 0, -0.05, -0.02), b(0.05, 0.05, 0.05, 0xffa040, 0, 0.72, -0.04, true)]), { gun: true }),
  lightning: far("Lightning rod", "zap", 0.7, { iron: 6, [R]: 5 }, "Zaps and stuns", [...pole(1.1, DARK), b(0.18, 0.04, 0.18, GOLD, 0, 0.7), b(0.12, 0.04, 0.12, GOLD, 0, 0.8), b(0.14, 0.14, 0.14, 0xfff06a, 0, 0.92, 0, true)]),
  wand: far("Magic wand", "magic", 0.45, { [W]: 2, iron: 2, 15: 2 }, "Abracadabra!", [b(0.04, 0.55, 0.04, DARK, 0, 0.15), b(0.045, 0.08, 0.045, 0xffffff, 0, 0.42), b(0.16, 0.05, 0.05, 0xf0d0ff, 0, 0.5, 0, true), b(0.05, 0.16, 0.05, 0xf0d0ff, 0, 0.5, 0, true)]),
  grapple: far("Grappling hook", "hook", 0.8, { iron: 4 }, "Pulls enemies to you, or you to a wall", gun(IRON, 0.3, DARK, 0.09, LEATHER, [b(0.26, 0.05, 0.05, IRON, 0, 0.42, -0.04), b(0.05, 0.05, 0.26, IRON, 0, 0.42, -0.04)]), { gun: true }),
  nukelauncher: far("Nuke launcher", "nuke", 3, { iron: 16, coal: 10, [R]: 6 }, "Makes a mushroom cloud. Aim far away", gun(GREEN, 0.8, 0xf8d020, 0.22, DARK, [b(0.26, 0.1, 0.26, 0xf8d020, 0, 0.92, -0.04), b(0.16, 0.16, 0.16, 0x5aff50, 0, 0.98, -0.04, true), b(0.06, 0.14, 0.06, IRON, 0.13, 0.4, -0.16)]), { ammo: "coal", gun: true }),
  bazooka: far("Rocket launcher", "rocket", 1.3, { iron: 10, coal: 6 }, "Boom!", gun(GREEN, 0.95, DARK, 0.17, DARK, [b(0.21, 0.08, 0.21, DARK, 0, 1.02, -0.04), b(0.06, 0.12, 0.06, IRON, 0.1, 0.4, -0.14)]), { ammo: "coal", gun: true }),
  fireworks: far("Firework rockets", "firework", 0.5, { coal: 1, 6: 1 }, "Aim at the sky", shot("firework"), { once: true, makes: 4 }),
  // Bombs. You throw them, so you need one for every throw
  grenade: far("Grenade", "grenade", 0.6, { iron: 1, coal: 1 }, "Bounces, then explodes", shot("grenade"), { once: true, makes: 3 }),
  sticky: far("Sticky bomb", "sticky", 0.6, { 6: 3, coal: 2 }, "Sticks to whatever it hits", shot("sticky"), { once: true, makes: 3 }),
  dynamite: far("Dynamite", "dynamite", 0.7, { 4: 2, coal: 3 }, "A bigger bang", shot("dynamite"), { once: true, makes: 3 }),
  bomb: far("Bomb", "bomb", 0.8, { iron: 1, coal: 4 }, "The biggest bang you can throw", shot("bomb"), { once: true, makes: 2 }),
  smoke: far("Smoke bomb", "smoke", 0.7, { coal: 2, 6: 2 }, "Enemies can't find you in the smoke", shot("smoke"), { once: true, makes: 3 }),
};
export const ARROWS = { name: "Arrows", use: "For bows and crossbows", cost: { [W]: 1, [S]: 1 }, gives: ["arrow", 8] };
export const WEAPON_RECIPES = [ARROWS, ...Object.entries(WEAPONS).map(([key, w]) => ({ name: w.makes ? `${w.makes} × ${w.name}` : w.name, use: w.use, cost: w.cost, gives: [key, w.makes ?? 1], weapon: key }))];

// ---------- In the air, and going off ----------
const RAINBOW = [0xff4a4a, 0xffa030, 0xffe040, 0x4ae06a, 0x4a9aff, 0xb060ff, 0xff60c0];
const MOST = 80; // shots in the air at once
const length = v => Math.hypot(...v) || 1;

export class Battle {
  // hooks: foes() enemies and wild animals, harm(foe, damage, from, push), vehicles() that can be hurt, wreck(vehicle, damage),
  // blow(cells) breaks blocks, near(pos, size) tells the player about an explosion, bullseye(cell), sound(kind, pos), pull(cell), effects
  constructor(world, hooks) {
    Object.assign(this, { world, hooks });
    this.shots = [];
  }

  fire(name, pos, dir, { harm, parts, speed = 0, push = 1, mine = true } = {}) {
    const kind = SHOTS[name], v = kind.speed + speed;
    if (this.shots.length >= MOST) this.drop(this.shots[0]);
    const shot = { kind, pos: [...pos], from: [...pos], vel: dir.map(d => d * v), harm: harm ?? kind.damage ?? 0, parts: kind.parts ?? parts, push, age: 0, life: kind.life ?? 5, fuse: kind.fuse ?? Infinity, rest: false, spin: 0, mine, color: kind.splat === "rainbow" ? RAINBOW[Math.floor(Math.random() * 7)] : null };
    this.shots.push(shot);
    if (kind.sound) this.hooks.sound(kind.sound, pos);
    if (kind.smoke) this.hooks.effects.puff(pos.map((p, i) => p + dir[i] * 0.8), 0xc8c8c8, 6, 1.5, 0.2, 0.6);
    return shot;
  }
  // A block of TNT, once it's lit
  light(cell, fuse = 2) {
    this.shots.push({ kind: { gravity: 18, boom: 4.2, bounce: 0.1 }, block: TNT, pos: [cell[0] + 0.5, cell[1] + 0.5, cell[2] + 0.5], from: [0, 0, 0], vel: [0, 3, 0], harm: 0, parts: [[0.98, 0.98, 0.98, RED, 0, 0, 0], [1, 0.34, 1, 0xf4f0e6, 0, 0, 0]], age: 0, life: 9, fuse, rest: false, spin: 0, big: true });
    this.hooks.sound("fuse", cell);
  }

  // A nuclear bomb, once it's set off
  arm(cell, block, fuse = 6) {
    const size = BLOCKS[block].nuke;
    this.shots.push({ kind: { gravity: 18, boom: size, nuke: true, bounce: 0.1 }, block, pos: [cell[0] + 0.5, cell[1] + 0.5, cell[2] + 0.5], from: [0, 0, 0], vel: [0, 2, 0], harm: 0, parts: [[0.6, 0.6, 0.95, 0xc4cad2, 0, 0, 0], [0.62, 0.62, 0.12, RED, 0, 0, -0.1], [0.2, 0.2, 0.2, 0xff3030, 0, 0.36, 0, true]], age: 0, life: 99, fuse, rest: false, spin: 0, big: true });
  }

  // The first enemy or animal on a line, as { foe, distance }.
  hit(pos, dir, reach, wide = 0, foes = this.hooks.foes()) {
    let best = null;
    for (const foe of foes) {
      let first = 0, last = best?.distance ?? reach;
      for (let i = 0; i < 3; i++) {
        const side = foe.half + 0.1 + wide, low = foe.pos[i] - (i === 1 ? wide : side), high = foe.pos[i] + (i === 1 ? foe.tall + wide : side), d = dir[i] || 1e-9;
        const p = (low - pos[i]) / d, q = (high - pos[i]) / d;
        first = Math.max(first, Math.min(p, q));
        last = Math.min(last, Math.max(p, q));
      }
      if (first <= last) best = { foe, distance: first };
    }
    return best;
  }

  step(dt) {
    for (const s of [...this.shots]) {
      s.age += dt;
      s.spin += dt * (s.rest ? 0 : s.kind.spin ?? 0);
      if (s.age >= s.fuse) { this.end(s); continue; }
      if (s.age > s.life) { this.drop(s); continue; }
      if (s.kind.trail && Math.random() < dt * 50) this.hooks.effects.puff(s.pos, 0xd8d8d8, 1, 0.3, 0.14, 0.7);
      if (s.stuckTo) { // glued to something that moves
        if (s.stuckTo.health <= 0) s.stuckTo = null;
        else s.pos = s.stuckTo.pos.map((p, i) => p + (i === 1 ? s.stuckTo.tall * 0.6 : 0));
        continue;
      }
      if (s.rest) {
        const [x, y, z] = s.pos.map(Math.floor); // falls again if the ground goes
        if (!s.kind.glue && !s.kind.stick && !this.world.solid(x, Math.floor(s.pos[1] - 0.35), z)) s.rest = false;
        continue;
      }
      this.move(s, dt);
    }
  }

  move(s, dt) {
    const { kind, vel } = s;
    if (kind.returns && s.age > 0.7) { // flies back to the hand
      const home = this.hooks.home(), to = home.map((h, i) => h - s.pos[i]), far = length(to);
      if (far < 1.2) return this.drop(s);
      for (let i = 0; i < 3; i++) vel[i] += (to[i] / far * kind.speed - vel[i]) * Math.min(1, dt * 6);
    }
    vel[1] -= (kind.gravity ?? 0) * dt;
    const speed = length(vel), dir = vel.map(v => v / speed), far = speed * dt;
    const wall = this.world.raycast(s.pos, dir, far, true), struck = s.big ? null : this.hit(s.pos, dir, wall ? Math.min(far, 99) : far, 0.08, s.enemy ? [this.hooks.you()] : undefined);
    if (struck && !(wall && this.distance(s.pos, dir, wall) < struck.distance) && !(kind.returns && s.age - (s.last ?? -1) < 0.4)) {
      s.last = s.age;
      return this.strike(s, struck.foe, s.pos.map((p, i) => p + dir[i] * struck.distance));
    }
    if (!wall) {
      for (let i = 0; i < 3; i++) s.pos[i] += dir[i] * far;
      if (s.pos[1] < -5) this.drop(s);
      return;
    }
    const at = this.distance(s.pos, dir, wall), stop = s.pos.map((p, i) => p + dir[i] * Math.max(0, at - 0.02) + wall.normal[i] * 0.02);
    s.pos = stop;
    if (wall.block === TARGET && !s.scored) {
      s.scored = true;
      this.hooks.bullseye(wall.cell);
    }
    if (kind.bounce) {
      const axis = wall.normal.findIndex(n => n);
      if (axis < 0) { s.rest = true; return; }
      vel[axis] *= -kind.bounce;
      for (let i = 0; i < 3; i++) if (i !== axis) vel[i] *= 0.6;
      if (axis === 1 && Math.abs(vel[1]) < 1.2) { s.rest = true; vel.fill(0); }
      return;
    }
    if (kind.glue) { s.rest = true; return; }
    if (kind.returns) { s.age = Math.max(s.age, 0.7); vel.forEach((v, i) => { vel[i] = -v * 0.6; }); if (s.age > 1.6) this.drop(s); return; }
    if (kind.effect === "pull") this.hooks.pull(stop);
    if (kind.boom || kind.burst) return this.end(s);
    if (s.land) s.cell = wall.cell.map((c, i) => c + wall.normal[i]);
    this.splat(s, stop);
    if (kind.stick) { s.rest = true; s.life = s.age + 4; } else this.drop(s);
  }
  distance(pos, dir, { cell, normal }) { // to the side of the block that was hit
    const axis = normal.findIndex(n => n);
    return axis < 0 ? 0 : Math.max(0, (cell[axis] + (normal[axis] > 0 ? 1 : 0) - pos[axis]) / dir[axis]);
  }

  strike(s, foe, pos) {
    const { kind } = s;
    s.pos = pos;
    if (s.enemy) { // an enemy threw this at you
      this.hooks.pelted(s);
      this.splat(s, pos);
      return this.drop(s);
    }
    if (kind.glue) { s.stuckTo = foe; return; }
    if (kind.bounce && !s.harm) { s.vel = s.vel.map(v => v * -0.2); s.pos[1] += 0.01; return; }
    if (kind.boom) return this.end(s);
    if (kind.burst) return this.end(s);
    this.hooks.harm(foe, s.harm, s.from, s.push);
    if (kind.effect === "freeze" || kind.effect === "sleep") foe.stunned = Math.max(foe.stunned ?? 0, 3.5);
    if (kind.effect === "stun") foe.stunned = Math.max(foe.stunned ?? 0, 1.5);
    if (kind.effect === "freeze") { foe.vel.fill(0); foe.frozen = 3.5; }
    if (kind.effect === "pull") foe.vel = [0, 1, 2].map(i => (this.hooks.home()[i] - foe.pos[i]) * (i === 1 ? 1 : 2) + (i === 1 ? 5 : 0));
    this.splat(s, pos);
    if (!kind.returns) this.drop(s);
  }
  splat({ kind, color }, pos) {
    this.hooks.effects.puff(pos, color ?? (kind.splat || 0xb0a898), kind.splat ? 9 : 4, kind.splat ? 3 : 1.6, 0.1, 0.6);
  }
  drop(s) {
    const i = this.shots.indexOf(s);
    if (i < 0) return;
    this.shots.splice(i, 1);
    s.land?.(s.cell ?? null); // cell: where it came down, or null if it hit somebody
  }
  end(s) { // its time is up
    this.drop(s);
    const { effects, sound } = this.hooks;
    if (s.kind.burst) {
      for (let i = 0; i < 3; i++) effects.puff(s.pos, RAINBOW[Math.floor(Math.random() * 7)], 34, 9, 0.16, 1.5, true);
      return sound("boom", s.pos);
    }
    if (s.kind.cloud) {
      effects.puff(s.pos, 0xb8bcc2, 70, 4, 0.9, 5);
      for (const foe of this.hooks.foes()) if (length(foe.pos.map((p, i) => p - s.pos[i])) < s.kind.cloud) foe.stunned = Math.max(foe.stunned ?? 0, 5);
      return sound("whoosh", s.pos);
    }
    this.explode(s.pos, s.kind.boom, s.kind.nuke);
  }

  explode(pos, size, nuke = false) {
    const { world, hooks } = this, cells = [], r = Math.ceil(size), [x, y, z] = pos.map(Math.floor);
    hooks.effects.blast(pos, size);
    if (nuke) hooks.effects.mushroom(pos, size);
    hooks.sound("boom", pos);
    for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) for (let e = -r; e <= r; e++) {
      const away = Math.hypot(a, c, e), cell = [x + a, y + c, z + e], block = world.get(...cell);
      if (away > size - Math.random() * 0.9 || !block || block === WATER || block === LAVA || BLOCKS[block].unbreakable) continue;
      if (block === TNT) this.light(cell, 0.25 + Math.random() * 0.4);
      if (BLOCKS[block].nuke) this.arm(cell, block, 0.6 + Math.random() * 0.6);
      cells.push(cell);
    }
    hooks.blow(cells);
    if (nuke) hooks.fallout(pos, size);
    const reach = size * 1.8, fade = body => Math.max(0, 1 - length([0, 1, 2].map(i => body.pos[i] + (i === 1 ? body.tall / 2 : 0) - pos[i])) / reach);
    for (const foe of [...hooks.foes()]) { const f = fade(foe); if (f > 0) hooks.harm(foe, size * 7 * f, pos, 1 + f); }
    for (const v of hooks.vehicles()) { const f = fade(v); if (f > 0) hooks.wreck(v, size * 14 * f); }
    hooks.near(pos, fade);
  }
}
