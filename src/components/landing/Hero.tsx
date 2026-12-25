'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Arrow from '@/components/ui/Arrow';
import { gsap, MOTION_OK } from '@/components/motion/gsap';
import { PHOTOS, type PhotoKey } from '@/lib/photos';

interface HeroProps {
  ctaHref: string;
  ctaLabel: string;
}

const VOICES: Array<{ key: PhotoKey; team: string; phrase: string }> = [
  { key: 'housekeeping', team: 'Housekeeping', phrase: 'Would you like me to make up your cabin now?' },
  { key: 'restaurant', team: 'Restoran', phrase: 'Do you have any food allergies, ma’am?' },
  { key: 'front-office', team: 'Front office', phrase: 'Welcome on board! May I see your boarding pass?' },
  { key: 'bar', team: 'Bar', phrase: 'Would you like your drink with ice?' },
  { key: 'galley', team: 'Galley', phrase: 'Chef, the fish for table nine is ready.' },
];

/** Layar pertama: laut dilihat dari jendela kabin yang terbuka penuh. */
export default function Hero({ ctaHref, ctaLabel }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
      });
      timeline
        .fromTo(
          root,
          { clipPath: 'inset(0px 0px 0px 0px round 0px)' },
          { clipPath: 'inset(0px 16px 0px 16px round 0px 0px 44px 44px)', ease: 'none', duration: 0.45 },
          0
        )
        .to(root.querySelector('[data-sea]'), { yPercent: 12, ease: 'none', duration: 1 }, 0)
        .to(root.querySelector('[data-copy]'), { yPercent: -10, ease: 'none', duration: 1 }, 0);
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      aria-labelledby="judul-utama"
      data-tone="dark"
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-hull-deep text-white"
    >
      <div data-sea className="absolute inset-x-0 top-0 h-[66svh] lg:h-full">
        <div className="window-open relative h-full w-full overflow-hidden">
          <Image
            src={PHOTOS.hospitality.src}
            alt="Kapal pesiar putih berlayar di laut biru saat matahari rendah"
            fill
            priority
            sizes="100vw"
            quality={85}
            className="slow-zoom object-cover object-[66%_50%]"
          />
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-hull-deep/70 to-transparent" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-hull-deep via-hull-deep/55 to-transparent" />
      </div>

      <div data-copy className="page-x relative mx-auto w-full max-w-page pb-8 pt-[46svh] lg:pb-12 lg:pt-40">
        <h1 id="judul-utama" className="wide text-[clamp(2.75rem,5.2vw,6rem)] leading-[0.96] tracking-[-0.045em]">
          <span className="hoist-line">
            <span>Siap Marlins Test,</span>
          </span>
          <span className="hoist-line">
            <span style={{ '--delay': '90ms' } as React.CSSProperties}>siap naik kapal.</span>
          </span>
        </h1>

        <div className="mt-7 flex flex-col gap-8 lg:mt-9 lg:flex-row lg:items-end lg:justify-between">
          <div className="settle-in max-w-[35rem]" style={{ '--delay': '260ms' } as React.CSSProperties}>
            <p className="text-lead text-sky-100">
              Latihan tes bahasa Inggris untuk calon kru hotel kapal pesiar: 60 soal seperti tes aslinya, dan level
              CEFR Anda keluar begitu selesai.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href={ctaHref} className="btn">
                {ctaLabel}
                <Arrow />
              </Link>
              <Link href="#coba" className="btn btn-glass">
                Coba 5 soal dulu
              </Link>
            </div>
          </div>
          <VoiceCard />
        </div>
      </div>
    </section>
  );
}

/** Kalimat kerja nyata tiap departemen, berganti pelan. Berhenti saat disentuh kursor. */
function VoiceCard() {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % VOICES.length), 4200);
    return () => window.clearInterval(timer);
  }, [held]);

  const voice = VOICES[index];

  return (
    <div
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      className="settle-in hidden w-[25rem] shrink-0 items-stretch gap-4 rounded-3xl bg-white p-3 text-hull lg:flex"
      style={{ '--delay': '520ms' } as React.CSSProperties}
    >
      <div className="relative w-28 shrink-0 overflow-hidden rounded-[1.15rem] bg-sky-200">
        {VOICES.map((item, i) => (
          <Image
            key={item.key}
            src={PHOTOS[item.key].src}
            alt=""
            fill
            sizes="112px"
            className={`object-cover transition-[clip-path] duration-700 ease-swap ${
              i === index ? 'z-10 [clip-path:inset(0_0_0_0)]' : '[clip-path:inset(100%_0_0_0)]'
            }`}
            style={{ objectPosition: PHOTOS[item.key].focus }}
          />
        ))}
      </div>
      <div className="flex min-h-[8.25rem] flex-1 flex-col justify-between py-1.5 pr-2">
        <p className="text-sm font-semibold text-signal">{voice.team}</p>
        <p key={index} lang="en" className="settle-in text-[1.2rem] font-medium leading-snug tracking-[-0.02em]">
          “{voice.phrase}”
        </p>
      </div>
    </div>
  );
}
