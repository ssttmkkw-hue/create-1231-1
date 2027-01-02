import * as THREE from 'three';
import type { Route } from '../core/route';
import { AXIS_X } from '../core/types';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { keepWhole } from '../render/atmosphere';
import { glowTexture, ringTexture } from '../render/textures';

/**
 * The head: a small block of light that rides on the road. It is lit like everything else, so its
 * three visible faces read as a solid; a dark contact patch and a real shadow pin it to the ground,
 * and a bright inlay on top keeps it easy to find.
 */
export class Head {
  readonly group = new THREE.Group();
  private core = new THREE.Group();
  private halo: THREE.Sprite;
  private pool: THREE.Mesh;
  private contact: THREE.Mesh;
  private vy = 0;
  private falling = false;
  private fallDir = new THREE.Vector2();
  private fallSpeed = 0;
  private flashT = 0;
  /** 1 just after a turn, easing to 0: drives the quarter-turn flourish. */
  private turnT = 0;
  private tumble = 0;
  private bodyMat: THREE.MeshStandardMaterial;
  private owned: { dispose(): void }[] = [];
  readonly radius: number;
  /** Edge length of the block. */
  readonly size: number;

  constructor(radius: number, color: number, trail: number, shade: THREE.Vector3) {
    this.radius = radius;
    this.size = radius * 3;
    const tint = new THREE.Color(color);
    // the walls lean towards the ribbon's colour, so block and line read as one thing
    const wall = tint.clone().lerp(new THREE.Color(trail), 0.3);
    const own = <T extends { dispose(): void }>(x: T): T => {
      this.owned.push(x);
      return x;
    };
    this.bodyMat = own(keepWhole(new THREE.MeshStandardMaterial({ color: wall, emissive: wall, emissiveIntensity: 0.12, roughness: 0.32, metalness: 0.05 })));
    this.bodyMat.defines = { ...this.bodyMat.defines, ATMOS_SELF: '' }; // it is the lamp: its own light must not wash out its faces
    const body = new THREE.Mesh(own(new RoundedBoxGeometry(this.size, this.size, this.size, 3, this.size * 0.11)), this.bodyMat);
    body.castShadow = true;
    const inlay = new THREE.Mesh(
      own(new RoundedBoxGeometry(this.size * 0.56, this.size * 0.06, this.size * 0.56, 2, this.size * 0.028)),
      own(keepWhole(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.85, 1.7).multiply(tint.clone().lerp(new THREE.Color(0xffffff), 0.5)), toneMapped: false }))),
    );
    inlay.position.y = this.size * 0.5;
    this.core.add(body, inlay);
    this.core.position.y = this.restY;
    const glow = own(glowTexture());
    this.halo = new THREE.Sprite(
      own(new THREE.SpriteMaterial({ map: glow, color: tint.clone().lerp(new THREE.Color(0xffffff), 0.4), transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending })),
    );
    this.halo.position.y = this.restY;
    const flat = own(new THREE.PlaneGeometry(1, 1));
    flat.rotateX(-Math.PI / 2);
    this.pool = new THREE.Mesh(flat, own(new THREE.MeshBasicMaterial({ map: glow, color: tint, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending })));
    this.pool.scale.setScalar(radius * 12);
    this.pool.position.y = 0.03;
    this.pool.renderOrder = 3;
    // contact shade: darkest at the foot of the block, stretched a little away from the light
    this.contact = new THREE.Mesh(flat, own(new THREE.MeshBasicMaterial({ map: glow, color: 0x05060c, transparent: true, opacity: 1, depthWrite: false })));
    this.contact.scale.set(this.size * 3.1, 1, this.size * 3.1);
    this.contact.position.set(-shade.x * this.size * 0.35, 0.034, -shade.z * this.size * 0.35);
    this.contact.renderOrder = 4;
    this.group.add(this.pool, this.contact, this.halo, this.core);
  }

  private get restY(): number {
    return this.size / 2 + 0.03;
  }

  place(x: number, z: number): void {
    this.group.position.set(x, 0, z);
    this.falling = false;
    this.vy = 0;
    this.core.position.y = this.restY;
    this.core.rotation.set(0, 0, 0);
    this.halo.position.y = this.restY;
    this.core.visible = true;
    this.pool.visible = true;
    this.contact.visible = true;
    this.halo.material.opacity = 0.16;
    this.turnT = 0;
    this.tumble = 0;
  }

  /** Height above the road while jumping a gap (cosmetic; after `update`). */
  raise(lift: number): void {
    if (this.falling) return;
    this.core.position.y += lift;
    this.halo.position.y = this.restY + lift;
    const air = lift > 0.06;
    this.pool.visible = !air;
    this.contact.visible = !air;
  }

  /** The block swings a quarter turn into the new direction (cosmetic). */
  turn(): void {
    this.turnT = 1;
  }

  /** Instant acknowledgement of a tap (cosmetic). */
  flash(strength = 1): void {
    this.flashT = Math.max(this.flashT, strength);
  }

  /** Cosmetic only: the run is already over when this starts. */
  startFall(axis: number, speed: number, bump: boolean): void {
    this.falling = true;
    this.vy = bump ? 2.5 : 0;
    this.fallDir.set(axis === AXIS_X ? 1 : 0, axis === AXIS_X ? 0 : 1);
    this.fallSpeed = bump ? -speed * 0.25 : speed;
    this.pool.visible = false;
    this.contact.visible = false;
  }

  update(dt: number, beatPulse: number): void {
    this.flashT = Math.max(0, this.flashT - dt * 5.5);
    this.turnT = Math.max(0, this.turnT - dt * 6.5);
    const f = this.flashT * this.flashT;
    const t = this.turnT * this.turnT;
    if (!this.falling) {
      // squash on the beat, stretch on a turn; the foot stays on the ground
      const sy = 1 - beatPulse * 0.07 + t * 0.16;
      const sxz = 1 + beatPulse * 0.035 + f * 0.1;
      this.core.scale.set(sxz, sy, sxz);
      this.core.position.y = this.restY * sy + t * (1 - t) * 0.35;
      this.core.rotation.y = -t * Math.PI * 0.5;
      this.halo.material.opacity = 0.16 + f * 0.45;
    }
    this.bodyMat.emissiveIntensity = 0.12 + beatPulse * 0.12 + f * 0.6;
    this.halo.scale.setScalar(this.radius * (8 + beatPulse * 1.4 + f * 5));
    if (this.falling) {
      this.vy -= 22 * dt;
      this.fallSpeed *= Math.exp(-dt * 0.8);
      this.group.position.x += this.fallDir.x * this.fallSpeed * dt;
      this.group.position.z += this.fallDir.y * this.fallSpeed * dt;
      this.core.position.y += this.vy * dt;
      this.tumble += dt * 7;
      // roll forward over the edge it left
      this.core.rotation.set(this.fallDir.y * this.tumble, 0, -this.fallDir.x * this.tumble);
      this.halo.position.y = this.core.position.y;
      this.halo.material.opacity = Math.max(0, this.halo.material.opacity - dt * 0.5);
      if (this.core.position.y < -14) this.core.visible = false;
    }
  }

  dispose(): void {
    for (const o of this.owned) o.dispose();
  }
}

