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
import { NumberBadge, StatusMark } from '@/components/brand/Badges';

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
      <div className="flex flex-col items-center gap-5 py-24 text-center" role="status">
        <StatusMark code="K" className="h-14 w-auto" />
        <p className="font-medium">Menghitung skor…</p>
      </div>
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
    <div className="mx-auto min-w-0 max-w-[70rem] space-y-6 pb-16">
      <header className={`grid items-center gap-x-8 gap-y-6 p-6 sm:p-9 md:grid-cols-[1fr_auto] ${result.is_passed ? 'bg-buoy' : 'bg-white'}`}>
        <div>
          <p className="flex items-center gap-2.5 font-semibold">
            <NumberBadge number={number} className="h-6 w-auto" />
            Test {number}, {getPackage(number).title.toLowerCase()}
          </p>
          <h1 className="wide mt-4 text-title font-bold">
            {result.is_passed ? 'Lulus. Kapal Anda berangkat.' : `Belum lulus. Kurang ${missing} poin.`}
          </h1>
          <p className="mt-3 max-w-[34rem]">
            {result.is_passed
              ? 'Sertifikat Anda sudah terbit dan bisa dicek agensi lewat nomor atau kode QR.'
              : `Baca pembahasannya dulu${weakest ? `, mulai dari bagian ${sectionLabel(weakest[0])}` : ''}, lalu coba lagi. Ujian boleh diulang.`}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            {result.is_passed && certificate ? (
              <>
                <Link href={`/student/certificates/${certificate.id}`} className="btn btn-hull">
                  Buka sertifikat
                </Link>
                <Link href={`/student/test/review/${attemptId}`} className="link py-2">
                  Pembahasan soal
                </Link>
              </>
            ) : (
              <>
                <Link href={`/student/test/review/${attemptId}`} className="btn btn-hull">
                  Baca pembahasan
                </Link>
                <Link href={`/student/test/${number}`} className="link py-2">
                  Ulangi Test {number}
                </Link>
              </>
            )}
          </div>
        </div>
        <p className="wide text-[clamp(5.5rem,13vw,10.5rem)] font-bold leading-[0.82] tracking-[-0.05em]">
          {result.score}
          <span className="sr-only"> dari 100</span>
        </p>
      </header>

      <LearningJourney currentLevel={result.level} score={result.score} />

      <section className="rounded-2xl border border-line bg-white p-6 sm:p-9">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 className="semiwide text-2xl font-bold tracking-[-0.02em]">Hasil tiap bagian</h2>
          <p className="text-ink-2">
            Benar {result.correct_answers} dari {result.total_questions} soal
            {result.points_earned ? `, dapat ${result.points_earned} poin` : ''}
          </p>
        </div>
        <dl className="mt-7 space-y-5">
          {categories.map(([key, value]) => {
            const share = value.total > 0 ? Math.round((value.correct / value.total) * 100) : 0;
            return (
              <div key={key} className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 sm:grid-cols-[9rem_1fr_7rem]">
                <dt className="font-semibold">{sectionLabel(key)}</dt>
                <dd className="font-data text-right sm:order-3">
                  <strong>
                    {value.correct}/{value.total}
                  </strong>{' '}
                  <span className="text-ink-2">{share}%</span>
                </dd>
                <span aria-hidden="true" className="relative col-span-2 h-4 bg-sky-100 sm:order-2 sm:col-span-1">
                  <span
                    className={`block h-full ${share >= EXAM_FORMAT.passing ? 'bg-signal' : 'bg-flagred'}`}
                    style={{ width: `${share}%` }}
                  />
                  <span className="absolute -bottom-1 -top-1 w-[2px] bg-hull" style={{ left: `${EXAM_FORMAT.passing}%` }} />
                </span>
              </div>
            );
          })}
        </dl>
        <p className="mt-6 text-sm text-ink-2">Garis tegak menandai batas 70. Batang merah berarti bagian itu masih di bawahnya.</p>
      </section>

      <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
        <Link href="/student/history" className="link py-2">
          Riwayat nilai
        </Link>
        <Link href="/student/tests" className="link py-2">
          Paket ujian lain
        </Link>
      </div>
    </div>
  );
}
