'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { PageHeader, LearningJourney } from '@/components/student';
import { MaritimeAnchorIcon } from '@/components/icons/maritime';
import { MaritimeRoute } from '@/components/art/MaritimeArt';

const CEFR_LEVELS = [
  {
    code: 'A1',
    name: 'Beginner (Foundation)',
    min_score: 0,
    desc: 'Memahami instruksi dasar keselamatan, pengenalan diri, serta kosakata operasional awal di atas kapal.',
    rank: 'Trainee / Cadets',
  },
  {
    code: 'A2',
    name: 'Elementary',
    min_score: 40,
    desc: 'Mampu berkomunikasi untuk tugas rutin di area hotel, layanan dasar tamu, dan peralatan kerja harian.',
    rank: 'Junior Rating / Utility Staff',
  },
  {
    code: 'B1',
    name: 'Intermediate',
    min_score: 55,
    desc: 'Menangani percakapan operasional harian antar kru, laporan sederhana, dan prosedur kerja standar.',
    rank: 'Able Seafarer / Assistant Steward',
  },
  {
    code: 'B1+',
    name: 'Strong Intermediate',
    min_score: 65,
    desc: 'Menggunakan kosakata departemen secara efektif termasuk pemahaman instruksi keselamatan dan darurat.',
    rank: 'Senior Rating / Waiter / Cabin Steward',
  },
  {
    code: 'B2',
    name: 'Upper Intermediate',
    min_score: 70,
    desc: 'Memenuhi standar kelulusan utama Marlins (70%+). Fasih menangani keluhan tamu, koordinasi lintas departemen, dan prosedur SMCP.',
    rank: 'Supervisor / Junior Officer / Cruise Staff',
  },
  {
    code: 'C1',
    name: 'Advanced',
    min_score: 85,
    desc: 'Penguasaan profesional tingkat tinggi untuk situasi krisis, audit keselamatan, dan kepemimpinan tim internasional.',
    rank: 'Head Waiter / Senior Officer / Chief Steward',
  },
  {
    code: 'C2',
    name: 'Proficient (Mastery)',
    min_score: 95,
    desc: 'Kemahiran eksekutif menyeluruh dalam bahasa Inggris maritim, manajemen layanan, dan komunikasi otoritas pelabuhan.',
    rank: 'Department Head / Senior Maritime Officer',
  },
];

const ROLE_BENCHMARKS = [
  {
    rank: 'Manajemen & Senior Officer',
    standard: 'Min. 85% (C1)',
    roles: 'Hotel Director, Chief Officer, Chief Engineer, F&B Manager',
  },
  {
    rank: 'Supervisor & Junior Officer',
    standard: 'Min. 75% (B2)',
    roles: 'Assistant Maitre D, Housekeeping Supervisor, OOW',
  },
  {
    rank: 'Kru Operasional & Hospitality',
    standard: 'Min. 70% (B2)',
    roles: 'F&B Server, Bartender, Cabin Steward, Commis Chef',
  },
  {
    rank: 'Trainee & Kadet',
    standard: 'Min. 55% (B1)',
    roles: 'Hospitality Trainee, Galley Utility, Deck/Engine Cadet',
  },
];

