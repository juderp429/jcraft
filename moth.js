// Gloomoth, the Eclipse Moth: Doomzolt's partner in the last fight of Story mode, and how it fights.
// It circles above you, drops shadows, dives, and then has to rest. It's drawn in monsters.js.

import { blocked } from "./physics.js";
import { floorNear } from "./boss.js";

export const MOTH = { name: "Gloomoth", half: 1.1, tall: 2.4 };
const HEALTH = 260, MOST = 25; // the most one hit can do
const HIGH = 6.5, ROUND = 7; // how high above you it flies, and how far away it circles
const PAUSE = 2.4, TEAMWORK = 1.2; // seconds between attacks, and how much longer while Doomzolt is fighting too
const REST = 5; // how long it lies on the ground after diving: that's your chance
const DROP = { wait: 1.25, every: 0.75, wide: 1.8, harm: 2.5 };
const DIVE = { rear: 1.15, speed: 15, past: 7, wide: 1.9, harm: 3 }; // rear: the warning. past: how far beyond you it goes
const TIME = { arrive: 2.6, shriek: 1.8, rear: DIVE.rear, land: 1.1 };

// ---------- The fight ----------
// s is the Survival or Practice rules (see survival.js).
export function startMoth(s, e) {
  Object.assign(e, { boss: true, egg: true, health: HEALTH, full: HEALTH, phase3: 0, tired: 0, clock: 1, angle: Math.random() * 6.3, plan: { name: "arrive", left: TIME.arrive }, rings: [], lane: null, turn: 0, dives: 0 });
  s.hooks.sound?.("scream", e.pos);
  s.hooks.say("GLOOMOTH IS HERE! Dodge, and hit it when it lands to rest!");
}

// Returns true if that beat it.
export function hitMoth(s, e, damage) {
  e.health -= Math.min(damage, MOST) * (e.tired > 0 ? 1.5 : 0.5); // hard to hurt while it flies
  e.flash = 0.15;
  if (e.health <= 0) return true;
  const part = e.health / e.full, phase = part > 0.66 ? 0 : part > 0.33 ? 1 : 2;
  if (phase > e.phase3) { // it has had enough, and takes off again
    Object.assign(e, { phase3: phase, tired: 0, turn: 0, dives: 0, lane: null, plan: { name: "shriek", left: TIME.shriek } });
    s.hooks.sound?.("scream", e.pos);
    s.hooks.say(phase === 1 ? "Gloomoth is angry! Now it dives twice!" : "Gloomoth is FURIOUS! Just a little more!");
  }
  return false;
}

const inHome = (home, x, z, edge) => x > home[0] + edge && x < home[2] + 1 - edge && z > home[1] + edge && z < home[3] + 1 - edge;
const clamp = (v, low, high) => Math.max(low, Math.min(high, v));

