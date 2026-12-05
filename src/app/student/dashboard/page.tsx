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
  SMCPBookIcon,
  VoyageHistoryIcon,
} from '@/components/icons/maritime';
import {
  CruiseShipBlueprint,
  NauticalCompass,
  VoyageLogbook,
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

  // Coordinated one-time GSAP timeline (hero image mask + ship blueprint stroke draw + compass + stagger)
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
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.dash-v4-reveal', {
        y: 12,
        opacity: 0,
        duration: 0.48,
        stagger: 0.05,
        clearProps: 'transform,opacity',
      }).from(
        '.dash-hero-photo-mask',
        {
          clipPath: 'inset(0% 0% 0% 10%)',
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'clipPath',
        },
        '-=0.35'
      );

      // Subtle technical ship blueprint line drawing
      const drawPaths = workspaceRef.current?.querySelectorAll<SVGGeometryElement>('.svg-draw-path');
      drawPaths?.forEach((path) => {
        if (typeof path.getTotalLength === 'function') {
          const len = path.getTotalLength();
          gsap.fromTo(
            path,
            { strokeDasharray: len, strokeDashoffset: len },
            {
              strokeDashoffset: 0,
              duration: 0.9,
              ease: 'power2.out',
              clearProps: 'strokeDasharray,strokeDashoffset',
            }
          );
        }
      });

      gsap.from('.dash-compass-dial', {
        scale: 0.92,
        rotate: -18,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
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
    .slice(0, 3);
  const heroPrimaryHref = recommendedTest
    ? `/student/test/${recommendedTest.test_number}`
    : '/student/tests';

  return (
    <div ref={workspaceRef} className="max-w-7xl mx-auto space-y-6 pb-14 font-sans min-w-0">
      {/* A. Simple Compact Greeting */}
      <div className="dash-v4-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-[28px] font-semibold text-[#101D42] tracking-[-0.025em]">
            Selamat datang kembali, {firstName}.
          </h1>
          <p className="text-xs sm:text-sm text-[#667085] mt-0.5">
            Pantau progres kompetensi Bahasa Inggris maritim dan lanjutkan paket asesmen Anda.
          </p>
        </div>

        <Link
          href="/student/tests"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#2949B8] hover:bg-[#1E3A9A] text-white text-xs font-semibold transition-colors shrink-0 w-fit"
        >
          <span>Lihat paket ujian</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* B. Compact Signature Maritime Hero (215-245px height) + Right Telemetry Panel */}
      <section className="dash-v4-reveal grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 8 Cols: Royal Blue Workspace with Cruise Crew Photography & Technical Ship Blueprint */}
        <div
          data-cursor-area="editorial"
          data-cursor-theme="dark"
          data-cursor-label="MULAI"
          className="lg:col-span-8 relative rounded-lg overflow-hidden bg-[#2949B8] text-white min-h-[215px] lg:h-[245px] flex flex-col justify-between p-5 sm:p-6 group bg-swiss-grid-dark"
        >
          {/* Right Editorial Cruise Crew Portrait with Clean Mask */}
          <div
            aria-hidden="true"
            className="dash-hero-photo-mask hidden md:block absolute top-0 right-0 bottom-0 w-[44%] overflow-hidden bg-[#09132E]"
          >
            <img
              src="/images/assessments/v4/test-01.jpg"
              alt="Kru perhotelan kapal pesiar profesional menyambut tamu"
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2949B8] via-[#2949B8]/30 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09132E]/55 via-transparent to-transparent" />
          </div>

          {/* Subtle Animated Technical Cruise Ship Blueprint */}
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute right-3 bottom-2 w-[210px] text-white/40 z-10"
          >
            <CruiseShipBlueprint className="w-full h-auto" />
          </div>

          <div className="relative z-10 space-y-2 max-w-[390px]">
            <h2 className="font-heading text-xl sm:text-2xl font-semibold text-white tracking-[-0.025em] leading-snug">
              Lanjutkan perjalanan Anda.
            </h2>
            <p className="text-xs sm:text-[13px] text-blue-100/90 leading-relaxed">
              {hasResults
                ? 'Tingkatkan skor evaluasi Bahasa Inggris maritim untuk memenuhi standar kelulusan 70%.'
                : 'Mulai simulasi Marlins Test pertama Anda (60 soal CBT) untuk memetakan level CEFR awal.'}
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-2.5 pt-4">
            <Link
              href={heroPrimaryHref}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-white hover:bg-[#E8EDFC] text-[#101D42] text-xs font-semibold transition-colors"
            >
              <span>
                {recommendedTest
                  ? `Mulai Paket #${recommendedTest.test_number}`
                  : 'Mulai Asesmen'}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/student/history"
              className="inline-flex items-center px-3.5 py-2 rounded-md bg-[#09132E]/45 hover:bg-[#09132E]/70 border border-white/20 text-white text-xs font-medium transition-colors"
            >
              Riwayat nilai
            </Link>
          </div>
        </div>

        {/* Right 4 Cols: Compact CEFR Compass & Status Access */}
        <div className="lg:col-span-4 bg-white border border-[#DDE2EC] rounded-lg p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs font-medium text-[#667085]">Kemahiran saat ini</p>
              <h2 className="font-heading text-2xl font-semibold text-[#101D42] tracking-[-0.02em]">
                CEFR {levelCode}
              </h2>
              <p className="text-xs text-[#667085] truncate">{levelTitle}</p>
            </div>

            <div className="dash-compass-dial shrink-0">
              <NauticalCompass
                levelLabel={levelCode}
                className="w-[74px] h-[74px] text-[#101D42]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#DDE2EC]/80 flex items-center justify-between text-xs">
            <span className="text-[#667085]">Poin kemahiran</span>
            <span className="font-mono font-semibold text-[#101D42] tabular-nums">
              {totalPoints} XP
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/student/level"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#101D42] hover:bg-[#2949B8] text-white text-xs font-semibold transition-colors"
            >
              <span>Jenjang CEFR</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setStatusModalOpen(true)}
              className="px-3 py-2 rounded-md bg-[#F6F7F9] hover:bg-[#E8EDFC] border border-[#DDE2EC] text-xs font-semibold text-[#101D42] hover:text-[#2949B8] transition-colors cursor-pointer"
            >
              Rincian
            </button>
          </div>
        </div>
      </section>

      {/* C & D. Single Compact Structured Progress Strip + Nautical Learning Journey */}
      <section className="dash-v4-reveal bg-white border border-[#DDE2EC] rounded-lg overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#DDE2EC] border-b border-[#DDE2EC]">
          <div className="px-5 py-3.5">
            <p className="text-[11px] font-medium text-[#667085]">Rata-rata 5 tes terakhir</p>
            <p className="font-heading text-xl font-semibold text-[#101D42] tabular-nums mt-0.5">
              {avgScore !== null ? `${avgScore}%` : '—'}
            </p>
            <p className="text-[11px] text-[#8490A4]">
              {hasResults ? `${recentResults.length} sesi aktual` : 'Belum ada hasil ujian'}
            </p>
          </div>

          <div className="px-5 py-3.5">
            <p className="text-[11px] font-medium text-[#667085]">Paket dapat diakses</p>
            <p className="font-heading text-xl font-semibold text-[#101D42] tabular-nums mt-0.5">
              {unlockedCount}{' '}
              <span className="text-xs font-normal text-[#8490A4]">/ 10</span>
            </p>
            <p className="text-[11px]">
              <Link href="/student/redeem" className="text-[#2949B8] hover:underline font-medium">
                Aktivasi token
              </Link>
            </p>
          </div>

          <div className="px-5 py-3.5">
            <p className="text-[11px] font-medium text-[#667085]">Sesi lulus terbaru</p>
            <p className="font-heading text-xl font-semibold text-[#101D42] tabular-nums mt-0.5">
              {hasResults ? `${passedRecentCount}/${recentResults.length}` : '—'}
            </p>
            <p className="text-[11px] text-[#8490A4]">Passing grade 70%</p>
          </div>

          <div className="px-5 py-3.5">
            <p className="text-[11px] font-medium text-[#667085]">Sertifikat digital</p>
            <p className="font-heading text-xl font-semibold text-[#101D42] mt-0.5">
              {passedRecentCount > 0 ? 'Tersedia' : 'Belum terbit'}
            </p>
            <p className="text-[11px]">
              <Link
                href="/student/certificates"
                className="text-[#2949B8] hover:underline font-medium"
              >
                Buka arsip sertifikat
              </Link>
            </p>
          </div>
        </div>

        <div className="px-5 py-4">
          <LearningJourney
            currentLevel={levelCode}
            totalPoints={totalPoints}
            showCta={true}
            compact={true}
          />
        </div>
      </section>

      {/* E & F. Compact Featured Assessment + 3-Col Recommended Previews */}
      <section className="dash-v4-reveal space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg sm:text-xl font-semibold text-[#101D42] tracking-[-0.02em]">
              Paket asesmen pilihan
            </h2>
            <p className="text-xs text-[#667085] mt-0.5">
              Simulasi Marlins Test sesuai departemen perhotelan dan operasional kapal pesiar.
            </p>
          </div>

          <Link
            href="/student/tests"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2949B8] hover:text-[#1E3A9A] transition-colors shrink-0"
          >
            <span>Semua paket</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white border border-[#DDE2EC] rounded-lg overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/9] bg-slate-200/70" />
                <div className="p-4 space-y-2.5">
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
                eyebrow={recommendedTest.is_free ? 'Asesmen Gratis' : 'Rekomendasi'}
              />
            )}

            {supportingTests.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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

      {/* G. Compact Recent Assessments Table + Separate SMCP Learning Materials */}
      <section className="dash-v4-reveal grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <VoyageHistoryIcon size={17} className="text-[#2949B8]" />
              <h2 className="font-heading text-base sm:text-lg font-semibold text-[#101D42]">
                Riwayat asesmen terbaru
              </h2>
            </div>
            <Link
              href="/student/history"
              className="text-xs font-semibold text-[#2949B8] hover:underline"
            >
              Semua riwayat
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
              illustration={<VoyageLogbook className="w-24 h-20" />}
              title="Belum ada hasil asesmen"
              description="Selesaikan sesi pertama Anda untuk mencatat skor aktual, level CEFR, dan membuka pembahasan soal."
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
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#101D42] line-clamp-1">
                              {cleanName}
                            </p>
                            <p className="text-[11px] text-[#8490A4] tabular-nums mt-0.5">
                              {formatDateIndo(res.created_at)} · CEFR {res.level || 'A1'}
                            </p>
                          </td>
                          <td className="py-3 px-3 font-mono font-semibold text-[#101D42] tabular-nums whitespace-nowrap">
                            {res.score}%
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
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
                          <td className="py-3 px-4 text-right whitespace-nowrap">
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

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SMCPBookIcon size={17} className="text-[#2949B8]" />
              <h2 className="font-heading text-base sm:text-lg font-semibold text-[#101D42]">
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
                    className="group p-3.5 flex items-center gap-3.5 hover:bg-[#F6F7F9] transition-colors"
                  >
                    <div
                      data-cursor-area="editorial"
                      data-cursor-theme="dark"
                      data-cursor-label="LIHAT"
                      className="w-16 h-11 rounded overflow-hidden bg-[#09132E] shrink-0"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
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