export default function StudentLevelPage() {
  const { profile } = useAuth();

  const currentLevelCode = (profile?.level_code || 'A1').toUpperCase();
  const currentPoints = profile?.total_points ?? 0;

  return (
    <div className="space-y-7 max-w-6xl mx-auto font-sans pb-16 min-w-0">
      <PageHeader
        eyebrow="Standar Kompetensi"
        title="Jenjang CEFR"
        description="Pemetaan tingkat kemahiran Bahasa Inggris maritim dan perhotelan kapal pesiar berdasarkan skor evaluasi Marlins Test."
        actions={
          <Link
            href="/student/tests"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2949B8] hover:bg-[#1E3A9A] text-white text-xs font-semibold transition-colors"
          >
            <span>Ikuti Asesmen</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      {/* Nautical CEFR Progression Track */}
      <LearningJourney
        currentLevel={currentLevelCode}
        totalPoints={currentPoints}
        showCta={false}
      />

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Level Ladder (8 cols) */}
        <div className="lg:col-span-8 space-y-3">
          <h2 className="font-heading text-base font-bold text-[#101D42]">
            Tingkatan Kemahiran (A1 – C2)
          </h2>

          <div className="bg-white border border-[#DDE2EC] rounded-lg divide-y divide-[#DDE2EC]/70 overflow-hidden">
            {CEFR_LEVELS.map((lvl) => {
              const isCurrent = lvl.code === currentLevelCode;
              return (
                <div
                  key={lvl.code}
                  className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isCurrent ? 'bg-[#E8EDFC]/55' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-lg font-mono text-sm font-bold flex items-center justify-center shrink-0 border ${
                        isCurrent
                          ? 'bg-[#2949B8] text-white border-[#2949B8]'
                          : 'bg-[#F6F7F9] text-[#101D42] border-[#DDE2EC]'
                      }`}
                    >
                      {lvl.code}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-heading text-sm font-bold text-[#101D42]">
                          {lvl.name}
                        </h3>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#2949B8] text-white text-[10px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Level Anda</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#475569] leading-relaxed">{lvl.desc}</p>
                      <p className="text-[11px] font-medium text-[#64748B]">
                        Posisi terkait: <span className="text-[#101D42]">{lvl.rank}</span>
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0 pl-15 sm:pl-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                      Min. Skor
                    </span>
                    <span className="font-mono text-sm font-bold text-[#101D42] tabular-nums">
                      {lvl.min_score}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Midnight Navy Competency Snapshot & Role Benchmark Table (4 cols) */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          <div className="bg-[#101D42] text-white border border-[#101D42] rounded-lg p-5 space-y-4">
            <div className="pb-3.5 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#D8B66B]">
                  Profil Kemahiran
                </p>
                <p className="font-heading text-base font-semibold text-white mt-0.5 truncate">
                  {profile?.full_name || 'Peserta LTE Cruise'}
                </p>
                <p className="text-xs text-blue-200/75 truncate">
                  {profile?.job_title || 'Calon Kru Kapal Pesiar'}
                </p>
              </div>
              <div className="w-14 h-14 rounded-md bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                <MaritimeRoute className="w-12 h-12" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-md bg-white/[0.06] border border-white/10">
                <span className="font-mono text-[10px] uppercase tracking-wider text-blue-200/70 block">
                  Level Saat Ini
                </span>
                <span className="font-mono text-xl font-semibold text-white mt-0.5 block">
                  {currentLevelCode}
                </span>
              </div>
              <div className="p-3 rounded-md bg-white/[0.06] border border-white/10">
                <span className="font-mono text-[10px] uppercase tracking-wider text-blue-200/70 block">
                  Total Poin
                </span>
                <span className="font-mono text-xl font-semibold text-[#D8B66B] mt-0.5 block tabular-nums">
                  {currentPoints}
                </span>
              </div>
            </div>

            <Link
              href="/student/tests"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-white hover:bg-[#E8EDFC] text-[#101D42] text-xs font-semibold transition-colors"
            >
              <span>Tingkatkan Level Asesmen</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white border border-[#DDE2EC] rounded-lg p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <MaritimeAnchorIcon size={16} className="text-[#2949B8]" />
              <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#101D42]">
                Acuan Skor Jabatan
              </h3>
            </div>

            <div className="divide-y divide-slate-100">
              {ROLE_BENCHMARKS.map((item) => (
                <div key={item.rank} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#101D42]">{item.rank}</span>
                    <span className="font-mono text-[11px] font-semibold text-[#2949B8] shrink-0">
                      {item.standard}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">{item.roles}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
