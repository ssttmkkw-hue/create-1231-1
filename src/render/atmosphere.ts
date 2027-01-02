import * as THREE from 'three';
import { BEND_FRAGMENT, BEND_PARS_FRAGMENT, BEND_PARS_VERTEX, BEND_VERTEX, bendUniform } from './bend';

/**
 * Shared air, light and distance for every fogged material in the game.
 *
 * three.js mixes a flat fog colour in after tone mapping. Here that is replaced, for all built-in
 * materials at once, by one block of shader code that runs on linear colour before tone mapping:
 *   - aerial perspective: distance first cools towards a middle tint, then dissolves into the horizon,
 *   - ground haze that pools below a height,
 *   - scattering: the haze lights up in the direction of the sun or moon,
 *   - a rim light on lit surfaces, strongest on the side facing the light,
 *   - slow, broad patches of light and shade across the ground,
 *   - the head's own light: a small warm lamp that travels with it and touches whatever it passes,
 *   - a cutaway: anything tall that would stand between the camera and the head dissolves.
 *
 * All values live in one Float32Array. three.js clones vectors and colours when it copies uniform
 * tables into a material but keeps typed arrays by reference, so every material reads this array.
 */
const SLOTS = 10;
const data = new Float32Array(SLOTS * 4);

export interface AtmosphereState {
  /** Where the light comes from, for scattering and the rim (unit vector). */
  dir: THREE.Vector3;
  near: number;
  far: number;
  /** Haze colour at the horizon; the sky uses the same colour, so ground and sky meet without a seam. */
  haze: THREE.Color;
  /** Tint of the middle distance and how strongly it shows (0..1). */
  mid: THREE.Color;
  midAmount: number;
  /** Colour and strength of the light scattered towards the viewer. */
  glow: THREE.Color;
  glowAmount: number;
  rim: THREE.Color;
  rimAmount: number;
  /** Ground haze: full below baseY, thinning with height. */
  baseY: number;
  falloff: number;
  ground: number;
  /** Depth of the light patches (0 = none) and their size in world units. */
  patches: number;
  patchSize: number;
}

/** Live state: worlds write it every frame, `syncAtmosphere` uploads it. */
export const atmosphere: AtmosphereState & { cutU: number; cutV: number; revealU: number; drift: number; lamp: THREE.Vector3; lampColor: THREE.Color; lampPower: number } = {
  dir: new THREE.Vector3(0.5, 0.6, 0.5).normalize(),
  near: 40,
  far: 150,
  haze: new THREE.Color(0xf4d9b8),
  mid: new THREE.Color(0xf4d9b8),
  midAmount: 0,
  glow: new THREE.Color(0xffe0b0),
  glowAmount: 0,
  rim: new THREE.Color(0xffffff),
  rimAmount: 0,
  baseY: -1,
  falloff: 0.3,
  ground: 0,
  patches: 0,
  patchSize: 16,
  cutU: -1e6,
  cutV: 0,
  /** Journey distance beyond which materials tagged ATMOS_REVEAL are not drawn (the test field's late road). */
  revealU: 1e6,
  drift: 0,
  lamp: new THREE.Vector3(),
  lampColor: new THREE.Color(1, 1, 1),
  lampPower: 0,
};

/** Back to neutral before a world is built, so nothing leaks from the previous one. */
export function resetAtmosphere(): void {
  Object.assign(atmosphere, { near: 40, far: 150, midAmount: 0, glowAmount: 0, rimAmount: 0, baseY: -1, falloff: 0.3, ground: 0, patches: 0, patchSize: 16, cutU: -1e6, revealU: 1e6, drift: 0, lampPower: 0 });
}

export function syncAtmosphere(): void {
  const a = atmosphere;
  data.set([a.dir.x, a.dir.y, a.dir.z, a.glowAmount], 0);
  data.set([a.haze.r, a.haze.g, a.haze.b, a.near], 4);
  data.set([a.glow.r, a.glow.g, a.glow.b, a.far], 8);
  data.set([a.rim.r, a.rim.g, a.rim.b, a.rimAmount], 12);
  data.set([a.baseY, a.falloff, a.ground, a.patches], 16);
  data.set([1 / a.patchSize, a.drift, a.drift * 0.6, a.cutU], 20);
  data.set([a.mid.r, a.mid.g, a.mid.b, a.midAmount], 24);
  // horizontal direction of the light, normalised once here instead of in every fragment
  const hl = Math.hypot(a.dir.x, a.dir.z) || 1;
  data.set([a.cutV, a.dir.x / hl, a.dir.z / hl, a.revealU], 28);
  data.set([a.lamp.x, a.lamp.y, a.lamp.z, a.lampPower], 32);
  data.set([a.lampColor.r, a.lampColor.g, a.lampColor.b, 0], 36);
}

