'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';

/** Rute yang memakai transisi. Portal siswa dan admin sengaja tidak, supaya kerja tetap cepat. */
const PUBLIC_ROUTES = new Set(['/', '/login', '/register', '/verify']);
const MAX_WAIT = 3500;

/**
 * Transisi antarhalaman publik: bendera berekor melintas dari kiri ke kanan,
 * rute berganti di belakangnya, lalu bendera itu keluar layar.
 */
export default function RouteCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const open = useCallback(() => {
    const root = rootRef.current;
    if (!root || pending.current === null) return;
    pending.current = null;
    window.clearTimeout(timer.current);
    const sheets = root.children;
    gsap.to(sheets, {
      xPercent: 118,
      duration: 0.75,
      ease: 'power3.inOut',
      stagger: { each: 0.07, from: 'end' },
      onComplete: () => {
        gsap.set(sheets, { xPercent: -118 });
        root.style.visibility = 'hidden';
      },
    });
  }, []);

  useEffect(() => {
    if (pending.current !== null && pathname === pending.current) {
      const id = window.setTimeout(open, 60);
      return () => window.clearTimeout(id);
    }
  }, [pathname, open]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.set(root.children, { xPercent: -118 });

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as HTMLElement | null)?.closest('a');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      if (!PUBLIC_ROUTES.has(url.pathname) || !PUBLIC_ROUTES.has(window.location.pathname)) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      event.preventDefault();
      if (pending.current !== null) return;
      pending.current = url.pathname;
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      root.style.visibility = 'visible';
      gsap.fromTo(
        root.children,
        { xPercent: -118 },
        {
          xPercent: 0,
          duration: 0.6,
          ease: 'power3.inOut',
          stagger: 0.07,
          onComplete: () => router.push(href),
        }
      );
      // Jaringan lambat tidak boleh membuat layar tertutup selamanya.
      timer.current = window.setTimeout(open, MAX_WAIT);
    };

    // Fase capture: berjalan sebelum penangan klik milik next/link.
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.clearTimeout(timer.current);
    };
  }, [router, open]);

  const shape = 'polygon(0 0, 100% 0, 88% 50%, 100% 100%, 0 100%)';

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[200] overflow-hidden no-print"
      style={{ visibility: 'hidden' }}
    >
      <div className="absolute inset-y-0 -left-[6vw] w-[122vw] bg-buoy" style={{ clipPath: shape }} />
      <div className="absolute inset-y-0 -left-[6vw] w-[122vw] bg-signal" style={{ clipPath: shape }} />
      <div className="absolute inset-y-0 -left-[6vw] w-[122vw] bg-hull" style={{ clipPath: shape }} />
    </div>
  );
}
