'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  HelpCircle,
  FileCheck2,
  KeyRound,
  ArrowRight,
  Shield,
  Plus,
  Award,
  Wallet,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatDateIndo, formatPriceIDR } from '@/lib/utils';
import { useAuth } from '@/lib/context/AuthContext';
import {
  MARLINS_60_STANDARD_QUESTIONS,
  MARLINS_TEST_2_STANDARD_QUESTIONS,
  MARLINS_TEST_3_STANDARD_QUESTIONS,
  MARLINS_TEST_4_STANDARD_QUESTIONS,
  MARLINS_TEST_5_STANDARD_QUESTIONS,
  MARLINS_TEST_6_STANDARD_QUESTIONS,
  MARLINS_TEST_7_STANDARD_QUESTIONS,
  MARLINS_TEST_8_STANDARD_QUESTIONS,
  MARLINS_TEST_9_STANDARD_QUESTIONS,
  MARLINS_TEST_10_STANDARD_QUESTIONS,
} from '@/lib/marlinsQuestionBank';

const TOTAL_STANDARD_QUESTIONS_COUNT =
  MARLINS_60_STANDARD_QUESTIONS.length +
  MARLINS_TEST_2_STANDARD_QUESTIONS.length +
  MARLINS_TEST_3_STANDARD_QUESTIONS.length +
  MARLINS_TEST_4_STANDARD_QUESTIONS.length +
  MARLINS_TEST_5_STANDARD_QUESTIONS.length +
  MARLINS_TEST_6_STANDARD_QUESTIONS.length +
  MARLINS_TEST_7_STANDARD_QUESTIONS.length +
  MARLINS_TEST_8_STANDARD_QUESTIONS.length +
  MARLINS_TEST_9_STANDARD_QUESTIONS.length +
  MARLINS_TEST_10_STANDARD_QUESTIONS.length;