/** Colour of the air in a direction; shared with the sky shader. */
export const AIR_GLSL = /* glsl */ `
  uniform vec4 uAtmos[${SLOTS}];
  vec3 airColor(vec3 dir) {
    float k = max(dot(dir.xz, uAtmos[7].yz), 0.0) * inversesqrt(dot(dir.xz, dir.xz) + 1e-8);
    float k2 = k * k;
    float k4 = k2 * k2;
    float low = 1.0 - smoothstep(0.0, 0.55, abs(dir.y));
    return uAtmos[1].rgb + uAtmos[2].rgb * uAtmos[0].w * (k4 * k4 * k2 * 0.75 + k2 * 0.25) * low;
  }`;

export const atmosphereUniform = { value: data };

let installed = false;

/** Patch three's shader chunks once, before any material is compiled. */
export function installAtmosphere(): void {
  if (installed) return;
  installed = true;
  for (const name of ['basic', 'lambert', 'phong', 'standard', 'physical', 'toon', 'points', 'sprite'] as const) {
    const lib = (THREE.ShaderLib as unknown as Record<string, { uniforms: Record<string, THREE.IUniform> } | undefined>)[name];
    if (lib) {
      lib.uniforms.uAtmos = atmosphereUniform;
      lib.uniforms.uBend = bendUniform;
    }
  }
  const C = THREE.ShaderChunk as unknown as Record<string, string>;
  C.fog_pars_vertex = /* glsl */ `
#ifdef USE_FOG
  varying vec3 vAir;
  ${BEND_PARS_VERTEX}
#endif`;
  // the view matrix is rigid, so its transpose undoes the rotation: world position for every
  // material type (instanced, sprite, points) from the one variable they all have
  C.fog_vertex = /* glsl */ `
#ifdef USE_FOG
  vAir = (mvPosition.xyz - viewMatrix[3].xyz) * mat3(viewMatrix);
  ${BEND_VERTEX}
#endif`;
  C.fog_pars_fragment = /* glsl */ `
#ifdef USE_FOG
  varying vec3 vAir;
  ${AIR_GLSL}
  ${BEND_PARS_FRAGMENT}
  float airHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float airNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(airHash(i), airHash(i + vec2(1.0, 0.0)), f.x), mix(airHash(i + vec2(0.0, 1.0)), airHash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
#endif`;
  C.fog_fragment = '';
  C.opaque_fragment = /* glsl */ `
#ifdef USE_FOG
  {
    ${BEND_FRAGMENT}
    #ifdef ATMOS_REVEAL
    {
      // a road that appears as the head gets near: nothing beyond the front, a dither up to it
      float rv = (vAir.x + vAir.z) * 0.70710678 - uAtmos[7].w;
      if (rv > 0.0) {
        float rb = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 0.97 + 0.02;
        if (smoothstep(0.0, 2.5, rv) > rb) discard;
      }
    }
    #endif
    #ifndef ATMOS_KEEP
    // cutaway: tall things on the camera's side of the head dissolve in an ordered pattern
    float cutD = (vAir.x + vAir.z) * 0.70710678 - uAtmos[5].w;
    // only the middle of the picture: scenery at the sides hides nothing and stays whole
    float cutS = abs((vAir.x - vAir.z) * 0.70710678 - uAtmos[7].x);
    float cut = smoothstep(1.4, 2.6, vAir.y) * (1.0 - smoothstep(1.0, 6.0, cutD)) * (1.0 - smoothstep(6.5, 9.0, cutS));
    if (cut > 0.0) {
      float bayer = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 0.97 + 0.02;
      #ifdef ATMOS_ADD
        outgoingLight *= 1.0 - cut;
      #else
        if (cut > bayer) discard;
      #endif
    }
    #endif
    #ifdef STANDARD
      vec3 airUp = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
      vec3 airL = (viewMatrix * vec4(uAtmos[0].xyz, 0.0)).xyz;
      float upness = dot(normal, airUp);
      float fres = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
      fres = fres * fres * fres;
      float facing = 0.25 + 0.75 * clamp(dot(normal, airL) * 0.6 + 0.4, 0.0, 1.0);
      outgoingLight += uAtmos[3].rgb * uAtmos[3].w * fres * facing * (1.0 - 0.85 * clamp(upness, 0.0, 1.0));
      if (uAtmos[4].w > 0.0) {
        vec2 q = vAir.xz * uAtmos[5].x + uAtmos[5].yz;
        float n = airNoise(q) * 0.65 + airNoise(q * 2.3 + 7.1) * 0.35;
        outgoingLight *= 1.0 - uAtmos[4].w * (1.0 - smoothstep(0.3, 0.62, n));
      }
    #endif
    #if defined(STANDARD) && !defined(ATMOS_SELF)
    {
      vec3 toLamp = uAtmos[8].xyz - vAir;
      float d2 = dot(toLamp, toLamp);
      if (d2 < 49.0) {
        float fall = 1.0 - d2 / 49.0;
        vec3 ln = (viewMatrix * vec4(toLamp * inversesqrt(d2 + 1e-4), 0.0)).xyz;
        outgoingLight += diffuseColor.rgb * uAtmos[9].rgb * uAtmos[8].w * (0.25 + 0.75 * max(dot(normal, ln), 0.0)) * fall * fall / (0.7 + d2);
      }
    }
    #endif
    vec3 airD = vAir - cameraPosition;
    float airDist = length(airD);
    float f = smoothstep(uAtmos[1].w, uAtmos[2].w, airDist);
    float g = uAtmos[4].z * exp(-max(vAir.y - uAtmos[4].x, 0.0) * uAtmos[4].y) * smoothstep(uAtmos[1].w * 0.35, uAtmos[2].w * 0.7, airDist);
    f = 1.0 - (1.0 - f) * (1.0 - g);
    #ifdef ATMOS_ADD
      outgoingLight *= 1.0 - f; // light added on top of the picture fades out instead of adding haze
    #else
      vec3 air = airColor(airD / airDist);
      air = mix(air, uAtmos[6].rgb, uAtmos[6].w * (1.0 - smoothstep(0.25, 0.95, f)));
      outgoingLight = mix(outgoingLight, air, f);
    #endif
  }
#endif
${C.opaque_fragment}`;
}

