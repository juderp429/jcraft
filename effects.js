// Sparks, smoke, explosions, and drawing whatever is flying through the air.

import * as THREE from "./vendor/three.module.min.js";
import { box, joined, dispose } from "./models.js";

const MOST = 700, UP = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(), place = new THREE.Object3D(), paint = new THREE.Color();

// Boxes [w, h, d, colour, x, y, z, glows] -> one 3D model
export const modelOf = (parts, glow = false) => joined(parts.map(([w, h, d, color, x, y, z, shines]) => box(w, h, d, color, x, y, z, { glow: glow || shines })));

export class Effects {
  constructor(scene) {
    this.scene = scene;
    this.bits = [];
    this.flashes = [];
    this.models = new Map(); // shot -> its model
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), MOST);
    this.mesh.setColorAt(0, paint);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    scene.add(this.mesh);
  }
  clear() {
    this.bits = [];
    for (const f of this.flashes) this.scene.remove(f.mesh);
    this.flashes = [];
    this.draw([], 0);
  }

  puff(pos, color, n, speed, size, life, fall = false) {
    for (let i = 0; i < n; i++) {
      const vel = [0, 1, 2].map(() => (Math.random() - 0.5) * 2), long = Math.hypot(...vel) || 1, fast = speed * (0.4 + Math.random() * 0.6);
      this.bits.push({ pos: [...pos], vel: vel.map(v => v / long * fast), color, size: size * (0.6 + Math.random() * 0.8), life, age: Math.random() * life * 0.3, fall: fall ? 5 : -0.4 });
    }
    if (this.bits.length > MOST) this.bits.splice(0, this.bits.length - MOST);
  }
  blast(pos, size) {
    for (const [color, n, speed, big, life] of [[0xffe08a, 22, 9, 0.35, 0.45], [0xff7a20, 30, 7, 0.45, 0.7], [0x5a5552, 34, 4.5, 0.6, 1.6]]) this.puff(pos, color, Math.round(n * size / 3), speed * size / 3, big * size / 3, life);
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.85, depthWrite: false }));
    mesh.position.set(...pos);
    this.scene.add(mesh);
    this.flashes.push({ mesh, size, age: 0 });
  }

  // A stem that climbs, then a wide cap on top of it
  mushroom([x, y, z], size) {
    const smoke = [0x5a5552, 0x8a7a6a, 0xff8a30, 0xc8b8a8];
    for (let i = 0; i < 16; i++) setTimeout(() => {
      const up = i * size * 0.13;
      if (i < 9) this.puff([x, y + up, z], smoke[i % 3], 14, 1.6, size * 0.16, 3.6);
      else for (let k = 0; k < 7; k++) {
        const a = k / 7 * Math.PI * 2 + i, r = size * 0.13 * (16 - i);
        this.puff([x + Math.cos(a) * r, y + size * 1.15 + (i - 9) * size * 0.06, z + Math.sin(a) * r], smoke[(i + k) % 4], 6, 1.6, size * 0.22, 4.2);
      }
    }, i * 90);
  }

  draw(shots, dt) {
    this.bits = this.bits.filter(b => (b.age += dt) < b.life);
    this.bits.forEach((b, i) => {
      const slow = Math.exp(-dt * 2.2), left = 1 - b.age / b.life;
      b.vel = b.vel.map(v => v * slow);
      b.vel[1] -= b.fall * dt;
      b.pos = b.pos.map((p, k) => p + b.vel[k] * dt);
      place.position.set(...b.pos);
      place.rotation.set(b.age * 2 + i, b.age * 3 + i, 0);
      place.scale.setScalar(b.size * Math.sqrt(left));
      place.updateMatrix();
      this.mesh.setMatrixAt(i, place.matrix);
      this.mesh.setColorAt(i, paint.set(b.color));
    });
    this.mesh.count = this.bits.length;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor.needsUpdate = true;

    this.flashes = this.flashes.filter(f => {
      f.age += dt;
      f.mesh.scale.setScalar(f.size * Math.min(1, 0.3 + f.age * 7));
      f.mesh.material.opacity = Math.max(0, 0.85 - f.age * 4);
      if (f.age < 0.22) return true;
      this.scene.remove(f.mesh);
      f.mesh.geometry.dispose();
      f.mesh.material.dispose();
      return false;
    });

    const flying = new Set(shots);
    for (const [shot, model] of this.models) if (!flying.has(shot)) {
      this.scene.remove(model);
      dispose(model);
      this.models.delete(shot);
    }
    for (const s of shots) {
      let model = this.models.get(s);
      if (!model) {
        model = modelOf(s.color ? s.parts.map(p => [...p.slice(0, 3), s.color, ...p.slice(4)]) : s.parts, s.kind.glow);
        this.models.set(s, model);
        this.scene.add(model);
      }
      model.position.set(...s.pos);
      if (s.big) { // lit TNT swells and blinks
        model.scale.setScalar(1 + 0.08 * Math.max(0, Math.sin(s.age * 14)));
        continue;
      }
      if (s.rest && s.kind.bounce) continue;
      const fast = Math.hypot(...s.vel);
      if (fast > 0.1 && !s.rest) model.quaternion.setFromUnitVectors(UP, way.set(...s.vel).divideScalar(fast));
      if (s.kind.spin && !s.rest) model.rotateZ(s.spin);
    }
  }
}
