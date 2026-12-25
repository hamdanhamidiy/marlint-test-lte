'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { LearningJourney } from '@/components/student';
import Arrow from '@/components/ui/Arrow';
import StagePanel from '@/components/ui/StagePanel';
import Reveal from '@/components/motion/Reveal';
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
    <div className="min-w-0 space-y-6">
      <StagePanel model="kapal" modelLabel="Kapal pesiar 3D, bisa diputar" photo="sea" className="lg:min-h-[33rem]">
        <p className="font-medium text-signal">Level Anda sekarang</p>
        <p className="wide mt-3 text-[clamp(6rem,14vw,13rem)] leading-[0.78] tracking-[-0.06em] text-hull">{code}</p>
        <h1 className="wide mt-8 text-title">Jenjang CEFR</h1>
        <p className="mt-3 max-w-[28rem] text-lg text-ink-2">Skor ujian Anda langsung diterjemahkan ke level CEFR memakai ambang di bawah ini.</p>
        <div className="mt-7">
          <Link href="/student/tests" className="btn">
            Pilih paket ujian
            <Arrow />
          </Link>
        </div>
      </StagePanel>

      <LearningJourney currentLevel={code} score={latest?.score ?? null} />

      <Reveal as="ol" group className="pt-8">
        {scale.map((level, i) => {
          const on = level.code === code;
          const max = i === 0 ? 100 : scale[i - 1].min - 1;
          const about = ABOUT[level.code];
          return (
            <li
              key={level.code}
              aria-current={on ? 'true' : undefined}
              className={`grid gap-x-8 gap-y-2 py-7 sm:grid-cols-[10rem_1fr_auto] sm:items-center ${
                on ? 'my-3 rounded-[clamp(1.5rem,2.2vw,2rem)] bg-signal px-6 text-white sm:-mx-4 sm:px-8 lg:py-9' : 'border-b border-line'
              }`}
            >
              <p className="wide text-[clamp(3rem,5vw,4.75rem)] leading-none">{level.code}</p>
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
      </Reveal>
      <p className="max-w-[44rem] text-sm text-ink-2">
        Akun baru mulai dari A1 sampai ujian pertama selesai. Contoh posisi hanya gambaran umum. Syarat tiap
        perusahaan pelayaran bisa berbeda.
      </p>
    </div>
  );
}
