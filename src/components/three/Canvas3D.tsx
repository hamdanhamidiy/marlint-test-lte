'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Disposable {
  dispose: () => void;
}

interface Canvas3DProps<T extends Disposable> {
  /** Membuat adegan. Modul three.js harus dimuat di dalamnya, supaya tidak membebani halaman lain. */
  create: (canvas: HTMLCanvasElement) => Promise<T>;
  /** Dipanggil begitu adegannya siap, lalu `null` saat dibongkar. */
  onScene?: (scene: T | null) => void;
  /** Kunci yang bila berubah membangun ulang adegan. */
  id: string;
  label: string;
  className?: string;
  /** Tampil kalau perangkat tidak mendukung WebGL. */
  fallback?: React.ReactNode;
}

/** Kanvas 3D: dimuat setelah halaman tenang dan hanya saat akan terlihat. */
export default function Canvas3D<T extends Disposable>({ create, onScene, id, label, className = '', fallback }: Canvas3DProps<T>) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const make = useRef(create);
  const report = useRef(onScene);
  make.current = create;
  report.current = onScene;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let scene: T | null = null;
    let alive = true;
    let idle = 0;

    const build = () => {
      make
        .current(canvas)
        .then((made) => {
          if (!alive) {
            made.dispose();
            return;
          }
          scene = made;
          report.current?.(made);
        })
        .catch(() => alive && setFailed(true));
    };
    const view = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        view.disconnect();
        // Beri giliran dulu untuk isi halaman dan animasi masuknya.
        idle = window.setTimeout(() => {
          if ('requestIdleCallback' in window) window.requestIdleCallback(() => alive && build(), { timeout: 700 });
          else build();
        }, 260);
      },
      { rootMargin: '200px' }
    );
    view.observe(canvas);

    return () => {
      alive = false;
      window.clearTimeout(idle);
      view.disconnect();
      report.current?.(null);
      scene?.dispose();
    };
  }, [id]);

  if (failed) return <div className={`h-full w-full ${className}`}>{fallback}</div>;
  return <canvas key={id} ref={ref} role="img" aria-label={label} className={`block h-full w-full touch-pan-y ${className}`} />;
}
