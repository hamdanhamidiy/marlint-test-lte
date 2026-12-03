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
  Compass,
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
import { SpotlightCard } from '@/components/ui/MotionPrimitives';
import { getUserUnlockedTests } from '@/lib/entitlements';

const TYPEWRITER_PHRASES = [
  'Siap mengikuti evaluasi Marlins Test standar perhotelan & kapal pesiar hari ini?',
  'Uji kecakapan bahasa Inggris departemen Food & Beverage, Housekeeping, Guest Service & Maritim.',
  'Raih sertifikat resmi Marlins Test untuk lolos seleksi hotel & kapal pesiar internasional.',
];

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

  const [currentText, setCurrentText] = useState('');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentPhrase = TYPEWRITER_PHRASES[phraseIndex];
    let timer: NodeJS.Timeout;

    if (!isDeleting && currentText === currentPhrase) {
      timer = setTimeout(() => setIsDeleting(true), 2600);
    } else if (isDeleting && currentText === '') {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % TYPEWRITER_PHRASES.length);
    } else {
      const speed = isDeleting ? 20 : 38;
      timer = setTimeout(() => {
        setCurrentText(
          isDeleting
            ? currentPhrase.substring(0, currentText.length - 1)
            : currentPhrase.substring(0, currentText.length + 1)
        );
      }, speed);
    }

    return () => clearTimeout(timer);
  }, [currentText, isDeleting, phraseIndex]);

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
          ROW 1 — Full-Width Photographic Maritime Hero Banner (LTE Cruise Navy)
          ========================================================================= */}
      <section
        data-cursor-theme="dark"
        className="relative rounded-2xl overflow-hidden bg-[#0A1A36] border border-[#1E3A6E]/50 text-white"
      >
        <div aria-hidden="true" className="absolute inset-0">
          <img
            src="/images/cruise-hero.jpg"
            alt=""
            className="w-full h-full object-cover object-right opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071226] via-[#0A1A36]/92 to-[#0B56B3]/45" />
        </div>

        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#7DD3FC]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>LTE Cruise Training Center</span>
              <span className="text-white/25">·</span>
              <span className="text-blue-200/80">Portal Asesmen Siswa</span>
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-[-0.025em] leading-tight">
              Selamat datang, {greetingName}
            </h1>

            <div className="min-h-[36px] sm:min-h-[22px] flex items-center">
              <p className="text-xs sm:text-sm text-blue-100/80 leading-relaxed">
                <span>{currentText}</span>
                <span className="font-mono text-[#7DD3FC] animate-cursor ml-0.5">|</span>
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <Link
                href="/student/tests"
                data-cursor-label="START"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B56B3] hover:bg-[#0D66D4] text-white text-xs sm:text-[13px] font-semibold transition-colors shadow-md shadow-black/20"
              >
                <Compass className="w-4 h-4 text-blue-200" />
                <span>Pilih Paket Ujian Marlins</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                href="/student/history"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/18 text-white border border-white/15 text-xs sm:text-[13px] font-medium transition-colors"
              >
                <span>Lihat Riwayat Nilai</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-blue-200" />
              </Link>
            </div>
          </div>

          {/* Right Quick Status Badge */}
          <div className="lg:w-64 shrink-0 rounded-xl bg-white/[0.07] backdrop-blur-md border border-white/15 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-blue-200/80">Status Sertifikasi</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                STCW 2010
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-heading text-2xl font-bold text-white">Level {levelCode}</span>
              <span className="text-xs font-semibold text-[#7DD3FC] tabular-nums">{avgScore}% Avg</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusModalOpen(true)}
              className="w-full py-2 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors flex items-center justify-between"
            >
              <span>Rincian Status Pelaut</span>
              <ArrowRight className="w-3.5 h-3.5 text-blue-200" />
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================================
          ROW 2 — Clean 4-Column Executive KPI Strip (Balanced & Spacious)
          ========================================================================= */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Rata-rata Skor</span>
            <Award className="w-4 h-4 text-[#0B56B3]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-heading text-2xl font-bold text-[#0A1A36] tabular-nums">
              {avgScore}%
            </span>
            <span
              className={`text-[11px] font-semibold ${
                isPassedSTCW ? 'text-emerald-600' : 'text-amber-600'
              }`}
            >
              {isPassedSTCW ? 'Memenuhi Pass' : 'Target 70%'}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isPassedSTCW ? 'bg-[#0B56B3]' : 'bg-amber-500'
              }`}
              style={{ width: `${Math.min(avgScore, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Jenjang Kemahiran</span>
            <TrendingUp className="w-4 h-4 text-[#0B56B3]" />
          </div>
          <div>
            <span className="font-heading text-2xl font-bold text-[#0A1A36] block">
              CEFR {levelCode}
            </span>
            <Link
              href="/student/level"
              className="text-xs font-medium text-[#0B56B3] hover:underline inline-flex items-center gap-1 mt-1"
            >
              <span>Matriks CEFR</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Kualifikasi Akun</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <span className="font-heading text-lg font-bold text-emerald-700 block leading-snug">
              Terverifikasi
            </span>
            <button
              type="button"
              onClick={() => setStatusModalOpen(true)}
              className="text-xs font-medium text-slate-600 hover:text-[#0B56B3] inline-flex items-center gap-1 mt-1"
            >
              <span>Standar STCW 2010</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Akses Paket Ujian</span>
            <KeyRound className="w-4 h-4 text-[#0B56B3]" />
          </div>
          <div>
            <span className="font-heading text-2xl font-bold text-[#0A1A36] tabular-nums block">
              {entitlements.size}{' '}
              <span className="text-sm font-medium text-slate-400">/ 10 Paket</span>
            </span>
            <Link
              href="/student/redeem"
              className="text-xs font-medium text-[#0B56B3] hover:underline inline-flex items-center gap-1 mt-1"
            >
              <span>Aktivasi Token</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          ROW 3 — Full-Width Spacious Marlins Test Packages (Zero Cramping!)
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-heading text-lg sm:text-xl font-bold text-[#0A1A36]">
                Paket Ujian Marlins Pilihan
              </h2>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#EFF6FF] text-[#0B56B3] border border-[#BFDBFE]">
                10 Paket Tersedia
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulasi asesmen kompetensi maritim standar perhotelan &amp; kapal pesiar internasional
            </p>
          </div>

          <Link
            href="/student/tests"
            className="editorial-link inline-flex items-center gap-1 text-xs font-semibold text-[#0B56B3] shrink-0 self-start sm:self-auto"
          >
            <span>Lihat Semua (10 Paket)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {loading ? (
            <div className="col-span-full p-10 text-center bg-white border border-slate-200 rounded-xl text-slate-500 text-xs space-y-2.5">
              <div className="w-5 h-5 border-2 border-[#0B56B3] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="font-medium">Memuat paket ujian resmi...</p>
            </div>
          ) : (
            tests.slice(0, 3).map((test) => {
              const hasAccess = test.is_free || entitlements.has(test.test_number);
              const formattedTestName = test.test_name
                ? test.test_name.replace(/Marlint/gi, 'Marlins')
                : `Marlins Test ${test.test_number}`;

              return (
                <SpotlightCard
                  key={test.id}
                  tone="light"
                  className={`bg-white rounded-xl p-6 border transition-all flex flex-col justify-between h-full group ${
                    hasAccess
                      ? 'border-[#0B56B3]/40 shadow-[0_6px_24px_-16px_rgba(11,86,179,0.2)]'
                      : 'border-slate-200 hover:border-[#0B56B3]/40'
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <span className="text-xs font-semibold text-[#0B56B3] bg-[#EFF6FF] px-2.5 py-1 rounded-md">
                        Paket #{test.test_number}
                      </span>

                      {hasAccess ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 shrink-0">
                          <Unlock className="w-3 h-3" />
                          <span>{test.is_free ? 'Gratis' : 'Terbuka'}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-50 text-[#0A1A36] text-xs font-semibold border border-slate-200 shrink-0 tabular-nums">
                          <Lock className="w-3 h-3 text-slate-400" />
                          <span>{formatPriceIDR(test.price)}</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-heading font-semibold text-[#0A1A36] text-base leading-snug group-hover:text-[#0B56B3] transition-colors line-clamp-2 min-h-[44px]">
                        {formattedTestName}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed min-h-[36px]">
                        {test.description ||
                          'Evaluasi standar kompetensi Bahasa Inggris Maritim IMO STCW untuk perwira dan rating kapal.'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 space-y-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                        {test.total_questions >= 60 ? test.total_questions : 60} Soal
                      </span>
                      <span className="text-emerald-700 font-semibold">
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
                      data-cursor-label={hasAccess ? 'START' : 'UNLOCK'}
                      className={`w-full flex items-center justify-between py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                        hasAccess
                          ? 'bg-[#0B56B3] hover:bg-[#08428C] text-white'
                          : 'bg-white hover:bg-[#0A1A36] text-[#0A1A36] hover:text-white border border-slate-300 hover:border-[#0A1A36]'
                      }`}
                    >
                      <span>
                        {hasAccess ? 'Mulai Ujian' : `Beli Akses (${formatPriceIDR(test.price)})`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </SpotlightCard>
              );
            })
          )}
        </div>
      </section>

      {/* =========================================================================
          ROW 4 — Balanced 8/4 Split: Results/Modules Table + Competency Panel
          ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols: History & Modules Table */}
        <div className="lg:col-span-8 bg-white rounded-xl p-5 sm:p-6 border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="font-heading text-base sm:text-lg font-bold text-[#0A1A36]">
                Riwayat Hasil &amp; Modul Pembelajaran
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Rekam jejak evaluasi asesmen dan materi referensi maritim terbaru Anda
              </p>
            </div>
            <Link
              href="/student/history"
              className="editorial-link text-xs font-semibold text-[#0B56B3] shrink-0 self-start sm:self-auto inline-flex items-center gap-1"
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
                            <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#0B56B3] border border-[#BFDBFE] flex items-center justify-center shrink-0">
                              <FileCheck2 className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-[#0A1A36] leading-tight">
                                {testTitle}
                              </p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {formatDateIndo(res.created_at)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700">
                            Standar CEFR
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#0A1A36] text-xs tabular-nums">
                              {res.score}%
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                res.is_passed
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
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
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-[#0B56B3] text-slate-500 hover:text-[#0B56B3] transition-colors"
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
                          <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#0B56B3] flex items-center justify-center shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-[#0A1A36] leading-tight">{art.title}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {formatDateIndo(art.created_at)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700">
                          {art.category || 'IMO SMCP'}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B56B3]">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Modul Terverifikasi</span>
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          href={`/student/articles/${art.id}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-[#0B56B3] text-slate-500 hover:text-[#0B56B3] transition-colors"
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
                          <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#0B56B3] flex items-center justify-center shrink-0">
                            <FileCheck2 className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-[#0A1A36] leading-tight">{row.title}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">{row.date}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700">
                          {row.type}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        {row.isPassed ? (
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#0A1A36] text-xs tabular-nums">
                              {row.score}%
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Lulus</span>
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B56B3]">
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{row.statusText}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          href={row.href}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:border-[#0B56B3] text-slate-500 hover:text-[#0B56B3] transition-colors"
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
                    className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#0A1A36] text-xs leading-snug break-words">
                          {testTitle}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {formatDateIndo(res.created_at)}
                        </p>
                      </div>
                      <span className="font-bold text-[#0A1A36] text-sm shrink-0 tabular-nums">
                        {res.score}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                          res.is_passed
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {res.is_passed ? 'Lulus' : 'Remedial'}
                      </span>

                      <Link
                        href={`/student/test/result/${res.attempt_id || res.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B56B3]"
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
                  className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-3"
                >
                  <div>
                    <p className="font-semibold text-[#0A1A36] text-xs leading-snug">{art.title}</p>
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
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B56B3]"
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
                  className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div>
                      <p className="font-semibold text-[#0A1A36] text-xs leading-snug">
                        {row.title}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">{row.date}</p>
                    </div>
                    {row.score !== null && (
                      <span className="font-bold text-[#0A1A36] text-sm shrink-0 tabular-nums">
                        {row.score}%
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70">
                    <span className="text-[11px] font-medium text-slate-600">{row.type}</span>
                    <Link
                      href={row.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B56B3]"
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

        {/* Right 4 Cols: Competency Chart + Certification Dossier */}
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
