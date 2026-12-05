'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { MaritimeDashboardIcon } from '@/components/icons/maritime';

export interface CEFRMilestone {
  code: string;
  label: string;
  minScore: number;
}

export const CEFR_JOURNEY_MILESTONES: CEFRMilestone[] = [
  { code: 'A1', label: 'Beginner', minScore: 0 },
  { code: 'A2', label: 'Elementary', minScore: 40 },
  { code: 'B1', label: 'Intermediate', minScore: 55 },
  { code: 'B1+', label: 'Strong Int.', minScore: 65 },
  { code: 'B2', label: 'Upper Int.', minScore: 70 },
  { code: 'C1', label: 'Advanced', minScore: 85 },
  { code: 'C2', label: 'Proficient', minScore: 95 },
];

interface LearningJourneyProps {
  currentLevel: string;
  totalPoints?: number;
  showCta?: boolean;
  compact?: boolean;
}

export default function LearningJourney({
  currentLevel,
  totalPoints = 0,
  showCta = true,
  compact = false,
}: LearningJourneyProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  const normalizedCode = (currentLevel || 'A1').toUpperCase();
  const activeIdx = Math.max(
    0,
    CEFR_JOURNEY_MILESTONES.findIndex((m) => m.code === normalizedCode)
  );
  const progressRatio = activeIdx / (CEFR_JOURNEY_MILESTONES.length - 1);
  const activeMilestone = CEFR_JOURNEY_MILESTONES[activeIdx] || CEFR_JOURNEY_MILESTONES[0];
  const nextMilestone = CEFR_JOURNEY_MILESTONES[activeIdx + 1] || null;

  useEffect(() => {
    if (hasAnimated.current || !trackRef.current || typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      hasAnimated.current = true;
      return;
    }

    hasAnimated.current = true;
    const ctx = gsap.context(() => {
      gsap.from('.journey-progress-line', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.75,
        ease: 'power3.out',
      });
      gsap.from('.journey-compass-mark', {
        rotate: -45,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, trackRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={trackRef}
      className={`space-y-3.5 ${
        compact ? '' : 'bg-white border border-[#DDE2EC] rounded-lg p-5 sm:p-6'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="journey-compass-mark w-7 h-7 rounded-md bg-[#E8EDFC] text-[#2949B8] flex items-center justify-center shrink-0">
            <MaritimeDashboardIcon size={15} />
          </span>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-sm sm:text-base font-semibold text-[#101D42]">
                Rute Jenjang CEFR · {activeMilestone.code}
              </span>
              <span className="text-xs text-[#667085]">
                {activeMilestone.label}
                {totalPoints > 0 ? ` · ${totalPoints} XP` : ''}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {nextMilestone && (
            <span className="text-[#667085]">
              Tahap berikutnya:{' '}
              <strong className="font-semibold text-[#101D42]">{nextMilestone.code}</strong>{' '}
              <span className="font-mono text-[11px]">(≥{nextMilestone.minScore}%)</span>
            </span>
          )}
          {showCta && (
            <Link
              href="/student/level"
              className="inline-flex items-center gap-1 font-semibold text-[#2949B8] hover:text-[#1E3A9A] transition-colors shrink-0"
            >
              <span>Detail</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Nautical Route Track with Waypoints */}
      <div className="relative pt-2.5 pb-0.5">
        <div
          aria-hidden="true"
          className="absolute left-4 right-4 top-[19px] h-[2px] border-t-2 border-dashed border-[#DDE2EC]"
        />
        <div
          aria-hidden="true"
          className="journey-progress-line absolute left-4 top-[19px] h-[2px] bg-[#2949B8]"
          style={{
            width: `calc(${progressRatio * 100}% - ${progressRatio > 0 ? '16px' : '0px'})`,
          }}
        />

        <ol className="relative z-10 grid grid-cols-7 gap-1">
          {CEFR_JOURNEY_MILESTONES.map((step, idx) => {
            const isPassed = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            const isPassingBenchmark = step.code === 'B2' && !isCurrent && !isPassed;

            return (
              <li key={step.code} className="flex flex-col items-center text-center">
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center border-2 transition-all ${
                    isCurrent
                      ? 'bg-[#2949B8] border-[#2949B8] ring-4 ring-[#E8EDFC]'
                      : isPassed
                      ? 'bg-[#101D42] border-[#101D42]'
                      : isPassingBenchmark
                      ? 'bg-[#FBF5E6] border-[#D8B66B]'
                      : 'bg-white border-[#CBD5E1]'
                  }`}
                >
                  {(isCurrent || isPassed) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </div>

                <span
                  className={`mt-1.5 font-mono text-[11px] tabular-nums ${
                    isCurrent
                      ? 'font-bold text-[#2949B8]'
                      : isPassed
                      ? 'font-semibold text-[#101D42]'
                      : isPassingBenchmark
                      ? 'font-semibold text-[#A66D16]'
                      : 'font-medium text-[#8490A4]'
                  }`}
                >
                  {step.code}
                </span>
                <span className="hidden sm:block text-[10px] text-[#8490A4] truncate max-w-full">
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
