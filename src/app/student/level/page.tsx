'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { PageHeader, LearningJourney } from '@/components/student';
import { CEFR_SCALE } from '@/lib/packages';

/** Uraian tiap level. Ambang skornya diambil dari `CEFR_SCALE`, sama dengan penilaian ujian. */
const ABOUT: Record<string, { desc: string; rank: string }> = {
  A2: {
    desc: 'Mampu berkomunikasi untuk tugas rutin, layanan dasar tamu, dan peralatan kerja harian.',
    rank: 'Utility, trainee',
  },
  B1: {
    desc: 'Menangani percakapan kerja harian antar kru, laporan sederhana, dan prosedur standar.',
    rank: 'Assistant steward, galley utility',
  },
  'B1+': {
    desc: 'Memakai kosakata departemen dengan lancar dan memahami instruksi keselamatan.',
    rank: 'Waiter, cabin steward',
  },
  B2: {
    desc: 'Lulus simulasi ini. Mampu menangani keluhan tamu dan koordinasi lintas departemen.',
    rank: 'Senior waiter, housekeeping supervisor',
  },
  C1: {
    desc: 'Mampu memimpin tim internasional dan berkomunikasi dalam situasi krisis.',
    rank: 'Head waiter, guest services manager',
  },
  C2: {
    desc: 'Menguasai bahasa Inggris untuk memimpin departemen dan bernegosiasi dengan mitra luar.',
    rank: 'Department head, hotel director',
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
    <div className="mx-auto min-w-0 max-w-[84rem] space-y-6">
      <PageHeader
        title="Jenjang CEFR"
        description="Skor ujian Anda langsung diterjemahkan ke level CEFR memakai ambang di bawah ini."
        actions={
          <Link href="/student/tests" className="btn btn-hull">
            Pilih paket ujian
          </Link>
        }
      />

      <LearningJourney currentLevel={code} score={latest?.score ?? null} />

      <ol className="overflow-hidden rounded-window border border-line bg-white">
        {scale.map((level, i) => {
          const on = level.code === code;
          const max = i === 0 ? 100 : scale[i - 1].min - 1;
          const about = ABOUT[level.code];
          return (
            <li
              key={level.code}
              aria-current={on ? 'true' : undefined}
              className={`settle-in grid gap-x-8 gap-y-2 border-b border-line px-6 py-6 last:border-b-0 sm:grid-cols-[7rem_1fr_auto] sm:items-center sm:px-8 ${
                on ? 'bg-hull text-white' : ''
              }`}
              style={{ '--delay': `${i * 60}ms` } as React.CSSProperties}
            >
              <p className="wide text-[2.75rem] leading-none">{level.code}</p>
              <div>
                <h2 className="text-lg font-semibold leading-tight tracking-[-0.018em]">
                  {level.name}
                  {on && <span className="font-normal">, level Anda</span>}
                </h2>
                <p className={`mt-1.5 max-w-[40rem] ${on ? 'text-sky-100' : 'text-ink-2'}`}>{about.desc}</p>
                <p className={`mt-0.5 text-sm ${on ? 'text-sky-200' : 'text-ink-3'}`}>Contoh posisi: {about.rank}</p>
              </div>
              <p className="font-data text-lg font-semibold sm:text-right">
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
