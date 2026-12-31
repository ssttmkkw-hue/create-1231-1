import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export type QualityLevel = 'low' | 'medium' | 'high';
export type BloomLevel = 'off' | 'low' | 'high';

export interface SkyColors {
  top: THREE.Color;
  horizon: THREE.Color;
  bottom: THREE.Color;
}

export class WebGLUnavailableError extends Error {}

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
        uTop: { value: this.skyColors.top },
        uHorizon: { value: this.skyColors.horizon },
        uBottom: { value: this.skyColors.bottom },
        uSunDir: { value: this.sunDir },
        uSunColor: { value: new THREE.Color(0xfff2d0) },
        uSunSize: { value: 0.0 },
      },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }',
      fragmentShader: `varying vec3 vDir; uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uBottom; uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uSunSize;
        void main(){
          float h = normalize(vDir).y;
          vec3 c = h > 0.0 ? mix(uHorizon, uTop, pow(h, 0.55)) : mix(uHorizon, uBottom, pow(-h, 0.45));
          float s = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
          c += uSunColor * (pow(s, 90.0) * 0.6 + pow(s, 8.0) * 0.18) * uSunSize;
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), skyMat);
    this.sky.scale.setScalar(300);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);
  }

  get skyUniforms(): Record<string, THREE.IUniform> {
    return (this.sky.material as THREE.ShaderMaterial).uniforms;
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
    this.sky.position.copy((this.camera as THREE.PerspectiveCamera).position);
    (this.scene.fog as THREE.Fog).color.copy(this.skyColors.horizon);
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
