'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Info } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import {
  CompetencyLevelIcon,
  MaritimeSafetyIcon,
} from '@/components/icons/maritime';
import StatusDetailModal from './StatusDetailModal';

interface RightStatsPanelProps {
  scoreAverage?: number | null;
  totalTestsCompleted?: number;
  unlockedCount?: number;
}

export default function RightStatsPanel({
  scoreAverage = null,
  totalTestsCompleted = 0,
  unlockedCount,
}: RightStatsPanelProps) {
  const { profile } = useAuth();
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  const levelCode = (profile?.level_code || 'A1').toUpperCase();
  const hasResults = totalTestsCompleted > 0 && scoreAverage !== null;
  const isPassedStandard = hasResults && (scoreAverage ?? 0) >= 70;

  return (
    <>
      <div className="space-y-4 select-none font-sans">
        <div className="bg-white rounded-xl p-5 border border-[#DDE2EC] space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <MaritimeSafetyIcon size={17} className="text-[#2949B8]" />
              <h3 className="font-heading text-sm font-semibold text-[#101D42]">
                Ringkasan Kualifikasi
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsStatusModalOpen(true)}
              className="text-xs font-medium text-[#2949B8] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Rincian</span>
              <Info className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Rata-rata Skor</span>
              <span className="font-semibold text-[#101D42] tabular-nums">
                {hasResults ? `${scoreAverage}%` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Ambang Kelulusan</span>
              <span
                className={`font-semibold tabular-nums ${
                  hasResults
                    ? isPassedStandard
                      ? 'text-[#16835B]'
                      : 'text-[#A66D16]'
                    : 'text-[#64748B]'
                }`}
              >
                Minimal 70%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Jenjang CEFR</span>
              <span className="font-semibold text-[#101D42]">Level {levelCode}</span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => setIsStatusModalOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#2949B8] hover:bg-[#1E3A9A] text-white text-xs font-semibold transition-colors group cursor-pointer"
            >
              <span>Rincian Status Peserta</span>
              <ArrowRight className="w-3.5 h-3.5 text-blue-200 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <Link
              href="/student/level"
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg border border-[#DDE2EC] hover:border-[#2949B8] bg-white transition-colors text-xs font-medium text-[#475569] hover:text-[#2949B8] group"
            >
              <span className="flex items-center gap-2">
                <CompetencyLevelIcon size={15} className="text-[#2949B8]" />
                <span>Matriks Jenjang CEFR</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#2949B8] group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>
        </div>
      </div>

      <StatusDetailModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        scoreAverage={hasResults ? (scoreAverage ?? undefined) : undefined}
        totalTestsCompleted={totalTestsCompleted}
        unlockedCount={unlockedCount}
      />
    </>
  );
}