/** Collectible crystals: tall faceted gems, visibly different from the round head. */
export class Pickups {
  readonly mesh: THREE.InstancedMesh;
  private taken: boolean[];
  private available: boolean[];
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private route: Route, color: number) {
    const geo = new THREE.OctahedronGeometry(0.24, 0);
    geo.scale(1, 1.75, 1);
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      metalness: 0.1,
      flatShading: true,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, route.pickups.length));
    this.mesh.count = route.pickups.length;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.taken = route.pickups.map(() => false);
    this.available = route.pickups.map(() => true);
    this.update(0, 0, 0, true);
  }

  reset(fromTime: number): void {
    this.route.pickups.forEach((pk, i) => {
      this.taken[i] = false;
      this.available[i] = pk.t >= fromTime;
    });
    this.update(0, 0, 0, true);
  }

  take(id: number): void {
    this.taken[id] = true;
  }

  update(time: number, headX: number, headZ: number, all = false): void {
    const pk = this.route.pickups;
    for (let i = 0; i < pk.length; i++) {
      const near = Math.abs(pk[i].x - headX) + Math.abs(pk[i].z - headZ) < 90;
      if (!near && !all) continue;
      const show = !this.taken[i] && this.available[i];
      const bob = Math.sin(time * 2.2 + i * 1.7) * 0.07;
      this.p.set(pk[i].x, 0.62 + bob, pk[i].z);
      this.q.setFromAxisAngle(this.up, time * 1.4 + i);
      this.s.setScalar(show ? 1 : 0.0001);
      this.m.compose(this.p, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

/**
 * Route preview: rings on the next few corners with a chevron showing the new direction.
 * In practice mode the nearest ring also shows a closing "approach" ring as a timing guide.
 */
export class Markers {
  readonly group = new THREE.Group();
  private rings: THREE.Mesh[] = [];
  private arrows: THREE.Mesh[] = [];
  private approach: THREE.Mesh;
  private tex = ringTexture();
  static readonly COUNT = 4;

  constructor(private route: Route, color: number) {
    const ringGeo = new THREE.PlaneGeometry(1, 1);
    ringGeo.rotateX(-Math.PI / 2);
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(-0.16, -0.06);
    arrowShape.lineTo(0, 0.14);
    arrowShape.lineTo(0.16, -0.06);
    arrowShape.lineTo(0.1, -0.12);
    arrowShape.lineTo(0, 0.02);
    arrowShape.lineTo(-0.1, -0.12);
    arrowShape.closePath();
    const arrowGeo = new THREE.ShapeGeometry(arrowShape);
    arrowGeo.rotateX(-Math.PI / 2); // tip points to -Z
    for (let i = 0; i < Markers.COUNT; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: this.tex, color, transparent: true, depthWrite: false, opacity: 0.8, toneMapped: false });
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.renderOrder = 1;
      const amat = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, opacity: 0.9, toneMapped: false, side: THREE.DoubleSide });
      const arrow = new THREE.Mesh(arrowGeo, amat);
      arrow.renderOrder = 1;
      this.rings.push(ring);
      this.arrows.push(arrow);
      this.group.add(ring, arrow);
    }
    this.approach = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ map: this.tex, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.9, toneMapped: false }),
    );
    this.approach.renderOrder = 1;
    this.group.add(this.approach);
  }

  /**
   * @param firstIndex index of the next charted corner
   * @param count how many corners to show (0 hides everything)
   */
  update(firstIndex: number, count: number, songTime: number, beatPulse: number, guide: boolean): void {
    const corners = this.route.corners;
    for (let i = 0; i < Markers.COUNT; i++) {
      const c = corners[firstIndex + i];
      const on = i < count && c !== undefined;
      this.rings[i].visible = on;
      this.arrows[i].visible = on;
      if (!on || !c) continue;
      const seg = this.route.segments[c.index + 1];
      const size = Math.min(1.25, seg.halfWidth * 1.35) * (i === 0 ? 1 + beatPulse * 0.08 : 0.92);
      this.rings[i].position.set(c.x, 0.022, c.z);
      this.rings[i].scale.setScalar(size);
      (this.rings[i].material as THREE.MeshBasicMaterial).opacity = i === 0 ? 0.95 : 0.6 - i * 0.12;
      this.arrows[i].position.set(c.x, 0.024, c.z);
      // chevron tip points along the direction travelled after the corner
      this.arrows[i].rotation.y = c.axisAfter === AXIS_X ? -Math.PI / 2 : Math.PI;
      this.arrows[i].scale.setScalar(size * 1.5);
      (this.arrows[i].material as THREE.MeshBasicMaterial).opacity = i === 0 ? 0.95 : 0.55 - i * 0.1;
    }
    const next = corners[firstIndex];
    const lead = next ? next.t - songTime : -1;
    if (guide && next && lead > 0 && lead < 0.9) {
      const seg = this.route.segments[next.index + 1];
      const base = Math.min(1.25, seg.halfWidth * 1.35);
      this.approach.visible = true;
      this.approach.position.set(next.x, 0.026, next.z);
      this.approach.scale.setScalar(base * (1 + lead * 2.4));
      (this.approach.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - lead / 0.9);
    } else {
      this.approach.visible = false;
    }
  }

  dispose(): void {
    this.tex.dispose();
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.material) (m.material as THREE.Material).dispose();
    });
    this.rings[0].geometry.dispose();
    this.arrows[0].geometry.dispose();
  }
}