export function stepMoth(s, e, dt) {
  const { player, hooks } = s, dx = player.pos[0] - e.pos[0], dz = player.pos[2] - e.pos[2], flat = Math.hypot(dx, dz) || 0.001;
  e.flash = Math.max(0, e.flash - dt);
  e.stunned = e.frozen = 0; // nothing stops it
  rings(s, e, dt);
  if (s.health <= 0) return;
  // home: [x0, z0, x1, z1, top], the hall it stays inside for as long as you're in there
  const home = e.home && inHome(e.home, player.pos[0], player.pos[2], -0.5) ? e.home : null, ground = floorNear(s, player.pos[0], player.pos[2]);

  if (e.tired > 0) {
    e.pos[1] += (floorNear(s, e.pos[0], e.pos[2]) + 0.01 - e.pos[1]) * Math.min(1, dt * 6);
    if ((e.tired -= dt) <= 0) { e.tired = 0; e.clock = PAUSE; }
    return;
  }
  if (e.plan?.name === "dive") return dive(s, e, dt, ground, home);
  const gap = Math.atan2(-dx, -dz) - e.yaw;
  e.yaw += Math.atan2(Math.sin(gap), Math.cos(gap)) * Math.min(1, dt * 6);
  if (e.plan?.name === "land") return land(s, e, dt);
  if (e.plan?.name === "rear") { // hangs still, so you can see where it's going to go
    e.pos[1] += dt * 0.8;
    e.lane.wait -= dt;
    if ((e.plan.left -= dt) > 0) return;
    e.plan = { name: "dive", far: 0, from: [...e.pos], ...e.aim };
    hooks.sound?.("whoosh", e.pos);
    return;
  }

  // Round and round, above you
  e.angle += dt * (0.6 + e.phase3 * 0.15);
  const to = [player.pos[0] + Math.cos(e.angle) * ROUND, ground + HIGH + Math.sin(e.angle * 3) * 0.5, player.pos[2] + Math.sin(e.angle) * ROUND];
  if (home) { to[0] = clamp(to[0], home[0] + 2.5, home[2] - 1.5); to[2] = clamp(to[2], home[1] + 2.5, home[3] - 1.5); to[1] = Math.min(to[1], home[4] - 4); }
  const way = to.map((v, i) => v - e.pos[i]), far = Math.hypot(...way) || 1, go = Math.min(far, (flat > 26 ? 24 : 7) * dt);
  way.forEach((v, i) => { e.pos[i] += v / far * go; });

  if (e.plan?.name === "drops") return drops(s, e, dt);
  if (e.plan) { if ((e.plan.left -= dt) <= 0) e.plan = null; return; }
  if ((e.clock -= dt) > 0 || flat > 20) return;
  const partner = s.doomzolt;
  if (partner && (partner.plan || partner.tired > 0 || partner.wave || partner.marks.length)) return; // they take turns
  if (e.dives > 0 || e.turn++ % 2) return aim(s, e, dx, dz, flat, ground, home);
  e.plan = { name: "drops", left: 3 + e.phase3, next: 0 };
  hooks.sound?.("fuse", e.pos);
  hooks.say("Shadow drops! Step out of the purple rings!");
}

function hurt(s, harm) {
  if (!s.hooks.shield?.()) s.damage(s.tools.armor ? harm / 2 : harm, s.story ? "Gloomoth got you. It's still out there. Go back and get it!" : "Gloomoth got you.");
}

// A ring under your feet, a few times. When it gets angry, every second one has another beside it.
function drops(s, e, dt) {
  const { plan } = e, [x, , z] = s.player.pos;
  if ((plan.next -= dt) > 0) return;
  if (!plan.left) { if (!e.rings.length) { e.plan = null; e.clock = pause(s); } return; }
  plan.next = DROP.every;
  plan.left--;
  const spots = [[x, z]], a = Math.random() * 6.3;
  if (e.phase3 && plan.left % 2) spots.push([x + Math.cos(a) * 4.2, z + Math.sin(a) * 4.2]);
  for (const [a, b] of spots) e.rings.push({ pos: [a, floorNear(s, a, b), b], yaw: 0, wait: DROP.wait, full: DROP.wait, wide: DROP.wide });
  s.hooks.sound?.("pop", e.pos);
}
const pause = s => PAUSE + (s.doomzolt ? TEAMWORK : 0);

function rings(s, e, dt) {
  for (const r of [...e.rings]) {
    if ((r.wait -= dt) > 0) continue;
    e.rings.splice(e.rings.indexOf(r), 1);
    const [x, y, z] = r.pos, { player } = s;
    s.hooks.sound?.("zap", r.pos);
    s.hooks.puff?.([x, y + 0.4, z], 0x8a3aff, 26, 5, 0.3, 0.6);
    s.hooks.puff?.([x, y + 0.6, z], 0x180828, 22, 4, 0.45, 0.9);
    if (Math.hypot(player.pos[0] - x, player.pos[2] - z) < r.wide && Math.abs(player.pos[1] - y) < 3) hurt(s, DROP.harm);
    if (s.health <= 0) return;
  }
}

