import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { breathe, createStudio, softShadow } from './studio';

/** Model GLB di `public/3d`. Sumbernya `scripts/3d`, diekspor dengan `export_glb.py`. */
export type ModelKey =
  | 'kapal'
  | 'bell'
  | 'towels'
  | 'toque'
  | 'cloche'
  | 'cocktail'
  | 'suitcase'
  | 'lifering'
  | 'speech'
  | 'soap'
  | 'medal'
  | 'headphones';

interface Pose {
  /** Sudut awal dalam derajat. */
  yaw: number;
  /** Kemiringan kamera dalam derajat; positif berarti dilihat dari atas. */
  pitch: number;
  /** Perbesaran terhadap ukuran baku. */
  zoom: number;
  /** Ayunan diam-diam di sekitar sudut awal, dalam derajat. 0 = berputar penuh. */
  sway: number;
  /** Benda berdiri di lantai, atau melayang. */
  floor: boolean;
}

const POSES: Record<ModelKey, Pose> = {
  kapal: { yaw: -34, pitch: 11, zoom: 1.12, sway: 0, floor: true },
  bell: { yaw: 20, pitch: 17, zoom: 1.06, sway: 26, floor: true },
  towels: { yaw: 28, pitch: 18, zoom: 1.02, sway: 0, floor: true },
  toque: { yaw: 18, pitch: 12, zoom: 1.0, sway: 0, floor: true },
  cloche: { yaw: 20, pitch: 16, zoom: 1.14, sway: 0, floor: true },
  cocktail: { yaw: 8, pitch: 12, zoom: 1.02, sway: 30, floor: true },
  suitcase: { yaw: 28, pitch: 13, zoom: 0.96, sway: 0, floor: true },
  lifering: { yaw: 26, pitch: 6, zoom: 1.0, sway: 0, floor: false },
  speech: { yaw: 14, pitch: 6, zoom: 1.02, sway: 22, floor: false },
  soap: { yaw: 14, pitch: 13, zoom: 1.0, sway: 34, floor: true },
  medal: { yaw: 18, pitch: 4, zoom: 1.0, sway: 24, floor: false },
  headphones: { yaw: 26, pitch: 10, zoom: 1.02, sway: 0, floor: false },
};

export interface ModelScene {
  dispose: () => void;
}

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

/** Satu benda di panggung: berputar pelan, bisa diputar dengan jari atau tetikus. */
export async function createModel(canvas: HTMLCanvasElement, key: ModelKey, onReady: () => void): Promise<ModelScene> {
  const pose = POSES[key];
  canvas.style.opacity = '0';
  const studio = createStudio(canvas, 24);
  const { scene, camera, calm } = studio;

  const pivot = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.add(pivot);
  scene.add(tilt);

  const { scene: model } = await loader.loadAsync(`/3d/${key}.glb`);
  model.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const material = node.material as THREE.MeshStandardMaterial;
    if (material.map) {
      // Pita cat di lambung kapal harus tajam.
      material.map.magFilter = THREE.NearestFilter;
      material.map.minFilter = THREE.NearestFilter;
      material.map.generateMipmaps = false;
      material.map.needsUpdate = true;
    }
    if (material instanceof THREE.MeshPhysicalMaterial && material.transmission > 0) {
      // Kaca sungguhan mahal dan butuh latar; lapisan bening tipis sudah cukup meyakinkan.
      material.transmission = 0;
      material.transparent = true;
      material.opacity = 0.24;
      material.roughness = 0.04;
      material.depthWrite = false;
      material.side = THREE.DoubleSide;
      node.renderOrder = 2;
    }
  });
  pivot.add(model);

  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const spread = Math.hypot(size.x, size.z);
  const shadow = softShadow(spread * (pose.floor ? 1.34 : 1.05), spread * (pose.floor ? 1.34 : 0.78), pose.floor ? 0.34 : 0.22, 1);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = bounds.min.y - (pose.floor ? 0.012 : 0.3);
  if (key === 'kapal') shadow.scale.set(1, 0.42, 1);
  (pose.floor && key === 'kapal' ? pivot : tilt).add(shadow);

  studio.onResize((width, height) => {
    const reach = Math.max((size.y * 1.24) / 2, ((spread * 1.06) / 2) * (height / width));
    const distance = reach / pose.zoom / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) + spread * 0.3;
    const pitch = THREE.MathUtils.degToRad(pose.pitch);
    camera.position.set(0, Math.sin(pitch) * distance, Math.cos(pitch) * distance);
    camera.lookAt(0, pose.floor ? -0.03 : -0.05, 0);
  });

  const yaw0 = THREE.MathUtils.degToRad(pose.yaw);
  const state = { yaw: yaw0 - (calm ? 0 : 2.6), speed: calm ? 0 : 5.4, rise: calm ? 1 : 0, drift: 0 };
  let held = false;
  let lastX = 0;
  const lean = new THREE.Vector2();
  const down = (event: PointerEvent) => {
    held = true;
    lastX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = 'grabbing';
  };
  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    if (event.pointerType === 'mouse') lean.set((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5);
    if (!held) return;
    const dx = ((event.clientX - lastX) / box.width) * 4.4;
    lastX = event.clientX;
    state.yaw += dx;
    state.speed = dx * 46;
    if (calm) studio.poke();
  };
  const up = () => {
    held = false;
    canvas.style.cursor = 'grab';
  };
  const leave = () => lean.set(0, 0);
  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', leave);

  await breathe();
  await studio.ready();
  onReady();
  studio.run((dt, time) => {
    state.rise = Math.min(1, state.rise + dt / 1.05);
    const ease = 1 - (1 - state.rise) ** 4;
    if (!held && !calm) {
      state.speed *= Math.exp(-2.1 * dt);
      if (pose.sway) {
        // Kembali pelan ke sudut terbaiknya, lalu berayun kecil.
        const goal = yaw0 + Math.sin(time * 0.6) * THREE.MathUtils.degToRad(pose.sway);
        const gap = Math.atan2(Math.sin(goal - state.yaw), Math.cos(goal - state.yaw));
        const calmness = Math.max(0, 1 - Math.abs(state.speed) / 1.6);
        state.yaw += gap * calmness * 1.7 * dt;
      } else {
        state.yaw += 0.26 * dt;
      }
      state.yaw += state.speed * dt;
    }
    pivot.rotation.y = state.yaw;
    tilt.rotation.x += (lean.y * 0.2 - tilt.rotation.x) * Math.min(1, 5 * dt);
    tilt.rotation.z += (-lean.x * 0.08 - tilt.rotation.z) * Math.min(1, 5 * dt);
    pivot.position.y = calm ? 0 : Math.sin(time * 1.15) * (pose.floor ? 0.012 : 0.05) + (1 - ease) * 0.35;
    tilt.scale.setScalar(0.72 + 0.28 * ease);
    canvas.style.opacity = String(Math.min(1, ease * 1.6));
  });

  return {
    dispose: () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('pointerleave', leave);
      studio.dispose();
    },
  };
}
