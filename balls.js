// Balls on the move: kicked, thrown, shot and rolled. When one stops, it becomes a block again.

import { BLOCKS } from "./blocks.js";

const GRAVITY = 18, LONGEST = 9; // LONGEST: seconds before a ball stops wherever it is
export const HOMER = 24; // how many blocks a baseball has to fly for a home run
const CHEERS = { hoop: ["SWISH! Two points!", "Nothing but net! Two points!", "What a shot! Two points!"], net: ["GOOOOOAL!", "GOAL! The crowd goes wild!"], posts: ["FIELD GOAL! Three points!", "It's GOOD! Right over the bar! Three points!"], hole: ["Hole in one!", "Plop! Right in the hole."] };

export class Balls {
  // hooks: put(cell, block), show(block), hide(model), score(text, kind, cell), bounce(pos), place(goal cell, box): the box in the world
  constructor(world, hooks) {
    Object.assign(this, { world, hooks, list: [], points: 0 });
  }

  kick(cell, block, [dx, dz]) {
    const b = BLOCKS[block], [forward, up] = b.kick, r = b.size;
    const o = { block, pos: [cell[0] + 0.5, cell[1] + r + 0.01, cell[2] + 0.5], vel: [dx * forward, up, dz * forward], r, bounce: b.bounce ?? 0.55, age: 0, scored: false, model: this.hooks.show(block) };
    if (b.putt) this.aim(o, dx, dz);
    this.hooks.put(cell, 0);
    this.list.push(o);
  }

