'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Lock, Unlock } from 'lucide-react';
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
      className={`group bg-white border border-[#E2E8F0] hover:border-[#0284C7]/45 rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-[0_14px_32px_-18px_rgba(8,27,50,0.22)] ${className}`}
    >
      <div>
        {/* Editorial Photographic Visual Header */}
        <Link
          href={targetHref}
          data-cursor-area="editorial"
          data-cursor-theme="dark"
          data-cursor-label={isUnlocked ? 'MULAI' : 'LIHAT'}
          className="relative block aspect-[16/10] w-full overflow-hidden bg-[#081B32]"
        >
          <img
            src={media.image}
            alt={media.alt}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#081B32]/55 via-[#081B32]/10 to-transparent"
          />

          {/* Top-left Package Index */}
          <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-[#081B32]/80 backdrop-blur-xs text-white font-mono text-[11px] font-semibold tracking-wider tabular-nums">
            {String(test.test_number).padStart(2, '0')}
          </span>

          {/* Single Status Indicator (Top-right) */}
          <span
            className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold backdrop-blur-xs ${
              isFree
                ? 'bg-emerald-950/80 text-emerald-200 border border-emerald-400/30'
                : isUnlocked
                ? 'bg-[#081B32]/80 text-sky-200 border border-sky-400/30'
                : 'bg-white/95 text-[#081B32]'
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
                <Lock className="w-3 h-3 text-slate-500" />
                <span className="tabular-nums">{formatPriceIDR(test.price)}</span>
              </>
            )}
          </span>
        </Link>

        {/* Clean Editorial Body */}
        <div className="p-5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0284C7]">
            <CategoryIcon size={14} className="shrink-0" />
            <span className="truncate">{media.categoryLabel}</span>
          </div>

          <h3 className="font-heading text-[15px] font-bold text-[#081B32] leading-snug group-hover:text-[#0284C7] transition-colors line-clamp-2">
            <Link href={targetHref}>{formattedName}</Link>
          </h3>

          <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">
            {test.description || media.focusSummary}
          </p>
        </div>
      </div>

      {/* Compact Inline Metadata & Single Clear CTA */}
      <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3.5">
        <p className="text-[11px] text-[#64748B] font-medium tabular-nums">
          {duration} menit · {totalQuestions} soal · Min. {passingGrade}%
        </p>

        <Link
          href={targetHref}
          className={`w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
            isUnlocked
              ? 'bg-[#081B32] hover:bg-[#0284C7] text-white'
              : 'bg-[#F5F7FA] hover:bg-[#0284C7] text-[#081B32] hover:text-white border border-[#E2E8F0] hover:border-[#0284C7]'
          }`}
        >
          <span>{isUnlocked ? 'Mulai Asesmen' : `Buka Akses · ${formatPriceIDR(test.price)}`}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
