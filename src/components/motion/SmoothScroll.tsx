'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

interface ScrollApi {
  /** Menghentikan gulir, misalnya saat menu layar penuh terbuka. */
  hold: (held: boolean) => void;
  to: (target: string | HTMLElement | number, offset?: number) => void;
}

const ScrollContext = createContext<ScrollApi>({ hold: () => {}, to: () => {} });

export const useSmoothScroll = () => useContext(ScrollContext);

/**
 * Gulir halus (Lenis) yang sinkron dengan ScrollTrigger. Hanya untuk halaman
 * publik dan hanya untuk mouse: layar sentuh memakai gulir asli perangkat.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  const api = useMemo<ScrollApi>(
    () => ({
      hold: (held) => {
        if (held) lenisRef.current?.stop();
        else lenisRef.current?.start();
        document.documentElement.style.overflow = held ? 'hidden' : '';
      },
      to: (target, offset = 0) => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { offset, duration: 1.3 });
          return;
        }
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const top =
          typeof target === 'number'
            ? target
            : (() => {
                const el = typeof target === 'string' ? document.querySelector(target) : target;
                return el ? el.getBoundingClientRect().top + window.scrollY : 0;
              })();
        window.scrollTo({ top: top + offset, behavior: reduced ? 'auto' : 'smooth' });
      },
    }),
    []
  );

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let lenis: Lenis | null = null;
    let raf: ((time: number) => void) | null = null;

    if (!reduced && fine) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        wheelMultiplier: 0.95,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      raf = (time) => lenis?.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    // Tautan jangkar di halaman yang sama ikut memakai gulir halus.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as HTMLElement | null)?.closest('a[href*="#"]');
      if (!(link instanceof HTMLAnchorElement)) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      const target = url.hash.length > 1 ? document.getElementById(url.hash.slice(1)) : null;
      if (!target) return;
      event.preventDefault();
      api.to(target);
      window.history.pushState(null, '', url.hash);
      // Pembaca layar dan keyboard ikut pindah ke bagian tujuan.
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => {});
    window.addEventListener('load', refresh);

    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('load', refresh);
      if (raf) gsap.ticker.remove(raf);
      lenis?.destroy();
      lenisRef.current = null;
      document.documentElement.style.overflow = '';
    };
  }, [api]);

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}