export default function AdminDashboardPage() {
  const { isSuperAdmin, isInstructor, canManageStudents } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalQuestions: TOTAL_STANDARD_QUESTIONS_COUNT,
    totalTests: 10,
    totalAttempts: 0,
    totalCertificates: 0,
  });
  const [recentAttempts, setRecentAttempts] = useState<any[]>([]);
  const [testsSummary, setTestsSummary] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAdminData() {
      try {
        setLoading(true);

        const [
          { count: uCount },
          { count: qCount },
          { count: tCount },
          { count: aCount },
          { count: sCount },
          { count: cCount },
        ] = await Promise.all([
          supabase
            .from('users')
            .select('*', { count: 'exact', head: true })
            .neq('role', 'instructor')
            .neq('role', 'super_admin')
            .neq('role', 'admin'),
          supabase.from('questions').select('*', { count: 'exact', head: true }),
          supabase.from('marlint_tests').select('*', { count: 'exact', head: true }),
          supabase.from('test_attempts').select('*', { count: 'exact', head: true }),
          supabase.from('student_results').select('*', { count: 'exact', head: true }),
          supabase.from('certificates').select('*', { count: 'exact', head: true }),
        ]);

        const totalAtts = Math.max(aCount || 0, sCount || 0);

        setStats({
          totalUsers: uCount || 0,
          totalQuestions: Math.max(qCount || 0, TOTAL_STANDARD_QUESTIONS_COUNT),
          totalTests: tCount || 10,
          totalAttempts: totalAtts,
          totalCertificates: cCount || 0,
        });

        let attemptsList: any[] = [];
        const { data: resultsData } = await supabase
          .from('student_results')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(6);

        if (resultsData && resultsData.length > 0) {
          attemptsList = resultsData.map((r: any) => ({
            id: r.id,
            score: r.score,
            is_passed: r.is_passed,
            created_at: r.created_at,
            test_number: r.marlint_test_number || 1,
            marlint_tests: {
              test_name: r.test_name || `Marlins Test 1 - Cruise Hospitality & Maritime English`,
            },
          }));
        } else {
          const { data: attemptsData } = await supabase
            .from('test_attempts')
            .select('*, marlint_tests(test_name)')
            .order('created_at', { ascending: false })
            .limit(5);

          if (attemptsData) {
            attemptsList = attemptsData;
          }
        }

        setRecentAttempts(attemptsList);

        const { data: testsData } = await supabase
          .from('marlint_tests')
          .select('*')
          .order('test_number', { ascending: true })
          .limit(10);

        if (testsData) {
          const adjusted = testsData.map((t) => {
            if (t.test_number <= 10) {
              return { ...t, total_questions: 60 };
            }
            return t;
          });
          setTestsSummary(adjusted);
        }
      } catch (err) {
        console.error('Error loading admin dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }

    loadAdminData();

    const channel = supabase
      .channel('admin_dashboard_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'student_results' },
        () => {
          loadAdminData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        () => {
          loadAdminData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="space-y-6 sm:space-y-8 min-w-0 font-sans pb-16 max-w-7xl mx-auto">
      {/* Top Institutional Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-zinc-200/90">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            <span className="text-zinc-900 font-semibold">
              {isSuperAdmin
                ? 'SUPER ADMIN MASTER CONTROL'
                : isInstructor
                ? 'PORTAL INSTRUKTUR PENGUJI'
                : 'ADMIN CONTROL CENTER'}
            </span>
            <span className="hidden sm:inline text-zinc-300">/</span>
            <span className="hidden sm:inline">IMO STCW &amp; SMCP</span>
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-[-0.03em]">
            Ringkasan Sistem Marlins Test
          </h1>

          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed">
            {isInstructor
              ? 'Pusat pengelolaan bank soal maritim terstandar, komposisi paket ujian 1–10, dan penerbitan token akses siswa.'
              : 'Pusat kendali evaluasi maritim, bank soal terstandar, direktori siswa, dan sertifikasi digital.'}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2 w-full lg:w-auto shrink-0 flex-wrap">
          <Link
            href="/admin/payments"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium bg-white hover:border-zinc-900 text-zinc-800 border border-zinc-200 transition-colors"
          >
            <Wallet className="w-3.5 h-3.5 text-zinc-500" />
            <span>Keuangan &amp; QRIS</span>
          </Link>
          <Link
            href="/admin/tokens"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium bg-white hover:border-zinc-900 text-zinc-800 border border-zinc-200 transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5 text-zinc-500" />
            <span>Terbitkan Token</span>
          </Link>
          <Link
            href="/admin/questions"
            data-cursor-label="NEW"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium bg-zinc-950 hover:bg-zinc-800 text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Soal</span>
          </Link>
        </div>
      </div>

      {/* Instructor Banner */}
      {isInstructor && (
        <div className="p-4 sm:p-5 rounded-xl bg-white border border-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-zinc-950 text-white flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-sm text-zinc-950">Mode Instruktur Aktif</p>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Anda memiliki akses penuh untuk mengelola <strong>Bank Soal</strong>,{' '}
                <strong>Paket Ujian (1–10)</strong>, dan <strong>Token Akses Siswa</strong>.
              </p>
            </div>
          </div>
          <Link
            href="/admin/questions"
            className="self-start sm:self-auto shrink-0 px-4 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white font-medium text-xs transition-colors"
          >
            Kelola Soal &rarr;
          </Link>
        </div>
      )}

      {/* 4 Architectural KPI Cells */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 border border-zinc-200 rounded-xl overflow-hidden">
        <div className="bg-white p-5 sm:p-6 flex flex-col justify-between min-h-[136px] group">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-medium text-zinc-400 uppercase tracking-[0.14em]">
              01 / Total Siswa
            </span>
            <Users className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="space-y-1">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-zinc-950 block">
              {loading ? '—' : stats.totalUsers}
            </span>
            {canManageStudents ? (
              <Link
                href="/admin/students"
                className="text-xs text-zinc-600 hover:text-zinc-950 font-medium inline-flex items-center gap-1"
              >
                <span>Direktori Siswa</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            ) : (
              <p className="text-xs text-zinc-400">Super Admin</p>
            )}
          </div>
        </div>

        <div className="bg-white p-5 sm:p-6 flex flex-col justify-between min-h-[136px] group">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-medium text-zinc-400 uppercase tracking-[0.14em]">
              02 / Bank Soal
            </span>
            <HelpCircle className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="space-y-1">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-zinc-950 block">
              {stats.totalQuestions}
            </span>
            <Link
              href="/admin/questions"
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium inline-flex items-center gap-1"
            >
              <span>Kelola Soal</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="bg-white p-5 sm:p-6 flex flex-col justify-between min-h-[136px] group">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-medium text-zinc-400 uppercase tracking-[0.14em]">
              03 / Paket Ujian
            </span>
            <FileCheck2 className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="space-y-1">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-zinc-950 block">
              {stats.totalTests}
            </span>
            <Link
              href="/admin/tests"
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium inline-flex items-center gap-1"
            >
              <span>Konfigurasi Ujian</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="bg-white p-5 sm:p-6 flex flex-col justify-between min-h-[136px] group">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-medium text-zinc-400 uppercase tracking-[0.14em]">
              04 / Sertifikat
            </span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="space-y-1">
            <span className="font-mono text-2xl sm:text-3xl font-semibold text-emerald-700 block">
              {loading ? '—' : stats.totalCertificates}
            </span>
            <p className="text-xs text-zinc-500">Dari {stats.totalAttempts} sesi ujian</p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Recent Activity Log */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-zinc-950">
              Aktivitas Sesi Ujian Terbaru
            </h2>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              Realtime Sync
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-zinc-200/90">
            {recentAttempts.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 space-y-2">
                <div className="w-10 h-10 rounded-lg bg-zinc-100 text-zinc-500 flex items-center justify-center mx-auto">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-zinc-900">
                  Belum ada aktivitas sesi ujian tercatat.
                </p>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                  Siswa yang menyelesaikan ujian akan otomatis muncul di sini secara realtime.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {recentAttempts.map((attempt) => {
                  const testTitle = attempt.marlint_tests?.test_name
                    ? attempt.marlint_tests.test_name.replace(/Marlint/gi, 'Marlins')
                    : `Marlins Test ${attempt.test_number || 1}`;

                  return (
                    <div
                      key={attempt.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-zinc-100 text-zinc-900 flex items-center justify-center shrink-0">
                          <FileCheck2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-[13px] font-semibold text-zinc-950 truncate">
                            {testTitle}
                          </p>
                          <p className="font-mono text-[10px] text-zinc-400 mt-0.5">
                            {formatDateIndo(attempt.created_at)}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 space-y-0.5">
                        <span className="font-mono font-semibold text-sm text-zinc-950 block">
                          {attempt.score !== null ? `${attempt.score}%` : 'Aktif'}
                        </span>
                        {attempt.is_passed !== null && (
                          <span
                            className={`inline-block px-2 py-0.5 rounded font-mono text-[9px] font-semibold ${
                              attempt.is_passed
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {attempt.is_passed ? 'LULUS' : 'REMEDIAL'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 10 Test Packages List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-zinc-950">
              Paket Ujian Marlins
            </h2>
            <Link
              href="/admin/tests"
              className="editorial-link text-xs font-medium text-zinc-900 inline-flex items-center gap-1"
            >
              <span>Kelola</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="bg-white p-4 rounded-xl border border-zinc-200/90 divide-y divide-zinc-100">
            {testsSummary.map((test) => {
              const formattedName = test.test_name
                ? test.test_name.replace(/Marlint/gi, 'Marlins')
                : `Marlins Test ${test.test_number}`;

              return (
                <div
                  key={test.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-950 truncate">
                      <span className="font-mono text-zinc-400 mr-1.5">
                        {String(test.test_number).padStart(2, '0')}
                      </span>
                      {formattedName}
                    </p>
                    <p className="font-mono text-[10px] text-zinc-400 mt-0.5">
                      60M · {test.total_questions || 60} SOAL
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-mono text-[10px] font-semibold text-zinc-900 block">
                      {test.is_free ? 'GRATIS' : formatPriceIDR(test.price)}
                    </span>
                    <span className="font-mono text-[9px] text-emerald-600 uppercase">AKTIF</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
