'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Lock, Unlock } from 'lucide-react';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { getAssessmentMedia } from './assessmentMedia';

interface AssessmentCardProps {
  test: MarlintTest;
  isUnlocked: boolean;
  className?: string;
}

export default function AssessmentCard({
  test,
  isUnlocked,
  className = '',
}: AssessmentCardProps) {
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

  return (
    <article
      className={`group bg-white border border-[#DDE2EC] hover:border-[#2949B8]/50 rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-[0_16px_36px_-22px_rgba(9,19,46,0.28)] ${className}`}
    >
      <div>
        {/* Editorial Photograph — Crisp Minimal Radius & Contextual Cursor */}
        <Link
          href={targetHref}
          data-cursor-area="editorial"
          data-cursor-theme="dark"
          data-cursor-label={isUnlocked ? 'LIHAT' : 'JELAJAHI'}
          className="relative block aspect-[16/10] w-full overflow-hidden bg-[#09132E]"
        >
          <img
            src={media.image}
            alt={media.alt}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#09132E]/65 via-[#09132E]/10 to-transparent"
          />

          <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-[#09132E]/85 text-white font-mono text-[11px] font-semibold tracking-wider tabular-nums">
            {String(test.test_number).padStart(2, '0')}
          </span>

          <span
            className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold ${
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
                <span>Gratis</span>
              </>
            ) : isUnlocked ? (
              <>
                <Unlock className="w-3 h-3" />
                <span>Terbuka</span>
              </>
            ) : (
              <>
                <Lock className="w-3 h-3 text-[#667085]" />
                <span className="tabular-nums">{formatPriceIDR(test.price)}</span>
              </>
            )}
          </span>
        </Link>

        {/* Swiss Editorial Card Body */}
        <div className="p-5 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#2949B8]">
            <CategoryIcon size={14} className="shrink-0" />
            <span className="truncate">{media.categoryLabel}</span>
          </div>

          <h3 className="font-heading text-[16px] font-semibold text-[#101D42] leading-snug group-hover:text-[#2949B8] transition-colors line-clamp-2">
            <Link href={targetHref}>{formattedName}</Link>
          </h3>

          <p className="text-xs text-[#667085] leading-relaxed line-clamp-2">
            {test.description || media.focusSummary}
          </p>
        </div>
      </div>

      {/* Compact Single Metadata Line & Primary CTA */}
      <div className="px-5 pb-5 pt-3 border-t border-[#DDE2EC]/70 space-y-3">
        <p className="font-mono text-[11px] text-[#667085] tabular-nums">
          {duration} menit · {totalQuestions} soal · Min. {passingGrade}%
        </p>

        <Link
          href={targetHref}
          className={`w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-md text-xs font-semibold transition-colors ${
            isUnlocked
              ? 'bg-[#101D42] hover:bg-[#2949B8] text-white'
              : 'bg-[#F6F7F9] hover:bg-[#2949B8] text-[#101D42] hover:text-white border border-[#DDE2EC] hover:border-[#2949B8]'
          }`}
        >
          <span>{isUnlocked ? 'Mulai asesmen' : `Buka akses · ${formatPriceIDR(test.price)}`}</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
