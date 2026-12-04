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
    <div className={`space-y-4 ${compact ? '' : 'bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6'}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0284C7]">
            Progres Jenjang CEFR Maritim
          </p>
          <div className="flex items-baseline gap-2.5 mt-0.5">
            <span className="font-heading text-lg sm:text-xl font-bold text-[#081B32]">
              Level {activeMilestone.code}
            </span>
            <span className="text-xs font-medium text-[#64748B]">
              {activeMilestone.label}
              {totalPoints > 0 ? ` · ${totalPoints} XP` : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {nextMilestone && (
            <span className="text-xs text-[#64748B]">
              Target berikutnya:{' '}
              <strong className="font-semibold text-[#081B32]">{nextMilestone.code}</strong>{' '}
              (Min. {nextMilestone.minScore}%)
            </span>
          )}
          {showCta && (
            <Link
              href="/student/level"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:text-[#0369A1] transition-colors shrink-0"
            >
              <span>Detail Jenjang</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Minimalist Nautical Route Track */}
      <div className="relative pt-3 pb-1">
        {/* Track Base Line */}
        <div
          aria-hidden="true"
          className="absolute left-3 right-3 top-[22px] h-[2px] bg-[#E2E8F0]"
        />
        {/* Completed Nautical Course Line */}
        <div
          aria-hidden="true"
          className="absolute left-3 top-[22px] h-[2px] bg-[#0284C7] transition-all duration-500"
          style={{ width: `calc(${progressPercent}% - ${progressPercent > 0 ? '12px' : '0px'})` }}
        />

        <ol className="relative z-10 grid grid-cols-7 gap-1">
          {CEFR_JOURNEY_MILESTONES.map((step, idx) => {
            const isPassed = idx < activeIdx;
            const isCurrent = idx === activeIdx;

            return (
              <li key={step.code} className="flex flex-col items-center text-center">
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all ${
                    isCurrent
                      ? 'bg-[#0284C7] border-[#0284C7] ring-4 ring-[#EBF5FF]'
                      : isPassed
                      ? 'bg-[#081B32] border-[#081B32]'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {(isCurrent || isPassed) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </div>

                <span
                  className={`mt-2 font-mono text-[11px] sm:text-xs tabular-nums ${
                    isCurrent
                      ? 'font-bold text-[#0284C7]'
                      : isPassed
                      ? 'font-semibold text-[#081B32]'
                      : 'font-medium text-slate-400'
                  }`}
                >
                  {step.code}
                </span>
                <span className="hidden sm:block text-[10px] text-slate-400 mt-0.5 truncate max-w-full">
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
