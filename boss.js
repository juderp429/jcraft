// Doomzolt, the final boss: how he looks and how he fights. Ring a Boss bell to call him.

import * as THREE from "./vendor/three.module.min.js";
import { box as B, group } from "./models.js";

const lit = (...a) => B(...a, { glow: true }), both = make => [-1, 1].flatMap(make);
const tilt = (part, x = 0, y = 0, z = 0) => { part.rotation.set(x, y, z); return part; };
// Parts that turn together around the point x, y, z.
function joint(x, y, z, parts) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  for (const part of parts) { part.position.x -= x; part.position.y -= y; part.position.z -= z; }
  g.add(...parts);
  return g;
}

const SIZE = 2;
export const BOSS = { name: "Doomzolt", boss: true, half: 1.1, tall: 5.6 };
const HEALTH = 500, MOST = 25; // the most one hit can do, so a bomb doesn't end it all at once
const TIRED = 3.8, WAVE = { speed: 9, far: 13 }, STRIKE = { wait: 1.25, wide: 1.3 };

// ---------- The model ----------
export function bossModel() {
  const all = new THREE.Group(), hide = 0x2a2038, dark = 0x181222, plate = 0x4a3a6a, gold = 0xf0c030, hot = 0xff5a20, bolt = 0xffe23a, bone = 0xe8e0d0, skin = 0x7a1e4a;
  const legs = both(i => [joint(i * 0.34, 1.05, 0.05, [B(0.42, 0.6, 0.5, hide, i * 0.36, 0.84, 0.05), B(0.46, 0.2, 0.54, plate, i * 0.36, 0.72, 0), B(0.34, 0.5, 0.38, dark, i * 0.38, 0.32, 0.08), B(0.46, 0.16, 0.66, hide, i * 0.38, 0.08, -0.08), ...[-0.15, 0, 0.15].map(x => B(0.09, 0.1, 0.18, bone, i * 0.38 + x, 0.06, -0.46))])]);
  const arms = both(i => [joint(i * 0.72, 1.95, 0, [B(0.46, 0.36, 0.52, plate, i * 0.76, 2, 0), tilt(B(0.12, 0.42, 0.12, bolt, i * 0.84, 2.34, 0), 0, 0, i * -0.35), B(0.3, 0.6, 0.34, hide, i * 0.82, 1.6, 0), B(0.4, 0.5, 0.42, plate, i * 0.84, 1.14, -0.06), lit(0.08, 0.3, 0.05, hot, i * 0.84, 1.16, -0.29), B(0.4, 0.24, 0.42, dark, i * 0.84, 0.8, -0.08), ...[-0.13, 0, 0.13].map(x => tilt(B(0.08, 0.3, 0.1, bone, i * 0.84 + x, 0.62, -0.24), 0.4))])]);
  const wings = both(i => [joint(i * 0.3, 2.05, 0.36, [tilt(B(1.3, 0.12, 0.12, dark, i * 0.9, 2.3, 0.42), 0, 0, i * 0.4), ...[0, 1, 2].map(k => tilt(B(0.46, 1.15 - k * 0.22, 0.05, k % 2 ? 0x5a1638 : skin, i * (0.55 + k * 0.42), 1.72 + k * 0.28, 0.46), 0, 0, i * (0.1 + k * 0.1))), B(0.1, 0.34, 0.1, bone, i * 1.52, 2.72, 0.42)])]);
  const tail = joint(0, 0.95, 0.4, [0.44, 0.38, 0.32, 0.26, 0.2].map((w, k) => B(w, w, 0.34, k % 2 ? dark : hide, 0, 0.9 - k * 0.13, 0.58 + k * 0.3)).concat([0, 1, 2].map(k => B(0.34 - k * 0.1, 0.1, 0.16, bolt, k % 2 ? 0.08 : -0.06, 0.34 - k * 0.03, 2 + k * 0.14)), [0, 1, 2].map(k => B(0.08, 0.2, 0.12, bolt, 0, 1.14 - k * 0.15, 0.62 + k * 0.34))));
  const jaw = joint(0, 2.42, -0.3, [B(0.52, 0.12, 0.5, dark, 0, 2.34, -0.52), ...[-0.18, -0.06, 0.06, 0.18].map(x => B(0.07, 0.12, 0.06, bone, x, 2.44, -0.73))]);
  const eyes = both(i => [tilt(lit(0.2, 0.11, 0.05, hot, i * 0.17, 2.72, -0.56), 0, 0, i * 0.35)]);
  const crown = [B(0.66, 0.12, 0.6, gold, 0, 2.96, -0.16), ...[-0.27, 0, 0.27].flatMap(x => [-0.42, 0.1].map(z => B(0.1, x ? 0.2 : 0.3, 0.08, gold, x, x ? 3.1 : 3.15, z))), lit(0.13, 0.13, 0.04, 0xff3050, 0, 2.97, -0.47)];
  const head = joint(0, 2.3, -0.1, [B(0.62, 0.52, 0.6, hide, 0, 2.66, -0.16), B(0.5, 0.26, 0.4, plate, 0, 2.56, -0.56), ...both(i => [tilt(B(0.15, 0.5, 0.15, bone, i * 0.44, 2.94, 0), 0, 0, i * -0.6), tilt(B(0.11, 0.36, 0.11, bone, i * 0.62, 3.24, 0), 0, 0, i * 0.2), B(0.06, 0.15, 0.06, bone, i * 0.19, 2.38, -0.73)]), B(0.6, 0.08, 0.1, dark, 0, 2.82, -0.48), ...eyes, ...crown, jaw]);
  const core = lit(0.34, 0.34, 0.1, hot, 0, 1.72, -0.42);
  const body = joint(0, 1, 0, [B(1.06, 0.72, 0.72, hide, 0, 1.82, 0), B(0.8, 0.44, 0.6, dark, 0, 1.28, 0), ...both(i => [B(0.4, 0.5, 0.12, plate, i * 0.3, 1.86, -0.38)]), tilt(B(0.52, 0.52, 0.08, gold, 0, 1.72, -0.37), 0, 0, 0.785), core, ...[1.12, 1.3, 1.46].map(y => B(0.56, 0.1, 0.06, plate, 0, y, -0.31)), B(0.86, 0.14, 0.66, gold, 0, 1.06, 0), B(0.24, 0.24, 0.05, bolt, 0, 1.06, -0.35),
    ...[0, 1, 2].map(k => B(0.1, 0.34 - k * 0.06, 0.18, bolt, 0, 2.3 - k * 0.38, 0.42)), ...arms, ...wings, head]);
  all.add(...legs, tail, body);
  all.scale.setScalar(SIZE);
  const weak = new THREE.Color(0x5affd0), angry = [0xffa020, 0xff5a20, 0xff2040].map(c => new THREE.Color(c));
  return group([all], { animate(e, t) {
    const plan = e.plan?.name, left = e.plan?.left ?? 0, tired = e.tired > 0, color = tired ? weak : angry[e.phase3 ?? 0], stride = Math.sin(e.walked * 0.7);
    for (const part of [core, ...eyes]) part.userData.color.copy(color);
    core.scale.setScalar(tired ? 1.5 + Math.sin(t * 9) * 0.25 : 1 + Math.sin(t * 3) * 0.08);
    all.position.y = (e.lift ?? 0) - (e.rise ?? 0);
    legs.forEach((leg, i) => { leg.rotation.x = e.lift > 0.1 ? 0.7 : (i ? 1 : -1) * stride * 0.45; });
    body.rotation.x = tired ? -0.5 : plan === "stomp" ? -0.15 : 0;
    body.position.y = 1 - (tired ? 0.18 : 0) + Math.sin(t * 2) * 0.02;
    head.rotation.x = tired ? -0.35 + Math.sin(t * 3) * 0.06 : 0;
    jaw.rotation.x = plan === "fire" ? -0.5 : plan === "roar" ? -0.6 : tired ? -0.25 : -0.05;
    arms.forEach((arm, i) => { arm.rotation.x = tired ? 0.6 : plan === "storm" || plan === "call" || plan === "roar" ? 2.7 + Math.sin(t * 12) * 0.1 : plan === "stomp" ? 2.2 : e.throwing > 0 && i ? 1.9 : (i ? -1 : 1) * stride * 0.3; });
    wings.forEach((wing, i) => { wing.rotation.y = (i ? -1 : 1) * (tired ? 0.9 : 0.25 + Math.sin(t * (e.lift > 0.1 || left && plan !== "fire" ? 12 : 2.2)) * 0.25); });
    tail.rotation.y = Math.sin(t * 1.6) * 0.35;
  } });
}

