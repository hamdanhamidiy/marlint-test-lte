import {
  DoubleSide,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import gsap from 'gsap';
import { FLAG_H, FLAG_W, layoutHoist } from '@/lib/signals';
import { createFlagTexture, HEADING } from './flagTexture';

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uWind;
  uniform float uDrag;
  uniform vec2 uSize;
  uniform vec3 uPush;
  varying vec2 vUv;
  varying vec3 vN;
  varying float vFold;

  const float TAU = 6.2831853;

  float ripple(vec2 q) {
    float env = q.x * (0.3 + 0.7 * q.x);
    float a = sin(TAU * (q.x * 1.05 - uTime * 0.56) + q.y * 1.4 + uPhase);
    float b = sin(TAU * (q.x * 2.15 - uTime * 0.94) - q.y * 2.3 + uPhase * 1.7) * 0.3;
    float c = sin(TAU * (q.x * 0.5 - uTime * 0.23) + q.y * 3.1 + uPhase * 0.6) * 0.42;
    return env * (a + b + c);
  }

  vec3 cloth(vec2 q) {
    float r = ripple(q);
    float slack = max(0.0, 1.0 - uWind);
    vec3 p;
    // Kain tidak melar: makin berombak, makin pendek jangkauannya.
    p.x = uSize.x * (q.x - (0.055 + 0.1 * slack) * q.x * q.x);
    p.y = -uSize.y * (q.y + (0.07 + 0.42 * slack + uDrag) * q.x * q.x + 0.018 * r);
    p.z = uSize.x * 0.112 * (0.55 + 0.45 * uWind) * r;
    vec2 d = (vec2(q.x * uSize.x, q.y * uSize.y) - uPush.xy) / (uSize.x * 0.34);
    p.z -= uPush.z * uSize.x * 0.2 * exp(-dot(d, d)) * smoothstep(0.0, 0.35, q.x);
    return p;
  }

  void main() {
    vUv = uv;
    vec2 q = vec2(uv.x, 1.0 - uv.y);
    float e = 0.02;
    vec3 p = cloth(q);
    vec3 px = cloth(q + vec2(e, 0.0)) - cloth(q - vec2(e, 0.0));
    vec3 py = cloth(q - vec2(0.0, e)) - cloth(q + vec2(0.0, e));
    vN = normalize(cross(px, py));
    vFold = p.z / (uSize.x * 0.12);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uAlpha;
  varying vec2 vUv;
  varying vec3 vN;
  varying float vFold;

  const vec3 SUN = vec3(-0.6, 0.5, 0.62);

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    float edge = clamp((tex.a - 0.5) / max(fwidth(tex.a), 0.0001) + 0.5, 0.0, 1.0);
    if (edge < 0.02) discard;
    vec3 base = tex.rgb / max(tex.a, 0.001);

    vec3 n = normalize(vN);
    if (!gl_FrontFacing) n = -n;
    // Lipatan sedikit dilebihkan supaya terbaca pada ukuran kecil.
    n = normalize(vec3(n.xy * 1.35, n.z));
    vec3 l = normalize(SUN);
    float d = dot(n, l);

    // Terang di punggung lipatan, teduh di lembahnya.
    float lit = smoothstep(0.08, 0.98, d * 0.5 + 0.5);
    float shade = mix(0.36, 1.12, lit);
    shade *= 1.0 - 0.16 * smoothstep(0.15, -0.9, vFold);
    vec3 col = base * shade;

    // Matahari menembus kain di sisi yang membelakangi cahaya.
    float through = smoothstep(0.55, -0.35, d);
    col += base * through * vec3(0.3, 0.26, 0.18);

    // Kilap tipis nilon.
    float spec = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 26.0);
    col += vec3(1.0, 0.97, 0.9) * spec * 0.09;

    // Anyaman halus, memudar saat bendera mengecil di layar.
    vec2 w = vUv * uSize * 1.7;
    float fade = 1.0 - smoothstep(0.6, 1.6, max(fwidth(w.x), fwidth(w.y)));
    col *= 1.0 + 0.035 * fade * sin(w.x * 3.1416) * sin(w.y * 3.1416);

    gl_FragColor = vec4(col, edge * uAlpha);
    #include <colorspace_fragment>
  }
