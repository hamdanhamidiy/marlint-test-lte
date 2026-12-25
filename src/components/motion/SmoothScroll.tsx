'use client';

import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { ScrollTrigger } from './gsap';

interface ScrollApi {
  /** Menghentikan gulir, misalnya saat menu layar penuh terbuka. */
  hold: (held: boolean) => void;
}

const ScrollContext = createContext<ScrollApi>({ hold: () => {} });

export const useSmoothScroll = () => useContext(ScrollContext);

/**
 * Gulir memakai milik peramban: berjalan di luar utas JavaScript, jadi tetap
 * mulus walau halaman sedang sibuk. Di sini hanya tautan jangkar yang dihaluskan.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const api = useMemo<ScrollApi>(
    () => ({
      hold: (held) => {
        document.documentElement.style.overflow = held ? 'hidden' : '';
      },
    }),
    []
  );

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as HTMLElement | null)?.closest('a[href*="#"]');
      if (!(link instanceof HTMLAnchorElement)) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      const target = url.hash.length > 1 ? document.getElementById(url.hash.slice(1)) : null;
      if (!target) return;
      event.preventDefault();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      window.history.pushState(null, '', url.hash);
      // Pembaca layar dan keyboard ikut pindah ke bagian tujuan.
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      document.removeEventListener('click', onClick);
      document.documentElement.style.overflow = '';
    };
  }, []);

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}
