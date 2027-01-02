// The theater's movies. They are filmed live with the game's own 3D models: each movie is a list of shots,
// and each shot sets up a little stage, then moves its actors and camera as the seconds pass.

import * as THREE from "./vendor/three.module.min.js";
import { SPECIES } from "./animals.js";
import { animalModel, animalMaterial, moveLimbs } from "./creatures.js";
import { box, group, dispose, enemyModel, guardModel, vehicleModel } from "./models.js";

const TYPES = new Map(SPECIES.flatMap(s => s.types.map(t => [t.name, t])));
const RIGHT = -Math.PI / 2, LEFT = Math.PI / 2, AWAY = 0, NEAR = Math.PI; // which way an actor faces, seen from a camera at +z
const W = 480, H = 320;

function person(shirt = 0xd8433b, hair = 0x4a2c18) {
  const hang = { hang: true }, skin = 0xe0a878;
  const legs = [-0.12, 0.12].map(x => box(0.2, 0.72, 0.22, 0x2b3a67, x, 0.72, 0, hang)), arms = [-0.34, 0.34].map(x => box(0.15, 0.62, 0.18, shirt, x, 1.28, 0, hang));
  return group([...legs, ...arms, box(0.5, 0.6, 0.28, shirt, 0, 1, 0), box(0.44, 0.42, 0.42, skin, 0, 1.52, 0), box(0.48, 0.16, 0.46, hair, 0, 1.76, 0.01),
    ...[-0.1, 0.1].map(x => box(0.07, 0.09, 0.02, 0x18181c, x, 1.55, -0.22)), box(0.16, 0.04, 0.02, 0x8a3a30, 0, 1.42, -0.22)], { legs, arms });
}

// What a shot can use to set its scene.
class Stage {
  constructor() {
    this.scene = new THREE.Scene();
    this.props = [];
    this.walkers = [];
  }
  add(model, x = 0, y = 0, z = 0, yaw = 0) {
    model.position.set(x, y, z);
    model.rotation.y = yaw;
    this.scene.add(model);
    return model;
  }
  prop(model, ...at) { this.props.push(model); return this.add(model, ...at); }
  box(w, h, d, color, x, y, z) { return this.prop(box(w, h, d, color, 0, 0, 0), x, y + h / 2, z); }
  ground(color) { return this.box(400, 1, 400, color, 0, -1, 0); }
  animal(name, x, y, z, yaw, scale = 1, { fly = false, pace = 8 } = {}) {
    const type = TYPES.get(name), body = animalModel(type), model = this.add(group([body]), x, y, z, yaw);
    if (name === "Hamster") body.scale.set(1.6, 0.72, 0.78); // extra round
    model.scale.setScalar(scale);
    this.walkers.push(t => moveLimbs(body, t * pace, pace > 0, fly, type.size));
    return model;
  }
  walker(model, x, y, z, yaw, pace, arms) { // people, enemies and guardians
    this.prop(model, x, y, z, yaw);
    model.pace = pace;
    if (model.userData.animate) { // enemies know how to walk by themselves
      const e = { walked: 0, phase: 0, throwing: 0, bite: 0, grounded: true };
      this.walkers.push(t => { e.walked = t * model.pace; model.userData.animate(e, t, 1); });
      return model;
    }
    this.walkers.push(t => {
      const swing = Math.sin(t * model.pace) * 0.7, { legs, arms: hands } = model.userData;
      legs[0].rotation.x = swing;
      legs[1].rotation.x = -swing;
      hands[0].rotation.x = arms ?? -swing;
      hands[1].rotation.x = arms ?? swing;
    });
    return model;
  }
  hero(x, z, yaw, pace = 0, arms) { return this.walker(person(), x, 0, z, yaw, pace, arms); }
  enemy(x, z, yaw, pace = 9) { return this.walker(enemyModel((this.foes = (this.foes ?? 0) + 1) % 3), x, 0, z, yaw, pace, 1.4); }
  guard(x, z, yaw, pace = 5, arms) { return this.walker(guardModel(), x, 0, z, yaw, pace, arms); }
  car(kind, x, z, yaw, y = 0) { return this.prop(vehicleModel(kind), x, y, z, yaw); }
  // Rows of scenery behind the action, along x.
  row(n, gap, z, make, from = -n * gap / 2) { for (let i = 0; i < n; i++) make(from + i * gap + Math.sin(i * 7.3) * gap * 0.3, z + Math.sin(i * 4.1) * 2, i); }
  tree(x, z, leaf = 0x3e7c32, tall = 3) {
    this.box(0.6, tall, 0.6, 0x5b4028, x, 0, z);
    this.box(3, 1.8, 3, leaf, x, tall - 0.4, z);
    this.box(1.8, 1, 1.8, leaf, x, tall + 1.4, z);
  }
  house(x, z, wall, tall = 5, lit = 0xffe8a0) {
    this.box(4.4, tall, 4, wall, x, 0, z);
    for (let y = 1; y < tall - 1; y += 1.8) for (const a of [-1.2, 0, 1.2]) this.box(0.7, 0.9, 0.05, lit, x + a, y, z + 2.02);
  }
  burst(n, color, size = 0.3) { // sparks, bubbles or confetti; place them in the shot
    return Array.from({ length: n }, (_, i) => this.box(size, size, size, Array.isArray(color) ? color[i % color.length] : color, 0, -50, 0));
  }
  end() {
    for (const p of this.props) dispose(p);
    this.scene.clear();
  }
}

