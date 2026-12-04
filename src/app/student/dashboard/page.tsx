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
import {
  CruiseShipWireframeSVG,
  NauticalRadarDialSVG,
} from '@/components/art/MaritimeArt';

const LEVEL_NAMES: Record<string, string> = {
  A1: 'Beginner · Foundation',
  A2: 'Elementary',
  B1: 'Intermediate',
  'B1+': 'Strong Intermediate',
  B2: 'Upper Intermediate',
  C1: 'Advanced',
  C2: 'Proficient',
};

export default function StudentDashboardPage() {
  const { profile, user, isSuperAdmin, isInstructor } = useAuth();
  const [tests, setTests] = useState<MarlintTest[]>([]);
  const [entitlements, setEntitlements] = useState<Set<number>>(new Set([1]));
  const [recentResults, setRecentResults] = useState<StudentResult[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusModalOpen, setStatusModalOpen] = useState(false);

  const workspaceRef = useRef<HTMLDivElement>(null);
  const hasAnimatedWorkspace = useRef(false);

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

  // Restrained one-time GSAP entrance on initial mount (never re-runs on realtime updates)
  useEffect(() => {
    if (hasAnimatedWorkspace.current || !workspaceRef.current) return;
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      hasAnimatedWorkspace.current = true;
      return;
    }

    hasAnimatedWorkspace.current = true;
    const ctx = gsap.context(() => {
      gsap.from('.dash-v3-reveal', {
        y: 14,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, workspaceRef);

    return () => ctx.revert();
  }, []);

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || 'Peserta';
  const levelCode = (profile?.level_code || 'A1').toUpperCase();
  const levelTitle = LEVEL_NAMES[levelCode] || 'Foundation';
  const totalPoints = profile?.total_points ?? 0;

  // Honest real-data-only statistics
  const hasResults = recentResults.length > 0;
  const avgScore = hasResults
    ? Math.round(recentResults.reduce((acc, r) => acc + (r.score || 0), 0) / recentResults.length)
    : null;
  const passedRecentCount = recentResults.filter((r) => r.is_passed || r.score >= 70).length;
  const unlockedCount = Math.min(Math.max(entitlements.size, 1), 10);

  const recommendedTest =
    tests.find((t) => t.is_free || entitlements.has(t.test_number)) || tests[0] || null;
  const supportingTests = tests
    .filter((t) => !recommendedTest || t.test_number !== recommendedTest.test_number)
    .slice(0, 2);
  const heroPrimaryHref = recommendedTest
    ? `/student/test/${recommendedTest.test_number}`
    : '/student/tests';

  return (
    <div ref={workspaceRef} className="max-w-7xl mx-auto space-y-8 pb-16 font-sans min-w-0">
      {/* ROW 1 — Minimal Swiss Greeting & Single Primary Action */}
      <div className="dash-v3-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-dashboard-title font-semibold text-[#101D42] tracking-[-0.028em]">
            Selamat datang kembali, {firstName}.
          </h1>
          <p className="text-sm text-[#667085]">
            Lanjutkan persiapan evaluasi Bahasa Inggris maritim dan pantau pencapaian CEFR Anda.
          </p>
        </div>

        <Link
          href="/student/tests"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2949B8] hover:bg-[#1E3A9A] text-white text-xs sm:text-[13px] font-semibold transition-colors shrink-0 w-fit"
        >
          <span>Jelajahi paket ujian</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* ROW 2 — Asymmetric 12-Column Featured Maritime Workspace (8 cols Royal/Midnight + 4 cols Swiss Status Panel) */}
      <section className="dash-v3-reveal grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Panel (8 cols): Royal Blue / Midnight Navy Visual Editorial Panel */}
        <div
          data-cursor-area="editorial"
          data-cursor-theme="dark"
          data-cursor-label="MULAI"
          className="lg:col-span-8 relative rounded-lg overflow-hidden bg-[#2949B8] text-white min-h-[270px] sm:min-h-[300px] flex flex-col justify-between p-6 sm:p-8 group"
        >
          {/* Layered Right-Side Photographic Panel with Editorial Mask */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-0 right-0 bottom-0 w-[44%] overflow-hidden bg-[#09132E]"
          >
            <img
              src="/images/cruise-hero.jpg"
              alt="Kapal pesiar modern berlayar di perairan laut biru"
              className="w-full h-full object-cover opacity-85 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2949B8] via-[#2949B8]/35 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09132E]/75 via-transparent to-[#09132E]/25" />
          </div>

          {/* Mobile subtle background image */}
          <div aria-hidden="true" className="md:hidden absolute inset-0">
            <img
              src="/images/cruise-hero.jpg"
              alt=""
              className="w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#101D42]/90 via-[#2949B8]/85 to-[#2949B8]/70" />
          </div>

          {/* Oversized Translucent Swiss Background Word */}
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-5 left-4 font-heading font-bold text-[88px] sm:text-[116px] leading-none tracking-[-0.05em] text-white/[0.06]"
          >
            VOYAGE
          </span>

          {/* Subtle Technical Wireframe Ship Accent */}
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute right-4 bottom-3 w-[230px] text-white/35"
          >
            <CruiseShipWireframeSVG className="w-full h-auto" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E8EDFC]">
              Maritime Workspace · {recommendedTest ? `Paket ${String(recommendedTest.test_number).padStart(2, '0')}` : 'CBT'}
            </span>
          </div>

          <div className="relative z-10 space-y-3 max-w-md my-6">
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-[34px] font-semibold text-white tracking-[-0.03em] leading-[1.1]">
              Your next voyage.
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              {hasResults
                ? 'Uji kembali kesiapan Bahasa Inggris perhotelan dan komunikasi SMCP Anda menuju ambang kelulusan 70%.'
                : 'Mulai simulasi Marlins Test pertama Anda (60 soal CBT) untuk memetakan jenjang kemahiran CEFR.'}
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3">
            <Link
              href={heroPrimaryHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white hover:bg-[#E8EDFC] text-[#101D42] text-xs sm:text-[13px] font-semibold transition-colors"
            >
              <span>
                {recommendedTest
                  ? `Mulai Paket #${recommendedTest.test_number}`
                  : 'Mulai Asesmen'}
              </span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <Link
              href="/student/history"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#09132E]/50 hover:bg-[#09132E]/75 border border-white/20 text-white text-xs font-medium transition-colors"
            >
              <span>Riwayat nilai</span>
            </Link>
          </div>
        </div>

        {/* Right Panel (4 cols): Pure White Swiss Competency Telemetry Panel */}
        <div className="lg:col-span-4 bg-white border border-[#DDE2EC] rounded-lg p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#2949B8]">
                Status Kemahiran
              </p>
              <h2 className="font-heading text-2xl font-semibold text-[#101D42] tracking-[-0.02em]">
                CEFR {levelCode}
              </h2>
              <p className="text-xs text-[#667085]">{levelTitle}</p>
            </div>

            <NauticalRadarDialSVG
              levelLabel={levelCode}
              className="w-20 h-20 text-[#101D42] shrink-0"
            />
          </div>

          <div className="space-y-2.5 py-4 border-y border-[#DDE2EC]/80 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#667085]">Poin tercatat</span>
              <span className="font-mono font-semibold text-[#101D42] tabular-nums">
                {totalPoints} XP
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#667085]">Status evaluasi</span>
              <span className="font-medium text-[#101D42]">
                {hasResults
                  ? `${recentResults.length} sesi terbaru`
                  : 'Belum ada hasil ujian'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#667085]">Ambang lulus</span>
              <span className="font-mono font-semibold text-[#16835B]">70%</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/student/level"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#101D42] hover:bg-[#2949B8] text-white text-xs font-semibold transition-colors"
            >
              <span>Jenjang CEFR</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setStatusModalOpen(true)}
              className="px-3.5 py-2.5 rounded-md bg-[#F6F7F9] hover:bg-[#E8EDFC] border border-[#DDE2EC] text-xs font-semibold text-[#101D42] hover:text-[#2949B8] transition-colors cursor-pointer"
            >
              Rincian
            </button>
          </div>
        </div>
      </section>

      {/* ROW 3 — Structured Typographic Assessment Overview Strip + Nautical Learning Journey */}
      <section className="dash-v3-reveal bg-white border border-[#DDE2EC] rounded-lg overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#DDE2EC] border-b border-[#DDE2EC]">
          <div className="px-5 py-4 space-y-1">
            <p className="text-[11px] font-medium text-[#667085]">Rata-rata 5 tes terakhir</p>
            <p className="font-heading text-2xl font-semibold text-[#101D42] tabular-nums">
              {avgScore !== null ? `${avgScore}%` : '—'}
            </p>
            <p className="text-[11px] text-[#8490A4]">
              {hasResults ? `Dari ${recentResults.length} sesi aktual` : 'Belum ada hasil ujian'}
            </p>
          </div>

          <div className="px-5 py-4 space-y-1">
            <p className="text-[11px] font-medium text-[#667085]">Level aktual</p>
            <p className="font-heading text-2xl font-semibold text-[#2949B8]">
              {levelCode}
            </p>
            <p className="text-[11px] text-[#8490A4]">{levelTitle}</p>
          </div>

          <div className="px-5 py-4 space-y-1">
            <p className="text-[11px] font-medium text-[#667085]">Paket dapat diakses</p>
            <p className="font-heading text-2xl font-semibold text-[#101D42] tabular-nums">
              {unlockedCount}{' '}
              <span className="text-sm font-normal text-[#8490A4]">/ 10</span>
            </p>
            <p className="text-[11px]">
              <Link href="/student/redeem" className="text-[#2949B8] hover:underline font-medium">
                Aktivasi token
              </Link>
            </p>
          </div>

          <div className="px-5 py-4 space-y-1">
            <p className="text-[11px] font-medium text-[#667085]">Sesi lulus terbaru</p>
            <p className="font-heading text-2xl font-semibold text-[#101D42] tabular-nums">
              {hasResults ? `${passedRecentCount}/${recentResults.length}` : '—'}
            </p>
            <p className="text-[11px] text-[#8490A4]">
              {hasResults ? 'Ambang kelulusan 70%' : 'Belum ada sesi selesai'}
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <LearningJourney
            currentLevel={levelCode}
            totalPoints={totalPoints}
            showCta={true}
            compact={true}
          />
        </div>
      </section>

      {/* ROW 4 — Asymmetric Recommended Assessment Composition (1 Featured + 2 Supporting) */}
      <section className="dash-v3-reveal space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#101D42] tracking-[-0.02em]">
              Rekomendasi asesmen
            </h2>
            <p className="text-xs sm:text-sm text-[#667085] mt-0.5">
              Mulai dari paket yang tersedia untuk departemen perhotelan dan kapal pesiar.
            </p>
          </div>

          <Link
            href="/student/tests"
            className="inline-flex items-center gap-1 text-xs sm:text-[13px] font-semibold text-[#2949B8] hover:text-[#1E3A9A] transition-colors shrink-0"
          >
            <span>Semua paket</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="bg-white border border-[#DDE2EC] rounded-lg overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-slate-200/70" />
                <div className="p-5 space-y-2.5">
                  <div className="h-3 w-24 bg-slate-200 rounded" />
                  <div className="h-4 w-3/4 bg-slate-200 rounded" />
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
                eyebrow={recommendedTest.is_free ? 'Asesmen Diagnostik Gratis' : 'Paket Rekomendasi'}
              />
            )}

            {supportingTests.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {supportingTests.map((t) => (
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

      {/* ROW 5 — Compact Recent Activity Table + Separate SMCP Learning Materials */}
      <section className="dash-v3-reveal grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Compact Actual Assessment Activity (7 cols) */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <VoyageHistoryIcon size={18} className="text-[#2949B8]" />
              <h2 className="font-heading text-lg font-semibold text-[#101D42]">
                Riwayat asesmen terbaru
              </h2>
            </div>
            <Link
              href="/student/history"
              className="text-xs font-semibold text-[#2949B8] hover:underline"
            >
              Lihat semua
            </Link>
          </div>

          {loading ? (
            <div className="bg-white border border-[#DDE2EC] rounded-lg p-6 space-y-3 animate-pulse">
              <div className="h-4 bg-slate-100 rounded w-2/3" />
              <div className="h-4 bg-slate-100 rounded w-1/2" />
            </div>
          ) : recentResults.length === 0 ? (
            <EmptyState
              compact
              illustration={
                <div className="w-11 h-11 rounded-lg bg-[#E8EDFC] text-[#2949B8] flex items-center justify-center">
                  <AssessmentIcon size={22} />
                </div>
              }
              title="Belum ada hasil asesmen"
              description="Selesaikan sesi pertama Anda untuk melihat catatan skor, level CEFR, dan pembahasan soal secara aktual."
              actionLabel="Mulai paket gratis"
              actionHref="/student/test/1"
            />
          ) : (
            <div className="bg-white border border-[#DDE2EC] rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#DDE2EC] bg-[#F6F7F9] text-[11px] font-medium text-[#667085]">
                      <th className="py-2.5 px-4">Asesmen</th>
                      <th className="py-2.5 px-3">Skor</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDE2EC]/70 text-xs">
                    {recentResults.map((res) => {
                      const passed = res.is_passed || res.score >= 70;
                      const cleanName = (
                        res.test_name || `Marlins Test ${res.marlint_test_number || 1}`
                      ).replace(/Marlint/gi, 'Marlins');

                      return (
                        <tr key={res.id} className="table-row-hover">
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#101D42] line-clamp-1">
                              {cleanName}
                            </p>
                            <p className="text-[11px] text-[#8490A4] tabular-nums mt-0.5">
                              {formatDateIndo(res.created_at)} · CEFR {res.level || 'A1'}
                            </p>
                          </td>
                          <td className="py-3.5 px-3 font-mono font-semibold text-[#101D42] tabular-nums whitespace-nowrap">
                            {res.score}%
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                                passed
                                  ? 'bg-[#16835B]/10 text-[#16835B]'
                                  : 'bg-[#A66D16]/10 text-[#A66D16]'
                              }`}
                            >
                              {passed ? 'Lulus' : 'Remedial'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <Link
                              href={`/student/test/result/${res.attempt_id}`}
                              className="inline-flex items-center gap-1 font-semibold text-[#2949B8] hover:text-[#1E3A9A]"
                            >
                              <span>Analisis</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right: Separate SMCP Learning Materials (5 cols) */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SMCPBookIcon size={18} className="text-[#2949B8]" />
              <h2 className="font-heading text-lg font-semibold text-[#101D42]">
                Materi pembelajaran SMCP
              </h2>
            </div>
            <Link
              href="/student/articles"
              className="text-xs font-semibold text-[#2949B8] hover:underline"
            >
              Semua materi
            </Link>
          </div>

          <div className="bg-white border border-[#DDE2EC] rounded-lg divide-y divide-[#DDE2EC]/70 overflow-hidden">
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
                    className="group p-4 flex items-center gap-3.5 hover:bg-[#F6F7F9] transition-colors"
                  >
                    <div
                      data-cursor-area="editorial"
                      data-cursor-theme="dark"
                      data-cursor-label="LIHAT"
                      className="w-16 h-12 rounded overflow-hidden bg-[#09132E] shrink-0"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#2949B8]">
                        {art.category || 'IMO SMCP'}
                      </p>
                      <h3 className="text-xs sm:text-[13px] font-semibold text-[#101D42] group-hover:text-[#2949B8] transition-colors line-clamp-1">
                        {art.title}
                      </h3>
                      <p className="text-[11px] text-[#8490A4] flex items-center gap-1 tabular-nums">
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
