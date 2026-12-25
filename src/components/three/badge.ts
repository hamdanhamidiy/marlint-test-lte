import * as THREE from 'three';
import { breathe, createStudio, drawing, fitText, loadImage, plasticCard, siteFont, softShadow } from './studio';

export interface BadgeData {
  name: string;
  role: string;
  level: string;
  levelName: string;
  photoUrl?: string | null;
  /** Dipakai untuk pola garis di kartu, jadi tiap kartu berbeda. */
  seed: string;
}

export interface BadgeScene {
  update: (data: BadgeData) => void;
  flip: () => void;
  dispose: () => void;
}

const W = 1.62;
const H = 2.43;
const PX = 1024;
const PY = 1536;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawFront(ctx: CanvasRenderingContext2D, data: BadgeData, art: { logo: HTMLImageElement | null; photo: HTMLImageElement | null }) {
  const family = siteFont();
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, PX, PY);

  // Lubang tali
  ctx.fillStyle = '#c9d6ea';
  box(ctx, PX / 2 - 92, 44, 184, 34, 17);
  ctx.fill();

  if (art.logo) ctx.drawImage(art.logo, 64, 122, 118, (118 * art.logo.height) / art.logo.width);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0B1F3F';
  ctx.font = `700 54px ${family}`;
  ctx.fillText('Marlins Test', 208, 178);
  ctx.fillStyle = '#415471';
  ctx.font = `500 34px ${family}`;
  ctx.fillText('LTE Cruise Kampung Inggris', 208, 226);

  // Panel foto
  const [x, y, w, h] = [64, 290, PX - 128, 660];
  ctx.save();
  box(ctx, x, y, w, h, 64);
  ctx.clip();
  const sky = ctx.createLinearGradient(x, y, x + w, y + h);
  sky.addColorStop(0, '#2467e6');
  sky.addColorStop(1, '#0f3ea0');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  if (art.photo) {
    const scale = Math.max(w / art.photo.width, h / art.photo.height);
    const pw = art.photo.width * scale;
    const ph = art.photo.height * scale;
    ctx.drawImage(art.photo, x + (w - pw) / 2, y + (h - ph) * 0.3, pw, ph);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.26)';
    for (let row = 0; row < 19; row += 1) {
      for (let col = 0; col < 34; col += 1) {
        const swell = Math.sin(col * 0.34 + row * 0.5) + Math.sin(col * 0.13 - row * 0.3) * 0.8;
        const r = Math.max(0, (row / 19) * 6 + swell * 3);
        if (r < 1) continue;
        ctx.beginPath();
        ctx.arc(x + 14 + col * 27, y + 170 + row * 27 + swell * 14, r, 0, 7);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = `650 340px ${family}`;
    ctx.fillText(initials(data.name), PX / 2, y + h / 2 + 122);
  }
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0B1F3F';
  fitText(ctx, data.name, 64, 1068, PX - 128, 92, 650, family);
  ctx.fillStyle = '#415471';
  fitText(ctx, data.role, 64, 1138, PX - 128, 56, 500, family);

  // Level
  ctx.fillStyle = '#1554D1';
  box(ctx, 64, 1196, 430, 270, 46);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `650 176px ${family}`;
  ctx.fillText(data.level, 98, 1368);
  ctx.font = `500 36px ${family}`;
  ctx.fillText(data.levelName || 'Level CEFR', 104, 1428);

  // Pola garis dari id peserta, hanya hiasan kartu
  let state = 7;
  for (const char of data.seed) state = (state * 31 + char.charCodeAt(0)) >>> 0;
  ctx.fillStyle = '#0B1F3F';
  let at = 548;
  while (at < PX - 70) {
    state = (state * 1103515245 + 12345) >>> 0;
    const bar = 4 + ((state >>> 16) % 4) * 5;
    ctx.fillRect(at, 1206, Math.min(bar, PX - 64 - at), 250);
    at += bar + 6 + ((state >>> 20) % 3) * 5;
  }
}

