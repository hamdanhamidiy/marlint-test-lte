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
  highlightTag?: string;
  className?: string;
}

/**
 * V6 Maritime Editorial Assessment Card
 * Consistent 16:10 photographic frame, number-led monospace indexing,
 * single access/price state (no duplication), and refined Motion 07 hover choreography.
 */
export default function AssessmentCard({
  test,
  isUnlocked,
  highlightTag,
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
      className={`group bg-white border border-[#DDE2EC] hover:border-[#2949B8]/55 rounded-lg overflow-hidden flex flex-col justify-between transition-[border-color,box-shadow] duration-200 hover:shadow-[0_16px_34px_-22px_rgba(9,19,46,0.26)] ${className}`}
    >
      <div>
        {/* 16:10 Human-Centered Maritime Crew Photograph with Motion 07 Hover */}
        <Link
          href={targetHref}
          data-cursor-area="editorial"
          data-cursor-theme="dark"
          data-cursor-label={isUnlocked ? 'MULAI' : 'LIHAT'}
          className="relative block aspect-[16/10] w-full overflow-hidden bg-[#09132E]"
        >
          <img
            src={media.image}
            alt={media.alt}
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045] group-hover:-translate-y-0.5"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#09132E]/50 via-transparent to-transparent"
          />
          {/* Subtle animated Royal Blue bottom hairline mask accent on hover */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[2px] bg-[#2949B8] scale-x-0 origin-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
          />
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#09132E]/85 text-white font-mono text-[11px] font-semibold tracking-wider tabular-nums">
            {String(test.test_number).padStart(2, '0')}
          </span>
          {highlightTag && (
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-[#2949B8] text-white font-mono text-[10px] font-semibold uppercase tracking-wider">
              {highlightTag}
            </span>
          )}
        </Link>

        {/* Editorial Card Content */}
        <div className="p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#2949B8] truncate">
              <CategoryIcon size={14} className="shrink-0" />
              <span className="truncate">{media.categoryLabel}</span>
            </span>

            <span
              className={`inline-flex items-center gap-1 font-semibold shrink-0 tabular-nums ${
                isFree
                  ? 'text-[#16835B]'
                  : isUnlocked
                  ? 'text-[#2949B8]'
                  : 'text-[#101D42]'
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
                  <Lock className="w-3 h-3 text-[#8490A4]" />
                  <span>{formatPriceIDR(test.price)}</span>
                </>
              )}
            </span>
          </div>

          <h3 className="font-heading text-[16px] font-semibold text-[#101D42] leading-snug tracking-[-0.02em] group-hover:text-[#2949B8] transition-colors line-clamp-2">
            <Link href={targetHref}>{formattedName}</Link>
          </h3>

          <p className="text-xs text-[#667085] leading-relaxed line-clamp-2">
            {test.description || media.focusSummary}
          </p>
        </div>
      </div>

      {/* Aligned Compact Footer */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-[#DDE2EC]/70 space-y-2.5">
        <p className="font-mono text-[11px] text-[#667085] tabular-nums">
          {duration} menit · {totalQuestions} soal · Min. {passingGrade}%
        </p>

        <Link
          href={targetHref}
          className={`w-full inline-flex items-center justify-between px-3.5 py-2 rounded-md text-xs font-semibold transition-colors duration-200 ${
            isUnlocked
              ? 'bg-[#101D42] hover:bg-[#2949B8] text-white'
              : 'bg-[#F6F7F9] hover:bg-[#2949B8] text-[#101D42] hover:text-white border border-[#DDE2EC] hover:border-[#2949B8]'
          }`}
        >
          <span>{isUnlocked ? 'Mulai asesmen' : 'Buka akses paket'}</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
