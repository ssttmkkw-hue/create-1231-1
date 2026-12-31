import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { AIR_GLSL, atmosphere, atmosphereUniform, installAtmosphere, resetAtmosphere, syncAtmosphere } from './atmosphere';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export type QualityLevel = 'low' | 'medium' | 'high';
export type BloomLevel = 'off' | 'low' | 'high';

export interface SkyColors {
  top: THREE.Color;
  horizon: THREE.Color;
  bottom: THREE.Color;
}

export class WebGLUnavailableError extends Error {}

export type BackdropStyle = 'none' | 'ridges' | 'hills' | 'clouds' | 'skyline' | 'canopy';
const BACKDROPS: BackdropStyle[] = ['none', 'ridges', 'hills', 'clouds', 'skyline', 'canopy'];

export interface Backdrop {
  style: BackdropStyle;
  /** Colours of the nearest and the furthest layer; layers between them blend. */
  near: THREE.ColorRepresentation;
  back: THREE.ColorRepresentation;
  /** Snow, cloud tops or lit windows, depending on the style. */
  cap?: THREE.ColorRepresentation;
  /** Height of the tallest layer above the horizon (tangent of the angle). */
  height?: number;
  /** Horizontal detail (1 = broad shapes). */
  freq?: number;
  stars?: number;
  clouds?: number;
  cloudColor?: THREE.ColorRepresentation;
  /** A sun or moon disc: degrees left (-) or right (+) of the journey, degrees up, radius in degrees. */
  disc?: { az: number; el: number; radius: number; color: THREE.ColorRepresentation };
}

/**
 * Sky, disc, stars, clouds and four layers of distant scenery, all as a function of direction.
 * The layers slide against each other as the camera moves sideways, which reads as real depth.
 */
