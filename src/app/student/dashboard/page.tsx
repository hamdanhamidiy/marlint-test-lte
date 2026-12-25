'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { hasViewCache, useViewCache } from '@/lib/viewCache';
import { MarlintTest, StudentResult, Article } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';
import { getPackage, LEVEL_NAMES } from '@/lib/packages';
import { getUserUnlockedTests } from '@/lib/entitlements';
import { AssessmentCard, LearningJourney, EmptyState, articlePhoto } from '@/components/student';
import { DEFAULT_ARTICLES } from '@/lib/articles';
import Arrow from '@/components/ui/Arrow';
import Bleed from '@/components/ui/Bleed';
import Skeleton from '@/components/ui/Skeleton';
import Shelf from '@/components/student/Shelf';
import CrewBadge from '@/components/three/CrewBadge';
import ScoreTrend, { type ScorePoint } from '@/components/charts/ScoreTrend';
import CountUp from '@/components/motion/CountUp';
import HoistText from '@/components/motion/HoistText';
import Reveal from '@/components/motion/Reveal';
import DepartmentArt from '@/components/illustrations/DepartmentArt';

/** Salam mengikuti jam di perangkat peserta. */
function greetingForHour(hour: number) {
  if (hour >= 4 && hour < 10) return 'Selamat pagi';
  if (hour >= 10 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export default function StudentDashboardPage() {
  const { profile, user, isSuperAdmin, isInstructor } = useAuth();
  const [tests, setTests] = useViewCache<MarlintTest[]>('dasbor-paket', []);
  const [entitlements, setEntitlements] = useViewCache<Set<number>>('akses', new Set([1]));
  const [recentResults, setRecentResults] = useViewCache<StudentResult[]>('dasbor-hasil', []);
  const [articles, setArticles] = useViewCache<Article[]>('dasbor-materi', []);
  const [loading, setLoading] = useState(() => !hasViewCache('dasbor-hasil'));
  const [hour, setHour] = useState(9);

  useEffect(() => setHour(new Date().getHours()), []);

  const isStaff =
    isSuperAdmin ||
    isInstructor ||
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.role === 'instructor';

  const loadData = async (silent: boolean = false) => {
    try {
      const activeId = user?.id || profile?.id;

      const [testsRes, resultsRes, unlockedTests, articlesRes] = await Promise.all([
        supabase
          .from('marlint_tests')
          .select('*')
          .eq('is_active', true)
          .order('test_number', { ascending: true })
          .limit(10),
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

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || 'Peserta';
  const levelCode = (profile?.level_code || 'A1').toUpperCase();
  const levelTitle = LEVEL_NAMES[levelCode] || '';

  // Honest real-data-only statistics
  const hasResults = recentResults.length > 0;
  const latestResult = hasResults ? recentResults[0] : null;
  const passedRecentCount = recentResults.filter((r) => r.is_passed || r.score >= 70).length;
  const unlockedCount = Math.min(Math.max(entitlements.size, 1), 10);

  // Paket terbuka pertama yang belum lulus; kalau semua sudah lulus, kembali ke yang pertama.
  const passedNumbers = new Set(
    recentResults.filter((r) => r.is_passed || r.score >= 70).map((r) => r.marlint_test_number)
  );
  const openTests = tests.filter((t) => t.is_free || entitlements.has(t.test_number));
  const recommendedTest =
    openTests.find((t) => !passedNumbers.has(t.test_number)) || openTests[0] || tests[0] || null;
  // Rak dimulai dari paket yang disarankan.
  const shelf = [
    ...(recommendedTest ? [recommendedTest] : []),
    ...tests.filter((t) => !recommendedTest || t.test_number !== recommendedTest.test_number),
  ];

  const nextNumber = recommendedTest?.test_number ?? 1;
  const nextPackage = getPackage(nextNumber);
  const greeting = greetingForHour(hour);

  const reading = articles.length > 0 ? articles : DEFAULT_ARTICLES;

  const trend: ScorePoint[] = [...recentResults].reverse().map((r) => ({
    id: r.id,
    score: r.score,
    title: getPackage(r.marlint_test_number || 1).title,
    date: formatDateIndo(r.created_at).split(',')[0],
    level: r.level || 'A2',
  }));

  return (
    <div className="min-w-0 space-y-16 lg:space-y-20">
      {/* Pembuka: salam di kertas peta, kartu kru tergantung dari navbar. */}
      <section className="relative isolate -mt-6 lg:-mt-9">
        <Bleed className="kisi" />
        <Bleed className="bg-[radial-gradient(38%_60%_at_24%_46%,#fff_45%,transparent),linear-gradient(to_top,#fff,transparent_30%)]" />
        <div className="grid items-center gap-x-8 lg:min-h-[39rem] lg:grid-cols-[1.18fr_1fr]">
          <div className="relative z-10 pb-4 pt-12 lg:pointer-events-none lg:py-16 lg:[&_a]:pointer-events-auto">
            <h1 className="wide text-[clamp(2.6rem,6vw,6rem)] leading-[0.99] tracking-[-0.048em] text-hull">
              <span className="hoist-line">
                <span>{greeting},</span>
              </span>
              <span className="hoist-line">
                <span style={{ '--delay': '90ms' } as React.CSSProperties}>{firstName}.</span>
              </span>
            </h1>
            <p className="settle-in mt-6 max-w-[30rem] text-lead text-ink-2" style={{ '--delay': '260ms' } as React.CSSProperties}>
              Berikutnya: Test {nextNumber}, {nextPackage.title.toLowerCase()}. {nextPackage.summary}
            </p>
            <div className="settle-in mt-8 flex flex-wrap items-center gap-3" style={{ '--delay': '340ms' } as React.CSSProperties}>
              <Link href={recommendedTest ? `/student/test/${nextNumber}` : '/student/tests'} className="btn">
                Buka Test {nextNumber}
                <Arrow />
              </Link>
              <Link href="/student/redeem" className="btn btn-ghost">
                Pakai token
              </Link>
            </div>

            <dl className="settle-in mt-12 flex flex-wrap gap-x-10 gap-y-6" style={{ '--delay': '440ms' } as React.CSSProperties}>
              <Stat label="Skor terakhir" value={latestResult ? <CountUp value={latestResult.score} /> : '-'} />
              <Stat label="Sesi lulus" value={hasResults ? `${passedRecentCount} dari ${recentResults.length}` : '-'} />
              <Stat label="Paket terbuka" value={`${unlockedCount} dari 10`} />
            </dl>
          </div>

          <CrewBadge
            className="h-[29rem] sm:h-[33rem] lg:h-full lg:min-h-[39rem]"
            name={profile?.full_name?.trim() || 'Peserta'}
            role={profile?.job_title || 'Peserta LTE Cruise'}
            level={latestResult?.level || levelCode}
            levelName={LEVEL_NAMES[(latestResult?.level || levelCode).toUpperCase()] || levelTitle}
            photoUrl={profile?.photo_url}
            seed={user?.id || profile?.id || 'peserta'}
          />
        </div>
      </section>

      <LearningJourney currentLevel={latestResult?.level || levelCode} score={latestResult?.score ?? null} />

      {loading ? (
        <div>
          <h2 className="wide mb-6 text-title text-hull">Paket ujian</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="aspect-square" />
            ))}
          </div>
        </div>
      ) : (
        <Shelf
          title="Paket ujian"
          label="Paket ujian, bisa digeser ke samping"
          more={
            <Link href="/student/tests" className="btn btn-sm btn-ghost">
              Semua paket
            </Link>
          }
        >
          {shelf.map((t) => (
            <li key={t.id} className="w-[78vw] shrink-0 snap-start sm:w-[20rem] lg:w-[21rem]">
              <AssessmentCard test={t} isUnlocked={t.is_free || entitlements.has(t.test_number)} passed={passedNumbers.has(t.test_number)} />
            </li>
          ))}
        </Shelf>
      )}

      <section className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Heading title="Perjalanan skor" href="/student/history" more="Semua riwayat" />
          {loading ? (
            <Skeleton className="h-72" />
          ) : recentResults.length === 0 ? (
            <EmptyState
              compact
              title="Belum ada hasil"
              description="Selesaikan Test 1. Skor, level CEFR, dan pembahasannya muncul di sini."
              actionLabel="Buka Test 1"
              actionHref="/student/test/1"
            />
          ) : (
            <>
              <ScoreTrend points={trend} passing={70} height={250} />
              <ul className="daftar mt-6 border-t border-line">
                {recentResults.map((res) => {
                  const passed = res.is_passed || res.score >= 70;
                  const number = res.marlint_test_number || 1;
                  return (
                    <li key={res.id} className="border-b border-line">
                      <Link
                        href={`/student/test/result/${res.attempt_id}`}
                        className="group grid grid-cols-[3.25rem_1fr_auto] items-center gap-4 py-4"
                      >
                        <span className="font-data wide text-[1.9rem] leading-none text-hull transition-colors duration-300 group-hover:text-signal">{res.score}</span>
                        <span className="min-w-0 transition-transform duration-500 ease-hoist group-hover:translate-x-2">
                          <span className="block truncate font-semibold text-hull">{getPackage(number).title}</span>
                          <span className="block text-sm text-ink-2">
                            {formatDateIndo(res.created_at).split(',')[0]}, level {res.level || 'A2'}, {passed ? 'lulus' : 'belum lulus'}
                          </span>
                        </span>
                        <Arrow className="text-xl text-signal" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        <div className="lg:col-span-5">
          <Heading title="Materi belajar" href="/student/articles" more="Semua materi" />
          <Reveal as="ul" group className="space-y-3">
            {reading.slice(0, 3).map((art) => (
              <li key={art.id}>
                <Link href={`/student/articles/${art.id}`} data-cursor="Baca" className="group flex items-center gap-5 rounded-window bg-sky-50 p-3 transition-colors duration-300 hover:bg-sky-100">
                  <DepartmentArt department={articlePhoto(art.category, art.id)} zoom className="h-28 w-32 shrink-0 rounded-[1.1rem]" sizes="140px" />
                  <span className="min-w-0 pr-2">
                    <span className="line-clamp-2 block text-lg font-semibold leading-snug tracking-[-0.02em] text-hull">{art.title}</span>
                    <span className="mt-1 block text-sm text-ink-2">{art.read_time_minutes || 5} menit baca</span>
                  </span>
                </Link>
              </li>
            ))}
          </Reveal>
        </div>
      </section>
    </div>
  );
}

function Heading({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <HoistText as="h2" className="wide text-title text-hull">
        {title}
      </HoistText>
      <Link href={href} className="btn btn-sm btn-ghost shrink-0">
        {more}
      </Link>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="mt-1.5 text-sm text-ink-2">{label}</dt>
      <dd className="wide text-[2rem] leading-none text-hull">{value}</dd>
    </div>
  );
}
