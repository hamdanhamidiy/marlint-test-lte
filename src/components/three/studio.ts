import * as THREE from 'three';

/**
 * Studio bersama untuk semua adegan 3D portal: satu perender, cahaya dari
 * kotak-kotak lampu lunak, dan putaran yang hanya berjalan saat terlihat.
 */
export interface Studio {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  /** Gerak dikurangi: adegan digambar sekali saja setiap ada perubahan. */
  calm: boolean;
  /** Siapkan shader di latar belakang, supaya gambar pertama tidak menahan halaman. */
  ready: () => Promise<unknown>;
  /**
   * Mulai menggambar. `update` menerima jeda dan waktu dalam detik. Kalau ia
   * mengembalikan `false`, adegan sudah diam dan putarannya tidur sampai `poke`.
   */
  run: (update: (dt: number, time: number) => boolean | void) => void;
  /** Minta satu gambar lagi walau adegan sedang diam. */
  poke: () => void;
  onResize: (listener: (width: number, height: number) => void) => void;
  dispose: () => void;
}

/** Ruang gelap berisi kotak lampu putih kebiruan; logam dan lapisan bening memantulkannya. */
function softboxes(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#c2d0e6');
  const panel = (color: string, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel('#ffffff', 5.2, 7, 4, -5, 6, 4);
  panel('#ffffff', 3, 3, 9, 8, 2, 3);
  panel('#dbe9ff', 2.6, 9, 3, 0, 5, -7);
  panel('#ffffff', 1.5, 12, 12, 0, 9, 0);
  panel('#24416f', 0.6, 16, 16, 0, -6, 0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(room, 0.035).texture;
  pmrem.dispose();
  room.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.geometry.dispose();
      (node.material as THREE.Material).dispose();
    }
  });
  return map;
}

/** Kerapatan piksel, dari yang paling tajam. Turun setingkat kalau perangkat kewalahan. */
const DENSITY = [1.75, 1.25, 1];

export function createStudio(canvas: HTMLCanvasElement, fov = 24): Studio {
  // Tanpa kartu grafis, 3D akan menyendat seluruh halaman. Lebih baik gagal dan memakai versi datar.
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.environment = softboxes(renderer);
  scene.environmentIntensity = 0.94;
  const key = new THREE.DirectionalLight('#ffffff', 1.5);
  key.position.set(-3, 5, 6);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const listeners: Array<(width: number, height: number) => void> = [];

  let update: ((dt: number, time: number) => boolean | void) | null = null;
  let frame = 0;
  let last = 0;
  let visible = false;
  let once = false;
  let tier = 0;
  let frames = 0;
  let spent = 0;

  /** Rata-rata tiap 45 gambar: di atas 30 ms berarti terlalu berat untuk perangkat ini. */
  const watch = (gap: number) => {
    frames += 1;
    spent += gap;
    if (frames < 45) return;
    if (spent / frames > 30 && tier < DENSITY.length - 1) {
      tier += 1;
      fit();
    }
    frames = 0;
    spent = 0;
  };

  const loop = (now: number) => {
    frame = 0;
    if (!update) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    if (last && now - last < 250) watch(now - last);
    last = now;
    const moving = update(calm ? 0 : dt, now / 1000) !== false;
    renderer.render(scene, camera);
    once = false;
    if (visible && !calm && moving) frame = requestAnimationFrame(loop);
  };
  const wake = () => {
    if (!frame && update && (visible || once)) {
      last = 0;
      frame = requestAnimationFrame(loop);
    }
  };

  const fit = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, DENSITY[tier]));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    listeners.forEach((listener) => listener(width, height));
    camera.updateProjectionMatrix();
    once = true;
    wake();
  };
  const size = new ResizeObserver(fit);
  size.observe(canvas);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  view.observe(canvas);

  return {
    scene,
    camera,
    renderer,
    calm,
    ready: () => renderer.compileAsync(scene, camera).catch(() => undefined),
    run: (next) => {
      update = next;
      fit();
    },
    poke: () => {
      once = true;
      wake();
    },
    onResize: (listener) => {
      listeners.push(listener);
    },
    dispose: () => {
      update = null;
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      scene.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        node.geometry.dispose();
        (Array.isArray(node.material) ? node.material : [node.material]).forEach((material: THREE.Material) => {
          Object.values(material).forEach((value) => value instanceof THREE.Texture && value.dispose());
          material.dispose();
        });
      });
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}

/** Beri giliran ke halaman di antara langkah penyiapan yang berat. */
export const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** Bayangan lunak: bidang bergradasi, bukan peta bayangan, jadi hampir tanpa biaya. */
export function softShadow(width: number, height: number, strength: number, round = 0.5) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const image = ctx.createImageData(128, 128);
    for (let y = 0; y < 128; y += 1) {
      for (let x = 0; x < 128; x += 1) {
        const u = Math.abs(x / 63.5 - 1);
        const v = Math.abs(y / 63.5 - 1);
        const p = 2 / round;
        const d = Math.min(1, (u ** p + v ** p) ** (1 / p));
        const fall = 1 - d;
        const i = (y * 128 + x) * 4;
        image.data[i] = 11;
        image.data[i + 1] = 31;
        image.data[i + 2] = 63;
        image.data[i + 3] = 255 * strength * fall * fall * (3 - 2 * fall);
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })
  );
}

export function roundedRect(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x + width, y + height - radius);
  shape.absarc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(x + radius, y + height);
  shape.absarc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** Kartu plastik tebal dengan gambar di depan dan belakang, dilapisi bening mengilap. */
export function plasticCard(width: number, height: number, radius: number, front: THREE.Texture, back: THREE.Texture) {
  const depth = 0.045;
  const group = new THREE.Group();
  const shape = roundedRect(width, height, radius);
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: depth - 0.016, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelOffset: -0.008, bevelSegments: 3, curveSegments: 16 }),
    new THREE.MeshPhysicalMaterial({ color: '#eef4fd', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.18 })
  );
  body.position.z = -depth / 2 + 0.008;
  group.add(body);
  const face = (map: THREE.Texture, turn: boolean) => {
    const geometry = new THREE.ShapeGeometry(roundedRect(width - 0.012, height - 0.012, radius - 0.004), 16);
    const position = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    for (let i = 0; i < position.count; i += 1) uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshPhysicalMaterial({ map, roughness: 0.52, clearcoat: 1, clearcoatRoughness: 0.09, envMapIntensity: 0.8 })
    );
    mesh.position.z = depth / 2 + 0.0012;
    if (turn) {
      mesh.rotation.y = Math.PI;
      mesh.position.z *= -1;
    }
    group.add(mesh);
    return mesh;
  };
  face(front, false);
  face(back, true);
  return group;
}

/** Kanvas gambar yang menjadi tekstur kartu. */
export function drawing(width: number, height: number, renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return { ctx, texture };
}

export const loadImage = (src: string, cors = false) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    if (cors) image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });

/** Nama keluarga huruf situs, supaya teks di kartu 3D sama dengan teks di halaman. */
export const siteFont = () => getComputedStyle(document.body).fontFamily || 'sans-serif';

/** Menulis teks yang mengecil sendiri kalau terlalu panjang. */
export function fitText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, weight: number, family: string) {
  let px = size;
  do {
    ctx.font = `${weight} ${px}px ${family}`;
    px -= 2;
  } while (ctx.measureText(text).width > max && px > 18);
  ctx.fillText(text, x, y);
}
