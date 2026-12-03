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
      <aside className="w-full lg:w-72 xl:w-80 space-y-4 select-none shrink-0 font-sans">
        {/* Widget 1: Status Sertifikasi & Kualifikasi Pelaut */}
        <div className="bg-white rounded-xl p-5 border border-zinc-200/90 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-zinc-900" />
              <h3 className="font-mono text-[11px] font-semibold text-zinc-950 uppercase tracking-[0.12em]">
                Status Sertifikasi
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setIsStatusModalOpen(true)}
              className="text-[11px] font-medium text-zinc-500 hover:text-zinc-950 inline-flex items-center gap-1 transition-colors"
              title="Lihat Rincian Status"
            >
              <span>Detail</span>
              <Info className="w-3 h-3" />
            </button>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAFAF8] border border-zinc-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Terverifikasi</span>
              </div>
              <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-zinc-200 text-zinc-700">
                STCW 2010
              </span>
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-200/70 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Standar Kelulusan</span>
                <span
                  className={`font-mono font-semibold text-[11px] ${
                    isPassedSTCW ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  PASS 70%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Jenjang Kemahiran</span>
                <span className="font-mono font-semibold text-zinc-950 text-xs">
                  CEFR {levelCode}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
                <span>RATA-RATA SKOR</span>
                <span className="font-semibold text-zinc-950">{scoreAverage}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-zinc-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isPassedSTCW ? 'bg-zinc-950' : 'bg-amber-600'
                  }`}
                  style={{ width: `${Math.min(scoreAverage, 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setIsStatusModalOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium transition-colors group"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
                <span>Rincian Status Pelaut</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <Link
              href="/student/level"
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg border border-zinc-200 hover:border-zinc-900 bg-white transition-colors text-xs font-medium text-zinc-700 hover:text-zinc-950 group"
            >
              <span className="flex items-center gap-2">
                <TrendingUp className="w-3.5 h-3.5 text-zinc-500" />
                <span>Matriks Jenjang CEFR</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>
        </div>

        {/* Widget 2: Maritime Competency Chart */}
        <div className="bg-white rounded-xl p-5 border border-zinc-200/90 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
            <span className="font-mono text-[11px] font-semibold text-zinc-950 uppercase tracking-[0.12em]">
              Kompetensi Maritim
            </span>
            <span className="font-mono text-[11px] font-semibold text-emerald-700">
              {scoreAverage}% AVG
            </span>
          </div>

          <div className="h-24 flex items-end justify-between px-1 pt-3">
            <div className="w-full flex items-end justify-around h-full gap-2">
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
                      className={`transition-all duration-150 absolute -top-6 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded pointer-events-none z-20 ${
                        isHovered
                          ? 'opacity-100 -translate-y-0.5 bg-zinc-950 text-white'
                          : 'opacity-0 bg-zinc-950 text-white'
                      }`}
                    >
                      {bar.value}%
                    </span>

                    <div
                      className={`w-full max-w-[20px] rounded-t-sm transition-all duration-300 ${
                        bar.keyCategory
                          ? 'bg-zinc-950'
                          : 'bg-zinc-300 hover:bg-zinc-500'
                      } ${isHovered ? 'opacity-100' : 'opacity-90'}`}
                      style={{ height: `${bar.value}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500 pt-2.5 border-t border-zinc-100">
            {chartBars.map((bar, idx) => (
              <span
                key={idx}
                className={`text-center flex-1 ${
                  bar.keyCategory ? 'font-semibold text-zinc-950' : 'text-zinc-400'
                }`}
              >
                {bar.label}
              </span>
            ))}
          </div>
        </div>
      </aside>

      <StatusDetailModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        scoreAverage={scoreAverage}
        totalTestsCompleted={totalTestsCompleted}
      />
    </>
  );
}