const jungle = s => { s.ground(0x4f8a38); s.row(26, 5, -9, (x, z, i) => s.tree(x, z, i % 2 ? 0x2f6a30 : 0x3e8238, 5 + i % 3)); s.row(18, 6, 7.5, x => s.box(0.7, 0.6, 0.7, 0x5aa040, x, 0, 6.5)); };
const town = (s, night) => { s.ground(night ? 0x24262e : 0x3c3e44); s.row(22, 5.2, -8, (x, z, i) => s.house(x, z, (night ? [0x4a4e5c, 0x5c3a34, 0x3c4450] : [0xb8bcc2, 0xa44a3a, 0xe0dcd0])[i % 3], 5 + i * 3 % 7, night ? 0xffd86a : 0x9fd3e8)); };
const reef = s => { s.ground(0xc8b888); s.row(24, 3, -5, (x, z, i) => { s.box(0.5, 1 + i % 3, 0.5, [0xf068a8, 0xf0c050, 0x8a48c8, 0xe88028][i % 4], x, 0, z); s.box(1.3, 0.4, 0.4, [0xf068a8, 0xf0c050, 0x8a48c8, 0xe88028][i % 4], x, 0.7, z); }); };
const stars = s => { for (let i = 0; i < 90; i++) s.box(0.25, 0.25, 0.25, 0xffffff, Math.sin(i * 12.9) * 60, 2 + (i * 7.7) % 34, -50); };
const TITLE = { sky: 0x140c28 }, PARTY = [0xe5484d, 0xffd23e, 0x5fae4b, 0x3f9dd8, 0xd060d0];

