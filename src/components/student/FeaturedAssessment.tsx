'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Lock, Unlock } from 'lucide-react';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { getAssessmentMedia } from './assessmentMedia';

interface FeaturedAssessmentProps {
  test: MarlintTest;
  isUnlocked: boolean;
  eyebrow?: string;
}

export default function FeaturedAssessment({
  test,
  isUnlocked,
  eyebrow = 'Paket Rekomendasi Utama',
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

  return (
    <article className="group bg-white border border-[#E2E8F0] hover:border-[#0284C7]/45 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-all duration-300 hover:shadow-[0_16px_36px_-20px_rgba(8,27,50,0.2)]">
      {/* Left Photographic Showcase */}
      <Link
        href={targetHref}
        data-cursor-area="editorial"
        data-cursor-theme="dark"
        data-cursor-label={isUnlocked ? 'MULAI' : 'LIHAT'}
        className="relative lg:col-span-6 min-h-[220px] lg:min-h-[270px] overflow-hidden bg-[#081B32] block"
      >
        <img
          src={media.image}
          alt={media.alt}
          className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-[#081B32]/65 via-[#081B32]/15 to-transparent"
        />

        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded bg-[#081B32]/85 backdrop-blur-xs text-white font-mono text-[11px] font-semibold tracking-wider tabular-nums">
            PAKET {String(test.test_number).padStart(2, '0')} / 10
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold backdrop-blur-xs ${
              isFree
                ? 'bg-emerald-950/85 text-emerald-200 border border-emerald-400/30'
                : isUnlocked
                ? 'bg-[#081B32]/85 text-sky-200 border border-sky-400/30'
                : 'bg-white/95 text-[#081B32]'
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
                <Lock className="w-3 h-3 text-slate-500" />
                <span className="tabular-nums">{formatPriceIDR(test.price)}</span>
              </>
            )}
          </span>
        </div>
      </Link>

      {/* Right Editorial Details */}
      <div className="lg:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0284C7]">
              {eyebrow}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
              <CategoryIcon size={14} className="text-[#0284C7]" />
              <span>{media.categoryLabel}</span>
            </span>
          </div>

          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#081B32] tracking-[-0.02em] leading-snug group-hover:text-[#0284C7] transition-colors">
            <Link href={targetHref}>{formattedName}</Link>
          </h2>

          <p className="text-sm text-[#475569] leading-relaxed">
            {test.description || media.focusSummary}
          </p>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#64748B] font-medium tabular-nums">
            <span>Durasi {duration} menit</span>
            <span>{totalQuestions} soal CBT</span>
            <span>Standar lulus {passingGrade}%</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={targetHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-[13px] font-semibold transition-colors"
            >
              <span>{isUnlocked ? 'Mulai Asesmen Sekarang' : `Buka Akses · ${formatPriceIDR(test.price)}`}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              href={`/student/test/${test.test_number}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E2E8F0] hover:border-[#0284C7] text-xs sm:text-[13px] font-medium text-[#081B32] hover:text-[#0284C7] transition-colors"
            >
              <span>Rincian Paket</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
