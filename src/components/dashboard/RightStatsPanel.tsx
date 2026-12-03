'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { TrendingUp, ArrowRight, ShieldCheck, Info } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import StatusDetailModal from './StatusDetailModal';

interface RightStatsPanelProps {
  scoreAverage?: number;
  totalTestsCompleted?: number;
}

export default function RightStatsPanel({
  scoreAverage = 78,
  totalTestsCompleted = 3,
}: RightStatsPanelProps) {
  const { profile } = useAuth();
  const [activeHoverBar, setActiveHoverBar] = useState<number | null>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  const levelCode = (profile?.level_code || 'A1').toUpperCase();
  const isPassedSTCW = scoreAverage >= 70;

  const chartBars = [
    { label: 'Gram', value: 75, keyCategory: false },
    { label: 'List', value: 85, keyCategory: true },
    { label: 'Vocab', value: 65, keyCategory: false },
    { label: 'SMCP', value: 90, keyCategory: true },
    { label: 'Read', value: 70, keyCategory: false },
  ];

  return (
    <>
      <div className="space-y-4 select-none font-sans">
        {/* Maritime Competency Chart */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-heading text-sm font-semibold text-[#0A1A36]">
                Kompetensi Maritim
              </h3>
              <p className="text-[11px] text-slate-500">Distribusi penguasaan 5 domain</p>
            </div>
            <span className="text-xs font-semibold text-[#0B56B3] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 rounded-md tabular-nums">
              {scoreAverage}% Rata-rata
            </span>
          </div>

          <div className="h-32 flex items-end justify-between px-1 pt-4">
            <div className="w-full flex items-end justify-around h-full gap-3">
              {chartBars.map((bar, idx) => {
                const isHovered = activeHoverBar === idx;
                return (
                  <div
                    key={idx}
                    onMouseEnter={() => setActiveHoverBar(idx)}
                    onMouseLeave={() => setActiveHoverBar(null)}
                    className="flex-1 flex flex-col items-center justify-end h-full relative"
                  >
                    <span
                      className={`transition-all duration-150 absolute -top-6 text-[10px] font-semibold px-1.5 py-0.5 rounded pointer-events-none z-20 tabular-nums ${
                        isHovered
                          ? 'opacity-100 -translate-y-0.5 bg-[#0A1A36] text-white'
                          : 'opacity-0 bg-[#0A1A36] text-white'
                      }`}
                    >
                      {bar.value}%
                    </span>

                    <div
                      className={`w-full max-w-[26px] rounded-t-md transition-all duration-300 ${
                        bar.keyCategory
                          ? 'bg-[#0B56B3]'
                          : 'bg-slate-200 hover:bg-[#93C5FD]'
                      }`}
                      style={{ height: `${bar.value}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2.5 border-t border-slate-100">
            {chartBars.map((bar, idx) => (
              <span
                key={idx}
                className={`text-center flex-1 ${
                  bar.keyCategory ? 'font-semibold text-[#0A1A36]' : 'text-slate-500'
                }`}
              >
                {bar.label}
              </span>
            ))}
          </div>
        </div>

        {/* Certification Quick Dossier */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0B56B3]" />
              <h3 className="font-heading text-sm font-semibold text-[#0A1A36]">
                Kualifikasi STCW 2010
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsStatusModalOpen(true)}
              className="text-xs font-medium text-[#0B56B3] hover:underline inline-flex items-center gap-1"
            >
              <span>Detail</span>
              <Info className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Standar Kelulusan</span>
              <span
                className={`font-semibold tabular-nums ${
                  isPassedSTCW ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                Minimal 70%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Jenjang Saat Ini</span>
              <span className="font-semibold text-[#0A1A36]">CEFR Level {levelCode}</span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => setIsStatusModalOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#0B56B3] hover:bg-[#08428C] text-white text-xs font-semibold transition-colors group"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-200" />
                <span>Rincian Status Pelaut</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-blue-200 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <Link
              href="/student/level"
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg border border-slate-200 hover:border-[#0B56B3] bg-white transition-colors text-xs font-medium text-slate-700 hover:text-[#0B56B3] group"
            >
              <span className="flex items-center gap-2">
                <TrendingUp className="w-3.5 h-3.5 text-[#0B56B3]" />
                <span>Matriks Jenjang CEFR</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0B56B3] group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>
        </div>
      </div>

      <StatusDetailModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        scoreAverage={scoreAverage}
        totalTestsCompleted={totalTestsCompleted}
      />
    </>
  );
}
