import * as THREE from 'three';
import { breathe, createStudio, drawing, fitText, loadImage, plasticCard, siteFont, softShadow } from './studio';

export type KeyState = 'idle' | 'busy' | 'open' | 'wrong';

export interface KeyCardScene {
  update: (code: string, state: KeyState) => void;
  dispose: () => void;
}

const W = 3.1;
const H = 1.96;
const PX = 1536;
const PY = 971;

const LIGHT: Record<KeyState, string> = { idle: '#8fc5ff', busy: '#ffd57a', open: '#5ee6a8', wrong: '#ff8f8a' };
const NOTE: Record<KeyState, string> = {
  idle: 'Kunci paket ujian',
  busy: 'Memeriksa kode',
  open: 'Paket terbuka',
  wrong: 'Kode ditolak',
};

/** Kartu kunci kabin. Kode yang diketik langsung tercetak di permukaannya. */
export async function createKeyCard(canvas: HTMLCanvasElement): Promise<KeyCardScene> {
  const studio = createStudio(canvas, 24);
  const { scene, camera, renderer, calm } = studio;
  await document.fonts?.ready;
  await breathe();
  const front = drawing(PX, PY, renderer);
  const back = drawing(PX, PY, renderer);
  let logo: HTMLImageElement | null = null;
  let sea: HTMLImageElement | null = null;
  let code = '';
  let state: KeyState = 'idle';

  const paint = () => {
    const { ctx } = front;
    const family = siteFont();
    ctx.fillStyle = '#0B1F3F';
    ctx.fillRect(0, 0, PX, PY);
    if (sea) {
      // Hanya riak airnya: sudut kiri bawah foto, di luar kapal.
      const scale = Math.max(PX / sea.width, PY / sea.height) * 2.3;
      ctx.drawImage(sea, 0, PY - sea.height * scale, sea.width * scale, sea.height * scale);
    }
    const shade = ctx.createLinearGradient(0, 0, PX, PY);
    shade.addColorStop(0, 'rgba(11,31,63,0.92)');
    shade.addColorStop(0.55, 'rgba(18,64,158,0.72)');
    shade.addColorStop(1, 'rgba(21,84,209,0.9)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, PX, PY);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    if (logo) {
      ctx.beginPath();
      ctx.arc(146, 148, 68, 0, 7);
      ctx.fill();
      ctx.drawImage(logo, 100, 148 - (92 * logo.height) / logo.width / 2, 92, (92 * logo.height) / logo.width);
    }
    ctx.font = `650 62px ${family}`;
    ctx.fillText('Marlins Test', 242, 146);
    ctx.fillStyle = '#cfe0f8';
    ctx.font = `500 38px ${family}`;
    ctx.fillText('LTE Cruise Kampung Inggris', 243, 198);

    // Cip
    const chip = ctx.createLinearGradient(1250, 90, 1430, 230);
    chip.addColorStop(0, '#f3f7fd');
    chip.addColorStop(1, '#a9b9d2');
    ctx.fillStyle = chip;
    ctx.beginPath();
    ctx.roundRect(1258, 84, 180, 138, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(11,31,63,0.4)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    [130, 176].forEach((y) => {
      ctx.moveTo(1258, y);
      ctx.lineTo(1316, y);
      ctx.moveTo(1380, y);
      ctx.lineTo(1438, y);
    });
    ctx.roundRect(1316, 108, 64, 90, 14);
    ctx.stroke();

    ctx.fillStyle = code ? '#ffffff' : 'rgba(255,255,255,0.45)';
    fitText(ctx, code || 'LTE-XXXX-XXXX-XXXX', 84, 596, PX - 168, 142, 620, family);

    ctx.fillStyle = LIGHT[state];
    ctx.beginPath();
    ctx.arc(108, 826, 22, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 52px ${family}`;
    ctx.fillText(NOTE[state], 156, 845);
    front.texture.needsUpdate = true;
    studio.poke();
  };

  const paintBack = () => {
    const { ctx } = back;
    ctx.fillStyle = '#1554D1';
    ctx.fillRect(0, 0, PX, PY);
    ctx.fillStyle = '#07142c';
    ctx.fillRect(0, 110, PX, 190);
    ctx.fillStyle = '#ffffff';
    ctx.font = `500 44px ${siteFont()}`;
    ctx.fillText('Satu kode membuka satu paket ujian.', 90, 850);
    back.texture.needsUpdate = true;
  };
  paint();
  paintBack();
  void Promise.all([loadImage('/images/lte-cruise-logo.png'), loadImage('/images/foto/laut.webp')]).then(([a, b]) => {
    logo = a;
    sea = b;
    paint();
  });

  const card = plasticCard(W, H, 0.17, front.texture, back.texture);
  const rig = new THREE.Group();
  rig.add(card);
  scene.add(rig);
  const shadow = softShadow(W * 1.45, H * 1.6, 0.4, 0.5);
  shadow.position.set(0.12, -0.42, -0.9);
  scene.add(shadow);

  studio.onResize((width, height) => {
    const reach = Math.max(H * 0.84, (W * 0.63 * height) / width);
    camera.position.set(0, 0, reach / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  });

  const lean = new THREE.Vector2();
  let turn = calm ? 0 : -Math.PI * 1.1;
  let velocity = 0;
  let goal = 0;
  let shake = 0;
  let held = false;
  let lastX = 0;
  let moved = 0;
  const down = (event: PointerEvent) => {
    held = true;
    moved = 0;
    lastX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    lean.set((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5);
    if (!held) return;
    const dx = ((event.clientX - lastX) / box.width) * 4;
    lastX = event.clientX;
    moved += Math.abs(dx);
    turn += dx;
  };
  const up = () => {
    if (!held) return;
    held = false;
    // Berhenti di sisi terdekat; ketukan membalik kartunya.
    goal = moved < 0.05 ? goal + Math.PI : Math.round(turn / Math.PI) * Math.PI;
    if (calm) {
      turn = goal;
      studio.poke();
    }
  };
  const leave = () => lean.set(0, 0);
  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', leave);

  await studio.ready();
  studio.run((dt, time) => {
    if (!held && !calm) {
      velocity += (goal - turn) * 38 * dt;
      velocity *= Math.exp(-5.2 * dt);
      turn += velocity * dt;
    }
    shake = Math.max(0, shake - dt * 1.7);
    const busy = state === 'busy' ? Math.sin(time * 7) * 0.035 : 0;
    rig.rotation.y = turn + (calm ? -0.16 : lean.x * 0.55 - 0.1 + Math.sin(time * 0.7) * 0.06 + busy);
    rig.rotation.x += (lean.y * 0.42 + 0.08 - rig.rotation.x) * (calm ? 1 : Math.min(1, 6 * dt));
    rig.rotation.z = -0.045 + (calm ? 0 : Math.sin(time * 0.55) * 0.012);
    rig.position.x = Math.sin(shake * 34) * shake * 0.14;
    rig.position.y = calm ? 0 : Math.sin(time * 1.1) * 0.035;
    shadow.scale.x = 0.4 + 0.6 * Math.abs(Math.cos(rig.rotation.y));
  });

  return {
    update: (nextCode, nextState) => {
      if (nextState !== state) {
        // Diterima: satu putaran penuh. Ditolak: menggeleng.
        if (nextState === 'open') goal = Math.round(turn / (2 * Math.PI)) * 2 * Math.PI + 2 * Math.PI;
        if (nextState === 'wrong') shake = 1;
      }
      if (nextCode !== code && Math.round(goal / Math.PI) % 2 !== 0) goal += Math.PI;
      code = nextCode;
      state = nextState;
      paint();
    },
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
