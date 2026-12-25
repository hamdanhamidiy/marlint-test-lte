import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace, Texture } from 'three';
import { FLAG_COLORS, FLAG_H, FLAG_W, OUTLINES, SIGNALS } from '@/lib/signals';

/** Lebar pita kanvas di sisi tali, dalam satuan bidang bendera. */
export const HEADING = 6;

const PX = 4.4;

function trace(ctx: CanvasRenderingContext2D, points: ReadonlyArray<readonly [number, number]>) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}

/** Melukis satu bendera ke kanvas: warna, jahitan, kelim, dan pita di sisi tali. */
export function createFlagTexture(code: string, anisotropy: number): Texture {
  const spec = SIGNALS[code] ?? SIGNALS.Q;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round((FLAG_W + HEADING) * PX);
  canvas.height = Math.round(FLAG_H * PX);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(PX, PX);
    ctx.translate(HEADING, 0);

    const outline = OUTLINES[spec.outline];
    ctx.save();
    trace(ctx, outline);
    ctx.clip();

    ctx.lineWidth = 0.7;
    ctx.strokeStyle = 'rgba(6, 16, 40, 0.16)';
    for (const shape of spec.shapes) {
      // Putih kain sedikit di bawah putih layar, supaya lipatannya terlihat.
      ctx.fillStyle = shape.fill === 'white' ? '#F0F2F4' : FLAG_COLORS[shape.fill];
      if (shape.kind === 'rect') {
        ctx.fillRect(shape.x - 0.1, shape.y - 0.1, shape.w + 0.2, shape.h + 0.2);
        ctx.strokeRect(shape.x, shape.y, shape.w, shape.h);
      } else if (shape.kind === 'disc') {
        ctx.beginPath();
        ctx.arc(shape.cx, shape.cy, shape.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        trace(ctx, shape.points);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Kelim di tepi luar.
    trace(ctx, outline);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = 'rgba(6, 16, 40, 0.1)';
    ctx.stroke();
    ctx.restore();

    // Pita kanvas dengan dua cincin tali.
    const top = outline[0][1];
    const bottom = outline[outline.length - 1][1];
    ctx.fillStyle = '#EDE9DF';
    ctx.fillRect(-HEADING, top, HEADING + 0.4, bottom - top);
    ctx.strokeStyle = 'rgba(6, 16, 40, 0.22)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-0.6, top);
    ctx.lineTo(-0.6, bottom);
    ctx.stroke();
    ctx.fillStyle = '#7C8796';
    for (const y of [top + 4.5, bottom - 4.5]) {
      ctx.beginPath();
      ctx.arc(-HEADING / 2, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = anisotropy;
  return texture;
}
