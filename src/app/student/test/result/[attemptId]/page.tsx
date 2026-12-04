'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  ChevronRight,
  FileCheck2,
  Calendar,
  Layers,
  Headphones,
  Volume2,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { StudentResult, Certificate } from '@/lib/supabase/types';
import { getCategoryInfo } from '@/lib/utils';
import { MaritimeCertificateIcon } from '@/components/icons/maritime';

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

        const { data: resData } = await supabase
          .from('student_results')
          .select('*')
          .or(`attempt_id.eq.${attemptId},id.eq.${attemptId}`)
          .maybeSingle();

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
        } else {
          // Check localStorage fallback for offline / demo session
          const localStr =
            typeof window !== 'undefined'
              ? localStorage.getItem(`marlins_result_${attemptId}`) ||
                localStorage.getItem(`test_result_${attemptId}`)
              : null;

          if (localStr) {
            try {
              const localRes = JSON.parse(localStr);
              const normalized: StudentResult = {
                id: localRes.id || `res-${attemptId}`,
                student_id: localRes.student_id || '00000000-0000-0000-0000-000000000001',
                attempt_id: attemptId,
                score: localRes.overall_score !== undefined ? localRes.overall_score : localRes.score || 0,
                correct_answers:
                  localRes.total_score !== undefined
                    ? localRes.total_score
                    : localRes.correct_answers || 0,
                total_questions: localRes.total_questions || 60,
                level:
                  localRes.level ||
                  (localRes.score >= 80 ? 'C1' : localRes.score >= 70 ? 'B2' : 'B1'),
                category_scores: Array.isArray(localRes.category_scores)
                  ? Object.fromEntries(
                      localRes.category_scores.map((cs: any) => [
                        cs.category,
                        { correct: cs.correct, total: cs.total },
                      ])
                    )
                  : localRes.category_scores || {},
                start_time: localRes.start_time || new Date().toISOString(),
                end_time: localRes.completed_at || localRes.end_time || new Date().toISOString(),
                is_passed: localRes.is_passed,
                test_name: localRes.test_name || `Marlins Test #${localRes.test_number || 1}`,
                marlint_test_number: localRes.test_number || 1,
                test_mode: 'standard',
                points_earned: localRes.points_earned || Math.round((localRes.overall_score || 70) * 1.5),
                time_spent_seconds: localRes.time_spent_seconds || 3600,
                created_at: localRes.completed_at || new Date().toISOString(),
              };

              setResult(normalized);

              if (normalized.is_passed) {
                confetti({
                  particleCount: 90,
                  spread: 60,
                  origin: { y: 0.6 },
                });

                const certStr = localStorage.getItem(`marlins_cert_${attemptId}`);
                if (certStr) {
                  setCertificate(JSON.parse(certStr) as Certificate);
                } else {
                  const demoCert: Certificate = {
                    id: `cert-${attemptId}`,
                    certificate_number: `MARLINS-${normalized.marlint_test_number}-${Date.now()
                      .toString()
                      .slice(-6)}`,
                    user_id: user?.id || '00000000-0000-0000-0000-000000000001',
                    marlint_test_id: `test-${normalized.marlint_test_number}`,
                    result_id: normalized.id,
                    student_name: user?.user_metadata?.full_name || 'Peserta LTE Cruise',
                    student_email: user?.email || 'student@lte.id',
                    test_name: normalized.test_name,
                    test_number: normalized.marlint_test_number,
                    score: normalized.score,
                    grade: normalized.score >= 85 ? 'Distinction' : 'Merit',
                    level: normalized.level,
                    is_passed: true,
                    category_scores: normalized.category_scores,
                    total_questions: normalized.total_questions,
                    correct_answers: normalized.correct_answers,
                    duration_minutes: 60,
                    passing_grade: 70,
                    completion_date: new Date().toISOString(),
                    is_valid: true,
                    verification_code: `VER-${Date.now().toString().slice(-8)}`,
                    issued_at: new Date().toISOString(),
                  };
                  localStorage.setItem(`marlins_cert_${attemptId}`, JSON.stringify(demoCert));
                  localStorage.setItem(`marlins_cert_id_${demoCert.id}`, JSON.stringify(demoCert));
                  setCertificate(demoCert);
                }
              }
            } catch (parseErr) {
              console.warn('Could not parse local result:', parseErr);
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
      <div className="p-14 text-center bg-white border border-[#E2E8F0] rounded-xl max-w-md mx-auto space-y-3 font-sans">
        <div className="w-8 h-8 border-2 border-[#0284C7] border-t-transparent rounded-full animate-spin mx-auto" />
        <h2 className="font-heading text-base font-bold text-[#081B32]">
          Mengkalkulasi Hasil Asesmen...
        </h2>
        <p className="text-xs text-[#64748B]">
          Menghitung skor akhir dan pemetaan level CEFR Anda.
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="p-10 text-center bg-white border border-[#E2E8F0] rounded-xl max-w-lg mx-auto space-y-4 font-sans">
        <div className="w-11 h-11 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
          <XCircle className="w-5 h-5" />
        </div>
        <h2 className="font-heading text-base font-bold text-[#081B32]">
          Hasil Ujian Tidak Ditemukan
        </h2>
        <p className="text-xs text-[#64748B]">Data hasil untuk sesi ini belum tersedia.</p>
        <Link
          href="/student/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#081B32] text-white font-semibold text-xs hover:bg-[#0284C7] transition-colors"
        >
          <span>Kembali ke Dashboard</span>
        </Link>
      </div>
    );
  }

  const categories = result.category_scores || {};
  const cleanTestName = (result.test_name || `Marlins Test ${result.marlint_test_number}`).replace(
    /Marlint/gi,
    'Marlins'
  );

  const getCategoryIcon = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'listening':
      case 'listening_comprehension':
        return Headphones;
      case 'grammar':
        return Layers;
      case 'pronunciation':
        return Volume2;
      case 'time_numbers':
      case 'time_and_numbers':
      case 'time & numbers':
        return Calendar;
      case 'reading':
      case 'reading_comprehension':
        return BookOpen;
      default:
        return FileCheck2;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-sans pb-16">
      {/* Main Result Card */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
        <div className="p-6 sm:p-8 text-center space-y-4 border-b border-[#E2E8F0]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-[#F5F7FA] border border-[#E2E8F0] text-[#081B32]">
            {result.is_passed ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
            ) : (
              <XCircle className="w-3.5 h-3.5 text-[#B45309]" />
            )}
            <span>{cleanTestName}</span>
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#081B32] tracking-[-0.025em]">
            {result.is_passed
              ? 'Selamat, Anda Lulus Asesmen Marlins'
              : 'Hasil Belum Memenuhi Passing Grade'}
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] max-w-xl mx-auto leading-relaxed">
            {result.is_passed
              ? 'Skor Anda memenuhi standar kelulusan 70% untuk asesmen Bahasa Inggris perhotelan dan kapal pesiar LTE Cruise.'
              : 'Tinjau pembahasan tiap soal untuk mengidentifikasi area peningkatan sebelum mengulang evaluasi.'}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/student/test/review/${attemptId}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-xs sm:text-[13px] text-white bg-[#0284C7] hover:bg-[#0369A1] transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Review &amp; Pembahasan</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {result.is_passed && certificate && (
              <Link
                href={`/student/certificates/${certificate.id}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-xs sm:text-[13px] text-[#081B32] bg-[#EBF5FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] transition-colors"
              >
                <MaritimeCertificateIcon size={16} className="text-[#0284C7]" />
                <span>Lihat &amp; Cetak Sertifikat</span>
              </Link>
            )}
          </div>
        </div>

        {/* 4 Unified Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[#E2E8F0] text-center">
          <div className="p-5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block">
              Skor Akhir
            </span>
            <span
              className={`font-heading text-2xl sm:text-3xl font-bold mt-1 block tabular-nums ${
                result.is_passed ? 'text-[#15803D]' : 'text-[#B45309]'
              }`}
            >
              {result.score}%
            </span>
          </div>
          <div className="p-5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block">
              Level CEFR
            </span>
            <span className="font-heading text-2xl sm:text-3xl font-bold text-[#081B32] mt-1 block">
              {result.level}
            </span>
          </div>
          <div className="p-5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block">
              Jawaban Benar
            </span>
            <span className="font-heading text-2xl sm:text-3xl font-bold text-[#081B32] mt-1 block tabular-nums">
              {result.correct_answers}/{result.total_questions}
            </span>
          </div>
          <div className="p-5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block">
              Poin Diperoleh
            </span>
            <span className="font-heading text-2xl sm:text-3xl font-bold text-[#0284C7] mt-1 block tabular-nums">
              +{result.points_earned} XP
            </span>
          </div>
        </div>
      </div>

      {/* Category Mastery Breakdown */}
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-[#E2E8F0] space-y-5">
        <div>
          <h2 className="font-heading text-base sm:text-lg font-bold text-[#081B32]">
            Analisis Penguasaan Kategori
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Rincian performa kompetensi pada setiap bagian pengujian.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Object.entries(categories).map(([catKey, scoreDetail]) => {
            const info = getCategoryInfo(catKey);
            const CatIcon = getCategoryIcon(catKey);
            const percent =
              scoreDetail.total > 0 ? Math.round((scoreDetail.correct / scoreDetail.total) * 100) : 0;

            return (
              <div
                key={catKey}
                className="p-4 rounded-lg border border-[#E2E8F0] bg-[#F5F7FA]/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] text-[#0284C7] flex items-center justify-center">
                      <CatIcon className="w-4 h-4" />
                    </div>
                    <span className="text-xs sm:text-[13px] font-semibold text-[#081B32]">
                      {info.name}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#081B32] tabular-nums">
                    {percent}%
                  </span>
                </div>

                <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      percent >= 70 ? 'bg-[#15803D]' : 'bg-[#0284C7]'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                  <span className="tabular-nums">
                    Benar <strong className="text-[#081B32]">{scoreDetail.correct}</strong> dari{' '}
                    {scoreDetail.total}
                  </span>
                  <span className={`font-semibold ${percent >= 70 ? 'text-[#15803D]' : 'text-[#64748B]'}`}>
                    {percent >= 70 ? 'Memenuhi standar' : 'Perlu peningkatan'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <Link
          href="/student/tests"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-white text-[#475569] border border-[#E2E8F0] hover:text-[#081B32] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Kembali ke Paket Ujian</span>
        </Link>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Link
            href="/student/history"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-white text-[#475569] border border-[#E2E8F0] hover:text-[#081B32] transition-colors"
          >
            Riwayat Nilai
          </Link>

          <Link
            href="/student/dashboard"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-semibold text-white bg-[#081B32] hover:bg-[#0284C7] transition-colors"
          >
            <span>Dashboard</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
