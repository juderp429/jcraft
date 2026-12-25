// Balls on the move: kicked, thrown, shot and rolled. When one stops, it becomes a block again.

import { BLOCKS } from "./blocks.js";

const GRAVITY = 18, LONGEST = 9; // LONGEST: seconds before a ball stops wherever it is
const CHEERS = { hoop: ["SWISH! Two points!", "Nothing but net!", "Slam dunk!"], net: ["GOOOOOAL!", "GOAL! The crowd goes wild!"], hole: ["Hole in one!", "Plop! Right in the hole."] };

export class Balls {
  // hooks: put(cell, block), show(block), hide(model), score(text, kind, cell), bounce(pos), place(goal cell, box): the box in the world
  constructor(world, hooks) {
    Object.assign(this, { world, hooks, list: [], points: 0 });
  }

  kick(cell, block, [dx, dz]) {
    const b = BLOCKS[block], [forward, up] = b.kick, r = b.size;
    const o = { block, pos: [cell[0] + 0.5, cell[1] + r + 0.01, cell[2] + 0.5], vel: [dx * forward, up, dz * forward], r, bounce: b.bounce ?? 0.55, age: 0, scored: false, model: this.hooks.show(block) };
    if (b.shoot || b.putt) this.aim(o, dx, dz, b.shoot ? "hoop" : "hole");
    this.hooks.put(cell, 0);
    this.list.push(o);
  }

  // Helps a little: a ball going roughly towards a hoop or a golf hole usually gets in.
  aim(o, dx, dz, goal) {
    let best = null;
    for (const g of this.goals(o.pos, goal === "hoop" ? 11 : 16, 4)) {
      if (g.goal !== goal) continue;
      const [x0, y0, z0, x1, y1, z1] = g.box, to = [(x0 + x1) / 2 - o.pos[0], (goal === "hoop" ? y1 : y0) - o.pos[1], (z0 + z1) / 2 - o.pos[2]], far = Math.hypot(to[0], to[2]);
      if (far > 1 && (to[0] * dx + to[2] * dz) / far > 0.86 && (!best || far < best.far)) best = { to, far };
    }
    if (!best) return;
    const time = 0.75 + best.far * 0.06, off = Math.random() < 0.75 ? 1 : 0.8 + Math.random() * 0.08;
    o.vel = [best.to[0] / time * off, best.to[1] / time + GRAVITY * time / 2, best.to[2] / time * off];
  }

  goals([x, y, z], wide, tall) {
    const found = [];
    for (let a = Math.floor(x) - wide; a <= x + wide; a++) for (let b = Math.floor(z) - wide; b <= z + wide; b++) for (let c = Math.floor(y) - tall; c <= y + 2; c++) {
      const block = this.world.get(a, c, b), { goal, box } = BLOCKS[block] ?? {};
      if (goal) found.push({ goal, block, cell: [a, c, b], box: this.hooks.place([a, c, b], box) });
    }
    return found;
  }

  step(dt) {
    for (const o of [...this.list]) {
      o.age += dt;
      const heavy = BLOCKS[o.block].heavy, wet = BLOCKS[this.world.get(...o.pos.map(Math.floor))]?.name === "Water";
      o.vel[1] -= GRAVITY * dt * (wet ? -0.4 : BLOCKS[o.block].floats && o.vel[1] < 0 ? 0.25 : 1);
      if (wet) o.vel = o.vel.map(v => v * Math.exp(-2.5 * dt));
      let ground = false;
      for (let a = 0; a < 3; a++) {
        const next = [...o.pos], edge = [...o.pos];
        next[a] += o.vel[a] * dt;
        edge[a] = next[a] + Math.sign(o.vel[a]) * o.r;
        if (!this.world.solid(...edge.map(Math.floor))) { o.pos = next; continue; }
        if (a === 1 && o.vel[1] < 0) ground = true;
        const hard = Math.abs(o.vel[a]);
        o.vel[a] *= -(hard > 1.6 || a !== 1 ? o.bounce : 0);
        if (hard > 3) this.hooks.bounce(o.pos);
      }
      if (ground) { const slow = Math.exp(-(heavy ? 0.5 : 2) * dt); o.vel[0] *= slow; o.vel[2] *= slow; }
      o.ground = ground;
      if (!o.scored) for (const g of this.goals(o.pos, 2, 3)) {
        const [x0, y0, z0, x1, y1, z1] = g.box, [x, y, z] = o.pos;
        if (x < x0 || y < y0 || z < z0 || x > x1 || y > y1 || z > z1 || g.goal === "hoop" && o.vel[1] > 0) continue;
        o.scored = true;
        this.points++;
        if (g.goal === "pins") {
          this.hooks.put(g.cell, g.block + 1);
          this.hooks.score(`STRIKE! All the pins fell down! Score: ${this.points}`, g.cell);
        } else {
          const lines = CHEERS[g.goal];
          this.hooks.score(`${lines[Math.floor(Math.random() * lines.length)]} Score: ${this.points}`, g.cell);
          o.vel = g.goal === "hoop" ? [0, -2, 0] : o.vel.map(v => v * 0.15);
        }
        break;
      }
      const model = o.model, speed = Math.hypot(o.vel[0], o.vel[2]);
      model.position.set(...o.pos);
      if (speed > 0.1 && !BLOCKS[o.block].floats) model.userData.roll?.(o.vel[2] / speed, -o.vel[0] / speed, speed * dt / Math.max(o.r, 0.1));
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
    if (spot) this.hooks.put(spot, o.block);
    else this.hooks.lost(o.block);
  }
  landAll() { for (const o of [...this.list]) this.land(o); }
}
