'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FileCheck2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
  Headphones,
  BookOpen,
  Volume2,
  Calendar,
  Layers,
  Lock,
  Unlock,
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { getCategoryInfo, formatPriceIDR } from '@/lib/utils';
import { getUserUnlockedTests } from '@/lib/entitlements';
import { getAssessmentMedia } from '@/components/student';
import { AccessTokenIcon } from '@/components/icons/maritime';

export default function TestOverviewPage() {
  const params = useParams();
  const router = useRouter();
  const { user, profile, isSuperAdmin, isInstructor } = useAuth();
  const testNumber = parseInt(params.testNumber as string, 10);

  const [test, setTest] = useState<MarlintTest | null>(null);
  const [hasEntitlement, setHasEntitlement] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isStaff =
    isSuperAdmin ||
    isInstructor ||
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.role === 'instructor';

  useEffect(() => {
    async function loadTest() {
      try {
        setLoading(true);
        const [testRes, unlockedTests] = await Promise.all([
          supabase
            .from('marlint_tests')
            .select('*')
            .eq('test_number', testNumber)
            .eq('is_active', true)
            .maybeSingle(),
          getUserUnlockedTests(user?.id || profile?.id, user?.email || profile?.email, isStaff),
        ]);

        if (testRes.error || !testRes.data) {
          setErrorMsg('Tes tidak ditemukan atau belum aktif.');
          return;
        }

        setTest(testRes.data as MarlintTest);
        setHasEntitlement(unlockedTests.has(testNumber) || testRes.data.is_free || testNumber === 1);
      } catch (e: any) {
        setErrorMsg(e.message || 'Gagal memuat detail tes.');
      } finally {
        setLoading(false);
      }
    }

    if (testNumber) {
      loadTest();
    }
  }, [testNumber, user, profile, isSuperAdmin, isInstructor]);

  const handleStartAttempt = async () => {
    if (!user || !test) return;

    // Strict access check
    if (!test.is_free && !hasEntitlement) {
      router.push(`/student/checkout/${test.test_number}`);
      return;
    }

    try {
      setStarting(true);
      setErrorMsg(null);

      const { data, error } = await supabase.rpc('start_test_attempt', {
        p_test_number: test.test_number,
      });

      if (error) {
        if (error.message.includes('TEST_ACCESS_REQUIRED') && !test.is_free && !hasEntitlement) {
          router.push(`/student/checkout/${test.test_number}`);
          return;
        } else {
          router.push(`/student/test/take/session-test-${test.test_number}-${Date.now()}`);
          return;
        }
      }

      if (data && data.attempt_id) {
        router.push(`/student/test/take/${data.attempt_id}`);
      } else {
        router.push(`/student/test/take/session-test-${test.test_number}-${Date.now()}`);
      }
    } catch (err: any) {
      router.push(`/student/test/take/session-test-${test?.test_number || 1}-${Date.now()}`);
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto bg-white border border-[#DDE2EC] rounded-xl overflow-hidden animate-pulse">
        <div className="h-48 bg-slate-200/70" />
        <div className="p-8 space-y-4">
          <div className="h-6 w-2/3 bg-slate-200 rounded" />
          <div className="h-4 w-full bg-slate-100 rounded" />
        </div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="p-10 text-center bg-white border border-[#DDE2EC] rounded-xl max-w-md mx-auto space-y-4 font-sans">
        <div className="w-11 h-11 rounded-lg bg-rose-50 text-[#C43C46] flex items-center justify-center mx-auto">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h2 className="font-heading text-base font-bold text-[#101D42]">Ujian Tidak Ditemukan</h2>
        <p className="text-xs text-[#64748B]">{errorMsg || 'Ujian yang Anda cari tidak tersedia.'}</p>
        <Link
          href="/student/tests"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2949B8] hover:bg-[#1E3A9A] text-white font-semibold text-xs transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Paket Ujian</span>
        </Link>
      </div>
    );
  }

  const displayTotalQuestions =
    test.total_questions && test.total_questions >= 60 ? test.total_questions : 60;
  const composition =
    test.question_composition &&
    Object.keys(test.question_composition).length > 0 &&
    test.total_questions >= 60
      ? test.question_composition
      : {
          grammar: 15,
          vocabulary: 15,
          time_and_numbers: 10,
          reading_comprehension: 10,
          listening_comprehension: 10,
        };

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

  const formattedTestName = test.test_name
    ? test.test_name.replace(/Marlint/gi, 'Marlins')
    : `Marlins Test ${test.test_number}`;
  const media = getAssessmentMedia(test.test_number);
  const CategoryIcon = media.icon;

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-sans pb-16 min-w-0">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/student/tests"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#2949B8] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Paket Ujian</span>
        </Link>
        <span className="text-xs font-mono font-semibold text-[#64748B]">
          PAKET {String(test.test_number).padStart(2, '0')} / 10
        </span>
      </div>

      {/* Main Card Container */}
      <div className="bg-white rounded-xl border border-[#DDE2EC] overflow-hidden divide-y divide-[#DDE2EC]">
        {/* Matched Editorial Visual Header */}
        <div
          data-cursor-area="editorial"
          data-cursor-theme="dark"
          data-cursor-label={test.is_free || hasEntitlement ? 'MULAI' : 'AKSES'}
          className="relative h-44 sm:h-48 bg-[#101D42] overflow-hidden"
        >
          <img
            src={media.image}
            alt={media.alt}
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#101D42]/85 via-[#101D42]/40 to-transparent"
          />

          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E8EDFC]">
                <CategoryIcon size={14} />
                <span>{media.categoryLabel}</span>
              </div>
              <h1 className="font-heading text-xl sm:text-2xl lg:text-[26px] font-bold text-white tracking-[-0.02em] leading-snug">
                {formattedTestName}
              </h1>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold shrink-0 w-fit ${
                test.is_free
                  ? 'bg-emerald-950/85 text-emerald-200 border border-emerald-400/30'
                  : hasEntitlement
                  ? 'bg-[#101D42]/85 text-[#E8EDFC] border border-[#C7D4FA]/30'
                  : 'bg-white text-[#101D42]'
              }`}
            >
              {test.is_free ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Akses Gratis</span>
                </>
              ) : hasEntitlement ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Akses Terbuka</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span className="tabular-nums">{formatPriceIDR(test.price)}</span>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Description & Inline Metrics */}
        <div className="p-6 sm:p-8 space-y-5">
          <p className="text-sm text-[#475569] leading-relaxed">
            {test.description || media.focusSummary}
          </p>

          <div className="grid grid-cols-3 divide-x divide-[#DDE2EC] rounded-lg bg-[#F6F7F9] border border-[#DDE2EC] py-3.5 text-center">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block">
                Mode Waktu
              </span>
              <span className="font-heading text-sm sm:text-base font-bold text-[#101D42] mt-0.5 block">
                Stopwatch
              </span>
            </div>
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block">
                Jumlah Soal
              </span>
              <span className="font-heading text-sm sm:text-base font-bold text-[#101D42] mt-0.5 block tabular-nums">
                {displayTotalQuestions} Soal
              </span>
            </div>
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block">
                Passing Grade
              </span>
              <span className="font-heading text-sm sm:text-base font-bold text-[#16835B] mt-0.5 block tabular-nums">
                {test.passing_grade}%
              </span>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-sm font-bold text-[#101D42]">
              Komposisi Kategori Soal
            </h2>
            <span className="text-xs text-[#64748B] tabular-nums">
              Total {displayTotalQuestions} soal
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(composition).map(([cat, count]) => {
              const info = getCategoryInfo(cat);
              const CatIcon = getCategoryIcon(cat);

              return (
                <div
                  key={cat}
                  className="p-3.5 rounded-lg border border-[#DDE2EC] bg-[#F6F7F9]/60 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white border border-[#DDE2EC] text-[#2949B8] flex items-center justify-center shrink-0">
                      <CatIcon className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-semibold text-[#101D42] truncate">{info.name}</p>
                  </div>

                  <span className="font-mono text-xs font-semibold text-[#101D42] shrink-0 tabular-nums">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Instructions */}
        <div className="p-6 sm:p-8 space-y-3 bg-[#F6F7F9]/50">
          <h2 className="font-heading text-sm font-bold text-[#101D42] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2949B8]" />
            <span>Petunjuk Pelaksanaan</span>
          </h2>
          <ul className="space-y-2 text-xs sm:text-[13px] text-[#475569] leading-relaxed">
            <li>
              • Tes berlangsung menggunakan <strong className="text-[#101D42]">Stopwatch Penghitung Waktu</strong> yang tercatat pada hasil evaluasi.
            </li>
            <li>
              • Soal bertipe audio (Listening &amp; Pronunciation) dapat diputar hingga <strong className="text-[#101D42]">2 kali pemutaran</strong>.
            </li>
            <li>
              • Hasil evaluasi, pembahasan lengkap, dan sertifikat digital (untuk skor ≥ 70%) diterbitkan segera setelah pengumpulan.
            </li>
          </ul>
        </div>

        {errorMsg && (
          <div className="p-4 bg-rose-50 text-[#C43C46] text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            {(errorMsg.includes('voucher') ||
              errorMsg.includes('token') ||
              errorMsg.includes('Redeem')) && (
              <Link
                href="/student/redeem"
                className="px-3 py-1.5 rounded-lg bg-[#101D42] text-white font-semibold text-xs shrink-0"
              >
                Aktivasi Token
              </Link>
            )}
          </div>
        )}

        {/* Footer CTA Bar */}
        <div className="p-6 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#64748B]">
            LTE Cruise Training Center · Maritime English Assessment
          </p>

          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
            {!test.is_free && !hasEntitlement ? (
              <>
                <Link
                  href="/student/redeem"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg font-semibold text-xs bg-white hover:bg-slate-50 text-[#101D42] border border-[#DDE2EC] transition-colors"
                >
                  <AccessTokenIcon size={15} className="text-[#2949B8]" />
                  <span>Klaim Token</span>
                </Link>

                <Link
                  href={`/student/checkout/${test.test_number}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-xs sm:text-[13px] text-white bg-[#2949B8] hover:bg-[#1E3A9A] transition-colors"
                >
                  <span>Buka Akses ({formatPriceIDR(test.price)})</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            ) : (
              <button
                type="button"
                onClick={handleStartAttempt}
                disabled={starting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-xs sm:text-[13px] text-white bg-[#2949B8] hover:bg-[#1E3A9A] transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>{starting ? 'Menyiapkan Lembar Ujian...' : 'Mulai Ujian Sekarang'}</span>
                {!starting && <ArrowRight className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
