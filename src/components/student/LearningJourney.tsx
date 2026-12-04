'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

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
  const normalizedCode = (currentLevel || 'A1').toUpperCase();
  const activeIdx = Math.max(
    0,
    CEFR_JOURNEY_MILESTONES.findIndex((m) => m.code === normalizedCode)
  );
  const progressPercent = (activeIdx / (CEFR_JOURNEY_MILESTONES.length - 1)) * 100;
  const activeMilestone = CEFR_JOURNEY_MILESTONES[activeIdx] || CEFR_JOURNEY_MILESTONES[0];
  const nextMilestone = CEFR_JOURNEY_MILESTONES[activeIdx + 1] || null;

  return (
    <div className={`space-y-4 ${compact ? '' : 'bg-white border border-[#DDE2EC] rounded-lg p-5 sm:p-6'}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#2949B8]">
            Voyage Milestones · CEFR
          </p>
          <div className="flex items-baseline gap-2.5 mt-0.5">
            <span className="font-heading text-lg sm:text-xl font-semibold text-[#101D42]">
              Level {activeMilestone.code}
            </span>
            <span className="text-xs font-medium text-[#667085]">
              {activeMilestone.label}
              {totalPoints > 0 ? ` · ${totalPoints} XP` : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {nextMilestone && (
            <span className="text-xs text-[#667085]">
              Target berikutnya:{' '}
              <strong className="font-semibold text-[#101D42]">{nextMilestone.code}</strong>{' '}
              (Min. {nextMilestone.minScore}%)
            </span>
          )}
          {showCta && (
            <Link
              href="/student/level"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2949B8] hover:text-[#1E3A9A] transition-colors shrink-0"
            >
              <span>Detail Jenjang</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Minimalist Swiss Nautical Route Track */}
      <div className="relative pt-3 pb-1">
        <div
          aria-hidden="true"
          className="absolute left-3 right-3 top-[22px] h-[2px] bg-[#DDE2EC]"
        />
        <div
          aria-hidden="true"
          className="absolute left-3 top-[22px] h-[2px] bg-[#2949B8] transition-all duration-500"
          style={{ width: `calc(${progressPercent}% - ${progressPercent > 0 ? '12px' : '0px'})` }}
        />

        <ol className="relative z-10 grid grid-cols-7 gap-1">
          {CEFR_JOURNEY_MILESTONES.map((step, idx) => {
            const isPassed = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            const isTargetPass = step.code === 'B2' && !isCurrent && !isPassed;

            return (
              <li key={step.code} className="flex flex-col items-center text-center">
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all ${
                    isCurrent
                      ? 'bg-[#2949B8] border-[#2949B8] ring-4 ring-[#E8EDFC]'
                      : isPassed
                      ? 'bg-[#101D42] border-[#101D42]'
                      : isTargetPass
                      ? 'bg-white border-[#D8B66B]'
                      : 'bg-white border-[#CBD5E1]'
                  }`}
                >
                  {(isCurrent || isPassed) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </div>

                <span
                  className={`mt-2 font-mono text-[11px] sm:text-xs tabular-nums ${
                    isCurrent
                      ? 'font-bold text-[#2949B8]'
                      : isPassed
                      ? 'font-semibold text-[#101D42]'
                      : 'font-medium text-[#8490A4]'
                  }`}
                >
                  {step.code}
                </span>
                <span className="hidden sm:block text-[10px] text-[#8490A4] mt-0.5 truncate max-w-full">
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