function drawBack(ctx: CanvasRenderingContext2D, ship: HTMLImageElement | null) {
  const family = siteFont();
  ctx.fillStyle = '#1554D1';
  ctx.fillRect(0, 0, PX, PY);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i += 1) {
    ctx.beginPath();
    ctx.moveTo((i * PX) / 8, 0);
    ctx.lineTo((i * PX) / 8, PY);
    ctx.moveTo(0, (i * PY) / 12);
    ctx.lineTo(PX, (i * PY) / 12);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(7,20,44,0.45)';
  box(ctx, PX / 2 - 92, 44, 184, 34, 17);
  ctx.fill();
  if (ship) {
    const w = 1080;
    const h = (w * ship.height) / ship.width;
    ctx.save();
    ctx.translate(PX * 0.64, PY * 0.47);
    ctx.rotate(-Math.PI / 2);
    ctx.shadowColor = 'rgba(5,14,34,0.55)';
    ctx.shadowBlur = 60;
    ctx.shadowOffsetX = -26;
    ctx.drawImage(ship, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.font = `650 96px ${family}`;
  ctx.fillText('Siap', 72, PY - 250);
  ctx.fillText('naik kapal.', 72, PY - 150);
  ctx.font = `500 34px ${family}`;
  ctx.fillText('Kartu latihan, bukan kartu kru resmi.', 74, PY - 82);
}

/** Tali biru bertulisan nama lembaga. */
function strapTexture(renderer: THREE.WebGLRenderer) {
  const { ctx, texture } = drawing(1024, 128, renderer);
  ctx.fillStyle = '#1149bb';
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 1024; i += 8) ctx.fillRect(i, 0, 3, 128);
  ctx.fillStyle = 'rgba(4,20,58,0.35)';
  ctx.fillRect(0, 0, 1024, 7);
  ctx.fillRect(0, 121, 1024, 7);
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.font = `650 62px ${siteFont()}`;
  ctx.fillText('LTE CRUISE', 60, 68);
  ctx.fillText('MARLINS TEST', 540, 68);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

/**
 * Kartu kru yang tergantung di tali. Talinya rantai titik (integrasi Verlet),
 * kartunya bandul di ujungnya: bisa ditarik, dilempar, dan diketuk untuk dibalik.
 */
export async function createBadge(canvas: HTMLCanvasElement, first: BadgeData): Promise<BadgeScene> {
  const studio = createStudio(canvas, 22);
  const { scene, camera, renderer, calm } = studio;
  const [logo] = await Promise.all([loadImage('/images/lte-cruise-logo.png'), document.fonts?.ready]);
  await breathe();

  const front = drawing(PX, PY, renderer);
  const back = drawing(PX, PY, renderer);
  const art: { logo: HTMLImageElement | null; photo: HTMLImageElement | null } = { logo, photo: null };
  let data = first;
  let photoSrc = '';
  const paint = () => {
    drawFront(front.ctx, data, art);
    front.texture.needsUpdate = true;
    studio.poke();
  };
  const refresh = async (next: BadgeData) => {
    const same = (['name', 'role', 'level', 'levelName', 'photoUrl', 'seed'] as const).every((key) => next[key] === data[key]);
    data = next;
    if (same && (next.photoUrl ?? '') === photoSrc) return;
    if ((next.photoUrl ?? '') !== photoSrc) {
      photoSrc = next.photoUrl ?? '';
      art.photo = photoSrc ? await loadImage(photoSrc, true) : null;
    }
    paint();
  };
  paint();
  drawBack(back.ctx, null);
  await breathe();
  void loadImage('/images/foto/kapal.webp').then((image) => {
    drawBack(back.ctx, image);
    back.texture.needsUpdate = true;
    studio.poke();
  });

  const steel = new THREE.MeshStandardMaterial({ color: '#d3dbe6', metalness: 1, roughness: 0.2 });
  const card = new THREE.Group();
  const plate = plasticCard(W, H, 0.13, front.texture, back.texture);
  plate.position.y = -H / 2 + 0.06;
  card.add(plate);
  // Pengait: cincin, badan, dan penjepit
  const hook = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 14, 40), steel);
  ring.position.y = 0.33;
  const swivel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 24), steel);
  swivel.position.y = 0.2;
  const jaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.14, 8, 24), steel);
  jaw.scale.set(1.25, 1, 0.8);
  jaw.position.y = 0.06;
  hook.add(ring, swivel, jaw);
  card.add(hook);
  scene.add(card);

  const shadow = softShadow(W * 1.75, H * 1.5, 0.36, 0.42);
  scene.add(shadow);

  // Tali
  const SAMPLES = 44;
  const strapGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(SAMPLES * 2 * 3);
  const uvs = new Float32Array(SAMPLES * 2 * 2);
  const index: number[] = [];
  for (let i = 0; i < SAMPLES - 1; i += 1) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  strapGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  strapGeometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  strapGeometry.setIndex(index);
  const strap = new THREE.Mesh(
    strapGeometry,
    new THREE.MeshStandardMaterial({ map: strapTexture(renderer), roughness: 0.78, side: THREE.DoubleSide, envMapIntensity: 0.7 })
  );
  strap.frustumCulled = false;
  scene.add(strap);

  // Fisika. Titik 0 = gantungan di luar layar, titik terakhir = titik berat kartu.
  const NODES = 6;
  const HANG = H * 0.52;
  let rope = 0.5;
  let top = 3;
  const now = Array.from({ length: NODES }, () => new THREE.Vector2());
  const old = Array.from({ length: NODES }, () => new THREE.Vector2());
  const place = (angle: number) => {
    let x = 0;
    let y = top;
    now.forEach((point, i) => {
      if (i) {
        const reach = i === NODES - 1 ? HANG : rope;
        x += Math.sin(angle * (0.6 + i * 0.1)) * reach;
        y -= Math.cos(angle * (0.6 + i * 0.1)) * reach;
      }
      point.set(x, y);
      old[i].copy(point);
    });
  };

  let visibleW = 4;
  let visibleH = 4;
  studio.onResize((width, height) => {
    // Kartu mengisi sekitar 60% tinggi kanvas, talinya masuk dari tepi atas.
    visibleH = Math.max(H / 0.62, (W * 1.45 * height) / width);
    visibleW = (visibleH * width) / height;
    camera.position.set(0, 0, visibleH / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const before = top;
    top = visibleH / 2 + 0.35;
    const centre = -visibleH * 0.085;
    rope = Math.max(0.12, (top - centre - HANG) / (NODES - 2));
    if (before === 3 || Math.abs(before - top) > 0.01) place(calm || before !== 3 ? 0 : Math.min(0.62, visibleW * 0.09));
  });

  const spin = { y: calm ? 0 : -2.4, v: 0, x: 0 };
  let turned = 0;
  const hover = new THREE.Vector2();
  const pointer = new THREE.Vector2();
  const grip = new THREE.Vector2();
  let held = false;
  let moved = 0;
  let rest = 0;
  const stir = () => {
    rest = 0;
    studio.poke();
  };

  const toWorld = (event: PointerEvent, out: THREE.Vector2) => {
    const rect = canvas.getBoundingClientRect();
    return out.set(((event.clientX - rect.left) / rect.width - 0.5) * visibleW, -((event.clientY - rect.top) / rect.height - 0.5) * visibleH);
  };
  const over = (point: THREE.Vector2) => {
    const com = now[NODES - 1];
    return Math.abs(point.x - com.x) < W * 0.62 && Math.abs(point.y - com.y) < H * 0.62;
  };
  const down = (event: PointerEvent) => {
    toWorld(event, pointer);
    if (!over(pointer)) return;
    held = true;
    moved = 0;
    grip.copy(now[NODES - 1]).sub(pointer);
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = 'grabbing';
  };
  const move = (event: PointerEvent) => {
    const x = pointer.x;
    const y = pointer.y;
    toWorld(event, pointer);
    if (held) moved += Math.hypot(pointer.x - x, pointer.y - y);
    const near = over(pointer);
    hover.set(near ? pointer.x - now[NODES - 1].x : 0, near ? pointer.y - now[NODES - 1].y : 0);
    if (!held) canvas.style.cursor = near ? 'grab' : '';
    if (near || held) stir();
  };
  const flip = () => {
    turned += 1;
    if (calm) spin.y = turned * Math.PI;
    stir();
  };
  const up = () => {
    if (held && moved < 0.06) flip();
    held = false;
    canvas.style.cursor = '';
  };
  const leave = () => {
    hover.set(0, 0);
    stir();
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', leave);

  const delta = new THREE.Vector2();
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: NODES - 1 }, () => new THREE.Vector3()), false, 'centripetal');
  const point = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const STEP = 1 / 120;
  let bank = 0;

  const step = () => {
    for (let i = 1; i < NODES; i += 1) {
      const vx = (now[i].x - old[i].x) * 0.9935;
      const vy = (now[i].y - old[i].y) * 0.9935;
      old[i].copy(now[i]);
      now[i].x += vx;
      now[i].y += vy - 9.5 * STEP * STEP;
    }
    const com = now[NODES - 1];
    if (held) {
      com.x += (pointer.x + grip.x - com.x) * 0.22;
      com.y += (pointer.y + grip.y - com.y) * 0.22;
    }
    for (let k = 0; k < 14; k += 1) {
      now[0].set(0, top);
      for (let i = 1; i < NODES; i += 1) {
        const last = i === NODES - 1;
        const reach = last ? HANG : rope;
        delta.copy(now[i]).sub(now[i - 1]);
        const length = delta.length() || 1;
        // Tali hanya menahan saat tegang; kartunya sendiri kaku.
        if (!last && length <= reach) continue;
        const pull = (length - reach) / length;
        const a = i === 1 ? 0 : last ? 0.86 : 0.5;
        now[i - 1].addScaledVector(delta, pull * a);
        now[i].addScaledVector(delta, -pull * (1 - a));
      }
    }
    const speed = (com.x - old[NODES - 1].x) / STEP;
    const target = turned * Math.PI + (held ? 0 : hover.x * 0.42) + THREE.MathUtils.clamp(speed * 0.075, -0.6, 0.6);
    spin.v += (target - spin.y) * 26 * STEP;
    spin.v *= 1 - 3.6 * STEP;
    spin.y += spin.v * STEP;
    spin.x += (-hover.y * 0.16 - spin.x) * 6 * STEP;
  };

  const settle = () => {
    const clip = now[NODES - 2];
    const com = now[NODES - 1];
    card.position.set(clip.x, clip.y, 0);
    card.rotation.set(0, 0, Math.atan2(com.x - clip.x, clip.y - com.y));
    plate.rotation.set(spin.x, spin.y, 0);
    hook.rotation.y = spin.y * 0.25;
    shadow.position.set(com.x + 0.16, com.y - 0.24, -0.9);
    shadow.rotation.z = card.rotation.z;
    shadow.scale.x = 0.45 + 0.55 * Math.abs(Math.cos(spin.y));

    now.slice(0, NODES - 1).forEach((node, i) => curve.points[i].set(node.x, node.y, -0.02));
    // Tali berakhir di cincin, bukan di dalam kartu.
    const end = curve.points[NODES - 2];
    end.x -= Math.sin(card.rotation.z) * 0.34;
    end.y += Math.cos(card.rotation.z) * 0.34;
    let along = 0;
    const previous = new THREE.Vector3();
    for (let i = 0; i < SAMPLES; i += 1) {
      const t = i / (SAMPLES - 1);
      curve.getPoint(t, point);
      curve.getTangent(t, tangent);
      if (i) along += point.distanceTo(previous);
      previous.copy(point);
      const half = 0.115 * (t > 0.93 ? 1 - (t - 0.93) * 4.2 : 1);
      const nx = -tangent.y * half;
      const ny = tangent.x * half;
      positions.set([point.x + nx, point.y + ny, point.z, point.x - nx, point.y - ny, point.z], i * 6);
      uvs.set([along / 1.85, 1, along / 1.85, 0], i * 4);
    }
    strapGeometry.attributes.position.needsUpdate = true;
    strapGeometry.attributes.uv.needsUpdate = true;
    strapGeometry.computeVertexNormals();
  };

  await studio.ready();
  // Sudah diam sekian detik: berhenti menggambar sampai disentuh lagi.
  studio.run((dt) => {
    bank += dt;
    let guard = 0;
    while (bank >= STEP && guard < 8) {
      step();
      bank -= STEP;
      guard += 1;
    }
    if (guard === 8) bank = 0;
    if (calm) spin.y = turned * Math.PI;
    settle();
    const energy = now.reduce((sum, node, i) => sum + node.distanceTo(old[i]), 0) + Math.abs(spin.v) * STEP;
    rest = held || energy > 0.00012 ? 0 : rest + dt;
    return rest < 0.6;
  });

  return {
    update: (next) => void refresh(next),
    flip,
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