// ---------- The fight ----------
// s is the Survival or Practice rules (see survival.js).
const flatFrom = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
export function startBoss(s, e) {
  Object.assign(e, { boss: true, egg: true, health: HEALTH, full: HEALTH, phase3: 0, rise: BOSS.tall / SIZE * 2, lift: 0, tired: 0, clock: 0, plan: { name: "roar", left: 3 }, marks: [], bite: 1, turn: 0 });
  s.hooks.sound?.("roar", e.pos);
  s.hooks.say("DOOMZOLT HAS COME! Wait until he's tired, then hit him!");
}

// Returns true if that beat him.
export function hitBoss(s, e, damage) {
  e.health -= Math.min(damage, MOST) * (e.tired > 0 ? 1.5 : 0.5); // tough armor, except when he's tired
  e.flash = 0.15;
  if (e.health <= 0) return true;
  const part = e.health / e.full, phase = part > 0.66 ? 0 : part > 0.33 ? 1 : 2;
  if (phase > e.phase3) {
    Object.assign(e, { phase3: phase, tired: 0, lift: 0, turn: 0, plan: { name: "roar", left: 2 } });
    s.hooks.sound?.("roar", e.pos);
    s.hooks.say(phase === 1 ? "Doomzolt is getting angry! Watch out for lightning!" : "Doomzolt is FURIOUS! You've almost got him!");
  }
  return false;
}

