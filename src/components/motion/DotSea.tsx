'use client';

import React, { useEffect, useRef } from 'react';

interface DotSeaProps {
  className?: string;
  /** Jarak antar titik dalam piksel. */
  gap?: number;
  /** Ukuran titik terbesar. */
  dot?: number;
}

const VERTEX = `
attribute vec2 a;
uniform vec2 size, pointer;
uniform float step_, dot_, time, ratio, rows;
varying float r;
void main() {
  float x = (a.x + .5) * step_;
  float swell = sin(x * .0052 + time * 1.6 + a.y * .42) + sin(x * .0021 - time + a.y * .2) * .8;
  float y = a.y * step_ + swell * step_ * .85;
  r = dot_ * (.24 + .4 * a.y / rows + .24 * swell) * min(1., a.y / 3.2);
  float push = max(0., 1. - distance(vec2(x, y), pointer) / 120.);
  y += push * 11.;
  r += push * 1.1;
  gl_Position = vec4(x / size.x * 2. - 1., 1. - y / size.y * 2., 0., 1.);
  gl_PointSize = r < .3 ? 0. : (r * 2. + 2.) * ratio;
}`;

const FRAGMENT = `
precision highp float;
uniform vec4 color;
uniform float ratio;
varying float r;
void main() {
  if (r < .3) discard;
  float d = length(gl_PointCoord - .5) * (r * 2. + 2.);
  gl_FragColor = color * clamp((r - d) * ratio + .5, 0., 1.);
}`;

/**
 * Laut dari titik-titik: besar titiknya mengikuti puncak ombak dan menyibak di
 * dekat kursor. Seluruh titik digambar kartu grafis dalam satu perintah, jadi
 * tidak mengganggu gulir. Warnanya dari `color`. Hanya bergerak saat terlihat,
 * dan diam bila gerak dikurangi.
 */
export default function DotSea({ className = '', gap = 14, dot = 2.8 }: DotSeaProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!canvas || !gl) return;

    const program = gl.createProgram();
    if (!program) return;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.enableVertexAttribArray(gl.getAttribLocation(program, 'a'));
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const uTime = at('time');
    const uPointer = at('pointer');

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spacing = window.innerWidth < 640 ? gap * 0.86 : gap;
    const pointer = { x: -9999, y: -9999 };
    let count = 0;
    let frame = 0;
    let timer = 0;
    let last = 0;
    let visible = false;

    const draw = (time: number) => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, time * 0.00042);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.drawArrays(gl.POINTS, 0, count);
    };

    const loop = (time: number) => {
      if (!visible) return;
      if (time - last > 30) {
        last = time;
        draw(time);
      }
      frame = requestAnimationFrame(loop);
    };

    const fit = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);
      const grid = new Float32Array(cols * rows * 2);
      for (let row = 0, i = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          grid[i++] = col;
          grid[i++] = row + 1;
        }
      }
      count = cols * rows;
      gl.bufferData(gl.ARRAY_BUFFER, grid, gl.STATIC_DRAW);
      const [red, green, blue, alpha = 1] = (getComputedStyle(canvas).color.match(/[\d.]+/g) ?? ['0', '0', '0']).map(Number);
      gl.uniform4f(at('color'), (red / 255) * alpha, (green / 255) * alpha, (blue / 255) * alpha, alpha);
      gl.uniform2f(at('size'), width, height);
      gl.uniform1f(at('step_'), spacing);
      gl.uniform1f(at('dot_'), dot);
      gl.uniform1f(at('ratio'), ratio);
      gl.uniform1f(at('rows'), rows);
      draw(last);
    };

    const size = new ResizeObserver(fit);
    size.observe(canvas);
    const view = new IntersectionObserver(([entry]) => {
      const start = entry.isIntersecting && !visible && !calm;
      visible = entry.isIntersecting && !calm;
      if (!start) return;
      // Ombak baru bergerak setelah halaman selesai masuk, supaya tidak berebut dengan animasi pembuka.
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(loop);
      }, 700);
    });
    view.observe(canvas);

    const onMove = (event: PointerEvent) => {
      if (!visible || event.pointerType !== 'mouse') return;
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      size.disconnect();
      view.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [gap, dot]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none block h-full w-full ${className}`} />;
}