// A shot: { time, sky, text, big, mood, sounds: [[when, what], ...], film(stage) }. Loud sounds also shake the camera. film returns (t, camera, part) => ..., called for every picture.
export const MOVIES = [
  { name: "Dino Chase", shots: [
    { time: 4, ...TITLE, big: "DINO CHASE", text: "They should have stayed home", sounds: [[0.5, "roar"]], film: s => {
      const rex = s.animal("Tyrannosaurus rex", 0, 0, 0, NEAR - 0.6);
      return (t, c) => { c.position.set(3 - t * 0.4, 3.4, 7 - t * 0.7); c.lookAt(0, 3, 0); rex.rotation.y = NEAR - 0.6 + t * 0.12; };
    } },
    { time: 6, sky: 0x9fd8ee, text: "\"What a lovely quiet jungle.\"", sounds: [[0.2, "engine"]], film: s => {
      jungle(s);
      const car = s.car("car", 0, 0, RIGHT), bird = s.animal("Pteranodon", 0, 7, -4, RIGHT, 1.4, { fly: true });
      return (t, c) => { car.position.x = t * 4 - 10; bird.position.x = t * 6 - 14; c.position.set(t * 3.6 - 9, 2.4, 9); c.lookAt(car.position.x, 1.8, 0); };
    } },
    { time: 5, sky: 0x9fd8ee, text: "Thump... thump... thump...", sounds: [[0, "stomp"], [1, "stomp"], [2, "stomp"], [3, "stomp"], [4, "stomp"]], film: s => {
      jungle(s);
      const cup = s.box(0.5, 0.7, 0.5, 0xfafaf4, 0, 0, 0), water = s.box(0.4, 0.05, 0.4, 0x3f9dd8, 0, 0.68, 0);
      const foot = s.animal("Tyrannosaurus rex", -2, 0, -5, NEAR, 1.2, { pace: 4 });
      return (t, c) => { const hit = Math.max(0, 1 - (t % 1) * 4); water.position.y = 0.7 + hit * 0.12; cup.position.y = 0.35 + hit * 0.04; foot.position.z = -11 + t * 1.6; c.position.set(0.3, 0.6 + hit * 0.06, 2.2); c.lookAt(0, 0.8, -2); };
    } },
    { time: 7, sky: 0xf0b878, text: "\"DRIVE! DRIVE! DRIVE!\"", sounds: [[0, "roar"], [1.6, "engine"], [4, "roar"]], mood: "raid", film: s => {
      jungle(s);
      const car = s.car("car", 0, 0, RIGHT), rex = s.animal("Tyrannosaurus rex", 0, 0, 0, RIGHT, 1, { pace: 13 }), dust = s.burst(14, 0xb8a078, 0.35);
      return (t, c) => {
        const x = t * 11 - 40;
        car.position.set(x, Math.abs(Math.sin(t * 9)) * 0.12, Math.sin(t * 2) * 1.5);
        rex.position.set(x - 8 + Math.sin(t * 1.3) * 2.2, 0, 0);
        dust.forEach((d, i) => { const age = (t * 3 + i / 5) % 2.8; d.position.set(x - 2 - age * 4, age * 0.5, Math.sin(i * 3) * 1.2); });
        c.position.set(x + 7 - t, 2 + Math.abs(Math.sin(t * 13)) * 0.18, 5.5); c.lookAt(x - 4, 2.2, 0);
      };
    } },
    { time: 5, sky: 0xf0b878, text: "A Triceratops? It's on our side!", sounds: [[2, "boom"], [2.5, "roar"]], mood: "raid", film: s => {
      jungle(s);
      const hero = s.animal("Triceratops", 8, 0, 0, LEFT, 1, { pace: 12 }), rex = s.animal("Tyrannosaurus rex", -5, 0, 0, RIGHT, 1, { pace: 5 }), hits = s.burst(16, [0xffffff, 0xffd23e], 0.3);
      return (t, c) => {
        const met = Math.max(0, t - 2);
        hero.position.x = Math.max(1.6, 9 - t * 3.8);
        rex.position.x = -3.6 - Math.min(5, met * 3.4);
        rex.rotation.z = Math.min(0.6, met * 0.7);
        hits.forEach((b, i) => b.position.set(-1 + Math.cos(i) * met * 5, met ? 2 + Math.sin(i * 2) * met * 4 : -50, Math.sin(i) * 2));
        c.position.set(1, 3.2, 11 - t * 0.5); c.lookAt(-0.8, 2, 0);
      };
    } },
    { time: 6, sky: 0xe06a40, text: "Oh, and the volcano is erupting.", sounds: [[0, "boom"], [1.5, "boom"], [2.4, "boom"], [4, "boom"]], mood: "raid", film: s => {
      jungle(s);
      for (let i = 0; i < 12; i++) s.box(26 - i * 2, 1.4, 14, 0x3a383e, 0, i * 1.4, -34);
      const lava = s.burst(40, [0xff6a20, 0xffd23e, 0xe03010], 0.9), copter = s.car("helicopter", 0, 0, RIGHT, 5);
      return (t, c) => {
        lava.forEach((b, i) => { const age = (t * 0.7 + i / 11) % 2.6; b.position.set(Math.sin(i * 5.1) * age * 7, 17 + age * 11 - age * age * 7, -30); });
        copter.position.set(t * 5 - 12, 5 + t * 0.9, 0); copter.rotation.z = -0.15; copter.userData.prop.rotation.y = t * 30;
        c.position.set(Math.sin(t * 40) * 0.06, 4.5, 15); c.lookAt(0, 8, -10);
      };
    } },
    { time: 5, sky: 0xf6c89a, text: "They all became best friends. The end.", sounds: [[0, "tada"], [1, "cheer"]], film: s => {
      jungle(s);
      const rex = s.animal("Tyrannosaurus rex", -3.2, 0, -2, NEAR - 0.3, 0.9, { pace: 3 }), trike = s.animal("Triceratops", 3.2, 0, -1.6, NEAR + 0.4, 0.9, { pace: 3 }), hero = s.hero(0, 0.4, NEAR, 6, 2.8), bits = s.burst(40, PARTY, 0.16);
      return (t, c) => { hero.position.y = Math.abs(Math.sin(t * 6)) * 0.4; rex.position.y = Math.abs(Math.sin(t * 6 + 1)) * 0.2; trike.position.y = Math.abs(Math.sin(t * 6 + 2)) * 0.2; confetti(bits, t); c.position.set(0, 2.4, 9 + t * 0.4); c.lookAt(0, 2, 0); };
    } },
  ] },
  { name: "The Giant Hamster", shots: [
    { time: 4, ...TITLE, big: "THE GIANT HAMSTER", text: "It's cute. It's fluffy. It's 30 meters tall.", sounds: [[0.5, "squeak"], [2.4, "squeak"]], film: s => {
      const pet = s.animal("Hamster", 0, 0, 0, NEAR, 16);
      return (t, c) => { c.position.set(Math.sin(t * 0.4) * 5, 2.4, 9); c.lookAt(0, 1.6, 0); pet.position.y = Math.abs(Math.sin(t * 3)) * 0.2; };
    } },
    { time: 6, sky: 0x8fc7ea, text: "\"Just one more snack won't hurt it.\"", sounds: [[1, "squeak"], [3, "boom"], [4.4, "squeak"]], film: s => {
      s.ground(0x6ab04a); s.row(12, 6, -10, (x, z) => s.tree(x, z));
      s.hero(-1.4, 0, RIGHT, 0, 1.3);
      const snack = s.box(0.5, 0.7, 0.3, 0xe88028, -0.4, 1.1, 0), pet = s.animal("Hamster", 1.2, 0, 0, LEFT, 1.6);
      return (t, c) => { const big = t > 3 ? 1.6 + (t - 3) ** 2 * 1.4 : 1.6; pet.scale.setScalar(big); pet.position.x = 1.2 + (big - 1.6) * 0.17; snack.visible = t < 2.6; snack.position.x = -0.4 + Math.min(1.2, t * 0.5); c.position.set(0.8, 1.6 + big * 0.1, 4.5 + big * 0.5); c.lookAt(0.6, 1 + big * 0.08, 0); };
    } },
    { time: 7, sky: 0xc8b8e0, text: "\"RUN! IT WANTS OUR COOKIES!\"", sounds: [[0, "stomp"], [0.6, "siren"], [1.3, "stomp"], [2.5, "stomp"], [3.7, "roar"], [5, "stomp"]], mood: "raid", film: s => {
      town(s);
      const pet = s.animal("Hamster", 0, 0, -2, RIGHT, 42, { pace: 5 }), crowd = [0, 1, 2, 3, 4, 5].map(i => s.walker(person(PARTY[i % 5]), 0, 0, 1 + i % 3, RIGHT, 14, 2.8)), police = s.car("police", 0, 3.6, RIGHT);
      return (t, c) => { const x = t * 5 - 18, stomp = Math.max(0, 1 - (t * 1.6 % 1) * 3); pet.position.x = x - 8; pet.position.y = Math.abs(Math.sin(t * 5)) * 0.4; crowd.forEach((p, i) => p.position.x = x + 2 + i * 1.5); police.position.x = x + 14 - t * 2; c.position.set(x + 7, 2 + stomp * 0.25, 13); c.lookAt(x - 1, 4, 0); };
    } },
    { time: 5, sky: 0xc8b8e0, text: "\"Send in the guardian!\"", sounds: [[0, "tada"], [1, "stomp"], [2, "stomp"], [3.4, "squeak"]], mood: "raid", film: s => {
      town(s);
      const pet = s.animal("Hamster", 5, 0, -1, LEFT, 40, { pace: 0 }), guard = s.guard(-9, 0, RIGHT, 7);
      return (t, c) => { guard.position.x = Math.min(-2.4, -9 + t * 2); guard.pace = guard.position.x < -2.4 ? 7 : 0; pet.rotation.z = Math.sin(t * 8) * 0.02; c.position.set(-5 + t * 0.5, 1.3, 7.5); c.lookAt(1, 3.6, 0); };
    } },
    { time: 6, sky: 0xf6c89a, text: "It only wanted a hug.", sounds: [[0.6, "squeak"], [2, "cheer"]], film: s => {
      town(s);
      const pet = s.animal("Hamster", 2.4, 0, -1, LEFT, 34, { pace: 0 }), guard = s.guard(-2.2, 0, RIGHT, 0, 1.5), hearts = s.burst(12, 0xf04878, 0.4);
      return (t, c) => { pet.position.x = 2.8 - Math.min(0.6, t * 0.3); guard.position.x = -2.2 + Math.min(0.6, t * 0.3); hearts.forEach((h, i) => { const age = (t + i / 3) % 4; h.position.set(Math.sin(i * 4) * 3, 2.5 + age * 1.6, 1.5); }); c.position.set(-0.5, 2.6, 10 - t * 0.5); c.lookAt(0.6, 2.4, 0); };
    } },
    { time: 4, ...TITLE, big: "THE END?", text: "The mouse ate some, too...", sounds: [[0.6, "squeak"], [2.4, "boom"]], film: s => {
      const mouse = s.animal("White mouse", 0, 0, 0, NEAR, 3);
      return (t, c) => { mouse.scale.setScalar(3 + t * t * 2.6); c.position.set(0, 1.6, 7); c.lookAt(0, 1.4, 0); };
    } },
  ] },
  { name: "Shark Bay", shots: [
    { time: 4, sky: 0x0c2c54, big: "SHARK BAY", text: "Something big is down there", sounds: [[2.6, "roar"]], mood: "sea", film: s => {
      const shark = s.animal("Great white shark", 0, -0.6, -30, NEAR, 3.2, { pace: 5 });
      return (t, c) => { shark.position.z = -30 + t * 6.6; c.position.set(0, 0.6, 4); c.lookAt(0, 0.6, -10); };
    } },
    { time: 7, sky: 0x2a78b8, text: "The reef was full of friends.", mood: "sea", film: s => {
      reef(s);
      const names = ["Clownfish", "Blue tang", "Yellow tang", "Emperor angelfish", "Parrotfish", "Lionfish"], fish = Array.from({ length: 18 }, (_, i) => s.animal(names[i % 6], 0, 1 + i % 5 * 0.7, -2 + i % 4, RIGHT, 1.8)), turtle = s.animal("Green sea turtle", 0, 2.6, 0.5, RIGHT, 1.2, { pace: 3 }), sub = s.car("submarine", 0, -3, RIGHT, 2.6);
      return (t, c) => { fish.forEach((f, i) => { f.position.x = -9 + t * 2.2 + (i * 1.9) % 13 - 4; f.position.y += Math.sin(t * 3 + i) * 0.006; }); turtle.position.x = t * 1.2 - 4; sub.position.x = t * 2.4 - 13; c.position.set(t * 0.8 - 2, 2.2, 7); c.lookAt(t * 0.8 - 2, 2, -2); };
    } },
    { time: 6, sky: 0x123c68, text: "Then came... the MEGALODON.", sounds: [[0, "boom"], [1, "roar"], [4, "roar"]], mood: "raid", film: s => {
      reef(s);
      const meg = s.animal("Megalodon", 0, 1, -2, RIGHT, 3.6, { pace: 5 }), fish = Array.from({ length: 12 }, (_, i) => s.animal(i % 2 ? "Yellow tang" : "Clownfish", 0, 1 + i % 4, i % 3, RIGHT, 1.6, { pace: 22 })), sub = s.car("submarine", 0, 0, RIGHT, 2);
      return (t, c) => { const x = t * 5 - 15; meg.position.x = x - 7 + t * 0.6; sub.position.x = x + 5; sub.position.y = 2 + Math.sin(t * 7) * 0.3; fish.forEach((f, i) => f.position.x = x + 8 + i * 0.7); c.position.set(x + 3, 2.4, 10); c.lookAt(x, 2.4, 0); };
    } },
    { time: 6, sky: 0x123c68, text: "\"Whales! We need whales!\"", sounds: [[0.4, "tada"], [3, "boom"]], mood: "raid", film: s => {
      reef(s);
      const meg = s.animal("Megalodon", -6, 1.2, -1, RIGHT, 3), pod = [0, 1, 2].map(i => s.animal(["Humpback whale", "Orca", "Sperm whale"][i], 0, 0.6 + i * 2, -4 + i * 2.4, LEFT, 2, { pace: 5 }));
      return (t, c) => { pod.forEach((w, i) => w.position.x = Math.max(3.5, 18 - t * 4.4 + i * 2)); if (t > 3) { meg.rotation.y = LEFT; meg.position.x = -6 - (t - 3) * 5; } c.position.set(0, 3, 13); c.lookAt(0, 2.6, 0); };
    } },
    { time: 5, sky: 0x3a98d0, text: "The reef had the best party ever.", sounds: [[0.3, "cheer"], [2.6, "cheer"]], mood: "sea", film: s => {
      reef(s);
      const band = [["Common octopus", -3], ["Red king crab", 0], ["Bottlenose dolphin", 3]].map(([n, x]) => s.animal(n, x, 0.4, 0, NEAR, n === "Red king crab" ? 5 : 3, { pace: 9 })), bubbles = s.burst(26, 0xc8ecff, 0.2);
      return (t, c) => { band.forEach((b, i) => { b.position.y = 0.5 + Math.abs(Math.sin(t * 5 + i)) * 0.7; b.rotation.y = NEAR + Math.sin(t * 4 + i) * 0.5; }); bubbles.forEach((b, i) => b.position.set(Math.sin(i * 5) * 7, (t * 2 + i * 0.6) % 8, Math.cos(i * 3) * 2 - 2)); c.position.set(0, 2, 8.5); c.lookAt(0, 1.6, 0); };
    } },
  ] },
  { name: "Penguins in Space", shots: [
    { time: 4, sky: 0x05060f, big: "PENGUINS IN SPACE", text: "One small waddle for a penguin", film: s => {
      stars(s);
      const crew = [-2, 0, 2].map(x => s.animal("Emperor penguin", x, 0, 0, NEAR, 2.2));
      return (t, c) => { crew.forEach((p, i) => { p.position.y = 0.6 + Math.sin(t * 1.5 + i) * 0.5; p.rotation.z = Math.sin(t + i * 2) * 0.5; }); c.position.set(0, 1.6, 8); c.lookAt(0, 1.4, 0); };
    } },
    { time: 7, sky: 0xbfe0f4, text: "\"Three... two... one... FISH!\"", sounds: [[0, "beep"], [1, "beep"], [2, "beep"], [3, "boom"], [3.6, "boom"], [4.2, "boom"]], film: s => {
      s.ground(0xf0f6fa); s.row(14, 7, -14, (x, z, i) => s.box(5, 3 + i % 4, 5, 0xd8ecf6, x, 0, z));
      const rocket = group([box(1.8, 5, 1.8, 0xf4f4f0, 0, 3.5, 0), box(1.3, 1, 1.3, 0xd8433b, 0, 6.4, 0), box(0.7, 0.8, 0.7, 0xd8433b, 0, 7.2, 0), box(0.8, 0.8, 0.1, 0x9fd3e8, 0, 4.6, 0.92), box(3.4, 1.4, 0.2, 0xd8433b, 0, 1.5, 0), box(0.2, 1.4, 3.4, 0xd8433b, 0, 1.5, 0)]);
      s.prop(rocket);
      const fire = s.burst(24, [0xff6a20, 0xffd23e], 0.5), crowd = [-6, -4.6, 4.4, 5.8].map(x => s.animal("Adelie penguin", x, 0, 2, NEAR, 1.8, { pace: 14 }));
      return (t, c) => { const up = t > 3 ? (t - 3) ** 2 * 1.7 : 0; rocket.position.set(t > 2 && t < 3.4 ? Math.sin(t * 60) * 0.06 : 0, up, 0); fire.forEach((f, i) => { const age = (t * 3 + i / 8) % 1.5; f.position.set(Math.sin(i * 5) * age * 1.5, t > 2 ? up + 0.6 - age * 2 : -50, Math.cos(i * 3) * age * 1.5); }); crowd.forEach((p, i) => p.position.y = Math.abs(Math.sin(t * 7 + i)) * 0.4); c.position.set(0, 2.5, 14); c.lookAt(0, 3.5 + up * 0.7, 0); };
    } },
    { time: 7, sky: 0x05060f, text: "The Moon. It smelled a bit like cheese.", mood: "night", film: s => {
      stars(s); s.ground(0xb8b8b4); s.row(16, 5, -8, (x, z, i) => s.box(2.4, 0.5 + i % 3 * 0.5, 2, 0x98989a, x, 0, z)); s.box(5, 5, 1, 0x3f8ad8, 9, 11, -40); s.box(2.5, 2, 1.1, 0x4fa850, 9.6, 12.4, -40);
      const crew = [0, 1, 2].map(i => s.animal("Emperor penguin", 0, 0, i - 1, RIGHT, 2, { pace: 6 })), flag = s.box(0.1, 2.6, 0.1, 0xe8e8e8, 4, 0, 0), cloth = s.box(1.4, 0.8, 0.06, 0xf08030, 4.75, 1.8, 0);
      return (t, c) => { crew.forEach((p, i) => { p.position.x = Math.min(2.6 - i * 1.6, t * 1.7 - 7 - i * 1.6); p.position.y = p.position.x < 2.6 - i * 1.6 ? Math.abs(Math.sin(t * 2.2 + i)) * 1.8 : 0; }); flag.visible = cloth.visible = t > 4.6; c.position.set(0.6, 2.2, 9.5); c.lookAt(0.6, 2, 0); };
    } },
    { time: 7, sky: 0x05060f, text: "\"Moon cows. Nobody mentioned moon cows.\"", sounds: [[0.5, "siren"]], mood: "night", film: s => {
      stars(s); s.ground(0xb8b8b4);
      const cows = [0, 1, 2, 3, 4].map(i => s.animal("Holstein cow", i * 3.4 - 7, 0, -4 - i % 2 * 2, i % 2 ? RIGHT : LEFT, 1.2, { pace: 3 })), ufo = group([box(5, 0.6, 5, 0x9aa4b0, 0, 0, 0), box(2.4, 1, 2.4, 0x7fe3ff, 0, 0.7, 0), box(3, 0.2, 3, 0x7fff9a, 0, -0.4, 0)]), jelly = s.animal("Crystal jellyfish", 0, 5, -4, NEAR, 1.4);
      s.prop(ufo, 0, 5, -4); s.animal("Emperor penguin", -1, 0, 1, AWAY, 2, { pace: 0 }); s.animal("Emperor penguin", 1, 0, 1, AWAY, 2, { pace: 0 });
      return (t, c) => { cows.forEach((a, i) => { a.position.y = Math.abs(Math.sin(t * 1.3 + i)) * 2.4; }); ufo.position.set(12 - t * 2.2, 6.5 + Math.sin(t * 2) * 0.4, -5); ufo.rotation.y = t; jelly.position.copy(ufo.position); jelly.position.y += 0.7; c.position.set(0, 2.4, 9); c.lookAt(0, 3.4, -3); };
    } },
    { time: 5, sky: 0x05060f, text: "They traded one fish for the whole Moon.", sounds: [[0, "tada"], [1, "cheer"]], film: s => {
      stars(s); s.ground(0xb8b8b4);
      const bits = s.burst(40, PARTY, 0.18), all = ["Emperor penguin", "Holstein cow", "Emperor penguin", "Crystal jellyfish", "Emperor penguin"].map((n, i) => s.animal(n, i * 2.4 - 4.8, 0, 0, NEAR, n === "Holstein cow" ? 1.1 : 1.9, { pace: 10 }));
      return (t, c) => { all.forEach((a, i) => { a.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.9; a.rotation.y = NEAR + Math.sin(t * 5 + i) * 0.7; }); confetti(bits, t); c.position.set(0, 2.4, 10); c.lookAt(0, 1.8, 0); };
    } },
  ] },
  { name: "Race Day", shots: [
    { time: 4, ...TITLE, big: "RACE DAY", text: "Winner gets all the cookies", sounds: [[0.5, "engine"]], film: s => {
      const car = s.car("racecar", 0, 0, 0);
      return (t, c) => { car.rotation.y = t * 1.6; c.position.set(0, 2, 5.5); c.lookAt(0, 0.6, 0); };
    } },
    { time: 5, sky: 0x8fc7ea, text: "\"Ready... steady... GO!\"", sounds: [[0, "beep"], [1, "beep"], [2, "tada"], [2.1, "engine"]], mood: "drive", film: s => {
      town(s);
      const cars = ["racecar", "police", "motorbike", "bus"].map((k, i) => s.car(k, -4, i * 2.6 - 3, RIGHT)), cheetah = s.animal("Cheetah", -4, 0, 7, RIGHT, 1.2, { pace: 16 });
      return (t, c) => { const go = Math.max(0, t - 2); cars.forEach((v, i) => v.position.x = -4 + go * go * (4 - i * 0.7)); cheetah.position.x = -5 + go * go * 3.7; c.position.set(5 + go * 2, 3.4, 13); c.lookAt(go * 4 - 2, 1, 1); };
    } },
    { time: 7, sky: 0x8fc7ea, text: "The cheetah takes the lead!", sounds: [[0, "engine"], [2, "cheer"], [4, "engine"]], mood: "drive", film: s => {
      town(s);
      const race = s.car("racecar", 0, 0, RIGHT), police = s.car("police", 0, 2.4, RIGHT), cheetah = s.animal("Cheetah", 0, 0, 4.4, RIGHT, 1.3, { pace: 22 });
      return (t, c) => { const x = t * 13 - 45; race.position.set(x + Math.sin(t) * 1.6, 0, Math.sin(t * 1.4) * 0.6); police.position.set(x - 3 + Math.sin(t * 1.7) * 1.4, 0, 2.6); cheetah.position.x = x - 4 + t * 1.4; c.position.set(x + 7 - t * 0.6, 1.4, 10); c.lookAt(x, 1, 1); };
    } },
    { time: 6, sky: 0x8fc7ea, text: "\"Is that a TORTOISE in the ambulance?\"", sounds: [[0, "siren"], [2, "siren"], [4, "siren"]], mood: "drive", film: s => {
      town(s);
      const van = s.car("ambulance", 0, 1, RIGHT), rider = s.animal("Galapagos tortoise", 0, 2.3, 1, RIGHT, 1.3, { pace: 9 }), others = ["racecar", "police"].map((k, i) => s.car(k, 0, -1.6 - i * 2.4, RIGHT));
      return (t, c) => { const x = t * 12 - 36; van.position.x = x - 5 + t * 2.4; rider.position.set(van.position.x + 0.3, 2.35, 1); others.forEach((v, i) => v.position.x = x + 2 - i * 3); c.position.set(x + 2, 3.2, 10); c.lookAt(x, 1.8, 0); };
    } },
    { time: 5, sky: 0xf6c89a, text: "Slow and steady. And a siren.", sounds: [[0, "tada"], [0.8, "cheer"]], film: s => {
      town(s);
      for (const [x, y, z, c] of [[-1.8, 0, 0, 0xc8ccd2], [0, 0, 0, 0xffd23e], [1.8, 0, 0, 0xb87840]]) s.box(1.7, c === 0xffd23e ? 1.4 : 0.8, 1.7, c, x, y, z);
      const top = s.animal("Galapagos tortoise", 0, 1.4, 0, NEAR, 1.1, { pace: 8 }), bits = s.burst(50, PARTY, 0.16);
      s.animal("Cheetah", -1.8, 0.8, 0, NEAR, 0.9, { pace: 0 }); s.walker(person(0x17a2b8), 1.8, 0.8, 0, NEAR, 0, 2.8);
      return (t, c) => { top.position.y = 1.4 + Math.abs(Math.sin(t * 6)) * 0.4; confetti(bits, t); c.position.set(Math.sin(t * 0.5) * 2, 2.4, 7.5); c.lookAt(0, 1.8, 0); };
    } },
  ] },
  { name: "The Fifth Night", shots: [
    { time: 4, sky: 0x0b1024, big: "THE FIFTH NIGHT", text: "Did you lock the door?", mood: "night", film: s => {
      stars(s); s.ground(0x16241c);
      const eyes = [-3, 0, 3].map((x, i) => s.enemy(x, -9 - i, NEAR, 6));
      return (t, c) => { eyes.forEach((e, i) => e.position.z = -14 + t * 2 + i % 2); c.position.set(0, 1.5, 4); c.lookAt(0, 1.5, -6); };
    } },
    { time: 6, sky: 0x101a33, text: "\"It's only the wind, Mr. Whiskers.\"", sounds: [[3.2, "roar"], [4, "squeak"]], mood: "night", film: s => {
      s.ground(0x4a3828); s.box(16, 7, 0.4, 0x6a4c30, 0, 0, -4); s.box(3, 2.4, 0.1, 0x1a2a50, 2.6, 2, -3.7); s.box(1.6, 1, 1.2, 0x8a5a34, -3, 0, -2); s.box(0.5, 0.9, 0.5, 0xffe8a0, -3, 1, -2);
      s.hero(-0.8, -0.6, RIGHT, 0); const cat = s.animal("Black cat", 0.8, 0, -0.4, LEFT, 1.6, { pace: 0 }), face = s.enemy(2.6, -4.9, NEAR, 0);
      return (t, c) => { face.position.set(2.6, t > 3 ? Math.min(1.5, (t - 3) * 2) : -2, -3.9); cat.position.y = t > 4 ? Math.abs(Math.sin(t * 9)) * 0.7 : 0; c.position.set(0.6, 2.1, 6 - t * 0.25); c.lookAt(0.8, 1.9, -2); };
    } },
    { time: 7, sky: 0x35131d, text: "Sixteen of them. One of you.", sounds: [[0, "roar"], [2.5, "roar"], [5, "roar"]], mood: "raid", film: s => {
      town(s, true);
      const hero = s.hero(0, 1, RIGHT, 14), cat = s.animal("Black cat", 0, 0, 2.4, RIGHT, 1.4, { pace: 20 }), pack = Array.from({ length: 16 }, (_, i) => s.enemy(0, i % 4 * 1.2 - 1, RIGHT, 12));
      return (t, c) => { const x = t * 6 - 20; hero.position.x = x + 2; cat.position.x = x + 4 + t * 0.4; pack.forEach((e, i) => e.position.x = x - 3 - Math.floor(i / 4) * 1.7 - i % 3 * 0.4); c.position.set(x + 6, 1.8, 8); c.lookAt(x - 1, 1.4, 0); };
    } },
    { time: 7, sky: 0x35131d, text: "Then the ground began to shake.", sounds: [[0, "stomp"], [0.9, "stomp"], [1.8, "stomp"], [2.7, "stomp"], [3.8, "boom"], [4.6, "boom"], [5.6, "cheer"]], mood: "raid", film: s => {
      town(s, true);
      const guard = s.guard(7, 0, LEFT, 7), pack = Array.from({ length: 10 }, (_, i) => s.enemy(-3 - Math.floor(i / 3) * 1.4, i % 3 * 1.4 - 1.4, RIGHT, 9)), hero = s.hero(4.5, 2.4, LEFT, 0, 2.8);
      return (t, c) => {
        guard.position.x = Math.max(-1, 8 - t * 2.4);
        for (const a of guard.userData.arms) a.rotation.x = t > 3.4 ? 1.6 + Math.sin(t * 14) * 0.8 : 0;
        pack.forEach((e, i) => { const age = t - 3.8 - i * 0.18; if (age > 0) { e.position.y = age * 9 - age * age * 5; e.position.x = -3 - Math.floor(i / 3) * 1.4 - age * 9; e.rotation.z = age * 6; } });
        hero.position.y = t > 5 ? Math.abs(Math.sin(t * 8)) * 0.5 : 0; c.position.set(1, 2.4 + Math.abs(Math.sin(t * 7)) * 0.08, 9); c.lookAt(-0.5, 1.8, 0);
      };
    } },
    { time: 5, sky: 0xf8b070, text: "Morning came. So did pancakes.", sounds: [[0, "tada"], [1.4, "cheer"]], film: s => {
      s.ground(0x5fa04a); s.row(12, 6, -9, (x, z) => s.tree(x, z)); s.box(4, 4, 1, 0xffe070, 0, 3, -45);
      s.box(3, 1, 1.4, 0x9a6a3a, 0, 0, 0.4); for (let i = 0; i < 5; i++) s.box(0.9 - i % 2 * 0.1, 0.14, 0.9, 0xd89848, 0, 1 + i * 0.15, 0.4);
      const guard = s.guard(-2.4, 0, NEAR - 0.6, 0, 1.2), hero = s.hero(2.2, 0, NEAR + 0.6, 0, 2.8); s.animal("Black cat", 0.95, 1, 0.4, LEFT, 0.9, { pace: 0 });
      return (t, c) => { hero.position.y = Math.abs(Math.sin(t * 5)) * 0.25; guard.rotation.y = NEAR - 0.6 + Math.sin(t * 3) * 0.12; c.position.set(0, 2.2, 7 + t * 0.4); c.lookAt(0, 1.7, 0); };
    } },
  ] },
];

