'use client';

import React, { useEffect, useRef } from 'react';
import ShipArt from '@/components/fleet/ShipArt';
import SeaLayer from '@/components/fleet/Sea';
import { gsap, MOTION_OK } from '@/components/motion/gsap';
import { CEFR_SCALE, EXAM_FORMAT } from '@/lib/packages';

interface LearningJourneyProps {
  currentLevel: string;
  /** Skor ujian terakhir. Tanpa skor, kapal masih di dermaga. */
  score?: number | null;
  className?: string;
}

/**
 * Alur pelayaran dari skor 0 sampai 100. Pelampung berdiri di ambang skor tiap
 * level, kapal berada di skor terakhir peserta.
 */
export default function LearningJourney({ currentLevel, score, className = '' }: LearningJourneyProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const position = score == null ? 0 : Math.min(100, Math.max(0, score));
  const next = CEFR_SCALE.find((level) => level.min > position);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        root.querySelector('[data-ship]'),
        { left: '0%' },
        {
          left: `${position}%`,
          duration: 0.6 + position * 0.018,
          ease: 'power3.out',
          scrollTrigger: { trigger: root, start: 'top 88%', once: true },
        }
      );
    });
    return () => mm.revert();
  }, [position]);

  return (
    <section ref={rootRef} className={`border border-line bg-white p-5 sm:p-7 ${className}`} aria-label="Rute level CEFR">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <h2 className="semiwide text-xl font-bold">
          {score == null ? 'Kapal Anda masih di dermaga' : `Skor terakhir ${position}, level ${currentLevel}`}
        </h2>
        <p className="text-sm text-ink-2">
          {score == null
            ? 'Selesaikan satu ujian untuk mulai berlayar.'
            : next
              ? `Butuh skor ${next.min} untuk ${next.code}.`
              : 'Ini level tertinggi.'}
        </p>
      </div>

      <div className="relative mt-5 h-32 overflow-hidden bg-gradient-to-b from-sky-100 to-sky-50 sm:h-36" aria-hidden="true">
        <div className="absolute inset-x-[7%] bottom-0 top-0 sm:inset-x-[5%]">
          {CEFR_SCALE.slice(1).map((level) => {
            const reached = position >= level.min && score != null;
            const pass = level.min === EXAM_FORMAT.passing;
            return (
              <span
                key={level.code}
                className="absolute bottom-[2.1rem] flex -translate-x-1/2 flex-col items-center"
                style={{ left: `${level.min}%` }}
              >
                <span className={`mb-1 text-2xs font-semibold sm:text-xs ${reached ? 'text-hull' : 'text-ink-2'}`}>
                  {level.code}
                </span>
                <span
                  className={`block w-[7px] ${pass ? 'h-10' : 'h-6'} ${reached ? 'bg-signal' : pass ? 'bg-flagred' : 'bg-ink-3/45'}`}
                  style={{ clipPath: 'polygon(28% 0, 72% 0, 100% 100%, 0 100%)' }}
                />
              </span>
            );
          })}
          <span
            data-ship
            className="absolute bottom-[1.75rem] w-[5.5rem] -translate-x-1/2 sm:w-[8rem]"
            style={{ left: `${position}%` }}
          >
            <span className="ship-bob block">
              <ShipArt number={1} className="block w-full" />
            </span>
          </span>
        </div>
        <SeaLayer className="bottom-0 h-10" fill="rgb(var(--signal))" length={120} swell={4} period={8} />
      </div>

      <div className="relative mx-[7%] mt-2 h-5 sm:mx-[5%]" aria-hidden="true">
        {[0, ...CEFR_SCALE.slice(1).map((level) => level.min), 100].map((mark) => (
          <span
            key={mark}
            className={`font-data absolute -translate-x-1/2 text-2xs sm:text-xs ${
              mark === EXAM_FORMAT.passing ? 'font-bold text-hull' : 'text-ink-2'
            }`}
            style={{ left: `${mark}%` }}
          >
            {mark}
          </span>
        ))}
      </div>
    </section>
  );
}
