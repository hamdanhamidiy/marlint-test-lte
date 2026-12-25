'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import SignalFlag from '@/components/signal/SignalFlag';
import { layoutHoist, readAloud, SIGNALS } from '@/lib/signals';
import type { HoistScene } from './hoistScene';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

interface HoistProps {
  text: string;
  /** Jumlah tali di layar lebar dan di ponsel. */
  cols: number;
  colsMobile?: number;
  className?: string;
  /** Tampilkan nama ejaan di bawah tiap bendera. */
  labels?: boolean;
  /** Warna tali dan label. */
  tone?: 'hull' | 'white';
  detail?: number;
  /** Teks pengganti untuk pembaca layar. Diisi otomatis kalau kosong. */
  label?: string;
}

type Mode = 'waiting' | 'svg' | 'gl';

/** Perangkat hemat data atau berdaya kecil cukup memakai versi SVG. */
function prefersLight(): boolean {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  if (nav.connection?.saveData) return true;
  if (nav.connection?.effectiveType && /2g/.test(nav.connection.effectiveType)) return true;
  return typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 1;
}

/**
 * Bendera isyarat di atas tali vertikal. Kain 3D (Three.js) dimuat setelah
 * halaman tampil. Selama menunggu, atau kalau WebGL tidak ada, bendera SVG
 * dengan tata letak yang sama yang dipakai.
 */
export default function Hoist({
  text,
  cols,
  colsMobile,
  className = '',
  labels = true,
  tone = 'hull',
  detail = 1,
  label,
}: HoistProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HoistScene | null>(null);
  const textRef = useRef(text);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [mode, setMode] = useState<Mode>('waiting');

  const activeCols = box.width > 0 && box.width < 640 ? (colsMobile ?? cols) : cols;
  const colsRef = useRef(activeCols);
  colsRef.current = activeCols;
  textRef.current = text;

  useIsoLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setBox({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = boxRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;

    let cancelled = false;
    let fallback = 0;
    let visible = false;

    const useSvg = () => setMode((current) => (current === 'gl' ? current : 'svg'));

    if (prefersLight()) {
      useSvg();
      return;
    }
    // Kalau berkas 3D terlambat, bendera SVG tampil dulu.
    fallback = window.setTimeout(useSvg, 1400);

    const sync = () => sceneRef.current?.setActive(visible && !document.hidden);
    const watcher = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !sceneRef.current) load();
        sync();
      },
      { rootMargin: '120px' }
    );

    let loading = false;
    const load = () => {
      if (loading) return;
      loading = true;
      import('./hoistScene')
        .then(({ createHoistScene }) => {
          if (cancelled) return;
          sceneRef.current = createHoistScene(canvas, {
            text: textRef.current,
            cols: colsRef.current,
            detail,
            labelSpace: labels ? 34 : 0,
            onReady: () => {
              window.clearTimeout(fallback);
              setMode('gl');
            },
          });
          if (process.env.NODE_ENV !== 'production') {
            (window as unknown as { __hoists?: HoistScene[] }).__hoists = [
              ...((window as unknown as { __hoists?: HoistScene[] }).__hoists ?? []),
              sceneRef.current,
            ];
          }
          sync();
        })
        .catch(useSvg);
    };

    watcher.observe(el);
    document.addEventListener('visibilitychange', sync);

    let px = 0;
    let py = 0;
    const onPointer = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const speed = Math.min(1, Math.hypot(x - px, y - py) / 42);
      px = x;
      py = y;
      sceneRef.current?.pointer(x, y, speed);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
      watcher.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pointermove', onPointer);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [detail, labels]);

  useEffect(() => {
    sceneRef.current?.setText(text);
  }, [text]);

  useEffect(() => {
    if (!sceneRef.current || box.width === 0) return;
    sceneRef.current.resize();
    sceneRef.current.setCols(activeCols);
  }, [box.width, box.height, activeCols]);

  const slots = useMemo(
    () => layoutHoist(text.length, box.width, box.height, activeCols, labels ? 34 : 0),
    [text.length, box.width, box.height, activeCols, labels]
  );

  const line = tone === 'white' ? 'bg-white/30' : 'bg-hull/20';
  const ink = tone === 'white' ? 'text-white' : 'text-hull';

  return (
    <div
      ref={boxRef}
      className={`relative ${className}`}
      role="img"
      aria-label={label ?? `Bendera isyarat internasional yang mengeja ${text}: ${readAloud(text)}`}
    >
      {/* Tali: garis vertikal yang juga menjadi kisi halaman. */}
      {box.width > 0 &&
        Array.from({ length: activeCols }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={`absolute inset-y-0 w-px ${line}`}
            style={{ left: `${(i / activeCols) * 100}%` }}
          />
        ))}

      {mode === 'svg' &&
        slots.map((slot, i) => (
          <div
            key={`${text[i]}-${i}`}
            className="absolute left-0 top-0 transition-transform duration-500 ease-hoist"
            style={{ transform: `translate3d(${slot.x}px, ${slot.y}px, 0)`, width: slot.w, height: slot.h }}
          >
            <div className="settle-in h-full" style={{ '--delay': `${i * 60}ms` } as React.CSSProperties}>
              <SignalFlag
                code={text[i]}
                className="flag-sway h-full w-full overflow-visible"
                style={{ '--delay': `${-i * 420}ms` } as React.CSSProperties}
              />
            </div>
          </div>
        ))}

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -top-10 h-[calc(100%+5rem)] w-[calc(100%+5rem)] max-w-none transition-opacity duration-300"
        style={{ opacity: mode === 'gl' ? 1 : 0 }}
      />

      {labels &&
        slots.map((slot, i) => (
          <span
            key={`${text[i]}-${i}`}
            aria-hidden="true"
            className={`settle-in absolute left-0 top-0 text-2xs font-semibold sm:text-sm ${ink}`}
            style={
              {
                left: slot.x + 8,
                top: slot.y + slot.h + 7,
                '--delay': `${520 + i * 60}ms`,
              } as React.CSSProperties
            }
          >
            {SIGNALS[text[i]]?.name}
          </span>
        ))}
    </div>
  );
}