const PLANS = [["fire", "stomp"], ["storm", "fire", "stomp"], ["call", "stomp", "storm", "fire"]]; // what he does, in order, as he gets angrier
const TIME = { roar: 3, fire: 2.2, stomp: 1.5, storm: 2.4, call: 1.4 };

export function stepBoss(s, e, dt) {
  const { world, player, hooks } = s, flat = flatFrom(e.pos, player.pos) || 0.001, dx = player.pos[0] - e.pos[0], dz = player.pos[2] - e.pos[2];
  e.flash = Math.max(0, e.flash - dt);
  e.stunned = e.frozen = 0; // nothing stops him
  e.bite = Math.max(0, e.bite - dt);
  e.throwing = Math.max(0, e.throwing - dt);
  e.rise = Math.max(0, e.rise - dt * 2.2); // up out of the ground
  wave(s, e, dt);
  strikes(s, e, dt);
  if (s.health <= 0) return;

  // He stands on the floor nearest to yours, and walks through anything that's in the way.
  let y = Math.min(Math.floor(player.pos[1]) + 4, 250);
  const x = Math.floor(e.pos[0]), z = Math.floor(e.pos[2]), low = y - 14;
  while (y > low && y > 1 && !world.solid(x, y - 1, z)) y--;
  const floor = y > low ? y : player.pos[1]; // follows you through the air too
  e.pos[1] += Math.max(-7 * dt, Math.min(7 * dt, floor + 0.01 - e.pos[1]));

  if (e.tired > 0) {
    if ((e.tired -= dt) <= 0) { e.tired = 0; e.clock = 1.6; }
    return;
  }
  const gap = Math.atan2(-dx, -dz) - e.yaw;
  e.yaw += Math.atan2(Math.sin(gap), Math.cos(gap)) * Math.min(1, dt * 5);
  if (e.plan) return act(s, e, dt, flat, dx, dz);

  const speed = (3 + e.phase3 * 0.5) * (flat > 26 ? 4 : 1), go = flat > 3 ? Math.min(speed * dt, flat - 3) : 0;
  e.pos[0] += dx / flat * go;
  e.pos[2] += dz / flat * go;
  e.walked += go * 1.6;
  if (flat < 3.8 && Math.abs(player.pos[1] - e.pos[1]) < 5 && !e.bite) { // claws
    e.bite = 2;
    e.throwing = 0.4;
    hooks.sound?.("whoosh", e.pos);
    hurt(s, 2);
    return;
  }
  if ((e.clock -= dt) > 0 || flat > 24) return;
  const plans = PLANS[e.phase3], name = plans[e.turn++ % plans.length];
  e.plan = { name, left: TIME[name], shots: 0 };
  if (name === "stomp") { hooks.sound?.("whoosh", e.pos); hooks.say("He's going to stomp! JUMP over the wave!"); }
  if (name === "storm") { hooks.sound?.("fuse", e.pos); hooks.say("Lightning! Get away from the yellow sparks!"); }
  if (name === "fire") hooks.say("Fireballs! Keep moving!");
  if (name === "call") { hooks.sound?.("roar", e.pos); hooks.say("Doomzolt is calling Shadowlings!"); }
}

function hurt(s, harm) {
  if (!s.hooks.shield?.()) s.damage(s.tools.armor ? harm / 2 : harm, "Doomzolt got you. Ring the Boss bell to try again!");
}

