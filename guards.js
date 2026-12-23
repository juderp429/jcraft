// The guardian that protects each city and village.

import { moveAxis } from "./physics.js";

const HEALTH = 40, DAMAGE = 5, SPEED = 4.6, WATCH = 14; // WATCH: how far outside town it will chase enemies

export function makeGuards(world) {
  return (world.settlements ?? []).map(town => {
    const x = town.x + (town.city ? 0 : 5) + 0.5, z = town.z + 0.5, pos = [x, town.level + 1.01, z];
    return { town, home: [x, z], goal: [x, z], pos, vel: [0, 0, 0], half: 0.42, tall: 2.5, yaw: 0, walked: 0, health: HEALTH, wait: 0, hitClock: 0, swing: 0, flash: 0, grounded: false };
  });
}

export function healGuards(guards) { for (const g of guards) g.health = HEALTH; }

// survival is null in Creative, where guardians just walk around town.
export function stepGuard(world, g, survival, dt) {
  g.flash = Math.max(0, g.flash - dt);
  g.swing = Math.max(0, g.swing - dt);
  g.hitClock = Math.max(0, g.hitClock - dt);
  let foe = null, nearest = Infinity;
  if (g.health > 0) for (const e of survival?.enemies ?? []) {
    if (Math.max(Math.abs(e.pos[0] - g.town.x), Math.abs(e.pos[2] - g.town.z)) > g.town.half + WATCH) continue;
    const away = Math.hypot(e.pos[0] - g.pos[0], e.pos[1] - g.pos[1], e.pos[2] - g.pos[2]);
    if (away < nearest) { nearest = away; foe = e; }
  }
  if (foe && nearest < 2.4 && g.hitClock === 0) {
    g.hitClock = 0.9;
    g.swing = 0.3;
    survival.hit(foe, DAMAGE, g);
  }
  g.wait -= dt;
  if (!foe && g.wait <= 0) { // stroll to somewhere new near home
    g.wait = 5 + Math.random() * 6;
    const far = Math.random() * 10, along = Math.random() < 0.5;
    g.goal = [g.home[0] + (along ? far - 5 : 0), g.home[1] + (along ? 0 : (far - 5) * (g.town.city ? 1 : 0.2))];
  }
  const goal = foe ? [foe.pos[0], foe.pos[2]] : g.goal;
  const dx = goal[0] - g.pos[0], dz = goal[1] - g.pos[2], away = Math.hypot(dx, dz);
  const speed = g.health <= 0 || away < (foe ? 1.6 : 0.3) ? 0 : foe ? SPEED : 1.4;
  g.vel[0] = away ? dx / away * speed : 0;
  g.vel[2] = away ? dz / away * speed : 0;
  if (speed) g.yaw = Math.atan2(-dx, -dz);
  if (g.wall && g.grounded && speed) g.vel[1] = 8.4;
  g.vel[1] = Math.max(g.vel[1] - 26 * dt, -40);
  g.grounded = false;
  moveAxis(world, g, 1, g.vel[1] * dt);
  const hitX = moveAxis(world, g, 0, g.vel[0] * dt), hitZ = moveAxis(world, g, 2, g.vel[2] * dt);
  g.wall = hitX || hitZ;
  g.walked += speed * dt * 2.2;
}