// It picks a line through you, and shows it on the ground before it dives along it.
function aim(s, e, dx, dz, flat, ground, home) {
  if (!e.dives) e.dives = e.phase3 ? 2 : 1;
  const way = flat > 1 ? [dx / flat, dz / flat] : [-Math.sin(e.yaw), -Math.cos(e.yaw)];
  let long = flat + DIVE.past;
  while (home && long > flat && !inHome(home, e.pos[0] + way[0] * long, e.pos[2] + way[1] * long, 1)) long -= 0.5;
  e.aim = { way, long, low: Math.min(0.85, flat / long) };
  e.lane = { pos: [e.pos[0] + way[0] * long / 2, ground, e.pos[2] + way[1] * long / 2], yaw: Math.atan2(-way[0], -way[1]), wide: DIVE.wide, long, wait: DIVE.rear, full: DIVE.rear };
  e.plan = { name: "rear", left: TIME.rear };
  s.hooks.sound?.("scream", e.pos);
  s.hooks.say("It's going to dive! Get out of the purple path!");
}

function dive(s, e, dt, ground, home) {
  const { plan } = e, { player } = s;
  plan.far = Math.min(plan.long, plan.far + DIVE.speed * dt);
  const t = plan.far / plan.long, up = t < plan.low ? ((plan.low - t) / plan.low) ** 2 : ((t - plan.low) / (1 - plan.low)) ** 2 * 0.5; // swoops down to you, and up again
  e.pos = [plan.from[0] + plan.way[0] * plan.far, e.lane.pos[1] + 0.3 + (plan.from[1] - e.lane.pos[1]) * up, plan.from[2] + plan.way[1] * plan.far];
  e.yaw = e.lane.yaw;
  if (!plan.hit && Math.hypot(player.pos[0] - e.pos[0], player.pos[2] - e.pos[2]) < DIVE.wide && Math.abs(player.pos[1] - e.pos[1]) < 2.6) {
    plan.hit = true;
    hurt(s, DIVE.harm);
    if (s.health <= 0) return;
    if (!s.practice && !s.hooks.riding?.()) s.throwPlayer(e, 7, 6);
  }
  if (t < 1) return;
  e.lane = null;
  if (--e.dives > 0) { e.plan = null; e.clock = 1; return; }
  // Worn out: it lands on open ground near you.
  const open = ([x, y, z]) => Math.abs(y - ground) < 3 && (!home || inHome(home, x, z, 2)) && !blocked(s.world, { pos: [x, y + 0.01, z], half: 0.9, tall: 1.8 });
  const spots = [[e.pos[0], e.pos[2]]];
  for (let i = 0; i < 24; i++) { const a = e.yaw + i * 0.79, far = 4 + Math.floor(i / 8) * 1.5; spots.push([player.pos[0] - Math.sin(a) * far, player.pos[2] - Math.cos(a) * far]); }
  const lands = spots.map(([x, z]) => [x, floorNear(s, x, z), z]);
  e.plan = { name: "land", left: TIME.land, from: [...e.pos], to: lands.find(open) ?? [player.pos[0], ground, player.pos[2]] };
}

function land(s, e, dt) {
  const { plan } = e;
  plan.left -= dt;
  const t = Math.min(1, 1 - plan.left / TIME.land), ease = t * t * (3 - 2 * t);
  e.pos = plan.from.map((v, i) => v + (plan.to[i] - v) * ease);
  if (plan.left > 0) return;
  e.plan = null;
  e.tired = REST - e.phase3 * 0.4;
  s.hooks.sound?.("stomp", e.pos);
  s.hooks.puff?.([e.pos[0], e.pos[1] + 0.3, e.pos[2]], 0xb090e0, 24, 3.5, 0.2, 0.8);
  s.hooks.say("Gloomoth is worn out! HIT IT NOW!");
}
