// Redstone: how power travels, and what it does. Drawing happens in game.js.
//
// Dust and conductors that touch each other form a wire. A wire is on while anything beside it gives power: a lever,
// button, pressure plate, torch, blinker or redstone block. Things beside a wire, or beside a source, get its power.

import { BLOCKS, DUST, DUST_ON, LEVER, LEVER_ON, BUTTON, BUTTON_ON, PLATE, PLATE_ON, TORCH, TORCH_OFF, RED_LAMP, RED_LAMP_ON, CONDUCTOR, CONDUCTOR_ON,
  GATE, GATE_OPEN, BELL, BELL_ON, LAUNCHER, LAUNCHER_ON, BLINKER, BLINKER_ON, TNT, RED_BLOCK, MINE } from "./blocks.js";

const TICK = 0.1, BLINK = 0.5, PRESS = 1.2, LONGEST = 4000; // seconds, and the most pieces in one wire
const SIDES = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]];
const SLOPES = SIDES.slice(0, 4).flatMap(([a, , c]) => [[a, 1, c], [a, -1, c]]);
const DUSTS = [DUST, DUST_ON], WIRES = [...DUSTS, CONDUCTOR, CONDUCTOR_ON], LIVE = [DUST_ON, CONDUCTOR_ON];
const SOURCES = [LEVER_ON, BUTTON_ON, PLATE_ON, RED_BLOCK, BLINKER_ON];
const PAIRS = [[RED_LAMP, RED_LAMP_ON], [GATE, GATE_OPEN], [BELL, BELL_ON], [LAUNCHER, LAUNCHER_ON]]; // [without power, with power]
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const joins = block => block >= DUST && block <= RED_BLOCK || !!BLOCKS[block]?.powers; // what dust reaches out to

export class Redstone {
  // hooks: swap(cell, block), event(kind, cell) for "bell", "firework", "tnt" and "mine", occupied(cell)
  constructor(world, hooks) {
    Object.assign(this, { world, hooks });
    this.queue = new Map();    // cells to look at on the next tick
    this.blinkers = new Map();
    this.pressed = new Map();  // plates and buttons that are down -> seconds left
    this.clock = this.blink = 0;
  }

  at(cell) { return this.world.get(...cell); }

  // Call when a region appears. Everything redstone was put there by the player, so it's in the list of changes.
  wake({ x0, z0 }, wide) {
    const { w, d, edits } = this.world;
    for (const [i, block] of edits) {
      if (block < DUST || block > MINE) continue;
      const x = i % w, z = Math.floor(i / w) % d;
      if (x >= x0 && z >= z0 && x < x0 + wide && z < z0 + wide) this.notice([x, Math.floor(i / w / d), z], block);
    }
  }
  notice(cell, block) {
    const key = cell.join();
    if (block === BLINKER || block === BLINKER_ON) this.blinkers.set(key, cell);
    if (block === PLATE_ON || block === BUTTON_ON) this.pressed.set(key, { cell, left: PRESS });
    this.queue.set(key, cell);
  }

  // Call after any block changes.
  touch(cell) {
    const block = this.at(cell);
    if (block >= DUST && block <= MINE) this.notice(cell, block);
    for (const way of [...SIDES, ...SLOPES]) {
      const next = add(cell, way), there = this.at(next);
      if (there >= DUST && there <= MINE) this.queue.set(next.join(), next);
    }
  }
  swap(cell, block) {
    this.hooks.swap(cell, block);
    this.touch(cell);
  }

  // The T key on a lever or button. Returns true if it did something.
  press(cell) {
    const block = this.at(cell);
    if (block === LEVER || block === LEVER_ON) this.swap(cell, block === LEVER ? LEVER_ON : LEVER);
    else if (block === BUTTON) this.swap(cell, BUTTON_ON);
    else return block === BUTTON_ON;
    return true;
  }

  // Does the thing at `from` give power to the cell at `to`? A torch doesn't power what it stands on.
  gives(from, to) {
    const block = this.at(from);
    return SOURCES.includes(block) || !!BLOCKS[block]?.powers || (block === TORCH && to[1] >= from[1]);
  }
  powered(cell) {
    return SIDES.some(way => { const next = add(cell, way); return LIVE.includes(this.at(next)) || this.gives(next, cell); });
  }

