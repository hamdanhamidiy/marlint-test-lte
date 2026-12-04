'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  FileCheck2,
  BookOpen,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  TrendingUp,
  Award,
  KeyRound,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest, StudentResult, Article } from '@/lib/supabase/types';
import { formatPriceIDR, formatDateIndo } from '@/lib/utils';
import RightStatsPanel from '@/components/dashboard/RightStatsPanel';
import StatusDetailModal from '@/components/dashboard/StatusDetailModal';
import { getUserUnlockedTests } from '@/lib/entitlements';

const DASHBOARD_TEST_THUMBS: Record<number, string> = {
  1: '/images/assessments/test-1-hospitality.jpg',
  2: '/images/assessments/test-2-deck-engine.jpg',
  3: '/images/assessments/test-3-bridge.jpg',
};

export default function StudentDashboardPage() {
  const { profile, user, isSuperAdmin, isInstructor } = useAuth();
  const [tests, setTests] = useState<MarlintTest[]>([]);
  const [entitlements, setEntitlements] = useState<Set<number>>(new Set([1]));
  const [recentResults, setRecentResults] = useState<StudentResult[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusModalOpen, setStatusModalOpen] = useState(false);

  const isStaff =
    isSuperAdmin ||
    isInstructor ||
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.role === 'instructor';

  const loadData = async (silent: boolean = false) => {
    try {
      if (!silent) setLoading(true);
      const activeId = user?.id || profile?.id;

      const [testsRes, resultsRes, unlockedTests, articlesRes] = await Promise.all([
        supabase
          .from('marlint_tests')
          .select('*')
          .eq('is_active', true)
          .order('test_number', { ascending: true })
          .limit(6),
        user
          ? supabase
              .from('student_results')
              .select('*')
              .eq('student_id', user.id)
              .order('created_at', { ascending: false })
              .limit(5)
          : Promise.resolve({ data: null, error: null }),
        user
          ? getUserUnlockedTests(user.id, user.email, isStaff)
          : Promise.resolve(new Set<number>([1])),
        supabase
          .from('articles')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
          .limit(4),
      ]);

      if (testsRes.data) setTests(testsRes.data as MarlintTest[]);

      if (resultsRes.data && resultsRes.data.length > 0) {
        const resList = [...(resultsRes.data as StudentResult[])];
        resList.sort(
          (a, b) =>
            new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime()
        );
        setRecentResults(resList.slice(0, 5));

        if (typeof window !== 'undefined' && activeId) {
          localStorage.setItem(`marlins_history_results_${activeId}`, JSON.stringify(resList));
        }
      }

      setEntitlements(unlockedTests);
      if (articlesRes.data) setArticles(articlesRes.data as Article[]);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    if (user?.id) {
      const channel = supabase
        .channel(`dashboard_realtime_${user.id}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'test_entitlements',
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            loadData(true);
          }
        )
        .subscribe();

      let broadcast: BroadcastChannel | null = null;
      try {
        broadcast = new BroadcastChannel('marlins_entitlements_sync');
        broadcast.onmessage = (e) => {
          if (e.data?.type === 'ENTITLEMENT_GRANTED') {
            loadData();
          }
        };
      } catch {}

      return () => {
        supabase.removeChannel(channel);
        if (broadcast) broadcast.close();
      };
    }
  }, [user, profile]);

  const getGreetingName = () => {
    if (!profile?.full_name) return 'Siswa LTE Cruise';
    const words = profile.full_name.split(' ');
    if (words.length > 1) {
      return `${words[0]} ${words[1]}`;
    }
    return profile.full_name;
  };

  const greetingName = getGreetingName();
  const levelCode = (profile?.level_code || 'A1').toUpperCase();

  const avgScore =
    recentResults.length > 0
      ? Math.round(
          recentResults.reduce((acc, curr) => acc + (curr.score || 0), 0) / recentResults.length
        )
      : profile?.total_points
      ? Math.min(Math.round((profile.total_points / 800) * 100), 92)
      : 78;

  const isPassedSTCW = avgScore >= 70;

  const defaultSampleRows = [
    {
      id: 'def-1',
      title: 'Marlins Diagnostic & Placement Test Evaluation',
      date: 'Terjadwal',
      type: 'Standar CEFR',
      statusText: '88% Lulus',
      isPassed: true,
      score: 88,
      href: '/student/tests',
    },
    {
      id: 'def-2',
      title: 'Standard Marine VHF Radio Communication Protocols',
      date: 'Modul Rekomendasi',
      type: 'IMO SMCP',
      statusText: 'Materi Siap Pelajari',
      isPassed: null,
      score: null,
      href: '/student/articles',
    },
    {
      id: 'def-3',
      title: 'SOLAS & Life Saving Appliances English Terminology',
      date: 'Modul Referensi',
      type: 'Safety & Law',
      statusText: 'Materi Terverifikasi',
      isPassed: null,
      score: null,
      href: '/student/articles',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-sans pb-16">
      {/* =========================================================================
          ROW 1 — Clean Enterprise Greeting Header (Linear / Vercel Clarity)
          ========================================================================= */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#0284C7]">
            LTE Cruise Training Center · Portal Siswa
          </p>
          <h1 className="font-heading text-dashboard-title font-bold text-[#081B32]">
            Selamat datang, {greetingName}
          </h1>
          <p className="text-sm text-slate-600">
            Pantau progres asesmen Bahasa Inggris maritim, akses paket ujian, dan sertifikat Anda.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/student/history"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors"
          >
            <span>Riwayat Nilai</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
          </Link>
          <Link
            href="/student/tests"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#081B32] hover:bg-[#0284C7] text-white text-xs font-semibold transition-colors"
          >
            <span>Mulai Asesmen</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* =========================================================================
          ROW 2 — 4-Column Compact Metrics Strip (Single Source, Zero Repetition)
          ========================================================================= */}
      <section aria-label="Ringkasan progres" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Rata-rata Skor</span>
            <Award className="w-4 h-4 text-[#0284C7]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-heading text-2xl font-bold text-[#081B32] tabular-nums">
              {avgScore}%
            </span>
            <span
              className={`text-[11px] font-semibold ${
                isPassedSTCW ? 'text-[#15803D]' : 'text-[#B45309]'
              }`}
            >
              {isPassedSTCW ? 'Memenuhi Pass' : 'Target 70%'}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isPassedSTCW ? 'bg-[#0284C7]' : 'bg-[#B45309]'
              }`}
              style={{ width: `${Math.min(avgScore, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Jenjang Kemahiran</span>
            <TrendingUp className="w-4 h-4 text-[#0284C7]" />
          </div>
          <div>
            <span className="font-heading text-2xl font-bold text-[#081B32] block">
              CEFR {levelCode}
            </span>
            <Link
              href="/student/level"
              className="text-xs font-medium text-[#0284C7] hover:underline inline-flex items-center gap-1 mt-1"
            >
              <span>Matriks CEFR</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Status Kualifikasi</span>
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
          </div>
          <div>
            <span className="font-heading text-lg font-bold text-[#15803D] block leading-snug">
              Terverifikasi
            </span>
            <button
              type="button"
              onClick={() => setStatusModalOpen(true)}
              className="text-xs font-medium text-slate-600 hover:text-[#0284C7] inline-flex items-center gap-1 mt-1"
            >
              <span>Rincian Status</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Akses Paket Ujian</span>
            <KeyRound className="w-4 h-4 text-[#0284C7]" />
          </div>
          <div>
            <span className="font-heading text-2xl font-bold text-[#081B32] tabular-nums block">
              {entitlements.size}{' '}
              <span className="text-sm font-medium text-slate-400">/ 10 Paket</span>
            </span>
            <Link
              href="/student/redeem"
              className="text-xs font-medium text-[#0284C7] hover:underline inline-flex items-center gap-1 mt-1"
            >
              <span>Aktivasi Token</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          ROW 3 — Recommended Marlins Assessments (Full Width, Uncramped)
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#081B32]">
              Paket Ujian Rekomendasi
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih paket simulasi aktif untuk memulai evaluasi kompetensi Bahasa Inggris maritim.
            </p>
          </div>

          <Link
            href="/student/tests"
            className="editorial-link inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] shrink-0 self-start sm:self-auto"
          >
            <span>Lihat Semua (10 Paket)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {loading ? (
            <div className="col-span-full p-10 text-center bg-white border border-slate-200 rounded-xl text-slate-500 text-xs space-y-2.5">
              <div className="w-5 h-5 border-2 border-[#0284C7] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="font-medium">Memuat paket ujian resmi...</p>
            </div>
          ) : (
            tests.slice(0, 3).map((test) => {
              const hasAccess = test.is_free || entitlements.has(test.test_number);
              const formattedTestName = test.test_name
                ? test.test_name.replace(/Marlint/gi, 'Marlins')
                : `Marlins Test ${test.test_number}`;
              const thumb =
                DASHBOARD_TEST_THUMBS[test.test_number] || DASHBOARD_TEST_THUMBS[1];

              return (
                <article
                  key={test.id}
                  className="bg-white rounded-xl border border-slate-200 hover:border-[#0284C7]/50 transition-colors overflow-hidden flex flex-col justify-between h-full group"
                >
                  <div>
                    <div className="relative h-32 w-full overflow-hidden bg-[#081B32]">
                      <img
                        src={thumb}
                        alt={formattedTestName}
                        loading="lazy"
                        className="w-full h-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#081B32]/80 via-[#081B32]/20 to-transparent" />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-white bg-[#081B32]/80 px-2.5 py-0.5 rounded">
                          Paket #{test.test_number}
                        </span>
                        {hasAccess ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#15803D] text-white text-[11px] font-semibold">
                            <Unlock className="w-3 h-3" />
                            <span>{test.is_free ? 'Gratis' : 'Terbuka'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/95 text-[#081B32] text-[11px] font-semibold tabular-nums">
                            <Lock className="w-3 h-3 text-slate-500" />
                            <span>{formatPriceIDR(test.price)}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-5 space-y-1.5">
                      <h3 className="font-heading font-semibold text-[#081B32] text-[15px] leading-snug group-hover:text-[#0284C7] transition-colors line-clamp-2 min-h-[40px]">
                        {formattedTestName}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed min-h-[36px]">
                        {test.description ||
                          'Evaluasi standar kompetensi Bahasa Inggris Maritim IMO STCW untuk perwira dan rating kapal.'}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 space-y-3.5">
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                        {test.total_questions >= 60 ? test.total_questions : 60} Soal
                      </span>
                      <span className="text-[#15803D] font-semibold">
                        Pass {test.passing_grade}%
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        60 Mnt
                      </span>
                    </div>

                    <Link
                      href={
                        hasAccess
                          ? `/student/test/${test.test_number}`
                          : `/student/checkout/${test.test_number}`
                      }
                      className={`w-full flex items-center justify-between py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                        hasAccess
                          ? 'bg-[#081B32] hover:bg-[#0284C7] text-white'
                          : 'bg-[#F6F8FB] hover:bg-[#081B32] text-[#081B32] hover:text-white border border-slate-200 hover:border-[#081B32]'
                      }`}
                    >
                      <span>
                        {hasAccess ? 'Mulai Ujian' : `Beli Akses (${formatPriceIDR(test.price)})`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* =========================================================================
          ROW 4 — Balanced 8/4 Grid: Recent Activity + Competency Breakdown
          ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-xl p-5 sm:p-6 border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="font-heading text-base font-bold text-[#081B32]">
                Riwayat Hasil &amp; Modul Pembelajaran
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Hasil evaluasi tes terbaru dan modul referensi maritim Anda
              </p>
            </div>
            <Link
              href="/student/history"
              className="editorial-link text-xs font-semibold text-[#0284C7] shrink-0 self-start sm:self-auto inline-flex items-center gap-1"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  <th className="pb-3">Ujian / Materi</th>
                  <th className="pb-3">Kategori</th>
                  <th className="pb-3">Status / Nilai</th>
                  <th className="pb-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {recentResults.length > 0 ? (
                  recentResults.map((res) => {
                    const testTitle = res.test_name
                      ? res.test_name.replace(/Marlint/gi, 'Marlins')
                      : 'Marlins Test';
                    return (
                      <tr key={res.attempt_id || res.id} className="table-row-hover">
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#F0F9FF] text-[#0284C7] border border-sky-200 flex items-center justify-center shrink-0">
                              <FileCheck2 className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-[#081B32] leading-tight">
                                {testTitle}
                              </p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {formatDateIndo(res.created_at)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                            Standar CEFR
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#081B32] text-xs tabular-nums">
                              {res.score}%
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                                res.is_passed
                                  ? 'bg-emerald-50 text-[#15803D] border border-emerald-200'
                                  : 'bg-rose-50 text-[#B91C1C] border border-rose-200'
                              }`}
                            >
                              {res.is_passed ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Lulus</span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="w-3 h-3" />
                                  <span>Remedial</span>
                                </>
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 text-right">
                          <Link
                            href={`/student/test/result/${res.attempt_id || res.id}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-[#0284C7] text-slate-500 hover:text-[#0284C7] transition-colors"
                            title="Lihat Rincian Hasil"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                ) : articles.length > 0 ? (
                  articles.map((art) => (
                    <tr key={art.id} className="table-row-hover">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#F0F9FF] text-[#0284C7] flex items-center justify-center shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-[#081B32] leading-tight">{art.title}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {formatDateIndo(art.created_at)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                          {art.category || 'IMO SMCP'}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0284C7]">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Modul Terverifikasi</span>
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          href={`/student/articles/${art.id}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-[#0284C7] text-slate-500 hover:text-[#0284C7] transition-colors"
                          title="Baca Modul"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  defaultSampleRows.map((row) => (
                    <tr key={row.id} className="table-row-hover">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#F0F9FF] text-[#0284C7] flex items-center justify-center shrink-0">
                            <FileCheck2 className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-[#081B32] leading-tight">{row.title}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">{row.date}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                          {row.type}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        {row.isPassed ? (
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#081B32] text-xs tabular-nums">
                              {row.score}%
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-[#15803D] border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Lulus</span>
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0284C7]">
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{row.statusText}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          href={row.href}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-[#0284C7] text-slate-500 hover:text-[#0284C7] transition-colors"
                          title="Buka"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="block md:hidden space-y-3">
            {recentResults.length > 0 ? (
              recentResults.map((res) => {
                const testTitle = res.test_name
                  ? res.test_name.replace(/Marlint/gi, 'Marlins')
                  : 'Marlins Test';
                return (
                  <div
                    key={res.attempt_id || res.id}
                    className="p-4 rounded-lg bg-[#F6F8FB] border border-slate-200 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#081B32] text-xs leading-snug break-words">
                          {testTitle}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {formatDateIndo(res.created_at)}
                        </p>
                      </div>
                      <span className="font-bold text-[#081B32] text-sm shrink-0 tabular-nums">
                        {res.score}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                          res.is_passed
                            ? 'bg-emerald-50 text-[#15803D] border border-emerald-200'
                            : 'bg-rose-50 text-[#B91C1C] border border-rose-200'
                        }`}
                      >
                        {res.is_passed ? 'Lulus' : 'Remedial'}
                      </span>

                      <Link
                        href={`/student/test/result/${res.attempt_id || res.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7]"
                      >
                        <span>Lihat Hasil</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                );
              })
            ) : articles.length > 0 ? (
              articles.map((art) => (
                <div
                  key={art.id}
                  className="p-4 rounded-lg bg-[#F6F8FB] border border-slate-200 space-y-3"
                >
                  <div>
                    <p className="font-semibold text-[#081B32] text-xs leading-snug">{art.title}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {formatDateIndo(art.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70">
                    <span className="text-[11px] font-medium text-slate-600">
                      {art.category || 'IMO SMCP'}
                    </span>
                    <Link
                      href={`/student/articles/${art.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7]"
                    >
                      <span>Baca Modul</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              defaultSampleRows.map((row) => (
                <div
                  key={row.id}
                  className="p-4 rounded-lg bg-[#F6F8FB] border border-slate-200 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div>
                      <p className="font-semibold text-[#081B32] text-xs leading-snug">
                        {row.title}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">{row.date}</p>
                    </div>
                    {row.score !== null && (
                      <span className="font-bold text-[#081B32] text-sm shrink-0 tabular-nums">
                        {row.score}%
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70">
                    <span className="text-[11px] font-medium text-slate-600">{row.type}</span>
                    <Link
                      href={row.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7]"
                    >
                      <span>Buka</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-4">
          <RightStatsPanel scoreAverage={avgScore} totalTestsCompleted={recentResults.length} />
        </div>
      </section>

      <StatusDetailModal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        scoreAverage={avgScore}
        totalTestsCompleted={recentResults.length}
      />
    </div>
  );
}
