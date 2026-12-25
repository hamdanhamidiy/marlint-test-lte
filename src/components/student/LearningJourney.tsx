'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { SeaStrip } from '@/components/dashboard/PortalLoading';
import { gsap, MOTION_OK } from '@/components/motion/gsap';
import { CEFR_SCALE, EXAM_FORMAT } from '@/lib/packages';
import sisi from '../../../public/images/3d/kapal-sisi.webp';

interface LearningJourneyProps {
  currentLevel: string;
  /** Skor ujian terakhir. Tanpa skor, kapal masih di dermaga. */
  score?: number | null;
  className?: string;
}

/**
 * Pelayaran dari skor 0 sampai 100. Penanda berdiri di ambang skor tiap level,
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

      <div className="relative mt-2 h-44 sm:h-48" aria-hidden="true">
        <SeaStrip className="bottom-0 h-[4.75rem] text-signal/70" drift="22s" />
        <div className="absolute inset-x-[8%] bottom-0 top-0 sm:inset-x-[6%]">
          {CEFR_SCALE.slice(1).map((level) => {
            const reached = score != null && position >= level.min;
            const pass = level.min === EXAM_FORMAT.passing;
            return (
              <span
                key={level.code}
                className="absolute bottom-[4.25rem] flex -translate-x-1/2 flex-col items-center"
                style={{ left: `${level.min}%` }}
              >
                <span className={`mb-1.5 text-2xs font-semibold sm:text-sm ${reached ? 'text-white' : 'text-sky-300'}`}>
                  {level.code}
                </span>
                <span
                  className={`block w-[3px] rounded-full ${pass ? 'h-14' : 'h-8'} ${
                    pass ? 'bg-buoy' : reached ? 'bg-white' : 'bg-sky-400/60'
                  }`}
                />
              </span>
            );
          })}
          <span
            data-ship
            className="absolute inset-x-0 bottom-[2.9rem] block will-change-transform"
            style={{ transform: `translate(${position}%, 0)` }}
          >
            <span className="ship-bob relative -ml-12 block aspect-[1/0.42] w-24 sm:-ml-[5.5rem] sm:w-44">
              <Image src={sisi} alt="" fill sizes="180px" className="object-contain" />
            </span>
          </span>
        </div>
        <SeaStrip className="bottom-0 h-[3.9rem] text-signal" drift="13s" />
        <div className="absolute inset-x-[8%] bottom-3 h-6 sm:inset-x-[6%]">
          {[0, ...CEFR_SCALE.slice(1).map((level) => level.min), 100].map((mark) => (
            <span
              key={mark}
              className={`font-data absolute -translate-x-1/2 text-2xs sm:text-sm ${
                mark === EXAM_FORMAT.passing ? 'font-semibold text-white' : 'text-sky-100'
              }`}
              style={{ left: `${mark}%` }}
            >
              {mark}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