  // Every piece of the wire that this cell belongs to.
  wire(start) {
    const found = new Map([[start.join(), start]]);
    for (const cell of found.values()) {
      if (found.size > LONGEST) break;
      const dust = DUSTS.includes(this.at(cell)), covered = this.world.solid(cell[0], cell[1] + 1, cell[2]);
      const next = SIDES.map(way => add(cell, way)).filter(c => WIRES.includes(this.at(c)));
      // Dust also climbs one block up or down, unless something solid is in the way.
      if (dust) for (const way of SLOPES) {
        const c = add(cell, way);
        if (DUSTS.includes(this.at(c)) && !(way[1] > 0 ? covered : this.world.solid(c[0], cell[1], c[2]))) next.push(c);
      }
      for (const c of next) if (!found.has(c.join())) found.set(c.join(), c);
    }
    return found;
  }

  // feet() lists the cells that players, animals and enemies are standing in, as [cell, isFoe].
  step(dt, feet) {
    if ((this.clock += dt) < TICK) return;
    this.clock %= TICK;
    for (const [cell, foe] of feet()) {
      const block = this.at(cell);
      if (block === PLATE) this.swap(cell, PLATE_ON);
      else if (block === PLATE_ON) this.pressed.set(cell.join(), { cell, left: 0.3 });
      else if (block === MINE && foe) this.hooks.event("mine", cell);
    }
    for (const [key, p] of this.pressed) if ((p.left -= TICK) <= 0) {
      this.pressed.delete(key);
      const block = this.at(p.cell);
      if (block === PLATE_ON) this.swap(p.cell, PLATE);
      if (block === BUTTON_ON) this.swap(p.cell, BUTTON);
    }
    if ((this.blink += TICK) >= BLINK) {
      this.blink = 0;
      for (const [key, cell] of this.blinkers) {
        const block = this.at(cell);
        if (block === BLINKER || block === BLINKER_ON) this.swap(cell, block === BLINKER ? BLINKER_ON : BLINKER);
        else this.blinkers.delete(key); // taken away, or too far off to matter
      }
    }
    if (this.queue.size) this.work();
  }

  work() {
    const cells = [...this.queue.values()], seen = new Set(), things = new Map();
    this.queue.clear();
    for (const cell of cells) {
      if (!WIRES.includes(this.at(cell))) things.set(cell.join(), cell);
      else if (!seen.has(cell.join())) {
        const wire = this.wire(cell), on = [...wire.values()].some(c => SIDES.some(way => this.gives(add(c, way), c)));
        for (const [key, c] of wire) {
          seen.add(key);
          const block = this.at(c), dust = DUSTS.includes(block), want = dust ? (on ? DUST_ON : DUST) : on ? CONDUCTOR_ON : CONDUCTOR;
          if (block !== want) this.hooks.swap(c, want);
          for (const way of SIDES) {
            const next = add(c, way), there = this.at(next);
            if (there >= DUST && there <= MINE && !WIRES.includes(there)) things.set(next.join(), next);
          }
        }
      }
    }
    for (const cell of things.values()) this.thing(cell);
  }

  thing(cell) {
    const block = this.at(cell);
    if (block === TORCH || block === TORCH_OFF) {
      const under = add(cell, [0, -1, 0]), on = !(LIVE.includes(this.at(under)) || SOURCES.includes(this.at(under)));
      if (on !== (block === TORCH)) this.swap(cell, on ? TORCH : TORCH_OFF);
      return;
    }
    if (block === TNT) return this.powered(cell) && this.hooks.event("tnt", cell);
    const pair = PAIRS.find(p => p.includes(block));
    if (!pair) return;
    let on = this.powered(cell);
    if (pair[0] === GATE) { // gates on top of each other open together
      const stack = [cell];
      for (const way of [1, -1]) for (let c = add(cell, [0, way, 0]); pair.includes(this.at(c)); c = add(c, [0, way, 0])) stack.push(c);
      on = stack.some(c => this.powered(c));
      if (!on && stack.some(c => this.hooks.occupied(c))) return this.queue.set(cell.join(), cell); // someone is in the way: try again
      for (const c of stack) if (this.at(c) !== pair[+on]) this.hooks.swap(c, pair[+on]);
      return;
    }
    if (block === pair[+on]) return;
    this.hooks.swap(cell, pair[+on]);
    if (on && pair[0] === BELL) this.hooks.event("bell", cell);
    if (on && pair[0] === LAUNCHER) this.hooks.event("firework", cell);
  }
}
