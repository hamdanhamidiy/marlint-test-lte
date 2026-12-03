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
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest, StudentResult, Article } from '@/lib/supabase/types';
import { formatPriceIDR, formatDateIndo } from '@/lib/utils';
import RightStatsPanel from '@/components/dashboard/RightStatsPanel';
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

  const isStaff =
    isSuperAdmin ||
    isInstructor ||
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.role === 'instructor';

  // Typewriter Animation State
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

  const avgScore =
    recentResults.length > 0
      ? Math.round(
          recentResults.reduce((acc, curr) => acc + (curr.score || 0), 0) / recentResults.length
        )
      : profile?.total_points
      ? Math.min(Math.round((profile.total_points / 800) * 100), 92)
      : 78;

  const defaultSampleRows = [
    {
      id: 'def-1',
      title: 'Marlins Diagnostic & Placement Test Evaluation',
      date: 'Terjadwal',
      type: 'STANDAR CEFR',
      statusText: '88% LULUS',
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
      type: 'SAFETY & LAW',
      statusText: 'Materi Terverifikasi',
      isPassed: null,
      score: null,
      href: '/student/articles',
    },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start max-w-7xl mx-auto font-sans pb-16">
      {/* Main Content */}
      <div className="flex-1 w-full space-y-6 min-w-0">
        {/* Executive Obsidian Hero Banner */}
        <SpotlightCard
          tone="dark"
          data-cursor-theme="dark"
          className="rounded-xl bg-[#090A0D] bg-editorial-grid-dark border border-zinc-800 p-6 sm:p-8 text-white"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-zinc-200">LTE CRUISE TRAINING CENTER</span>
                <span className="text-zinc-600 hidden sm:inline">/</span>
                <span className="hidden sm:inline">PORTAL ASESMEN SISWA</span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                IMO STCW 2010
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-white tracking-[-0.03em] leading-tight">
                Selamat datang, {greetingName}.
              </h1>
              <div className="min-h-[36px] sm:min-h-[24px] flex items-center">
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-2xl">
                  <span>{currentText}</span>
                  <span className="font-mono text-white animate-cursor ml-0.5">_</span>
                </p>
              </div>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-2.5">
              <Link
                href="/student/tests"
                data-cursor-label="EXPLORE"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-medium transition-colors"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Pilih Paket Ujian Marlins</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                href="/student/history"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/15 text-xs font-medium transition-colors"
              >
                <span>Lihat Riwayat Nilai</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
              </Link>
            </div>
          </div>
        </SpotlightCard>

        {/* Featured Marlins Test Cards */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-zinc-200/80">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2.5">
                <h2 className="font-heading text-lg font-semibold text-zinc-950 tracking-tight">
                  Paket Ujian Marlins
                </h2>
                <span className="font-mono text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200">
                  10 PAKET
                </span>
              </div>
              <p className="text-xs text-zinc-500">
                Pilihan paket asesmen kompetensi maritim standar perwira &amp; kru kapal pesiar
              </p>
            </div>

            <Link
              href="/student/tests"
              className="editorial-link inline-flex items-center gap-1 text-xs font-medium text-zinc-900 shrink-0 self-start sm:self-auto"
            >
              <span>Lihat Semua (10)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {loading ? (
              <div className="col-span-full p-8 text-center bg-white border border-zinc-200 rounded-xl text-zinc-500 text-xs space-y-2.5">
                <div className="w-5 h-5 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="font-mono uppercase tracking-wider text-[11px]">
                  Memuat paket ujian resmi...
                </p>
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
                    className="bg-white rounded-xl p-5 border border-zinc-200/90 hover:border-zinc-400 transition-colors flex flex-col justify-between h-full group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
                        <span className="font-mono text-xs font-semibold text-zinc-950">
                          {String(test.test_number).padStart(2, '0')} / PAKET
                        </span>

                        {hasAccess ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[10px] font-semibold border border-emerald-200 shrink-0">
                            <Unlock className="w-3 h-3" />
                            <span>{test.is_free ? 'GRATIS' : 'TERBUKA'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-100 text-zinc-800 font-mono text-[10px] font-semibold border border-zinc-200 shrink-0">
                            <Lock className="w-3 h-3 text-zinc-500" />
                            <span>{formatPriceIDR(test.price)}</span>
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="font-heading font-semibold text-zinc-950 text-sm leading-snug line-clamp-2 min-h-[38px]">
                          {formattedTestName}
                        </h3>
                        <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed min-h-[2.2rem]">
                          {test.description ||
                            'Evaluasi standar kompetensi Bahasa Inggris Maritim IMO STCW untuk perwira dan rating kapal.'}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-zinc-100 space-y-3">
                      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
                        <span>{test.total_questions >= 60 ? test.total_questions : 60} SOAL</span>
                        <span>·</span>
                        <span className="text-emerald-700 font-semibold">
                          PASS {test.passing_grade}%
                        </span>
                        <span>·</span>
                        <span>60M CBT</span>
                      </div>

                      <Link
                        href={
                          hasAccess
                            ? `/student/test/${test.test_number}`
                            : `/student/checkout/${test.test_number}`
                        }
                        data-cursor-label={hasAccess ? 'START' : 'UNLOCK'}
                        className={`w-full flex items-center justify-between py-2.5 px-3.5 rounded-lg text-xs font-medium transition-colors ${
                          hasAccess
                            ? 'bg-zinc-950 hover:bg-zinc-800 text-white'
                            : 'bg-white hover:bg-zinc-950 text-zinc-900 hover:text-white border border-zinc-300 hover:border-zinc-950'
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
        </div>

        {/* Riwayat Hasil & Modul Pembelajaran */}
        <div className="bg-white rounded-xl p-5 sm:p-6 border border-zinc-200/90 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-100">
            <div>
              <h2 className="font-heading text-base sm:text-lg font-semibold text-zinc-950">
                Riwayat Hasil &amp; Modul Pembelajaran
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Rekam jejak hasil evaluasi tes dan materi referensi maritim Anda
              </p>
            </div>
            <Link
              href="/student/history"
              className="editorial-link text-xs font-medium text-zinc-900 shrink-0 self-start sm:self-auto inline-flex items-center gap-1"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="font-mono text-[10px] font-medium text-zinc-400 uppercase tracking-[0.12em] border-b border-zinc-100">
                  <th className="pb-3">Ujian / Materi</th>
                  <th className="pb-3">Kategori</th>
                  <th className="pb-3">Status / Nilai</th>
                  <th className="pb-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-xs">
                {recentResults.length > 0 ? (
                  recentResults.map((res) => {
                    const testTitle = res.test_name
                      ? res.test_name.replace(/Marlint/gi, 'Marlins')
                      : 'Marlins Test';
                    return (
                      <tr key={res.attempt_id || res.id} className="table-row-hover">
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-900 border border-zinc-200 flex items-center justify-center shrink-0">
                              <FileCheck2 className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-zinc-950 leading-tight">
                                {testTitle}
                              </p>
                              <p className="font-mono text-[10px] text-zinc-400 mt-0.5">
                                {formatDateIndo(res.created_at)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="font-mono inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200 uppercase">
                            STANDAR CEFR
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-zinc-950 text-xs">
                              {res.score}%
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold uppercase ${
                                res.is_passed
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {res.is_passed ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>LULUS</span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="w-3 h-3" />
                                  <span>REMEDIAL</span>
                                </>
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 text-right">
                          <Link
                            href={`/student/test/result/${res.attempt_id || res.id}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 hover:border-zinc-950 text-zinc-500 hover:text-zinc-950 transition-colors"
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
                          <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-800 flex items-center justify-center shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-zinc-950 leading-tight">{art.title}</p>
                            <p className="font-mono text-[10px] text-zinc-400 mt-0.5">
                              {formatDateIndo(art.created_at)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="font-mono inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200 uppercase">
                          {art.category || 'IMO SMCP'}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="font-mono inline-flex items-center gap-1.5 text-[10px] font-medium text-zinc-600">
                          <BookOpen className="w-3 h-3 text-zinc-500" />
                          <span>Modul Terverifikasi</span>
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          href={`/student/articles/${art.id}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 hover:border-zinc-950 text-zinc-500 hover:text-zinc-950 transition-colors"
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
                          <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-800 flex items-center justify-center shrink-0">
                            <FileCheck2 className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-zinc-900 leading-tight">{row.title}</p>
                            <p className="font-mono text-[10px] text-zinc-400 mt-0.5">{row.date}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="font-mono inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200 uppercase">
                          {row.type}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        {row.isPassed ? (
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-zinc-950 text-xs">
                              {row.score}%
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>LULUS</span>
                            </span>
                          </div>
                        ) : (
                          <span className="font-mono inline-flex items-center gap-1.5 text-[10px] font-medium text-zinc-600">
                            <BookOpen className="w-3 h-3" />
                            <span>{row.statusText}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          href={row.href}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 hover:border-zinc-950 text-zinc-500 hover:text-zinc-950 transition-colors"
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
                    className="p-4 rounded-lg bg-[#FAFAF8] border border-zinc-200/90 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-zinc-950 text-xs leading-snug break-words">
                          {testTitle}
                        </p>
                        <p className="font-mono text-[10px] text-zinc-400 mt-1">
                          {formatDateIndo(res.created_at)}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-zinc-950 text-sm shrink-0">
                        {res.score}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-200/70">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                          res.is_passed
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {res.is_passed ? 'LULUS' : 'REMEDIAL'}
                      </span>

                      <Link
                        href={`/student/test/result/${res.attempt_id || res.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900"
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
                  className="p-4 rounded-lg bg-[#FAFAF8] border border-zinc-200/90 space-y-3"
                >
                  <div>
                    <p className="font-semibold text-zinc-950 text-xs leading-snug">{art.title}</p>
                    <p className="font-mono text-[10px] text-zinc-400 mt-1">
                      {formatDateIndo(art.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-200/70">
                    <span className="font-mono text-[10px] uppercase text-zinc-600">
                      {art.category || 'IMO SMCP'}
                    </span>
                    <Link
                      href={`/student/articles/${art.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900"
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
                  className="p-4 rounded-lg bg-[#FAFAF8] border border-zinc-200/90 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div>
                      <p className="font-semibold text-zinc-950 text-xs leading-snug">
                        {row.title}
                      </p>
                      <p className="font-mono text-[10px] text-zinc-400 mt-1">{row.date}</p>
                    </div>
                    {row.score !== null && (
                      <span className="font-mono font-semibold text-zinc-950 text-sm shrink-0">
                        {row.score}%
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-200/70">
                    <span className="font-mono text-[10px] uppercase text-zinc-600">{row.type}</span>
                    <Link
                      href={row.href}
                      className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900"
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
      </div>

      {/* Right Sidebar Panel */}
      <RightStatsPanel scoreAverage={avgScore} totalTestsCompleted={recentResults.length} />
    </div>
  );
}
