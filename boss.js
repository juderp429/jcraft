// Doomzolt, the final boss, and how he fights. Ring a Boss bell to call him. He's drawn in monsters.js.

const SIZE = 2;
export const BOSS = { name: "Doomzolt", boss: true, half: 1.1, tall: 5.6 };
const HEALTH = 500, MOST = 25; // the most one hit can do, so a bomb doesn't end it all at once
const TIRED = 3.8, WAVE = { speed: 9, far: 13 }, STRIKE = { wait: 1.25, wide: 1.3 };

// ---------- The fight ----------
// s is the Survival or Practice rules (see survival.js).
const flatFrom = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
// The floor nearest to yours at x, z: its height. Yours, if there isn't one.
export function floorNear({ world, player }, x, z) {
  let y = Math.min(Math.floor(player.pos[1]) + 4, 250);
  const low = y - 14;
  x = Math.floor(x); z = Math.floor(z);
  while (y > low && y > 1 && !world.solid(x, y - 1, z)) y--;
  return y > low ? y : player.pos[1];
}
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
  const { player, hooks } = s, flat = flatFrom(e.pos, player.pos) || 0.001, dx = player.pos[0] - e.pos[0], dz = player.pos[2] - e.pos[2];
  e.flash = Math.max(0, e.flash - dt);
  e.stunned = e.frozen = 0; // nothing stops him
  e.bite = Math.max(0, e.bite - dt);
  e.throwing = Math.max(0, e.throwing - dt);
  e.rise = Math.max(0, e.rise - dt * 2.2); // up out of the ground
  wave(s, e, dt);
  strikes(s, e, dt);
  if (s.health <= 0) return;

  // He stands on the floor nearest to yours, and walks through anything that's in the way.
  const floor = floorNear(s, e.pos[0], e.pos[2]); // follows you through the air too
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
  if ((e.clock -= dt) > 0 || flat > 24 || s.gloomoth?.plan) return; // he and Gloomoth take turns
  const plans = PLANS[e.phase3], name = plans[e.turn++ % plans.length];
  e.plan = { name, left: TIME[name], shots: 0 };
  if (name === "stomp") { hooks.sound?.("whoosh", e.pos); hooks.say("He's going to stomp! JUMP over the wave!"); }
  if (name === "storm") { hooks.sound?.("fuse", e.pos); hooks.say("Lightning! Get away from the yellow sparks!"); }
  if (name === "fire") hooks.say("Fireballs! Keep moving!");
  if (name === "call") { hooks.sound?.("roar", e.pos); hooks.say("Doomzolt is calling Shadowlings!"); }
}

function hurt(s, harm) {
  if (!s.hooks.shield?.()) s.damage(s.tools.armor ? harm / 2 : harm, s.story ? "Doomzolt got you. He's still out there. Go back and get him!" : "Doomzolt got you. Ring the Boss bell to try again!");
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
