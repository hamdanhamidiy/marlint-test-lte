'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import Arrow from '@/components/ui/Arrow';
import Ship from '@/components/illustrations/Ship';
import DotSea from '@/components/motion/DotSea';
import HoistText from '@/components/motion/HoistText';
import { gsap, MOTION_OK } from '@/components/motion/gsap';
import PhotoBelt from './PhotoBelt';

interface FooterProps {
  ctaHref: string;
  ctaLabel: string;
  signedIn: boolean;
}

const LINKS = [
  { label: 'Departemen', href: '/#departemen' },
  { label: 'Coba soal', href: '/#coba' },
  { label: 'Paket ujian', href: '/#paket' },
  { label: 'Tentang LTE Cruise', href: '/#tentang' },
  { label: 'Tanya jawab', href: '/#tanya' },
  { label: 'Cek sertifikat', href: '/verify' },
];

/** Ajakan terakhir: sabuk foto kru, lalu kapal yang berangkat di laut malam. */
export default function Footer({ ctaHref, ctaLabel, signedIn }: FooterProps) {
  const seaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sea = seaRef.current;
    if (!sea) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        sea.querySelector('[data-ship]'),
        { xPercent: -72 },
        { xPercent: 34, ease: 'none', scrollTrigger: { trigger: sea, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <footer className="bg-white px-2 pb-2 sm:px-3 sm:pb-3">
      <div data-tone="dark" className="overflow-hidden rounded-[clamp(1.75rem,3.4vw,3.25rem)] bg-hull text-white">
        <div className="page-x mx-auto max-w-page pt-20 text-center lg:pt-28">
          <HoistText className="wide mx-auto max-w-[11em] text-hero">Kapalnya berangkat. Anda sudah siap?</HoistText>
          <p className="mx-auto mt-6 max-w-[28rem] text-lead text-sky-200">Kerjakan Test 1 sekarang. Gratis, dan hasilnya langsung keluar.</p>
          <Link href={ctaHref} className="btn mt-8">
            {ctaLabel}
            <Arrow />
          </Link>
        </div>

        <PhotoBelt className="mt-10 lg:mt-14" />

        <div ref={seaRef} className="relative mt-6 h-[17rem] sm:h-[21rem] lg:h-[25rem]">
          <div className="absolute inset-0 text-signal-soft/70">
            <DotSea gap={14} dot={2.6} />
          </div>
          <div data-ship className="absolute left-[12%] top-[26%] aspect-[2333/446] w-[76%] will-change-transform">
            <Ship label="Kapal pesiar berlayar, dilihat dari udara" shadow="dark" sizes="76vw" />
          </div>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-hull to-transparent" />
        </div>

        <div className="page-x mx-auto flex max-w-page flex-col gap-8 pb-9 lg:flex-row lg:items-center lg:justify-between">
          <Logo variant="light" subtitleText="LTE Cruise Kampung Inggris" />
          <nav aria-label="Tautan kaki halaman">
            <ul className="flex flex-wrap gap-x-7 gap-y-1 text-[0.98rem] font-medium text-sky-100">
              {LINKS.map((item) => (
                <li key={item.href} className="py-2">
                  <Link href={item.href} className="link-quiet">
                    {item.label}
                  </Link>
                </li>
              ))}
              {!signedIn && (
                <li className="py-2">
                  <Link href="/login" className="link-quiet">
                    Masuk
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </div>
        <p className="page-x mx-auto max-w-page border-t border-white/10 py-6 text-sm text-sky-300">
          © {new Date().getFullYear()} LTE Cruise Kampung Inggris, Pare. Simulasi latihan, bukan tes Marlins resmi. Foto: Pexels.
        </p>
      </div>
    </footer>
  );
}