function confetti(bits, t) {
  bits.forEach((b, i) => {
    b.position.set(Math.sin(i * 7.1) * 7, 7 - (t * 2.4 + i * 0.37) % 7.5, Math.cos(i * 3.3) * 2.5);
    b.rotation.set(t * 4 + i, t * 3, 0);
  });
}

export class Theater {
  constructor(renderer) {
    this.renderer = renderer;
    this.target = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    this.camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 150);
    this.words = Object.assign(document.createElement("canvas"), { width: W, height: H });
    this.wordsMap = new THREE.CanvasTexture(this.words);
    this.wordsMap.colorSpace = THREE.SRGBColorSpace;
    this.front = new THREE.Scene();
    this.front.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: this.wordsMap, transparent: true, depthTest: false })));
    this.flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.start(Math.floor(Math.random() * MOVIES.length));
  }
  get picture() { return this.target.texture; }
  get name() { return MOVIES[this.movie].name; }
  get mood() { return MOVIES[this.movie].shots[this.shot].mood ?? "day"; }

  start(movie) {
    this.movie = movie % MOVIES.length;
    this.cut(0);
  }
  cut(shot) {
    this.stage?.end();
    this.shot = shot;
    this.time = this.heard = this.shake = 0;
    const { film, sky, big, text } = MOVIES[this.movie].shots[shot];
    this.stage = new Stage();
    this.stage.scene.background = new THREE.Color(sky);
    this.stage.scene.fog = null;
    this.play = film(this.stage);
    const ctx = this.words.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    const write = (line, y, size, color) => {
      do ctx.font = `bold ${size}px system-ui, sans-serif`; while (ctx.measureText(line).width > W - 28 && size-- > 10);
      ctx.lineWidth = size / 4;
      ctx.strokeStyle = "#000";
      ctx.strokeText(line, W / 2, y);
      ctx.fillStyle = color;
      ctx.fillText(line, W / 2, y);
    };
    if (big) write(big, 62, 46, "#ffd23e");
    if (text) write(text, H - 20, 23, "#fff");
    this.wordsMap.needsUpdate = true;
  }

  // Films the next picture.
  roll(dt) {
    const { shots } = MOVIES[this.movie];
    this.time += dt;
    if (this.time > shots[this.shot].time) {
      if (this.shot + 1 < shots.length) this.cut(this.shot + 1);
      else this.start(this.movie + 1);
    }
    for (const walk of this.stage.walkers) walk(this.time);
    this.play(this.time, this.camera);
    const { sounds = [] } = shots[this.shot];
    while (this.heard < sounds.length && sounds[this.heard][0] <= this.time) {
      const kind = sounds[this.heard++][1];
      this.shake = Math.max(this.shake, { boom: 0.3, roar: 0.16, stomp: 0.13 }[kind] ?? 0);
      this.sound?.(kind);
    }
    this.shake *= Math.exp(-dt * 3.5);
    this.camera.position.x += (Math.random() - 0.5) * this.shake;
    this.camera.position.y += (Math.random() - 0.5) * this.shake;
    const { renderer } = this, color = animalMaterial.color.clone(), auto = renderer.autoClear;
    animalMaterial.color.set(0xffffff);
    renderer.setRenderTarget(this.target);
    renderer.render(this.stage.scene, this.camera);
    renderer.autoClear = false;
    renderer.render(this.front, this.flat);
    renderer.autoClear = auto;
    renderer.setRenderTarget(null);
    animalMaterial.color.copy(color);
  }
}
