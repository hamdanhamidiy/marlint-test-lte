'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const PUBLIC_ROUTES = new Set(['/', '/login', '/register', '/verify']);
const NODES = 9;
const SEGMENT = 5.4;

interface Node {
  x: number;
  y: number;
  px: number;
  py: number;
}

/**
 * Kursor halaman publik: titik yang tepat mengikuti mouse, dengan panji kecil
 * yang berkibar di belakangnya. Di atas elemen berlabel, panji itu berganti
 * menjadi label. Mati di layar sentuh, saat mengetik, dan saat reduced motion.
 */
export default function PennantCursor() {
  const pathname = usePathname() || '';
  const isPublic = PUBLIC_ROUTES.has(pathname);
  const [enabled, setEnabled] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const labelTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const evaluate = () => setEnabled(isPublic && fine.matches && !reduced.matches);
    evaluate();
    fine.addEventListener('change', evaluate);
    reduced.addEventListener('change', evaluate);
    return () => {
      fine.removeEventListener('change', evaluate);
      reduced.removeEventListener('change', evaluate);
    };
  }, [isPublic]);

  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    const dot = dotRef.current;
    const path = pathRef.current;
    const label = labelRef.current;
    const labelText = labelTextRef.current;
    if (!root || !dot || !path || !label || !labelText) return;

    const html = document.documentElement;
    const nodes: Node[] = Array.from({ length: NODES }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
    let mx = 0;
    let my = 0;
    let shown = false;
    let raf = 0;
    let last = 0;
    let idleSince = 0;
    let size = 1;
    let sizeTarget = 1;
    let time = 0;

    const show = (visible: boolean) => {
      if (shown === visible) return;
      shown = visible;
      root.style.opacity = visible ? '1' : '0';
      html.classList.toggle('has-pennant-cursor', visible);
    };

    const inspect = (target: Element | null) => {
      const typing = target?.closest('input:not([type="checkbox"]):not([type="radio"]), textarea, select');
      if (typing) {
        show(false);
        return;
      }
      show(true);
      const labelled = target?.closest<HTMLElement>('[data-cursor-label]');
      const text = labelled?.dataset.cursorLabel ?? '';
      const interactive = target?.closest('a, button, [role="button"], label, summary');
      const tone = target?.closest<HTMLElement>('[data-cursor-tone]')?.dataset.cursorTone ?? '';
      root.dataset.tone = tone;
      root.dataset.state = text ? 'label' : interactive ? 'link' : 'idle';
      if (text && labelText.textContent !== text) labelText.textContent = text;
      sizeTarget = text ? 0 : interactive ? 1.55 : 1;
    };

    const step = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
      last = now;
      time += dt;
      size += (sizeTarget - size) * Math.min(1, dt * 14);

      const head = nodes[0];
      head.x = mx;
      head.y = my;
      // Angin pelan ke kanan, sedikit naik turun.
      const wx = 520;
      const wy = Math.sin(time * 7.4) * 260 + Math.sin(time * 3.1) * 140 + 60;
      for (let i = 1; i < NODES; i += 1) {
        const n = nodes[i];
        const vx = (n.x - n.px) * 0.86;
        const vy = (n.y - n.py) * 0.86;
        const lag = Math.sin(time * 7.4 - i * 0.85) * 420 * (i / NODES);
        n.px = n.x;
        n.py = n.y;
        n.x += vx + wx * dt * dt;
        n.y += vy + (wy + lag) * dt * dt;
      }
      const reach = SEGMENT * Math.max(0.05, size);
      for (let k = 0; k < 5; k += 1) {
        for (let i = 1; i < NODES; i += 1) {
          const a = nodes[i - 1];
          const b = nodes[i];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (dist - reach) / dist;
          if (i === 1) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }

      const top: string[] = [];
      const bottom: string[] = [];
      for (let i = 0; i < NODES; i += 1) {
        const a = nodes[Math.max(0, i - 1)];
        const b = nodes[Math.min(NODES - 1, i + 1)];
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const nx = -(b.y - a.y) / len;
        const ny = (b.x - a.x) / len;
        const half = (6.6 - (i / (NODES - 1)) * 2.4) * size;
        const n = nodes[i];
        top.push(`${(n.x - nx * half).toFixed(1)} ${(n.y - ny * half).toFixed(1)}`);
        bottom.push(`${(n.x + nx * half).toFixed(1)} ${(n.y + ny * half).toFixed(1)}`);
      }
      // Ujung berekor: lekukannya kembali ke simpul kedua dari ujung.
      const notch = nodes[NODES - 3];
      path.setAttribute(
        'd',
        `M${top.join('L')}L${notch.x.toFixed(1)} ${notch.y.toFixed(1)}L${bottom.reverse().join('L')}Z`
      );
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      label.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

      raf = now - idleSince > 6000 ? 0 : requestAnimationFrame(step);
    };

    const wake = () => {
      idleSince = performance.now();
      if (!raf) {
        last = idleSince;
        raf = requestAnimationFrame(step);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      mx = event.clientX;
      my = event.clientY;
      if (!shown) {
        nodes.forEach((n, i) => {
          n.x = n.px = mx + i * SEGMENT;
          n.y = n.py = my;
        });
      }
      inspect(event.target as Element | null);
      wake();
    };
    const onScroll = () => {
      if (!shown) return;
      inspect(document.elementFromPoint(mx, my));
      wake();
    };
    const hide = () => show(false);
    const onDown = () => root.classList.add('is-down');
    const onUp = () => root.classList.remove('is-down');

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('blur', hide);
    document.addEventListener('mouseleave', hide);

    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove('has-pennant-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('blur', hide);
      document.removeEventListener('mouseleave', hide);
    };
  }, [enabled, pathname]);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-state="idle"
      className="group/cursor pointer-events-none fixed inset-0 z-[210] opacity-0 transition-opacity duration-150 no-print"
    >
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        <path
          ref={pathRef}
          strokeLinejoin="round"
          className="fill-buoy stroke-hull transition-[fill] duration-200 [stroke-width:1.25] group-data-[tone=buoy]/cursor:fill-flagred"
        />
      </svg>
      <div ref={dotRef} className="absolute left-0 top-0">
        <div className="-ml-[5px] -mt-[5px] h-[10px] w-[10px] rounded-full border-2 border-white bg-hull transition-transform duration-200 group-data-[state=label]/cursor:scale-0 group-[.is-down]/cursor:scale-75" />
      </div>
      <div ref={labelRef} className="absolute left-0 top-0">
        <div className="tag -translate-y-1/2 origin-left scale-0 bg-buoy py-2 pl-3 pr-6 text-sm text-hull transition-transform duration-300 ease-hoist group-data-[state=label]/cursor:scale-100 group-[.is-down]/cursor:scale-95">
          <span ref={labelTextRef} className="whitespace-nowrap" />
        </div>
      </div>
    </div>
  );
}
