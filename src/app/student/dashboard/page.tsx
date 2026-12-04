'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ArrowRight, ArrowUpRight, Clock } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest, StudentResult, Article } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';
import StatusDetailModal from '@/components/dashboard/StatusDetailModal';
import { getUserUnlockedTests } from '@/lib/entitlements';
import {
  AssessmentCard,
  FeaturedAssessment,
  LearningJourney,
  EmptyState,
  getArticleImage,
} from '@/components/student';
import {
  AssessmentIcon,
  SMCPBookIcon,
  VoyageHistoryIcon,
} from '@/components/icons/maritime';

export default function StudentDashboardPage() {
  const { profile, user, isSuperAdmin, isInstructor } = useAuth();
  const [tests, setTests] = useState<MarlintTest[]>([]);
  const [entitlements, setEntitlements] = useState<Set<number>>(new Set([1]));
  const [recentResults, setRecentResults] = useState<StudentResult[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusModalOpen, setStatusModalOpen] = useState(false);

  const heroRef = useRef<HTMLDivElement>(null);
  const hasAnimatedHero = useRef(false);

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
      } else {
        setRecentResults([]);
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
            loadData(true);
          }
        };
      } catch {}

      return () => {
        supabase.removeChannel(channel);
        if (broadcast) broadcast.close();
      };
    }
  }, [user, profile, isSuperAdmin, isInstructor]);

  // Subtle one-time GSAP hero entrance (respects prefers-reduced-motion)
  useEffect(() => {
    if (hasAnimatedHero.current || !heroRef.current) return;
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      hasAnimatedHero.current = true;
      return;
    }

    hasAnimatedHero.current = true;
    const ctx = gsap.context(() => {
      gsap.from('.dashboard-hero-stagger', {
        y: 12,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || 'Peserta';
  const levelCode = (profile?.level_code || 'A1').toUpperCase();
  const totalPoints = profile?.total_points ?? 0;

  // Honest, real-data-only metrics (never fabricate fallback scores or sample rows)
  const hasResults = recentResults.length > 0;
  const avgScore = hasResults
    ? Math.round(recentResults.reduce((acc, r) => acc + (r.score || 0), 0) / recentResults.length)
    : null;
  const passedRecentCount = recentResults.filter((r) => r.is_passed || r.score >= 70).length;
  const unlockedCount = Math.min(Math.max(entitlements.size, 1), 10);

  // Determine next relevant assessment for hero CTA
  const recommendedTest =
    tests.find((t) => t.is_free || entitlements.has(t.test_number)) || tests[0] || null;
  const secondaryTests = tests
    .filter((t) => !recommendedTest || t.test_number !== recommendedTest.test_number)
    .slice(0, 3);
  const heroPrimaryHref = recommendedTest
    ? `/student/test/${recommendedTest.test_number}`
    : '/student/tests';

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-14 font-sans min-w-0">
      {/* 1. Compact Institutional Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
            LTE Cruise Training Center
          </p>
          <h1 className="font-heading text-2xl sm:text-[28px] font-bold text-[#081B32] tracking-[-0.025em]">
            Selamat datang kembali, {firstName}.
          </h1>
          <p className="text-sm text-[#475569]">
            Pantau progres kompetensi Bahasa Inggris maritim dan lanjutkan asesmen sesuai jalur Anda.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setStatusModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-[#E2E8F0] text-xs font-semibold text-[#081B32] transition-colors cursor-pointer"
          >
            Rincian Status
          </button>
          <Link
            href="/student/tests"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors"
          >
            <span>Katalog Ujian</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 2. Wide Editorial Maritime Hero Banner (200-260px height on desktop) */}
      <section
        ref={heroRef}
        data-cursor-area="editorial"
        data-cursor-theme="dark"
        data-cursor-label="MULAI"
        className="relative rounded-xl overflow-hidden bg-[#081B32] min-h-[210px] sm:min-h-[235px] lg:h-[250px] flex items-end border border-[#081B32]/10 group"
      >
        <img
          src="/images/cruise-hero.jpg"
          alt="Kapal pesiar putih berlayar di perairan samudra biru"
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#081B32]/90 via-[#081B32]/65 to-[#081B32]/20"
        />

        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <p className="dashboard-hero-stagger text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300">
              Maritime English Assessment · CEFR {levelCode}
            </p>
            <h2 className="dashboard-hero-stagger font-heading text-xl sm:text-2xl lg:text-[26px] font-bold text-white tracking-[-0.02em] leading-snug">
              {hasResults
                ? 'Lanjutkan evaluasi kompetensi untuk mencapai standar kapal pesiar internasional.'
                : 'Mulai simulasi Marlins Test pertama Anda untuk memetakan level Bahasa Inggris maritim.'}
            </h2>
            <p className="dashboard-hero-stagger text-xs sm:text-[13px] text-slate-200/90 leading-relaxed">
              60 soal terstandar meliputi Grammar, Vocabulary, Time &amp; Numbers, Reading, dan Listening VHF.
            </p>
          </div>

          <div className="dashboard-hero-stagger flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href={heroPrimaryHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-[13px] font-semibold transition-colors"
            >
              <span>
                {recommendedTest
                  ? `Mulai Paket #${recommendedTest.test_number}`
                  : 'Mulai Asesmen'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/student/history"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-xs border border-white/20 text-white text-xs sm:text-[13px] font-medium transition-colors"
            >
              <span>Riwayat Nilai</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Unified Learning Progress & Nautical CEFR Journey Panel */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        {/* Clean 4-column typographic metrics strip — honest real data only */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#E2E8F0]/80 border-b border-[#E2E8F0]">
          <div className="p-5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
              Rata-rata 5 Tes Terakhir
            </p>
            <p className="font-heading text-2xl font-bold text-[#081B32] tabular-nums">
              {avgScore !== null ? `${avgScore}%` : '—'}
            </p>
            <p className="text-xs text-[#64748B]">
              {hasResults
                ? `Dari ${recentResults.length} sesi terbaru`
                : 'Belum ada hasil ujian'}
            </p>
          </div>

          <div className="p-5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
              Jenjang Kemahiran
            </p>
            <p className="font-heading text-2xl font-bold text-[#081B32] tabular-nums">
              CEFR {levelCode}
            </p>
            <p className="text-xs text-[#64748B] tabular-nums">
              {totalPoints} XP terkumpul
            </p>
          </div>

          <div className="p-5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
              Paket Terbuka
            </p>
            <p className="font-heading text-2xl font-bold text-[#081B32] tabular-nums">
              {unlockedCount} <span className="text-sm font-medium text-slate-400">/ 10</span>
            </p>
            <p className="text-xs text-[#64748B]">
              <Link href="/student/redeem" className="text-[#0284C7] hover:underline font-medium">
                Aktivasi token akses
              </Link>
            </p>
          </div>

          <div className="p-5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
              Kelulusan Terbaru
            </p>
            <p className="font-heading text-2xl font-bold text-[#081B32] tabular-nums">
              {hasResults ? `${passedRecentCount}/${recentResults.length}` : '—'}
            </p>
            <p className="text-xs text-[#64748B]">
              {hasResults
                ? passedRecentCount > 0
                  ? 'Memenuhi ambang 70%'
                  : 'Ambang kelulusan 70%'
                : 'Target lulus minimal 70%'}
            </p>
          </div>
        </div>

        {/* Nautical CEFR Milestone Track */}
        <div className="p-5 sm:p-6">
          <LearningJourney
            currentLevel={levelCode}
            totalPoints={totalPoints}
            showCta={true}
            compact={true}
          />
        </div>
      </section>

      {/* 4. Recommended Assessments Section */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-[#081B32] tracking-[-0.02em]">
              Paket Asesmen Pilihan
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Simulasi Marlins Test berbasis departemen perhotelan dan operasional kapal pesiar.
            </p>
          </div>

          <Link
            href="/student/tests"
            className="inline-flex items-center gap-1 text-xs sm:text-[13px] font-semibold text-[#0284C7] hover:text-[#0369A1] transition-colors shrink-0"
          >
            <span>Lihat semua paket</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-slate-200/70" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-slate-200 rounded" />
                  <div className="h-4 w-3/4 bg-slate-200 rounded" />
                  <div className="h-3 w-full bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {recommendedTest && (
              <FeaturedAssessment
                test={recommendedTest}
                isUnlocked={recommendedTest.is_free || entitlements.has(recommendedTest.test_number)}
                eyebrow={recommendedTest.is_free ? 'Asesmen Diagnostik Gratis' : 'Rekomendasi Berikutnya'}
              />
            )}

            {secondaryTests.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {secondaryTests.map((t) => (
                  <AssessmentCard
                    key={t.id}
                    test={t}
                    isUnlocked={t.is_free || entitlements.has(t.test_number)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5. Recent Assessment Activity & SMCP Learning Library (Clearly Separated) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Riwayat Asesmen Terbaru (7 cols) */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <VoyageHistoryIcon size={18} className="text-[#0284C7]" />
              <h2 className="font-heading text-base sm:text-lg font-bold text-[#081B32]">
                Riwayat Asesmen Terbaru
              </h2>
            </div>
            <Link
              href="/student/history"
              className="text-xs font-semibold text-[#0284C7] hover:underline"
            >
              Semua riwayat
            </Link>
          </div>

          {loading ? (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3 animate-pulse">
              <div className="h-4 bg-slate-100 rounded w-2/3" />
              <div className="h-4 bg-slate-100 rounded w-1/2" />
            </div>
          ) : recentResults.length === 0 ? (
            <EmptyState
              compact
              illustration={
                <div className="w-11 h-11 rounded-lg bg-[#EBF5FF] text-[#0284C7] flex items-center justify-center">
                  <AssessmentIcon size={22} />
                </div>
              }
              title="Belum ada hasil asesmen"
              description="Selesaikan sesi simulasi pertama Anda untuk melihat riwayat nilai, level CEFR, dan pembahasan soal."
              actionLabel="Mulai Paket Gratis"
              actionHref="/student/test/1"
            />
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-slate-100 overflow-hidden">
              {recentResults.map((res) => {
                const passed = res.is_passed || res.score >= 70;
                const cleanName = (res.test_name || `Marlins Test ${res.marlint_test_number || 1}`).replace(
                  /Marlint/gi,
                  'Marlins'
                );

                return (
                  <div
                    key={res.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5F7FA]/70 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-[#081B32] truncate">
                          {cleanName}
                        </p>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            passed
                              ? 'bg-emerald-50 text-[#15803D] border border-emerald-200'
                              : 'bg-amber-50 text-[#B45309] border border-amber-200'
                          }`}
                        >
                          {passed ? 'Lulus' : 'Remedial'}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] tabular-nums">
                        {formatDateIndo(res.created_at)} · Level {res.level || 'A1'} · {res.correct_answers}/{res.total_questions} benar
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span
                        className={`font-heading text-lg font-bold tabular-nums ${
                          passed ? 'text-[#15803D]' : 'text-[#B45309]'
                        }`}
                      >
                        {res.score}%
                      </span>
                      <Link
                        href={`/student/test/result/${res.attempt_id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:text-[#0369A1]"
                      >
                        <span>Analisis</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Materi Pembelajaran SMCP (5 cols) */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SMCPBookIcon size={18} className="text-[#0284C7]" />
              <h2 className="font-heading text-base sm:text-lg font-bold text-[#081B32]">
                Materi Pembelajaran SMCP
              </h2>
            </div>
            <Link
              href="/student/articles"
              className="text-xs font-semibold text-[#0284C7] hover:underline"
            >
              Semua materi
            </Link>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-slate-100 overflow-hidden">
            {(articles.length > 0
              ? articles
              : [
                  {
                    id: 'art-1',
                    title: 'Standard Marine Communication Phrases (SMCP) Essentials',
                    category: 'Radio Communication',
                    read_time_minutes: 6,
                  },
                  {
                    id: 'art-2',
                    title: 'Essential Maritime Vocabulary: Deck & Engine Terminology',
                    category: 'Vocabulary',
                    read_time_minutes: 5,
                  },
                  {
                    id: 'art-3',
                    title: 'Mastering Prepositions and Directions at Sea',
                    category: 'Grammar & Navigation',
                    read_time_minutes: 4,
                  },
                ]
            )
              .slice(0, 3)
              .map((art) => {
                const img = getArticleImage(art.category, art.id);
                return (
                  <Link
                    key={art.id}
                    href={`/student/articles/${art.id}`}
                    className="group p-4 flex items-center gap-3.5 hover:bg-[#F5F7FA]/70 transition-colors"
                  >
                    <div
                      data-cursor-area="editorial"
                      data-cursor-theme="dark"
                      data-cursor-label="BACA"
                      className="w-16 h-12 rounded-lg overflow-hidden bg-[#081B32] shrink-0"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#0284C7]">
                        {art.category || 'IMO SMCP'}
                      </p>
                      <h3 className="text-xs sm:text-[13px] font-semibold text-[#081B32] group-hover:text-[#0284C7] transition-colors line-clamp-1">
                        {art.title}
                      </h3>
                      <p className="text-[11px] text-[#64748B] flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        <span>{art.read_time_minutes || 5} menit baca</span>
                      </p>
                    </div>
                  </Link>
                );
              })}
          </div>
        </div>
      </section>

      <StatusDetailModal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        scoreAverage={avgScore !== null ? avgScore : undefined}
        totalTestsCompleted={recentResults.length}
        unlockedCount={unlockedCount}
      />
    </div>
  );
}