  // A ball that leaves your hands, at the speed that plan() worked out.
  throwFrom(pos, block, vel) {
    const { size: r, bounce = 0.55 } = BLOCKS[block], o = { block, pos: [...pos], vel: [...vel], r, bounce, from: [...pos], age: 0, scored: false, model: this.hooks.show(block) };
    this.list.push(o);
    return o;
  }
  // Where a ball thrown or kicked from pos goes, when you look from eyes the way dir: { vel, path, goal }. goal: the one it will go in, if you're aiming at one.
  // power: 0 to 1, only for basketball. About halfway is just right, and your aim has to be good too.
  plan(pos, dir, block, eyes = pos, power = 0.5) {
    const now = performance.now(), { size, shoot: kind } = BLOCKS[block]; // kind: hoop, net, posts or bases
    if (kind === "bases") return this.hit(pos, dir, size, power);
    const puck = BLOCKS[block].sport === "puck"; // low and fast
    if (this.near?.kind !== kind || now - this.near.when > 300) this.near = { when: now, kind, goals: this.goals(pos, kind === "posts" ? 26 : 20, 6, 12).filter(g => g.goal === kind) };
    if (kind === "hoop") return this.shot(pos, dir, size, eyes, power);
    let best = null;
    for (const g of this.near.goals) {
      const [x0, y0, z0, x1, y1, z1] = g.box, middle = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      if (kind === "net") { // only from the front
        const [a, , b, c, , d] = this.hooks.place(g.cell, [7, 0, -9, 9, 1, -7]);
        if ((pos[0] - middle[0]) * ((a + c) / 2 - middle[0]) + (pos[2] - middle[2]) * ((b + d) / 2 - middle[2]) <= 0) continue;
      }
      // Anywhere inside, wherever you point
      const reach = Math.hypot(...middle.map((v, i) => v - eyes[i])), low = [x0, y0, z0], high = [x1, y1, z1], edge = size + 0.15;
      const at = middle.map((v, i) => (high[i] - low[i] < edge * 2 ? v : Math.max(low[i] + edge, Math.min(high[i] - edge, eyes[i] + dir[i] * reach))));
      const to = at.map((v, i) => v - pos[i]), eye = at.map((v, i) => v - eyes[i]), away = Math.hypot(...eye), far = Math.hypot(to[0], to[2]);
      const off = Math.acos(Math.min(1, (eye[0] * dir[0] + eye[1] * dir[1] + eye[2] * dir[2]) / away));
      const time = Math.max(puck ? 0.2 : 0.3, far / (puck ? 24 : kind === "net" ? 15 : 17));
      if (off < 0.04 + Math.atan(0.5 / away) && (!best || off < best.off)) best = { off, to, g, time };
    }
    if (best) {
      const { to, time, g } = best, vel = [to[0] / time, to[1] / time + GRAVITY * time / 2, to[2] / time], path = this.path(pos, vel, size, time);
      if (path.whole) return { vel, path, goal: g };
    }
    const [speed, up] = puck ? [18, 1] : { net: [14, 4], posts: [16, 4] }[kind], vel = [dir[0] * speed, dir[1] * speed + up, dir[2] * speed];
    if (kind === "net") vel[1] = Math.max(puck ? 0.3 : 1, vel[1]);
    return { vel, path: this.path(pos, vel, size, 2.5), goal: null };
  }
  // A basketball shot: it goes where you point, as hard as your power says.
  shot(pos, dir, size, eyes, power) {
    let best = null;
    const turn = (x, z) => { const a = Math.atan2(x, z) - Math.atan2(dir[0], dir[2]); return Math.atan2(Math.sin(a), Math.cos(a)); };
    for (const g of this.near.goals) {
      const [x0, , z0, x1, y1, z1] = g.box, x = (x0 + x1) / 2, z = (z0 + z1) / 2, far = Math.hypot(x - pos[0], z - pos[2]);
      const side = turn(x - eyes[0], z - eyes[2]), up = Math.atan2(y1 + 0.3 - eyes[1], Math.hypot(x - eyes[0], z - eyes[2])) - Math.asin(dir[1]);
      const off = Math.hypot(far < 1 ? 0 : side, up);
      if (Math.abs(up) < 0.4 && off < 0.5 && (!best || off < best.off)) best = { off, side: far < 1 ? 0 : side, g, far, rise: y1 - pos[1], angle: Math.atan2(x - pos[0], z - pos[2]) };
    }
    if (!best) {
      const vel = [dir[0] * 12, dir[1] * 12 + 3.5, dir[2] * 12].map(v => v * (0.75 + power * 0.5));
      return { vel, path: this.path(pos, vel, size, 2.5), goal: null };
    }
    const { g, far, rise, angle, side } = best, time = Math.max(0.7 + far * 0.055, Math.sqrt(Math.max(0, rise) * 2 / GRAVITY) + 0.25);
    const hard = 0.86 + power * 0.28, way = angle - side * 0.6, flat = far / time * hard; // it helps you turn just a little
    const vel = [Math.sin(way) * flat, (rise / time + GRAVITY * time / 2) * hard, Math.cos(way) * flat], path = this.path(pos, vel, size, 2.5, 0.02);
    const [x0, y0, z0, x1, y1, z1] = g.box, edge = 0.04;
    const n = path.findIndex((p, i) => i && p[1] < path[i - 1][1] && p[0] > x0 + edge && p[0] < x1 - edge && p[2] > z0 + edge && p[2] < z1 - edge && p[1] > y0 + edge && p[1] < y1 - edge);
    const shown = path.slice(0, n < 0 ? undefined : n + 1).filter((_, i) => i % 2 === 0);
    return { vel, path: shown, goal: n < 0 ? null : g, near: g };
  }
  // A baseball hit with a bat: the best swings are hard, and up a little.
  hit(pos, dir, size, power) {
    const up = Math.min(1.25, Math.max(0, Math.asin(dir[1])) + 0.42), flat = Math.hypot(dir[0], dir[2]) || 1, speed = 11 + power * 14;
    const vel = [dir[0] / flat * Math.cos(up) * speed, Math.sin(up) * speed, dir[2] / flat * Math.cos(up) * speed], path = this.path(pos, vel, size, 4), end = path.at(-1) ?? pos;
    return { vel, path, goal: Math.hypot(end[0] - pos[0], end[2] - pos[2]) > HOMER + 0.4 ? "home run" : null };
  }
  // How far a baseball went before it came down
  bases(o) {
    const far = Math.floor(o.far), runs = far >= HOMER ? 4 : far >= 17 ? 3 : far >= 11 ? 2 : far >= 5 ? 1 : 0;
    if (!runs) return this.hooks.missed("Bonk! That one didn't go far. Look up a little and try again.");
    o.scored = true;
    this.points += runs;
    this.hooks.score(`${["", "A single! One point!", "A double! Two points!", "A triple! Three points!", "HOME RUN!!! Four points!"][runs]} It flew ${far} blocks! Score: ${this.points}`, o.pos.map(Math.floor));
  }
  path(pos, vel, r, time, step = 0.04) {
    const path = [];
    path.whole = true;
    for (let t = step; t < time; t += step) {
      const p = [pos[0] + vel[0] * t, pos[1] + vel[1] * t - GRAVITY * t * t / 2, pos[2] + vel[2] * t];
      if ([0, 1, 2].some(a => { const edge = [...p]; edge[a] += Math.sign(a === 1 ? vel[1] - GRAVITY * t : vel[a]) * r; return this.world.solid(...edge.map(Math.floor)); })) { path.whole = false; break; }
      path.push(p);
    }
    return path;
  }
  // Takes a ball that's on the move out of the world.
  take(o) {
    this.list.splice(this.list.indexOf(o), 1);
    this.hooks.hide(o.model);
  }

  // Helps a little: a ball going roughly towards a golf hole usually gets in.
  aim(o, dx, dz) {
    let best = null;
    for (const g of this.goals(o.pos, 16, 4)) {
      if (g.goal !== "hole") continue;
      const [x0, y0, z0, x1, , z1] = g.box, to = [(x0 + x1) / 2 - o.pos[0], y0 - o.pos[1], (z0 + z1) / 2 - o.pos[2]], far = Math.hypot(to[0], to[2]);
      if (far > 1 && (to[0] * dx + to[2] * dz) / far > 0.86 && (!best || far < best.far)) best = { to, far };
    }
    if (!best) return;
    const time = 0.75 + best.far * 0.06, off = Math.random() < 0.75 ? 1 : 0.8 + Math.random() * 0.08;
    o.vel = [best.to[0] / time * off, best.to[1] / time + GRAVITY * time / 2, best.to[2] / time * off];
  }