`;

interface Flag {
  code: string;
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  state: { x: number; y: number; w: number; h: number; alpha: number };
  lastY: number;
  drag: number;
  energy: number;
  push: Vector3;
}

export interface HoistOptions {
  cols: number;
  text: string;
  labelSpace?: number;
  /** Kepadatan jala kain. Bendera besar butuh lebih banyak titik. */
  detail?: number;
  onReady?: () => void;
}

export interface HoistScene {
  setText: (text: string) => void;
  setCols: (cols: number) => void;
  resize: () => void;
  pointer: (x: number, y: number, speed: number) => void;
  setActive: (active: boolean) => void;
  /** Menggambar satu bingkai pada detik tertentu, dipakai saat pengujian. */
  renderAt: (seconds: number) => void;
  dispose: () => void;
}

const FOV = 24;

/** Kanvas dilebihkan di semua sisi supaya kain yang berkibar tidak terpotong. */
export const BLEED = 40;

/** Bendera isyarat dari kain, dikibarkan di atas tali vertikal. 1 satuan = 1 piksel CSS. */
export function createHoistScene(canvas: HTMLCanvasElement, options: HoistOptions): HoistScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 10, 12000);
  const detail = options.detail ?? 1;
  const geometry = new PlaneGeometry(1, 1, Math.round(34 * detail), Math.round(16 * detail));
  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const textures = new Map<string, Texture>();

  let flags: Flag[] = [];
  let retiring: Flag[] = [];
  let cols = options.cols;
  let text = '';
  let width = 1;
  let height = 1;
  let active = false;
  let disposed = false;
  let ready = false;
  let time = 0;

  const slotsFor = (count: number) =>
    layoutHoist(count, width, height, cols, options.labelSpace ?? 34);

  const textureFor = (code: string) => {
    let texture = textures.get(code);
    if (!texture) {
      texture = createFlagTexture(code, anisotropy);
      textures.set(code, texture);
    }
    return texture;
  };

  const makeFlag = (code: string, index: number): Flag => {
    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      side: DoubleSide,
      depthWrite: true,
      uniforms: {
        uMap: { value: textureFor(code) },
        uTime: { value: 0 },
        uPhase: { value: index * 1.37 + (code.charCodeAt(0) % 7) * 0.61 },
        uWind: { value: 0.95 },
        uDrag: { value: 0 },
        uSize: { value: new Vector2(1, 1) },
        uPush: { value: new Vector3(0, 0, 0) },
        uAlpha: { value: 1 },
      },
    });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return {
      code,
      mesh,
      state: { x: 0, y: 0, w: 1, h: 1, alpha: 1 },
      lastY: 0,
      drag: 0,
      energy: 0,
      push: new Vector3(),
    };
  };

  const removeFlag = (flag: Flag) => {
    gsap.killTweensOf(flag.state);
    scene.remove(flag.mesh);
    flag.mesh.material.dispose();
  };

  const retire = (flag: Flag) => {
    retiring.push(flag);
    gsap.killTweensOf(flag.state);
    gsap.to(flag.state, {
      y: flag.state.y + height * 0.5,
      alpha: 0,
      duration: 0.34,
      ease: 'power2.in',
      onComplete: () => {
        retiring = retiring.filter((item) => item !== flag);
        removeFlag(flag);
      },
    });
  };

  const setText = (next: string) => {
    if (disposed) return;
    const previous = flags;
    const first = text === '' && previous.length === 0;
    text = next;
    const slots = slotsFor(next.length);
    flags = next.split('').map((code, i) => {
      const slot = slots[i];
      const existing = previous[i];
      if (existing && existing.code === code) {
        gsap.to(existing.state, { ...pick(slot), duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
        return existing;
      }
      if (existing) retire(existing);
      const flag = makeFlag(code, i);
      Object.assign(flag.state, pick(slot), { y: height + BLEED + slot.h * 0.4 });
      flag.lastY = flag.state.y;
      // Dikerek dari bawah ke atas, seperti di kapal.
      gsap.to(flag.state, {
        y: slot.y,
        duration: first ? 1.25 : 0.85,
        delay: first ? 0.08 + i * 0.075 : existing ? 0.08 : 0,
        ease: 'back.out(1.15)',
      });
      return flag;
    });
    previous.slice(next.length).forEach(retire);
  };

  const place = (snap: boolean) => {
    const slots = slotsFor(flags.length);
    flags.forEach((flag, i) => {
      const slot = pick(slots[i]);
      if (snap) {
        gsap.killTweensOf(flag.state);
        Object.assign(flag.state, slot);
        flag.lastY = slot.y;
      } else {
        gsap.to(flag.state, { ...slot, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      }
    });
  };

  const resize = () => {
    if (disposed) return;
    const viewWidth = Math.max(BLEED * 2 + 1, canvas.clientWidth);
    const viewHeight = Math.max(BLEED * 2 + 1, canvas.clientHeight);
    const nextWidth = viewWidth - BLEED * 2;
    const nextHeight = viewHeight - BLEED * 2;
    const changed = nextWidth !== width || nextHeight !== height;
    width = nextWidth;
    height = nextHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(viewWidth, viewHeight, false);
    camera.aspect = viewWidth / viewHeight;
    camera.position.set(width / 2, -height / 2, viewHeight / 2 / Math.tan((FOV * Math.PI) / 360));
    camera.updateProjectionMatrix();
    if (changed) place(true);
  };

  const draw = (dt: number) => {
    const wind = 0.92 + 0.16 * Math.sin(time * 0.41) + 0.07 * Math.sin(time * 1.27);
    for (const flag of [...flags, ...retiring]) {
      const { state, mesh } = flag;
      const u = mesh.material.uniforms;
      const vy = dt > 0 ? (state.y - flag.lastY) / Math.max(dt, 0.008) : 0;
      flag.lastY = state.y;
      const targetDrag = Math.max(-0.22, Math.min(0.42, -vy / 2600));
      flag.drag += (targetDrag - flag.drag) * Math.min(1, dt * 9);
      flag.energy *= Math.exp(-dt * 1.6);
      flag.push.z *= Math.exp(-dt * 4.2);

      const heading = state.w * (HEADING / FLAG_W);
      mesh.position.set(state.x - heading / 2, -state.y, 0);
      u.uSize.value.set(state.w + heading, state.h);
      u.uTime.value = time * (state.w > 320 ? 0.72 : 1);
      u.uWind.value = Math.min(1.7, wind + flag.energy);
      u.uDrag.value = flag.drag;
      u.uPush.value.copy(flag.push);
      u.uAlpha.value = state.alpha;
    }
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      options.onReady?.();
    }
  };

  const tick = (_time: number, deltaMs: number) => {
    const dt = Math.min(0.05, deltaMs / 1000);
    time += dt;
    draw(dt);
  };

  const setActive = (next: boolean) => {
    if (next === active || disposed) return;
    active = next;
    if (active) gsap.ticker.add(tick);
    else gsap.ticker.remove(tick);
  };

  const pointer = (x: number, y: number, speed: number) => {
    for (const flag of flags) {
      const { state } = flag;
      const cx = state.x + state.w / 2;
      const cy = state.y + state.h / 2;
      const reach = Math.max(state.w, state.h) * 0.95;
      const dist = Math.hypot(x - cx, y - cy);
      if (dist > reach) continue;
      const near = 1 - dist / reach;
      flag.energy = Math.min(0.85, flag.energy + near * speed * 0.35);
      flag.push.set(x - state.x, y - state.y, Math.min(1, flag.push.z + near * speed * 0.8));
    }
  };

  resize();
  setText(options.text);

  return {
    setText,
    setCols: (next) => {
      if (next === cols) return;
      cols = next;
      place(true);
    },
    resize,
    pointer,
    setActive,
    renderAt: (seconds) => {
      time = seconds;
      place(true);
      draw(0);
    },
    dispose: () => {
      setActive(false);
      disposed = true;
      [...flags, ...retiring].forEach(removeFlag);
      flags = [];
      retiring = [];
      textures.forEach((texture) => texture.dispose());
      textures.clear();
      geometry.dispose();
      renderer.dispose();
    },
  };
}

function pick(slot: { x: number; y: number; w: number; h: number }) {
  return { x: slot.x, y: slot.y, w: slot.w, h: slot.h };
}

export const FLAG_RATIO = FLAG_W / FLAG_H;
