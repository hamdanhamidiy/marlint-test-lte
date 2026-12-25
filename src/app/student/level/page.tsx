'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { PageHeader, LearningJourney } from '@/components/student';
import { CEFR_SCALE } from '@/lib/packages';
import { LevelBadge } from '@/components/brand/Badges';

/** Uraian tiap level. Ambang skornya diambil dari `CEFR_SCALE`, sama dengan penilaian ujian. */
const ABOUT: Record<string, { desc: string; rank: string }> = {
  A2: {
    desc: 'Mampu berkomunikasi untuk tugas rutin, layanan dasar tamu, dan peralatan kerja harian.',
    rank: 'Utility, trainee',
  },
  B1: {
    desc: 'Menangani percakapan kerja harian antar kru, laporan sederhana, dan prosedur standar.',
    rank: 'Assistant steward, able seafarer',
  },
  'B1+': {
    desc: 'Memakai kosakata departemen dengan lancar dan memahami instruksi keselamatan.',
    rank: 'Waiter, cabin steward',
  },
  B2: {
    desc: 'Lulus simulasi ini. Mampu menangani keluhan tamu dan koordinasi lintas departemen.',
    rank: 'Supervisor, junior officer',
  },
  C1: {
    desc: 'Mampu memimpin tim internasional dan berkomunikasi dalam situasi krisis.',
    rank: 'Head waiter, senior officer',
  },
  C2: {
    desc: 'Menguasai bahasa Inggris maritim untuk manajemen dan urusan dengan otoritas pelabuhan.',
    rank: 'Department head, nakhoda, KKM',
  },
};

export default function StudentLevelPage() {
  const { user, profile } = useAuth();
  const [latest, setLatest] = useState<{ score: number; level: string } | null>(null);
  const code = (latest?.level || profile?.level_code || 'A1').toUpperCase();

  useEffect(() => {
    if (!user) return;
    let alive = true;
    supabase
      .from('student_results')
      .select('*')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .then(({ data }: { data: any[] | null }) => {
        if (alive && data?.[0]) setLatest({ score: data[0].score, level: data[0].level });
      });
    return () => {
      alive = false;
    };
  }, [user]);

  const scale = [...CEFR_SCALE].reverse();

  return (
    <div className="mx-auto min-w-0 max-w-[70rem] space-y-8 pb-16">
      <PageHeader
        title="Jenjang CEFR"
        description="Skor ujian Anda langsung diterjemahkan ke level CEFR memakai ambang di bawah ini."
        actions={
          <Link href="/student/tests" className="btn btn-sm btn-signal">
            Pilih paket ujian
          </Link>
        }
      />

      <LearningJourney currentLevel={code} score={latest?.score ?? null} />

      <ol className="rounded-2xl border border-line bg-white">
        {scale.map((level, i) => {
          const on = level.code === code;
          const max = i === 0 ? 100 : scale[i - 1].min - 1;
          const about = ABOUT[level.code];
          return (
            <li
              key={level.code}
              aria-current={on ? 'true' : undefined}
              className={`grid gap-x-6 gap-y-3 border-b border-line p-5 last:border-b-0 sm:grid-cols-[6.5rem_1fr_auto] sm:items-center sm:p-6 ${
                on ? 'bg-buoy' : ''
              }`}
            >
              <LevelBadge level={level.code} className="h-9 w-auto" />
              <div>
                <h2 className="semiwide text-lg font-bold leading-tight">
                  {level.code} {level.name}
                  {on && <span className="font-normal">, level Anda</span>}
                </h2>
                <p className={`mt-1.5 max-w-[40rem] text-sm ${on ? 'text-hull' : 'text-ink-2'}`}>{about.desc}</p>
                <p className={`mt-1 text-sm ${on ? 'text-hull' : 'text-ink-2'}`}>Contoh posisi: {about.rank}</p>
              </div>
              <p className="font-data text-lg font-bold sm:text-right">
                {level.min} sampai {max}
              </p>
            </li>
          );
        })}
      </ol>
      <p className="max-w-[44rem] text-sm text-ink-2">
        Akun baru mulai dari A1 sampai ujian pertama selesai. Contoh posisi hanya gambaran umum. Syarat tiap
        perusahaan pelayaran bisa berbeda.
      </p>
    </div>
  );
}
