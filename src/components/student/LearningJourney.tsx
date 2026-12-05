'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { MaritimeDashboardIcon } from '@/components/icons/maritime';

gsap.registerPlugin(ScrollTrigger);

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

// Coordinates along the flowing nautical voyage curve (viewBox 0 0 840 96)
const WAYPOINT_COORDS = [
  { x: 48, y: 60 },
  { x: 172, y: 34 },
  { x: 296, y: 58 },
  { x: 420, y: 30 },
  { x: 544, y: 56 },
  { x: 668, y: 32 },
  { x: 792, y: 48 },
];

function buildSmoothVoyagePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

const FULL_ROUTE_PATH = buildSmoothVoyagePath(WAYPOINT_COORDS);

interface LearningJourneyProps {
  currentLevel: string;
  totalPoints?: number;
  showCta?: boolean;
  compact?: boolean;
}

/**
 * V6 Animated Maritime Voyage Route (Motion 05)
 * Flowing curved SVG nautical trajectory connecting actual CEFR milestones (A1–C2),
 * animated via stroke-dasharray/stroke-dashoffset when scrolled into view.
 * 100% legible without animation and respects prefers-reduced-motion.
 */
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
  const activeMilestone = CEFR_JOURNEY_MILESTONES[activeIdx] || CEFR_JOURNEY_MILESTONES[0];
  const nextMilestone = CEFR_JOURNEY_MILESTONES[activeIdx + 1] || null;

  const activeRoutePath =
    activeIdx > 0
      ? buildSmoothVoyagePath(WAYPOINT_COORDS.slice(0, activeIdx + 1))
      : '';

  useEffect(() => {
    if (hasAnimated.current || !trackRef.current || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasAnimated.current = true;
      return;
    }

    hasAnimated.current = true;
    const el = trackRef.current;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });

      const baseRoute = el.querySelector<SVGPathElement>('.voyage-route-base');
      const activeRoute = el.querySelector<SVGPathElement>('.voyage-route-active');

      if (baseRoute && typeof baseRoute.getTotalLength === 'function') {
        const baseLen = baseRoute.getTotalLength();
        tl.fromTo(
          baseRoute,
          { strokeDashoffset: baseLen * 0.25, opacity: 0.35 },
          {
            strokeDashoffset: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power2.out',
            clearProps: 'opacity,strokeDashoffset',
          },
          0
        );
      }

      if (activeRoute && typeof activeRoute.getTotalLength === 'function') {
        const len = activeRoute.getTotalLength();
        tl.fromTo(
          activeRoute,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'strokeDasharray,strokeDashoffset',
          },
          0.1
        );
      }

      tl.from(
        '.voyage-waypoint',
        {
          scale: 0.72,
          opacity: 0,
          duration: 0.42,
          stagger: 0.045,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
        0.12
      );

      // Brief one-time beacon pulse on current milestone (never continuous)
      tl.fromTo(
        '.voyage-current-beacon',
        { scale: 0.85, opacity: 0.9 },
        {
          scale: 1.45,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
        0.48
      );
    }, trackRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={trackRef}
      className={`space-y-4 ${
        compact ? '' : 'bg-white border border-[#DDE2EC] rounded-lg p-5 sm:p-6'
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-md bg-[#E8EDFC] text-[#2949B8] flex items-center justify-center shrink-0">
            <MaritimeDashboardIcon size={16} />
          </span>
          <div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <h3 className="font-heading text-sm sm:text-base font-semibold text-[#101D42]">
                Rute Jenjang CEFR · {activeMilestone.code}
              </h3>
              <span className="text-xs text-[#667085]">
                {activeMilestone.label}
                {totalPoints > 0 ? ` · ${totalPoints} XP` : ''}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3.5 text-xs">
          {nextMilestone && (
            <span className="text-[#667085]">
              Target berikutnya:{' '}
              <strong className="font-semibold text-[#101D42]">{nextMilestone.code}</strong>{' '}
              <span className="font-mono text-[11px] tabular-nums">
                (≥{nextMilestone.minScore}%)
              </span>
            </span>
          )}
          {showCta && (
            <Link
              href="/student/level"
              className="inline-flex items-center gap-1 font-semibold text-[#2949B8] hover:text-[#1E3A9A] transition-colors shrink-0"
            >
              <span>Detail jenjang</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Desktop / Tablet: Flowing Curved SVG Nautical Voyage Route */}
      <div className="hidden sm:block relative pt-1">
        <svg
          viewBox="0 0 840 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-[92px] overflow-visible"
          role="img"
          aria-label={`Rute progres jenjang CEFR saat ini pada posisi ${activeMilestone.code}`}
        >
          {/* Subtle architectural horizon guides */}
          <line
            x1="24"
            y1="48"
            x2="816"
            y2="48"
            stroke="#DDE2EC"
            strokeOpacity="0.65"
            strokeWidth="1"
            strokeDasharray="2 6"
          />

          {/* Full Dashed Nautical Course */}
          <path
            className="voyage-route-base"
            d={FULL_ROUTE_PATH}
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeDasharray="5 5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Actual Active Progress Arc */}
          {activeRoutePath && (
            <path
              className="voyage-route-active"
              d={activeRoutePath}
              stroke="#2949B8"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {/* Waypoint Checkpoints */}
          {CEFR_JOURNEY_MILESTONES.map((step, idx) => {
            const pt = WAYPOINT_COORDS[idx];
            const isPassed = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            const isPassingBenchmark = step.code === 'B2' && !isCurrent && !isPassed;

            return (
              <g key={step.code} className="voyage-waypoint" style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}>
                {isCurrent && (
                  <>
                    <circle
                      className="voyage-current-beacon"
                      cx={pt.x}
                      cy={pt.y}
                      r="14"
                      stroke="#2949B8"
                      strokeWidth="1.5"
                      fill="none"
                      style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}
                    />
                    <circle cx={pt.x} cy={pt.y} r="11" fill="#E8EDFC" />
                  </>
                )}

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isCurrent ? 6.5 : 5.5}
                  fill={
                    isCurrent
                      ? '#2949B8'
                      : isPassed
                      ? '#101D42'
                      : isPassingBenchmark
                      ? '#FBF5E6'
                      : '#FFFFFF'
                  }
                  stroke={
                    isCurrent
                      ? '#2949B8'
                      : isPassed
                      ? '#101D42'
                      : isPassingBenchmark
                      ? '#D8B66B'
                      : '#CBD5E1'
                  }
                  strokeWidth="2"
                />

                {(isCurrent || isPassed) && (
                  <circle cx={pt.x} cy={pt.y} r="2" fill="#FFFFFF" />
                )}

                {isPassingBenchmark && (
                  <text
                    x={pt.x}
                    y={pt.y - 13}
                    textAnchor="middle"
                    fill="#A66D16"
                    fontSize="9"
                    fontWeight="600"
                    fontFamily="var(--font-mono), monospace"
                  >
                    PASS 70%
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Aligned Waypoint Labels */}
        <ol className="grid grid-cols-7 gap-1 -mt-1">
          {CEFR_JOURNEY_MILESTONES.map((step, idx) => {
            const isPassed = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            const isPassingBenchmark = step.code === 'B2' && !isCurrent && !isPassed;

            return (
              <li key={step.code} className="text-center">
                <span
                  className={`block font-mono text-xs tabular-nums ${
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
                <span className="block text-[10px] text-[#8490A4] truncate">
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Mobile Compact Adaptive Track */}
      <div className="sm:hidden relative pt-2 pb-0.5">
        <div
          aria-hidden="true"
          className="absolute left-3 right-3 top-[15px] h-[2px] border-t-2 border-dashed border-[#DDE2EC]"
        />
        <ol className="relative z-10 grid grid-cols-7 gap-1">
          {CEFR_JOURNEY_MILESTONES.map((step, idx) => {
            const isPassed = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            const isPassingBenchmark = step.code === 'B2' && !isCurrent && !isPassed;

            return (
              <li key={step.code} className="flex flex-col items-center text-center">
                <div
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border-2 ${
                    isCurrent
                      ? 'bg-[#2949B8] border-[#2949B8] ring-4 ring-[#E8EDFC]'
                      : isPassed
                      ? 'bg-[#101D42] border-[#101D42]'
                      : isPassingBenchmark
                      ? 'bg-[#FBF5E6] border-[#D8B66B]'
                      : 'bg-white border-[#CBD5E1]'
                  }`}
                />
                <span
                  className={`mt-1.5 font-mono text-[10px] tabular-nums ${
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
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
