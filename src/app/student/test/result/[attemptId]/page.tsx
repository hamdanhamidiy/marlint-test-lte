'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { StudentResult, Certificate } from '@/lib/supabase/types';
import { sectionLabel } from '@/lib/certificate';
import { EXAM_FORMAT, getPackage } from '@/lib/packages';
import { EmptyState, LearningJourney } from '@/components/student';
import PortalLoading from '@/components/dashboard/PortalLoading';
import CountUp from '@/components/motion/CountUp';
import HoistText from '@/components/motion/HoistText';
import StagePanel from '@/components/ui/StagePanel';
import Arrow from '@/components/ui/Arrow';

export default function TestResultPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const attemptId = params.attemptId as string;

  const [result, setResult] = useState<StudentResult | null>(null);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadResult() {
      try {
        setLoading(true);

        if (!/^[0-9a-f-]{36}$/i.test(attemptId)) return;
        const { data: resData } = await supabase.from('student_results').select('*').eq('id', attemptId).maybeSingle();

        if (resData) {
          const res = resData as StudentResult;
          setResult(res);

          if (res.is_passed) {
            confetti({
              particleCount: 90,
              spread: 60,
              origin: { y: 0.6 },
              colors: ['#1554D1', '#409CFF', '#FFFFFF', '#8FC5FF'],
              disableForReducedMotion: true,
            });

            const { data: certData } = await supabase
              .from('certificates')
              .select('*')
              .eq('result_id', res.id)
              .maybeSingle();

            if (certData) {
              setCertificate(certData as Certificate);
            }
          }
        }
      } catch (err) {
        console.error('Error loading result:', err);
      } finally {
        setLoading(false);
      }
    }

    if (attemptId) {
      loadResult();
    }
  }, [attemptId]);

  if (loading) {
    return (
      <PortalLoading label="Menghitung skor…" />
    );
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-[44rem]">
        <EmptyState
          title="Hasil ujian tidak ditemukan"
          description="Data untuk sesi ini belum ada. Buka riwayat nilai untuk melihat ujian yang sudah selesai."
          actionLabel="Buka riwayat nilai"
          actionHref="/student/history"
        />
      </div>
    );
  }

  const number = result.marlint_test_number || 1;
  const missing = Math.max(0, EXAM_FORMAT.passing - result.score);
  const categories = Object.entries(result.category_scores || {});
  const weakest = [...categories]
    .filter(([, value]) => value.total > 0)
    .sort(([, x], [, y]) => x.correct / x.total - y.correct / y.total)[0];

  return (
    <div className="min-w-0 space-y-6">
      <StagePanel
        model={result.is_passed ? 'medal' : 'lifering'}
        modelLabel={result.is_passed ? 'Medali kelulusan 3D, bisa diputar' : 'Pelampung 3D, bisa diputar'}
        photo={result.is_passed ? 'sunset' : undefined}
        number={number}
        tone="navy"
        className="lg:min-h-[34rem]"
      >
        <p className="text-sky-100">
          Test {number}, {getPackage(number).title.toLowerCase()}
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-2">
          <p className="font-data wide text-[clamp(6rem,14vw,13rem)] leading-[0.76] tracking-[-0.05em]">
            <CountUp value={result.score} />
            <span className="sr-only"> dari 100</span>
          </p>
          <p className="rounded-full bg-white/15 px-4 py-1.5 text-lg font-semibold">Level {result.level}</p>
        </div>
        <h1 className="wide mt-6 text-title">
          {result.is_passed ? 'Lulus. Kapal Anda berangkat.' : `Belum lulus, kurang ${missing} poin.`}
        </h1>
        <p className="mt-2.5 max-w-[34rem] text-lg text-sky-100">
          {result.is_passed
            ? 'Sertifikat Anda sudah terbit dan bisa dicek agensi lewat nomor atau kode QR.'
            : `Baca pembahasannya dulu${weakest ? `, mulai dari bagian ${sectionLabel(weakest[0])}` : ''}, lalu coba lagi. Ujian boleh diulang.`}
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          {result.is_passed && certificate ? (
            <>
              <Link href={`/student/certificates/${certificate.id}`} className="btn">
                Buka sertifikat
                <Arrow />
              </Link>
              <Link href={`/student/test/review/${attemptId}`} className="btn btn-glass">
                Pembahasan soal
              </Link>
            </>
          ) : (
            <>
              <Link href={`/student/test/review/${attemptId}`} className="btn">
                Baca pembahasan
                <Arrow />
              </Link>
              <Link href={`/student/test/${number}`} className="btn btn-glass">
                Ulangi Test {number}
              </Link>
            </>
          )}
        </div>
      </StagePanel>

      <section className="px-1 py-10 lg:py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <HoistText as="h2" className="wide text-title text-hull">
            Hasil tiap bagian
          </HoistText>
          <p className="text-ink-2">
            Benar {result.correct_answers} dari {result.total_questions} soal
          </p>
        </div>
        <dl className="mt-6">
          {categories.map(([key, value], i) => {
            const share = value.total > 0 ? Math.round((value.correct / value.total) * 100) : 0;
            const ok = share >= EXAM_FORMAT.passing;
            return (
              <div
                key={key}
                className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 border-t border-line py-4 sm:grid-cols-[11rem_1fr_7rem] lg:py-5"
              >
                <dt className="font-semibold text-hull">{sectionLabel(key)}</dt>
                <dd className="font-data text-right sm:order-3">
                  <strong className={`text-lg font-semibold ${ok ? 'text-hull' : 'text-fail'}`}>{share}%</strong>{' '}
                  <span className="text-sm text-ink-3">
                    {value.correct}/{value.total}
                  </span>
                </dd>
                <span aria-hidden="true" className="relative col-span-2 h-3 rounded-full bg-sky-100 sm:order-2 sm:col-span-1">
                  <span
                    className={`fill-bar block h-full rounded-full ${ok ? 'bg-signal' : 'bg-flagred'}`}
                    style={{ width: `${share}%`, '--delay': `${250 + i * 90}ms` } as React.CSSProperties}
                  />
                  <span className="absolute -bottom-1.5 -top-1.5 w-[2px] rounded-full bg-hull" style={{ left: `${EXAM_FORMAT.passing}%` }} />
                </span>
              </div>
            );
          })}
        </dl>
        <p className="mt-3 text-sm text-ink-2">Garis tegak menandai batas 70. Batang merah berarti bagian itu masih di bawahnya.</p>
      </section>

      <LearningJourney currentLevel={result.level} score={result.score} />

      <div className="flex flex-wrap items-center gap-3 pt-3">
        <Link href="/student/tests" className="btn">
          Paket ujian lain
        </Link>
        <Link href="/student/history" className="btn btn-ghost">
          Riwayat nilai
        </Link>
      </div>
    </div>
  );
}