/** Expanding rings on the path where the ribbon turned: bigger and brighter for cleaner timing. */
export class Ripples {
  readonly group = new THREE.Group();
  private tex = ringTexture();
  private rings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; age: number; life: number; from: number; to: number }[] = [];
  private next = 0;

  constructor(count = 6) {
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false, blending: THREE.AdditiveBlending });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      mesh.renderOrder = 2;
      this.rings.push({ mesh, mat, age: 0, life: 0, from: 1, to: 2 });
      this.group.add(mesh);
    }
  }

  spawn(x: number, z: number, color: number, strength: number): void {
    const r = this.rings[this.next];
    this.next = (this.next + 1) % this.rings.length;
    r.mesh.position.set(x, 0.03, z);
    r.mat.color.set(color);
    r.age = 0;
    r.life = 0.32 + strength * 0.26;
    r.from = 0.5;
    r.to = 1.1 + strength * 1.2;
    r.mesh.visible = true;
  }

  update(dt: number): void {
    for (const r of this.rings) {
      if (!r.mesh.visible) continue;
      r.age += dt;
      const k = r.age / r.life;
      if (k >= 1) {
        r.mesh.visible = false;
        continue;
      }
      const e = 1 - (1 - k) * (1 - k);
      r.mesh.scale.setScalar(r.from + (r.to - r.from) * e);
      r.mat.opacity = (1 - k) * 0.85;
    }
  }

  clear(): void {
    for (const r of this.rings) r.mesh.visible = false;
  }

  dispose(): void {
    this.tex.dispose();
    this.rings[0].mesh.geometry.dispose();
    for (const r of this.rings) r.mat.dispose();
  }
}