const SKY_FRAGMENT = /* glsl */ `
  varying vec3 vDir;
  uniform vec3 uTop, uHorizon, uBottom, uSunDir, uSunColor, uFarNear, uFarBack, uFarCap, uCloudCol, uDiscCol;
  uniform float uSunSize, uFar, uFarH, uFarFreq, uStars, uClouds, uLit, uAurora, uTime;
  uniform vec2 uPar;
  uniform vec4 uDisc;
  ${AIR_GLSL}
  float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n1(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
  float n2(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float tri(float x) { return abs(fract(x) * 2.0 - 1.0); }
  float layerHeight(float x, float k) {
    if (uFar < 1.5) { // ridges: folded noise gives sharp crests
      float a = 1.0 - abs(n1(x * 2.2 + k * 17.0) * 2.0 - 1.0);
      return a * 0.62 + (1.0 - abs(n1(x * 5.7 + k * 5.0) * 2.0 - 1.0)) * 0.26 + n1(x * 17.0 + k) * 0.12;
    }
    if (uFar < 2.5) return n1(x * 1.9 + k * 13.0) * 0.72 + n1(x * 4.6 + k * 3.0) * 0.28; // hills
    if (uFar < 3.5) { // cloud banks: rows of domes
      float y = x * 3.2 + k * 0.37;
      float c = fract(y) * 2.0 - 1.0;
      float c2 = fract(y * 2.3 + 0.4) * 2.0 - 1.0;
      return n1(x * 1.4 + k * 9.0) * 0.45 + sqrt(max(0.0, 1.0 - c * c)) * 0.3 * (0.6 + 0.4 * h1(floor(y) + k)) + sqrt(max(0.0, 1.0 - c2 * c2)) * 0.15;
    }
    if (uFar < 4.5) { // skyline: blocks and the odd tower
      float y = x * 9.0 + k * 3.7;
      float b = h1(floor(y) + k * 31.0);
      float tower = step(0.86, b) * step(0.3, fract(y)) * step(fract(y), 0.7);
      return 0.22 + 0.4 * h1(floor(y * 0.5) + k * 7.0) * step(0.12, b) + tower * 0.5;
    }
    // canopy: round tree crowns
    float y = x * 7.0 + k * 2.1;
    float c = fract(y) * 2.0 - 1.0;
    return n1(x * 1.7 + k * 11.0) * 0.5 + sqrt(max(0.0, 1.0 - c * c)) * 0.3 * (0.5 + 0.5 * h1(floor(y) + k * 3.0)) + n1(x * 30.0) * 0.05;
  }
  void main() {
    vec3 dir = normalize(vDir);
    float h = dir.y;
    vec3 air = airColor(dir);
    vec3 haze = uHorizon + (air - uAtmos[1].rgb);
    vec3 c = h > 0.0 ? mix(haze, uTop, pow(h, 0.6)) : mix(haze, uBottom, smoothstep(0.02, 0.6, -h));
    float s = max(dot(dir, normalize(uSunDir)), 0.0);
    c += uSunColor * (pow(s, 90.0) * 0.6 + pow(s, 8.0) * 0.18) * uSunSize;
    float e = h / max(length(dir.xz), 1e-3);
    // angle from the direction of the journey (+x+z), so the seam is behind the camera
    float az = atan(dir.x - dir.z, dir.x + dir.z);
    if (uAurora > 0.0) {
      // below the horizon the same curtains return as a fainter reflection in the void
      float ae = e > 0.0 ? e : -e * 1.2;
      float dim = e > 0.0 ? 1.0 : 0.42 * (1.0 - smoothstep(0.2, 0.42, ae));
      // curtains hanging over the horizon: a wandering foot, rays rising from it, green into violet
      for (int i = 0; i < 3; i++) {
        float k = float(i);
        float foot = 0.012 + k * 0.03 + 0.018 * sin(az * (2.3 + k) + uTime * 0.05 + k * 2.0) + 0.008 * sin(az * 9.0 - uTime * 0.09 + k);
        float up = ae - foot;
        float rays = 0.45 + 0.55 * n2(vec2(az * (26.0 + k * 9.0) + 0.4 * sin(ae * 9.0), uTime * 0.12 + k * 5.0));
        float body = smoothstep(-0.012, 0.012, up) * exp(-max(up, 0.0) * (5.5 - k)) * rays;
        float gap = smoothstep(0.25, 0.7, n1(az * 1.7 + k * 4.0 + uTime * 0.02));
        vec3 col = mix(vec3(0.12, 0.95, 0.58), vec3(0.5, 0.24, 0.95), clamp(up * 4.5 + k * 0.2, 0.0, 1.0));
        c += col * body * gap * uAurora * dim * (0.75 - 0.15 * k);
      }
    }
    if (e < -0.13) { // well under the horizon there is only haze
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }
    if (uStars > 0.0 && h > -0.05) {
      vec2 sp = vec2(az * 60.0, e * 60.0);
      vec2 cell = floor(sp);
      float r = h2(cell);
      vec2 off = vec2(h2(cell + 3.1), h2(cell + 7.7)) * 0.6 + 0.2;
      float d = length(fract(sp) - off);
      float tw = 0.65 + 0.35 * sin(uTime * (1.0 + r * 2.0) + r * 40.0);
      c += vec3(1.0, 0.96, 0.88) * step(0.86, r) * smoothstep(0.11 * (r - 0.6) * 2.0, 0.0, d) * uStars * tw * 1.6;
    }
    if (uDisc.w > 0.0) {
      float ang = acos(clamp(dot(dir, uDisc.xyz), -1.0, 1.0));
      float disc = 1.0 - smoothstep(uDisc.w * 0.97, uDisc.w, ang);
      c += uDiscCol * exp(-max(ang - uDisc.w, 0.0) * 11.0) * 0.28;
      float mott = 0.9 + 0.1 * n2(dir.xy * 34.0 + 4.0);
      c = mix(c, uDiscCol * mott, disc);
    }
    if (uClouds > 0.0 && e > -0.02) {
      vec2 q = vec2(az * 3.0 + uPar.x * 0.2 + uTime * 0.004, e * 13.0);
      float n = n2(q) * 0.55 + n2(q * vec2(2.3, 1.6) + 3.0) * 0.3 + n2(q * vec2(5.1, 3.0)) * 0.15;
      float band = smoothstep(0.52, 0.78, n) * smoothstep(-0.02, 0.05, e) * (1.0 - smoothstep(0.25, 0.8, e));
      c = mix(c, uCloudCol + (air - uAtmos[1].rgb) * 0.6, band * uClouds);
    }
    if (uFar > 0.5 && e > -0.12) {
      float aa = max(fwidth(e), 0.0006);
      for (int i = 0; i < 4; i++) {
        float k = float(i) / 3.0; // 0 = furthest, 1 = nearest
        float x = (az + uPar.x * (0.25 + k * 0.75)) * uFarFreq * (1.0 + k * 0.5) + 20.0;
        float top = uFarH * layerHeight(x, float(i) + 1.0) * (1.0 - k * 0.5) - k * 0.012 - uPar.y * k;
        float m = smoothstep(top + aa, top - aa, e);
        if (m <= 0.0) continue;
        vec3 lc = mix(uFarBack, uFarNear, k);
        if (uFar < 1.5) {
          // snow keeps to the upper slopes, broken by rock; one side of each crest catches the light
          float slope = layerHeight(x + 0.012, float(i) + 1.0) - layerHeight(x - 0.012, float(i) + 1.0);
          float side = smoothstep(-0.05, 0.05, slope * -sign(uAtmos[0].x - uAtmos[0].z));
          lc = mix(lc, uFarCap, (0.25 + 0.6 * side) * smoothstep(0.08, 0.0, top - e - 0.03 * n1(x * 40.0)));
        } else if (uFar > 2.5 && uFar < 3.5) {
          lc = mix(lc, uFarCap, smoothstep(0.02, 0.0, top - e) * 0.55);
        } else if (uFar > 3.5 && uFar < 4.5) {
          vec2 wq = vec2(x * 130.0, e * 420.0);
          float lit = step(0.86, h2(floor(wq))) * step(0.25, fract(wq.x)) * step(0.3, fract(wq.y)) * step(e, top - 0.006);
          lc += uFarCap * lit * uLit * step(0.004, e);
        }
        // mist collects at the foot of every layer
        float mist = smoothstep(uFarH * (0.5 - 0.2 * k), -0.012, e);
        lc = mix(lc, haze, mist * 0.8 + 0.12 * (1.0 - k));
        lc = mix(lc, haze, smoothstep(0.004, -0.012, e)); // nothing shows below the horizon line
        c = mix(c, lc, m);
      }
    }
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** Renderer, lights, sky, post-processing and adaptive quality. */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly sun = new THREE.DirectionalLight(0xffffff, 2.2);
  readonly hemi = new THREE.HemisphereLight(0xffffff, 0x334455, 0.9);
  readonly sky: THREE.Mesh;
  readonly skyColors: SkyColors = { top: new THREE.Color(0x6fa8d8), horizon: new THREE.Color(0xf4d9b8), bottom: new THREE.Color(0x35506a) };
  readonly sunDir = new THREE.Vector3(-0.45, 0.8, -0.35).normalize();
  private envTarget: THREE.WebGLRenderTarget | null = null;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private renderPass: RenderPass | null = null;
  private camera: THREE.Camera | null = null;
  private width = 1;
  private height = 1;
  quality: QualityLevel = 'medium';
  bloom: BloomLevel = 'low';
  /** Dynamic resolution scale applied on top of the device pixel ratio cap. */
  private dprScale = 1;
  private autoQuality = true;
  private frameAvg = 16.7;
  private slowTime = 0;
  private fastTime = 0;
  private shadowsWanted = true;
  private bloomAllowed = true;
  readonly stats = { frameMs: 16.7, dpr: 1, calls: 0, triangles: 0, downgrades: 0 };

  constructor(readonly canvas: HTMLCanvasElement) {
    installAtmosphere();
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false });
    } catch (err) {
      throw new WebGLUnavailableError(String(err));
    }
    const gl = this.renderer.getContext();
    if (!gl || gl.isContextLost()) throw new WebGLUnavailableError('context lost');
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.info.autoReset = false;

    this.scene.fog = new THREE.Fog(0xf4d9b8, 40, 140);
    this.scene.add(this.hemi);
    this.sun.castShadow = true;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.sun, this.sun.target);

    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uAtmos: atmosphereUniform,
        uTop: { value: this.skyColors.top },
        uHorizon: { value: this.skyColors.horizon },
        uBottom: { value: this.skyColors.bottom },
        uSunDir: { value: this.sunDir },
        uSunColor: { value: new THREE.Color(0xfff2d0) },
        uSunSize: { value: 0.0 },
        // distant scenery drawn into the sky: see setBackdrop
        uFar: { value: 0 },
        uFarNear: { value: new THREE.Color() },
        uFarBack: { value: new THREE.Color() },
        uFarCap: { value: new THREE.Color() },
        uFarH: { value: 0.12 },
        uFarFreq: { value: 1 },
        uPar: { value: new THREE.Vector2() },
        uStars: { value: 0 },
        uClouds: { value: 0 },
        uCloudCol: { value: new THREE.Color(0xffffff) },
        uDisc: { value: new THREE.Vector4(0, 0, 1, 0) },
        uDiscCol: { value: new THREE.Color(0xffffff) },
        uLit: { value: 0 },
        uAurora: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }',
      fragmentShader: SKY_FRAGMENT,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), skyMat);
    this.sky.scale.setScalar(300);
    this.sky.frustumCulled = false;
    // drawn after the solid scene: the depth test then skips every pixel the scene already covers
    this.sky.renderOrder = 1000;
    this.scene.add(this.sky);
  }

  get skyUniforms(): Record<string, THREE.IUniform> {
    return (this.sky.material as THREE.ShaderMaterial).uniforms;
  }

  /** Distant scenery for the current world. Call once per build; colours may be changed per frame. */
  setBackdrop(b: Backdrop): void {
    const u = this.skyUniforms;
    u.uFar.value = BACKDROPS.indexOf(b.style);
    (u.uFarNear.value as THREE.Color).set(b.near);
    (u.uFarBack.value as THREE.Color).set(b.back);
    (u.uFarCap.value as THREE.Color).set(b.cap ?? 0xffffff);
    u.uFarH.value = b.height ?? 0.12;
    u.uFarFreq.value = b.freq ?? 1;
    u.uStars.value = b.stars ?? 0;
    u.uClouds.value = b.clouds ?? 0;
    (u.uCloudCol.value as THREE.Color).set(b.cloudColor ?? 0xffffff);
    u.uLit.value = 0;
    u.uAurora.value = 0;
    const disc = u.uDisc.value as THREE.Vector4;
    if (b.disc) {
      const az = THREE.MathUtils.degToRad(b.disc.az);
      const el = THREE.MathUtils.degToRad(b.disc.el);
      const f = Math.cos(el) * Math.cos(az) * Math.SQRT1_2;
      const r = Math.cos(el) * Math.sin(az) * Math.SQRT1_2;
      disc.set(f + r, Math.sin(el), f - r, THREE.MathUtils.degToRad(b.disc.radius));
      (u.uDiscCol.value as THREE.Color).set(b.disc.color).multiplyScalar(1.25); // always brighter than the sky behind it
    } else disc.w = 0;
  }

  /** Neutral light, air and sky before a world is built. */
  resetLook(): void {
    resetAtmosphere();
    this.setBackdrop({ style: 'none', near: 0, back: 0 });
    this.skyUniforms.uSunSize.value = 0;
    this.scene.environmentIntensity = 0.55;
  }

  /** Aim the light from an angle around the journey: 0 = straight ahead (back light), + = right. */
  setSunAngles(azDeg: number, elDeg: number): void {
    const az = THREE.MathUtils.degToRad(azDeg);
    const el = THREE.MathUtils.degToRad(elDeg);
    const f = Math.cos(el) * Math.cos(az) * Math.SQRT1_2;
    const r = Math.cos(el) * Math.sin(az) * Math.SQRT1_2;
    this.sunDir.set(f + r, Math.sin(el), f - r).normalize();
    atmosphere.dir.copy(this.sunDir);
  }

  setCamera(camera: THREE.Camera): void {
    this.camera = camera;
    if (this.renderPass) this.renderPass.camera = camera;
  }

  /** A soft image-based light from the current sky colours (for glass, metal and water). */
  bakeEnvironment(): void {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    const m = (this.sky.material as THREE.ShaderMaterial).clone();
    m.uniforms.uTop = { value: this.skyColors.top.clone() };
    m.uniforms.uHorizon = { value: this.skyColors.horizon.clone() };
    m.uniforms.uBottom = { value: this.skyColors.bottom.clone() };
    m.uniforms.uSunDir = { value: this.sunDir.clone() };
    m.uniforms.uSunColor = { value: new THREE.Color(0xfff2d0) };
    m.uniforms.uSunSize = { value: 1.0 };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), m);
    envScene.add(dome);
    // The environment lives in a render target: disposing only its texture would leak it.
    const old = this.envTarget;
    this.envTarget = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = this.envTarget.texture;
    this.scene.environmentIntensity = 0.55;
    old?.dispose();
    m.dispose();
    dome.geometry.dispose();
    pmrem.dispose();
  }

  configure(quality: QualityLevel | 'auto', bloom: BloomLevel): void {
    this.autoQuality = quality === 'auto';
    if (quality === 'auto') {
      const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
      const cores = navigator.hardwareConcurrency || 4;
      this.quality = mobile ? (cores >= 6 ? 'medium' : 'low') : 'high';
    } else {
      this.quality = quality;
    }
    this.bloom = bloom;
    this.dprScale = 1;
    this.shadowsWanted = this.quality !== 'low';
    this.bloomAllowed = this.quality !== 'low';
    this.applyQuality();
  }

  private maxDpr(): number {
    return this.quality === 'high' ? 2 : this.quality === 'medium' ? 1.5 : 1;
  }

  private applyQuality(): void {
    const dpr = Math.max(0.5, Math.min(window.devicePixelRatio || 1, this.maxDpr()) * this.dprScale);
    this.stats.dpr = dpr;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, false);
    const shadows = this.shadowsWanted;
    this.sun.castShadow = shadows;
    if (this.renderer.shadowMap.enabled !== shadows) {
      this.renderer.shadowMap.enabled = shadows;
      this.scene.traverse((o) => {
        const mat = (o as THREE.Mesh).material;
        for (const m of Array.isArray(mat) ? mat : mat ? [mat] : []) m.needsUpdate = true;
      });
    }
    const size = this.quality === 'high' ? 2048 : 1024;
    if (this.sun.shadow.mapSize.x !== size) {
      this.sun.shadow.mapSize.set(size, size);
      this.sun.shadow.map?.dispose();
      this.sun.shadow.map = null;
    }
    const wantBloom = this.bloom !== 'off' && this.bloomAllowed;
    if (wantBloom && !this.composer) this.createComposer();
    if (!wantBloom && this.composer) {
      this.composer.dispose();
      this.composer = null;
      this.bloomPass = null;
      this.renderPass = null;
    }
    if (this.composer && this.bloomPass) {
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(this.width, this.height);
      this.bloomPass.strength = this.bloom === 'high' ? 0.42 : 0.22;
      this.bloomPass.radius = 0.55;
      this.bloomPass.threshold = 0.92;
    }
  }

  private createComposer(): void {
    const target = new THREE.WebGLRenderTarget(this.width, this.height, {
      type: THREE.HalfFloatType,
      samples: this.quality === 'high' ? 4 : 2,
    });
    this.composer = new EffectComposer(this.renderer, target);
    this.renderPass = new RenderPass(this.scene, this.camera ?? new THREE.PerspectiveCamera());
    this.composer.addPass(this.renderPass);
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(this.width / 2, this.height / 2), 0.25, 0.55, 0.92);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  resize(width: number, height: number): void {
    this.width = Math.max(1, Math.floor(width));
    this.height = Math.max(1, Math.floor(height));
    this.applyQuality();
  }

  /** Keep the shadow frustum centred on the action, snapped to texels so shadows do not swim. */
  aimSun(focus: THREE.Vector3, radius = 34): void {
    const cam = this.sun.shadow.camera;
    if (cam.right !== radius) {
      cam.left = -radius;
      cam.right = radius;
      cam.top = radius;
      cam.bottom = -radius;
      cam.near = 1;
      cam.far = 160;
      cam.updateProjectionMatrix();
    }
    const texel = (radius * 2) / this.sun.shadow.mapSize.x;
    const fx = Math.round(focus.x / texel) * texel;
    const fz = Math.round(focus.z / texel) * texel;
    this.sun.target.position.set(fx, 0, fz);
    this.sun.position.set(fx, 0, fz).addScaledVector(this.sunDir, 80);
    this.sun.target.updateMatrixWorld();
  }

  /** Feed real frame times; in auto mode step resolution/effects down (or back up) gradually. */
  adapt(frameMs: number, active: boolean): void {
    this.frameAvg += (frameMs - this.frameAvg) * 0.05;
    this.stats.frameMs = this.frameAvg;
    if (!this.autoQuality || !active) return;
    if (this.frameAvg > 21) {
      this.slowTime += frameMs;
      this.fastTime = 0;
    } else if (this.frameAvg < 13) {
      this.fastTime += frameMs;
      this.slowTime = 0;
    } else {
      this.slowTime = Math.max(0, this.slowTime - frameMs);
      this.fastTime = 0;
    }
    // Very slow frames get relief quickly; mild slowness waits for a steady trend.
    if (this.slowTime > (this.frameAvg > 45 ? 500 : 1500)) {
      this.slowTime = 0;
      this.relieve();
    } else if (this.fastTime > 6000 && this.dprScale < 1) {
      this.fastTime = 0;
      this.dprScale = Math.min(1, this.dprScale / 0.9);
      this.applyQuality();
    }
  }

  /** Step one notch down the quality ladder (resolution, then bloom, then shadows). */
  relieve(): void {
    if (!this.autoQuality) return;
    this.stats.downgrades++;
    if (this.dprScale > 0.72) this.dprScale *= 0.85;
    else if (this.bloomAllowed && this.bloom !== 'off') this.bloomAllowed = false;
    else if (this.shadowsWanted) this.shadowsWanted = false;
    else if (this.dprScale > 0.55) this.dprScale *= 0.85;
    this.applyQuality();
  }

  render(): void {
    if (!this.camera) return;
    const cam = (this.camera as THREE.PerspectiveCamera).position;
    this.sky.position.copy(cam);
    const fog = this.scene.fog as THREE.Fog;
    fog.color.copy(this.skyColors.horizon);
    atmosphere.haze.copy(this.skyColors.horizon);
    atmosphere.near = fog.near;
    atmosphere.far = fog.far;
    // haze is complete at its far distance, so anything beyond it need not be drawn at all
    const cam3 = this.camera as THREE.PerspectiveCamera;
    const far = Math.ceil(fog.far / 4) * 4 + 4;
    if (cam3.far !== far) {
      cam3.far = far;
      cam3.updateProjectionMatrix();
    }
    if (this.quality === 'low') atmosphere.patches = 0;
    syncAtmosphere();
    // the far layers answer the camera's sideways position and height
    (this.skyUniforms.uPar.value as THREE.Vector2).set((cam.x - cam.z) * 0.0035, (cam.y - 14) * 0.0012);
    this.renderer.info.reset();
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    this.stats.calls = this.renderer.info.render.calls;
    this.stats.triangles = this.renderer.info.render.triangles;
  }

  dispose(): void {
    this.composer?.dispose();
    this.envTarget?.dispose();
    this.renderer.dispose();
  }
}
