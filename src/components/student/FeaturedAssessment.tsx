'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Lock, Unlock } from 'lucide-react';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { getAssessmentMedia } from './assessmentMedia';

interface FeaturedAssessmentProps {
  test: MarlintTest;
  isUnlocked: boolean;
  eyebrow?: string;
}

/**
 * V4 Compact Featured Assessment Module (45% Text / 55% Human-Centered Crew Photo)
 * Target desktop height: 230-275px — balanced editorial prominence without dominating viewport.
 */
export default function FeaturedAssessment({
  test,
  isUnlocked,
  eyebrow = 'Paket Pilihan',
}: FeaturedAssessmentProps) {
  const media = getAssessmentMedia(test.test_number);
  const CategoryIcon = media.icon;
  const isFree = test.is_free;
  const formattedName = test.test_name
    ? test.test_name.replace(/Marlint/gi, 'Marlins')
    : `Marlins Test ${test.test_number}`;
  const targetHref = isUnlocked
    ? `/student/test/${test.test_number}`
    : `/student/checkout/${test.test_number}`;

  const totalQuestions =
    test.total_questions && test.total_questions >= 60 ? test.total_questions : 60;
  const duration = test.duration || 60;
  const passingGrade = test.passing_grade || 70;
  const paddedNum = String(test.test_number).padStart(2, '0');

  return (
    <article className="group rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-[#101D42]/15 bg-[#2949B8] text-white">
      {/* Left Royal Blue Swiss Typography Panel (~45% -> 5 cols) */}
      <div className="lg:col-span-5 relative p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-hidden bg-[#2949B8]">
        {/* Subtle Oversized Package Number */}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-1 -top-3 font-heading font-bold text-[92px] sm:text-[104px] leading-none tracking-[-0.05em] text-white/[0.08] tabular-nums"
        >
          {paddedNum}
        </span>

        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2 text-xs text-blue-100">
            <CategoryIcon size={14} className="text-[#D8B66B] shrink-0" />
            <span className="font-medium truncate">{media.categoryLabel}</span>
            <span className="text-white/35">·</span>
            <span className="font-mono text-[11px] text-[#E8EDFC] shrink-0">{eyebrow}</span>
          </div>

          <h2 className="font-heading text-lg sm:text-xl font-semibold text-white tracking-[-0.02em] leading-snug line-clamp-2">
            <Link href={targetHref} className="hover:text-[#E8EDFC] transition-colors">
              {formattedName}
            </Link>
          </h2>

          <p className="text-xs text-blue-100/90 leading-relaxed line-clamp-2">
            {test.description || media.focusSummary}
          </p>
        </div>

        <div className="relative z-10 space-y-3 pt-3.5 border-t border-white/15">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[11px] text-blue-100/90 tabular-nums">
              {duration} menit · {totalQuestions} soal · Min. {passingGrade}%
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold text-[11px] shrink-0 ${
                isFree || isUnlocked ? 'text-[#E8EDFC]' : 'text-[#D8B66B]'
              }`}
            >
              {isFree ? (
                <>
                  <Unlock className="w-3 h-3" />
                  <span>Gratis</span>
                </>
              ) : isUnlocked ? (
                <>
                  <Unlock className="w-3 h-3" />
                  <span>Terbuka</span>
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3" />
                  <span className="tabular-nums">{formatPriceIDR(test.price)}</span>
                </>
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={targetHref}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-white hover:bg-[#E8EDFC] text-[#101D42] text-xs font-semibold transition-colors"
            >
              <span>{isUnlocked ? 'Mulai asesmen' : 'Buka akses paket'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              href={`/student/test/${test.test_number}`}
              className="inline-flex items-center px-3.5 py-2 rounded-md bg-[#101D42]/45 hover:bg-[#09132E] border border-white/20 text-xs font-medium text-white transition-colors"
            >
              Rincian
            </Link>
          </div>
        </div>
      </div>

      {/* Right Human-Centered Maritime Crew Photography (~55% -> 7 cols, compact 230-268px height) */}
      <Link
        href={targetHref}
        data-cursor-area="editorial"
        data-cursor-theme="dark"
        data-cursor-label={isUnlocked ? 'MULAI' : 'LIHAT'}
        className="relative lg:col-span-7 h-[200px] sm:h-[235px] lg:h-[260px] overflow-hidden bg-[#09132E] block"
      >
        <img
          src={media.image}
          alt={media.alt}
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-[#09132E]/50 via-transparent to-transparent"
        />
        <span className="absolute bottom-3 left-3.5 px-2.5 py-0.5 rounded bg-[#09132E]/85 text-white font-mono text-[11px] font-semibold tracking-wider tabular-nums">
          PAKET {paddedNum}
        </span>
      </Link>
    </article>
  );
}