/** Small pooled burst of sparks for pickups and turns. */
export class Sparks {
  readonly points: THREE.Points;
  private pos: Float32Array;
  private vel: Float32Array;
  private life: Float32Array;
  private col: Float32Array;
  private next = 0;
  private static readonly N = 160;

  constructor() {
    const n = Sparks.N;
    this.pos = new Float32Array(n * 3);
    this.vel = new Float32Array(n * 3);
    this.col = new Float32Array(n * 3);
    this.life = new Float32Array(n);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    const mat = new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: glowTexture(), toneMapped: false });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    for (let i = 0; i < n; i++) this.pos[i * 3 + 1] = -999;
  }

  burst(x: number, y: number, z: number, color: number, count = 14, speed = 2.6): void {
    const c = new THREE.Color(color);
    for (let k = 0; k < count; k++) {
      const i = this.next;
      this.next = (this.next + 1) % Sparks.N;
      const a = Math.random() * Math.PI * 2;
      const e = Math.random() * 0.9 + 0.2;
      this.pos.set([x, y, z], i * 3);
      this.vel.set([Math.cos(a) * speed * e, 1.2 + Math.random() * 2.4, Math.sin(a) * speed * e], i * 3);
      this.col.set([c.r, c.g, c.b], i * 3);
      this.life[i] = 0.5 + Math.random() * 0.35;
    }
  }

  update(dt: number): void {
    for (let i = 0; i < Sparks.N; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const o = i * 3;
      this.vel[o + 1] -= 6 * dt;
      this.pos[o] += this.vel[o] * dt;
      this.pos[o + 1] += this.vel[o + 1] * dt;
      this.pos[o + 2] += this.vel[o + 2] * dt;
      const f = Math.max(0, 1 - dt * 3);
      this.col[o] *= f;
      this.col[o + 1] *= f;
      this.col[o + 2] *= f;
      if (this.life[i] <= 0) this.pos[o + 1] = -999;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
  }

  dispose(): void {
    this.points.geometry.dispose();
    const m = this.points.material as THREE.PointsMaterial;
    m.map?.dispose();
    m.dispose();
  }
}
