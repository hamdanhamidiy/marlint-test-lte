'use client';

import React, { useEffect, useRef } from 'react';
import { gsap, MOTION_OK } from '@/components/motion/gsap';
import { CEFR_SCALE, EXAM_FORMAT } from '@/lib/packages';
import Ship from '@/components/illustrations/Ship';

interface LearningJourneyProps {
  currentLevel: string;
  /** Skor ujian terakhir. Tanpa skor, kapal masih di dermaga. */
  score?: number | null;
  className?: string;
}

/**
 * Rute dari skor 0 sampai 100. Tiap level punya satu pelabuhan di rute itu, dan
 * kapal berlayar ke skor terakhir peserta.
 */
export default function LearningJourney({ currentLevel, score, className = '' }: LearningJourneyProps) {
  const rootRef = useRef<HTMLElement>(null);
  const position = score == null ? 0 : Math.min(100, Math.max(0, score));
  const next = CEFR_SCALE.find((level) => level.min > position);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        root.querySelector('[data-ship]'),
        // `x: 0` perlu: GSAP membaca translateX awal sebagai piksel, lalu menambahkannya lagi.
        { x: 0, xPercent: 0 },
        {
          x: 0,
          xPercent: position,
          duration: 0.9 + position * 0.012,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: root, start: 'top 90%', once: true },
        }
      );
    });
    return () => mm.revert();
  }, [position]);

  return (
    <section
      ref={rootRef}
      data-tone="dark"
      className={`relative overflow-hidden rounded-window bg-hull text-white ${className}`}
      aria-label="Rute level CEFR"
    >
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 px-6 pt-6 sm:px-8 sm:pt-7">
        <h2 className="wide text-[clamp(1.4rem,2vw,1.9rem)]">
          {score == null ? 'Kapal Anda masih di dermaga' : `Skor terakhir ${position}, level ${currentLevel}`}
        </h2>
        <p className="text-[0.98rem] text-sky-200">
          {score == null
            ? 'Selesaikan satu ujian untuk mulai berlayar.'
            : next
              ? `Butuh skor ${next.min} untuk ${next.code}.`
              : 'Ini level tertinggi.'}
        </p>
      </div>

      <div className="relative mx-[9%] mt-3 h-40 sm:mx-[8%] sm:h-44" aria-hidden="true">
        {/* Rute: titik-titik untuk seluruh jalur, garis penuh untuk yang sudah ditempuh. */}
        <span className="absolute inset-x-0 top-[58%] h-[3px] -translate-y-1/2 bg-[radial-gradient(circle,rgb(var(--sky-400))_1.4px,transparent_1.7px)] bg-[length:11px_3px]" />
        <span className="absolute inset-x-0 top-[58%] h-[3px] -translate-y-1/2 overflow-hidden rounded-full">
          <span className="fill-bar block h-full rounded-full bg-signal-soft" style={{ width: `${position}%` }} />
        </span>

        {CEFR_SCALE.slice(1).map((level) => {
          const reached = score != null && position >= level.min;
          const pass = level.min === EXAM_FORMAT.passing;
          return (
            <span key={level.code} className="absolute top-[58%]" style={{ left: `${level.min}%` }}>
              <span
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-hull ${pass ? 'h-6 w-6' : 'h-[1.1rem] w-[1.1rem]'} ${
                  reached ? 'bg-white' : 'bg-sky-400'
                }`}
              />
              <span className={`absolute bottom-7 -translate-x-1/2 text-2xs font-semibold sm:text-base ${reached ? 'text-white' : 'text-sky-300'}`}>{level.code}</span>
              <span className={`font-data absolute top-6 -translate-x-1/2 text-2xs sm:text-sm ${pass ? 'font-semibold text-white' : 'text-sky-300'}`}>{level.min}</span>
            </span>
          );
        })}

        <span data-ship className="absolute inset-x-0 top-[58%] block will-change-transform" style={{ transform: `translate(${position}%, 0)` }}>
          <span className="absolute -ml-[4.4rem] block aspect-[2333/446] w-[4.6rem] -translate-y-1/2 sm:-ml-[8.6rem] sm:w-[9rem]">
            <span className="apung absolute inset-0" style={{ '--ayun': '2px', '--lama': '3.2s' } as React.CSSProperties}>
              <Ship sizes="150px" shadow="dark" />
            </span>
          </span>
        </span>
      </div>
    </section>
  );
}