// Doing one of his attacks. Afterwards he's tired for a moment: that's your chance.
function act(s, e, dt, flat, dx, dz) {
  const { plan } = e, { hooks, player } = s, was = plan.left;
  plan.left -= dt;
  const passed = TIME[plan.name] - plan.left;
  if (plan.name === "fire") {
    const many = 3 + e.phase3;
    if (plan.shots < many && passed > 0.6 + plan.shots * 1.2 / many) {
      const from = [e.pos[0] - Math.sin(e.yaw) * 1.9, e.pos[1] + 4.7, e.pos[2] - Math.cos(e.yaw) * 1.9], ray = [0, 1, 2].map(i => player.pos[i] + (i === 1 ? 0.9 : 0) - from[i]), length = Math.hypot(...ray) || 1;
      if (plan.shots % 2) ray[0] += player.vel[0] * 0.5, ray[2] += player.vel[2] * 0.5; // every other one, where you're going
      hooks.shoot?.("doom", from, ray.map(v => v / length), length);
      plan.shots++;
    }
  }
  if (plan.name === "stomp") {
    e.lift = Math.sin(Math.min(1, passed / TIME.stomp) * Math.PI) * 1.7;
    if (plan.left <= 0) {
      e.lift = 0;
      e.wave = { far: 1, pos: [...e.pos], hit: false, puff: 0 };
      hooks.sound?.("boom", e.pos);
    }
  }
  if (plan.name === "storm" && Math.floor(was * 3) !== Math.floor(plan.left * 3)) { // one on you, and one close by
    for (const wide of [0, 5]) e.marks.push({ wait: STRIKE.wait, puff: 0, pos: [player.pos[0] + (Math.random() - 0.5) * wide * 2, player.pos[1], player.pos[2] + (Math.random() - 0.5) * wide * 2] });
  }
  if (plan.name === "call" && plan.left <= 0) {
    const here = s.enemies.filter(o => o.minion === e).length;
    for (let i = here; i < 2; i++) {
      const side = i ? 1 : -1, spot = [e.pos[0] + dz / flat * side * 2.5, e.pos[1] + 0.5, e.pos[2] - dx / flat * side * 2.5];
      s.arrive(spot, 2);
      Object.assign(s.enemies.at(-1), { minion: e, health: 6, full: 6 });
      hooks.puff?.([spot[0], spot[1] + 0.8, spot[2]], 0x8a5ae0, 20, 3, 0.16, 0.8);
    }
  }
  if (plan.left > 0) return;
  e.plan = null;
  if (plan.name === "roar" || plan.name === "call") { e.clock = 0.8; return; }
  e.tired = TIRED - e.phase3 * 0.4;
  hooks.say("He's tired! HIT HIM NOW!");
}

// The ring that rolls out along the ground after a stomp. Jump over it!
function wave(s, e, dt) {
  const w = e.wave, { player } = s;
  if (!w) return;
  const before = w.far;
  w.far += WAVE.speed * dt;
  if ((w.puff -= dt) <= 0) {
    w.puff = 0.07;
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + w.far; s.hooks.puff?.([w.pos[0] + Math.cos(a) * w.far, w.pos[1] + 0.2, w.pos[2] + Math.sin(a) * w.far], i % 2 ? 0xffa030 : 0xff5a20, 1, 0.6, 0.24, 0.35); }
  }
  const away = flatFrom(w.pos, player.pos);
  if (!w.hit && away >= before - 0.3 && away <= w.far + 0.1) {
    w.hit = true;
    if (player.grounded && Math.abs(player.pos[1] - w.pos[1]) < 2.5) {
      hurt(s, 2.5);
      if (!s.practice && !s.hooks.riding?.() && s.health > 0) s.throwPlayer(e, 6, 7);
    }
  }
  if (w.far > WAVE.far) e.wave = null;
}

// Lightning: yellow sparks show where it's going to hit.
function strikes(s, e, dt) {
  for (const m of [...e.marks]) {
    const [x, y, z] = m.pos;
    m.wait -= dt;
    if ((m.puff -= dt) <= 0) { m.puff = 0.12; s.hooks.puff?.([x, y + 0.15, z], 0xffe94a, 5, 1.6, 0.1, 0.4); }
    if (m.wait > 0) continue;
    e.marks.splice(e.marks.indexOf(m), 1);
    s.hooks.sound?.("zap", m.pos);
    for (let k = 0; k <= 10; k++) s.hooks.puff?.([x, y + k * 0.8, z], 0xfff06a, 4, 1.1, 0.13, 0.35);
    if (flatFrom(m.pos, s.player.pos) < STRIKE.wide && Math.abs(s.player.pos[1] - y) < 3) hurt(s, 2);
    if (s.health <= 0) return;
  }
}
