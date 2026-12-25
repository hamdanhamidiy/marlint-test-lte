'use client';

import React, { useEffect, useRef } from 'react';
import Image, { type StaticImageData } from 'next/image';
import Ship from '@/components/illustrations/Ship';
import HoistText from '@/components/motion/HoistText';
import Reveal from '@/components/motion/Reveal';
import { gsap, MOTION_OK, ScrollTrigger } from '@/components/motion/gsap';
import { EXAM_FORMAT } from '@/lib/packages';
import laptop from '../../../public/images/foto/perangkat-laptop.webp';
import phone from '../../../public/images/foto/perangkat-ponsel.webp';
import result from '../../../public/images/foto/perangkat-hasil.webp';

const ROUTE = 'M50 0C92 110 94 220 50 330S6 560 50 670 94 890 50 1000';

interface Stop {
  title: string;
  body: string;
  art: { src: StaticImageData; alt: string; className: string };
}

const STOPS: Stop[] = [
  {
    title: 'Daftar, lalu buka Test 1',
    body: 'Cukup nama dan email. Test 1 langsung terbuka tanpa biaya, dari ponsel atau laptop.',
    art: { src: phone, alt: 'Beranda portal siswa Marlins Test di layar ponsel', className: 'mx-auto w-[min(17rem,62vw)] lg:w-[19rem]' },
  },
  {
    title: `Kerjakan ${EXAM_FORMAT.questions} soal`,
    body: 'Grammar, vocabulary, waktu dan angka, reading, dan listening. Siapkan earphone untuk bagian audio.',
    art: { src: laptop, alt: 'Ruang ujian Marlins Test di layar laptop', className: 'w-full' },
  },
  {
    title: 'Terima hasil dan sertifikat',
    body: `Skor dan level CEFR keluar saat itu juga. Mulai skor ${EXAM_FORMAT.passing}, sertifikat ber-QR terbit dan bisa dicek agensi.`,
    art: { src: result, alt: 'Halaman hasil ujian di layar ponsel', className: 'mx-auto w-[min(17rem,62vw)] lg:w-[19rem]' },
  },
];

/** Tiga langkah yang berurutan, dilewati satu kapal mengikuti rutenya. */
export default function Voyage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const path = pathRef.current;
    const ship = shipRef.current;
    if (!root || !path || !ship) return;
    const mm = gsap.matchMedia();

    mm.add({ move: MOTION_OK, calm: '(prefers-reduced-motion: reduce)' }, (context) => {
      const { calm } = context.conditions as { calm: boolean };
      const lane = path.ownerSVGElement as SVGSVGElement;
      const COUNT = 160;
      let points: Array<{ x: number; y: number }> = [];

      // Rute direntangkan mengikuti tinggi bagian ini, jadi titiknya dihitung ulang tiap ukuran berubah.
      const sample = () => {
        const total = path.getTotalLength();
        const { clientWidth: w, clientHeight: h } = lane;
        points = Array.from({ length: COUNT + 1 }, (_, i) => {
          const p = path.getPointAtLength((total * i) / COUNT);
          return { x: (p.x / 100) * w, y: (p.y / 1000) * h };
        });
      };

      const put = (progress: number) => {
        if (!points.length) return;
        const at = Math.min(COUNT - 0.001, Math.max(0, progress * COUNT));
        const i = Math.floor(at);
        const a = points[i];
        const b = points[i + 1];
        const t = at - i;
        const ahead = points[Math.min(COUNT, i + 5)];
        const behind = points[Math.max(0, i - 4)];
        gsap.set(ship, {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          rotation: (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI,
        });
      };

      sample();
      put(calm ? 0.04 : 0);
      const state = { p: 0 };
      const run = () => put(state.p);
      if (!calm) {
        gsap.to(state, {
          p: 1,
          ease: 'none',
          onUpdate: run,
          scrollTrigger: {
            trigger: root,
            start: 'top 55%',
            end: 'bottom 60%',
            scrub: 0.5,
            onRefresh: () => {
              sample();
              run();
            },
          },
        });
      }
      ScrollTrigger.addEventListener('refresh', run);
      return () => ScrollTrigger.removeEventListener('refresh', run);
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="cara" aria-labelledby="judul-cara" className="overflow-hidden bg-white">
      <div className="page-x mx-auto max-w-page pb-16 pt-20 lg:pb-28 lg:pt-32">
        <HoistText id="judul-cara" className="wide mx-auto max-w-[13em] text-display text-hull lg:text-center">
          Dari daftar sampai sertifikat, tiga langkah.
        </HoistText>

        <div ref={rootRef} className="relative mt-16 lg:mt-40">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 1000"
            preserveAspectRatio="none"
            className="absolute left-0 top-0 h-full w-9 text-sky-300 sm:w-12 lg:left-1/2 lg:w-48 lg:-translate-x-1/2"
          >
            <path ref={pathRef} d={ROUTE} fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="1 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <div aria-hidden="true" className="absolute left-0 top-0 z-20 h-0 w-9 sm:w-12 lg:left-1/2 lg:w-48 lg:-translate-x-1/2">
            <div ref={shipRef} className="absolute left-0 top-0 h-0 w-0 will-change-transform">
              <div className="absolute aspect-[2333/446] w-[6.5rem] -translate-x-1/2 -translate-y-1/2 sm:w-32 lg:w-[15.5rem]">
                <Ship sizes="260px" />
              </div>
            </div>
          </div>

          <ol className="space-y-20 lg:space-y-24">
            {STOPS.map((stop, i) => {
              const flip = i % 2 === 1;
              return (
                <li
                  key={stop.title}
                  className="grid items-center gap-8 pl-14 sm:pl-20 lg:min-h-[30rem] lg:grid-cols-[1fr_1fr] lg:gap-[17rem] lg:pl-0"
                >
                  <Reveal className={flip ? 'lg:order-2' : 'lg:justify-self-end'}>
                    <div className="max-w-[25rem]">
                      <p className="font-data wide text-[clamp(3.25rem,5.4vw,5.25rem)] leading-none text-signal">{i + 1}</p>
                      <h3 className="wide mt-4 text-title text-hull">{stop.title}</h3>
                      <p className="mt-3 text-lg text-ink-2">{stop.body}</p>
                    </div>
                  </Reveal>
                  <Reveal kind="window" className={flip ? 'lg:order-1' : ''}>
                    <Image src={stop.art.src} alt={stop.art.alt} sizes="(min-width: 1024px) 42vw, 80vw" className={`h-auto ${stop.art.className}`} />
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
