'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from './gsap';
import kapal from '../../../public/images/foto/kapal.webp';

/** Halaman publik yang berpindah lewat tirai. Portal sengaja tidak, supaya kerja sehari-hari tetap cepat. */
const PUBLIC = ['/', '/login', '/register', '/verify'];

/**
 * Transisi antar halaman publik: laut biru naik menutup layar sementara kapal
 * melintas, lalu terangkat dan menampilkan halaman baru. Hanya transform.
 */
export default function RouteCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);
  const covering = useRef(false);
  const timer = useRef(0);

  const lift = useRef(() => {});
  lift.current = () => {
    if (!covering.current) return;
    covering.current = false;
    window.clearTimeout(timer.current);
    gsap.to(rootRef.current, { yPercent: -108, duration: 0.7, ease: 'power3.inOut', delay: 0.06, overwrite: true });
  };

  useEffect(() => {
    // Beri satu bingkai supaya halaman baru sudah tergambar sebelum tirai terangkat.
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => lift.current()));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.('a[href]');
      if (!(link instanceof HTMLAnchorElement) || link.target === '_blank' || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      const here = window.location.pathname;
      if (url.origin !== window.location.origin || url.pathname === here || covering.current) return;
      if (!PUBLIC.includes(here) || !PUBLIC.includes(url.pathname)) return;

      event.preventDefault();
      event.stopPropagation();
      covering.current = true;
      const root = rootRef.current;
      gsap.set(root, { yPercent: 108, visibility: 'visible' });
      gsap.fromTo(shipRef.current, { xPercent: -160 }, { xPercent: 60, duration: 1.5, ease: 'power2.out' });
      gsap.to(root, {
        yPercent: 0,
        duration: 0.5,
        ease: 'power3.inOut',
        overwrite: true,
        onComplete: () => router.push(url.pathname + url.search + url.hash),
      });
      // Kalau halaman tujuan tidak pernah datang, layar tidak boleh terkunci.
      timer.current = window.setTimeout(() => lift.current(), 5000);
    };

    // Fase tangkap: mendahului navigasi bawaan next/link.
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.clearTimeout(timer.current);
    };
  }, [router]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="no-print pointer-events-none invisible fixed inset-x-0 -inset-y-[4vh] z-[180] overflow-hidden bg-signal will-change-transform"
    >
      <div ref={shipRef} className="absolute left-1/2 top-1/2 aspect-[2333/446] w-[min(34rem,70vw)] -translate-y-1/2">
        <Image src={kapal} alt="" fill sizes="34rem" className="object-contain" />
      </div>
    </div>
  );
}
