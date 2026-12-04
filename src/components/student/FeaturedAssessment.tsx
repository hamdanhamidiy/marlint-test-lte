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
 * TechSphere x Transix Asymmetric Featured Assessment Module
 * Left: Royal Blue (#2949B8) architectural color block with oversized actual package number.
 * Right: Full-bleed edge-to-edge maritime photography with contextual cursor.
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
      {/* Left Royal Blue Swiss Typography Panel (5 cols) */}
      <div className="lg:col-span-5 relative p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-hidden bg-[#2949B8]">
        {/* Oversized Translucent Package Number Art Direction */}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-2 -top-4 font-heading font-bold text-[112px] sm:text-[136px] leading-none tracking-[-0.05em] text-white/[0.09] tabular-nums"
        >
          {paddedNum}
        </span>

        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E8EDFC]">
              {eyebrow}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-100">
              <CategoryIcon size={14} className="text-[#D8B66B]" />
              <span>{media.categoryLabel}</span>
            </span>
          </div>

          <h2 className="font-heading text-xl sm:text-2xl lg:text-[26px] font-semibold text-white tracking-[-0.025em] leading-snug">
            <Link href={targetHref} className="hover:text-[#E8EDFC] transition-colors">
              {formattedName}
            </Link>
          </h2>

          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed max-w-md">
            {test.description || media.focusSummary}
          </p>
        </div>

        <div className="relative z-10 space-y-4 pt-4 border-t border-white/15">
          <p className="font-mono text-xs text-blue-100/90 tabular-nums">
            {duration} menit · {totalQuestions} soal · Min. {passingGrade}%
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={targetHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white hover:bg-[#E8EDFC] text-[#101D42] text-xs sm:text-[13px] font-semibold transition-colors"
            >
              <span>{isUnlocked ? 'Mulai asesmen' : `Buka akses · ${formatPriceIDR(test.price)}`}</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              href={`/student/test/${test.test_number}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#101D42]/45 hover:bg-[#09132E] border border-white/20 text-xs font-medium text-white transition-colors"
            >
              <span>Rincian</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Right Photographic Visual Panel (7 cols) */}
      <Link
        href={targetHref}
        data-cursor-area="editorial"
        data-cursor-theme="dark"
        data-cursor-label={isUnlocked ? 'MULAI' : 'JELAJAHI'}
        className="relative lg:col-span-7 min-h-[230px] lg:min-h-[300px] overflow-hidden bg-[#09132E] block"
      >
        <img
          src={media.image}
          alt={media.alt}
          className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-[#09132E]/65 via-[#09132E]/10 to-transparent"
        />

        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded bg-[#09132E]/85 text-white font-mono text-[11px] font-semibold tracking-wider tabular-nums">
            PAKET {paddedNum}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold ${
              isFree
                ? 'bg-[#16835B] text-white'
                : isUnlocked
                ? 'bg-[#2949B8] text-white'
                : 'bg-white/95 text-[#101D42]'
            }`}
          >
            {isFree ? (
              <>
                <Unlock className="w-3 h-3" />
                <span>Akses Gratis</span>
              </>
            ) : isUnlocked ? (
              <>
                <Unlock className="w-3 h-3" />
                <span>Akses Terbuka</span>
              </>
            ) : (
              <>
                <Lock className="w-3 h-3 text-[#667085]" />
                <span className="tabular-nums">{formatPriceIDR(test.price)}</span>
              </>
            )}
          </span>
        </div>
      </Link>
    </article>
  );
}