/**
 * Sort a finished scene's materials for the air shader: additive ones must fade out with distance
 * rather than turn into bright haze, and ones that are only used low down skip the cutaway test.
 */
export function tagMaterials(root: THREE.Object3D): void {
  root.updateMatrixWorld(true);
  const tops = new Map<THREE.Material, number>();
  const box = new THREE.Box3();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const m = mesh.material;
    if (!m) return;
    let top = Infinity;
    if (mesh.isMesh && mesh.geometry.getAttribute('position')) {
      const inst = o as THREE.InstancedMesh;
      if (inst.isInstancedMesh) {
        inst.computeBoundingBox();
        if (inst.boundingBox) box.copy(inst.boundingBox);
      } else {
        mesh.geometry.computeBoundingBox();
        box.copy(mesh.geometry.boundingBox!);
      }
      top = box.applyMatrix4(mesh.matrixWorld).max.y;
    }
    for (const mat of Array.isArray(m) ? m : [m]) tops.set(mat, Math.max(tops.get(mat) ?? -Infinity, top));
  });
  for (const [mat, top] of tops) {
    const defs = { ...(mat.defines ?? {}) };
    if (mat.blending === THREE.AdditiveBlending) defs.ATMOS_ADD = '';
    if (top < 1.3) defs.ATMOS_KEEP = '';
    mat.defines = defs;
    mat.needsUpdate = true;
  }
}

/** Never cut this material away (path, head, ribbon, markers). */
export function keepWhole<T extends THREE.Material>(mat: T): T {
  mat.defines = { ...(mat.defines ?? {}), ATMOS_KEEP: '' };
  return mat;
}