  goals([x, y, z], wide, tall, over = 2) {
    const found = [];
    for (let a = Math.floor(x) - wide; a <= x + wide; a++) for (let b = Math.floor(z) - wide; b <= z + wide; b++) for (let c = Math.floor(y) - tall; c <= y + over; c++) {
      const block = this.world.get(a, c, b), { goal, box } = BLOCKS[block] ?? {};
      if (goal) found.push({ goal, block, cell: [a, c, b], box: this.hooks.place([a, c, b], box) });
    }
    return found;
  }

  step(dt) {
    for (const o of [...this.list]) {
      o.age += dt;
      const heavy = BLOCKS[o.block].heavy, wet = BLOCKS[this.world.get(...o.pos.map(Math.floor))]?.name === "Water";
      const fall = GRAVITY * dt * (wet ? -0.4 : BLOCKS[o.block].floats && o.vel[1] < 0 ? 0.25 : 1);
      o.vel[1] -= fall;
      if (wet) o.vel = o.vel.map(v => v * Math.exp(-2.5 * dt));
      let ground = false;
      for (let a = 0; a < 3; a++) {
        const next = [...o.pos], edge = [...o.pos];
        next[a] += (o.vel[a] + (a === 1 ? fall / 2 : 0)) * dt; // the speed halfway through
        edge[a] = next[a] + Math.sign(o.vel[a]) * o.r;
        if (!this.world.solid(...edge.map(Math.floor))) { o.pos = next; continue; }
        if (a === 1 && o.vel[1] < 0) ground = true;
        const hard = Math.abs(o.vel[a]);
        o.vel[a] *= -(hard > 1.6 || a !== 1 ? o.bounce : 0);
        if (hard > 3) this.hooks.bounce(o.pos);
      }
      if (ground) { const slow = Math.exp(-(heavy ? 0.5 : 2) * dt); o.vel[0] *= slow; o.vel[2] *= slow; }
      o.ground = ground;
      if (!o.scored) for (const g of this.goals(o.pos, 2, 5)) {
        const [x0, y0, z0, x1, y1, z1] = g.box, [x, y, z] = o.pos;
        if (x < x0 || y < y0 || z < z0 || x > x1 || y > y1 || z > z1 || g.goal === "hoop" && o.vel[1] > 0 || g.goal === "posts" && BLOCKS[o.block].shoot !== "posts") continue;
        o.scored = true;
        const long = g.goal === "hoop" && o.from && Math.hypot(o.from[0] - x, o.from[2] - z) > 6.5; // from far away
        this.points += g.goal === "hoop" ? (long ? 3 : 2) : g.goal === "posts" ? 3 : 1;
        if (g.goal === "pins") {
          this.hooks.put(g.cell, g.block + 1);
          this.hooks.score(`STRIKE! All the pins fell down! Score: ${this.points}`, g.cell);
        } else {
          const lines = long ? ["SWISH! Three points!", "From WAY out there! Three points!"] : CHEERS[g.goal];
          this.hooks.score(`${lines[Math.floor(Math.random() * lines.length)]} Score: ${this.points}`, g.cell);
          if (g.goal !== "posts") o.vel = g.goal === "hoop" ? [0, -2, 0] : o.vel.map(v => v * 0.15);
        }
        break;
      }
      const model = o.model, speed = Math.hypot(o.vel[0], o.vel[2]);
      model.position.set(...o.pos);
      if (o.from && !o.landed) o.far = Math.max(o.far ?? 0, Math.hypot(o.pos[0] - o.from[0], o.pos[2] - o.from[2]));
      if (ground && !o.landed) {
        o.landed = true;
        if (o.from && !o.scored && BLOCKS[o.block].shoot === "bases") this.bases(o);
        if (o.near && !o.scored) this.hooks.missed();
      }
      if (BLOCKS[o.block].spiral && !o.landed) model.userData.spiral?.(o.vel, o.age * 14);
      else if (speed > 0.1 && !BLOCKS[o.block].floats) model.userData.roll?.(o.vel[2] / speed, -o.vel[0] / speed, speed * dt / Math.max(o.r, 0.1));
      if (o.age > LONGEST || ground && speed < 0.5 && Math.abs(o.vel[1]) < 1) this.land(o);
    }
  }

  land(o) {
    this.list.splice(this.list.indexOf(o), 1);
    this.hooks.hide(o.model);
    const cell = [Math.floor(o.pos[0]), Math.floor(o.pos[1] - o.r + 0.1), Math.floor(o.pos[2])];
    const free = c => { const block = this.world.get(...c); return !block || BLOCKS[block].name === "Water"; };
    // Next to whatever is there already, such as a goal or a flower
    const spot = [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1], [0, 2, 0]].map(d => cell.map((c, i) => c + d[i])).find(free);
    o.spot = spot;
    if (spot) this.hooks.put(spot, o.block);
    else this.hooks.lost(o.block);
  }
  landAll() { for (const o of [...this.list]) this.land(o); }
}
