'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

interface ScrollApi {
  /** Menghentikan gulir, misalnya saat menu layar penuh terbuka. */
  hold: (held: boolean) => void;
  /** Menggulir halus ke posisi tertentu di halaman. */
  to: (y: number) => void;
}

const ScrollContext = createContext<ScrollApi>({ hold: () => {}, to: () => {} });

export const useSmoothScroll = () => useContext(ScrollContext);

/**
 * Gulir halus untuk beranda, hanya dengan tetikus atau touchpad. Kalau
 * perangkatnya ternyata tidak sanggup menjaga 45 bingkai per detik, gulir
 * dikembalikan ke milik peramban, jadi tidak pernah lebih berat dari biasanya.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  const api = useMemo<ScrollApi>(
    () => ({
      hold: (held) => {
        document.documentElement.style.overflow = held ? 'hidden' : '';
        if (held) lenisRef.current?.stop();
        else lenisRef.current?.start();
      },
      to: (y) => {
        if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: 1.1 });
        else {
          const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          window.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
        }
      },
    }),
    []
  );

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let tick: ((time: number) => void) | null = null;

    const drop = () => {
      if (tick) gsap.ticker.remove(tick);
      tick = null;
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };

    if (!calm && fine) {
      const lenis = new Lenis({ lerp: 0.115, autoRaf: false });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      let last = 0;
      let slow = 0;
      let seen = 0;
      tick = (time) => {
        lenis.raf(time * 1000);
        // Hanya bingkai saat sedang menggulir yang dihitung.
        if (last && lenis.isScrolling) {
          seen += 1;
          if (time - last > 1 / 45) slow += 1;
          if (seen >= 90) {
            if (slow / seen > 0.35) drop();
            seen = 0;
            slow = 0;
          }
        }
        last = time;
      };
      gsap.ticker.add(tick);
    }

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as HTMLElement | null)?.closest('a[href*="#"]');
      if (!(link instanceof HTMLAnchorElement)) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      const target = url.hash.length > 1 ? document.getElementById(url.hash.slice(1)) : null;
      if (!target) return;
      event.preventDefault();
      if (lenisRef.current) lenisRef.current.scrollTo(target, { offset: -72, duration: 1.2 });
      else target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      window.history.pushState(null, '', url.hash);
      // Pembaca layar dan keyboard ikut pindah ke bagian tujuan.
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);

    document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});

    return () => {
      drop();
      document.removeEventListener('click', onClick);
      document.documentElement.style.overflow = '';
    };
  }, []);

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}
