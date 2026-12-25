'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest, StudentResult, Article } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';
import { getPackage } from '@/lib/packages';
import { getUserUnlockedTests } from '@/lib/entitlements';
import { AssessmentCard, LearningJourney, EmptyState, articlePhoto } from '@/components/student';
import { DEFAULT_ARTICLES } from '@/lib/articles';
import Arrow from '@/components/ui/Arrow';
import Skeleton from '@/components/ui/Skeleton';
import CountUp from '@/components/motion/CountUp';
import Reveal from '@/components/motion/Reveal';
import DepartmentArt from '@/components/illustrations/DepartmentArt';

const LEVEL_NAMES: Record<string, string> = {
  A1: 'Beginner',
  A2: 'Elementary',
  B1: 'Intermediate',
  'B1+': 'Strong intermediate',
  B2: 'Upper intermediate',
  C1: 'Advanced',
  C2: 'Proficient',
};

/** Salam mengikuti jam di perangkat peserta. */
function greetingForHour(hour: number) {
  if (hour >= 4 && hour < 10) return 'Selamat pagi';
  if (hour >= 10 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export default function StudentDashboardPage() {
  const { profile, user, isSuperAdmin, isInstructor } = useAuth();
  const [tests, setTests] = useState<MarlintTest[]>([]);
  const [entitlements, setEntitlements] = useState<Set<number>>(new Set([1]));
  const [recentResults, setRecentResults] = useState<StudentResult[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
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

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || 'Peserta';
  const levelCode = (profile?.level_code || 'A1').toUpperCase();
  const levelTitle = LEVEL_NAMES[levelCode] || '';

  // Honest real-data-only statistics
  const hasResults = recentResults.length > 0;
  const latestResult = hasResults ? recentResults[0] : null;
  const avgScore = hasResults
    ? Math.round(recentResults.reduce((acc, r) => acc + (r.score || 0), 0) / recentResults.length)
    : null;
  const passedRecentCount = recentResults.filter((r) => r.is_passed || r.score >= 70).length;
  const unlockedCount = Math.min(Math.max(entitlements.size, 1), 10);

  // Paket terbuka pertama yang belum lulus; kalau semua sudah lulus, kembali ke yang pertama.
  const passedNumbers = new Set(
    recentResults.filter((r) => r.is_passed || r.score >= 70).map((r) => r.marlint_test_number)
  );
  const openTests = tests.filter((t) => t.is_free || entitlements.has(t.test_number));
  const recommendedTest =
    openTests.find((t) => !passedNumbers.has(t.test_number)) || openTests[0] || tests[0] || null;
  const recommendedCollection = [
    ...(recommendedTest ? [recommendedTest] : []),
    ...tests.filter((t) => !recommendedTest || t.test_number !== recommendedTest.test_number),
  ].slice(0, 3);

  const nextNumber = recommendedTest?.test_number ?? 1;
  const nextPackage = getPackage(nextNumber);
  const greeting = greetingForHour(hour);

  const reading = articles.length > 0 ? articles : DEFAULT_ARTICLES;

  return (
    <div className="mx-auto min-w-0 max-w-[84rem] space-y-12">
      <div className="grid gap-4 xl:grid-cols-[1.75fr_1fr]">
        <section
          className="group relative flex min-h-[25rem] flex-col justify-end overflow-hidden rounded-window bg-hull text-white lg:min-h-[28rem]"
          data-tone="dark"
        >
          <DepartmentArt
            key={nextNumber}
            number={nextNumber}
            priority
            className="window-open !absolute inset-0"
            sizes="(min-width: 1280px) 55vw, 100vw"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-hull-deep/95 via-hull-deep/50 to-hull-deep/5" />
          <div className="relative p-6 sm:p-9">
            <h1 className="wide text-[clamp(2.1rem,4vw,3.75rem)] leading-none">
              {greeting}, {firstName}.
            </h1>
            <p className="mt-4 max-w-[30rem] text-lg text-sky-100">
              Berikutnya: Test {nextNumber}, {nextPackage.title.toLowerCase()}.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href={recommendedTest ? `/student/test/${nextNumber}` : '/student/tests'} className="btn">
                Buka Test {nextNumber}
                <Arrow />
              </Link>
              <Link href="/student/tests" className="btn btn-glass">
                Semua paket
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Ringkasan" className="flex flex-col rounded-window border border-line bg-white p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="wide text-[clamp(3.5rem,6vw,5.25rem)] leading-[0.85] text-hull">{levelCode}</p>
              <p className="mt-3 text-ink-2">{levelTitle}</p>
            </div>
            <Link href="/student/level" className="link py-1 text-sm">
              Arti level ini
            </Link>
          </div>
          <dl className="mt-auto pt-8">
            <Stat label="Skor terakhir" value={latestResult ? <CountUp value={latestResult.score} /> : '-'}>
              {latestResult ? formatDateIndo(latestResult.created_at).split(',')[0] : 'Belum ada ujian'}
            </Stat>
            <Stat label="Sesi lulus" value={hasResults ? `${passedRecentCount} dari ${recentResults.length}` : '-'}>
              {avgScore !== null ? `Rata-rata ${avgScore}` : 'Lulus mulai 70'}
            </Stat>
            <Stat label="Paket terbuka" value={`${unlockedCount} dari 10`}>
              <Link href="/student/redeem" className="link">
                Pakai token
              </Link>
            </Stat>
          </dl>
        </section>
      </div>

      <LearningJourney currentLevel={latestResult?.level || levelCode} score={latestResult?.score ?? null} />

      <section>
        <Heading title="Paket ujian" href="/student/tests" more="Semua paket" />
        {loading ? (
          <div className="grid gap-x-5 gap-y-9 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="aspect-[4/3.8]" />
            ))}
          </div>
        ) : (
          <Reveal group className="grid gap-x-5 gap-y-9 md:grid-cols-2 xl:grid-cols-3">
            {recommendedCollection.map((t, i) => (
              <AssessmentCard
                key={t.id}
                test={t}
                isUnlocked={t.is_free || entitlements.has(t.test_number)}
                className={i === 2 ? 'md:hidden xl:flex' : ''}
              />
            ))}
          </Reveal>
        )}
      </section>

      <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
        <section className="lg:col-span-7">
          <Heading title="Hasil terbaru" href="/student/history" more="Semua riwayat" />
          {loading ? (
            <Skeleton className="h-48" />
          ) : recentResults.length === 0 ? (
            <EmptyState
              compact
              title="Belum ada hasil"
              description="Selesaikan Test 1. Skor, level CEFR, dan pembahasannya muncul di sini."
              actionLabel="Buka Test 1"
              actionHref="/student/test/1"
            />
          ) : (
            <ul className="overflow-hidden rounded-3xl border border-line bg-white">
              {recentResults.map((res) => {
                const passed = res.is_passed || res.score >= 70;
                const number = res.marlint_test_number || 1;
                return (
                  <li key={res.id} className="border-b border-line last:border-b-0">
                    <Link
                      href={`/student/test/result/${res.attempt_id}`}
                      className="group grid grid-cols-[3.75rem_1fr_auto] items-center gap-4 px-5 py-4 transition-colors hover:bg-sky-50"
                    >
                      <span className="font-data wide text-[2rem] leading-none text-hull">{res.score}</span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-hull">{getPackage(number).title}</span>
                        <span className="block text-sm text-ink-2">
                          Test {number}, {formatDateIndo(res.created_at).split(',')[0]}, level {res.level || 'A2'}
                          <span className={`font-semibold sm:hidden ${passed ? 'text-pass' : 'text-warn'}`}>
                            {passed ? ', lulus' : ', belum lulus'}
                          </span>
                        </span>
                      </span>
                      <span className={`tag max-sm:hidden ${passed ? 'bg-pass-wash text-pass' : 'bg-warn-wash text-warn'}`}>
                        {passed ? 'Lulus' : 'Belum lulus'}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="lg:col-span-5">
          <Heading title="Materi belajar" href="/student/articles" more="Semua materi" />
          <ul className="space-y-2">
            {reading.slice(0, 3).map((art) => (
              <li key={art.id}>
                <Link
                  href={`/student/articles/${art.id}`}
                  className="group flex items-center gap-4 rounded-3xl p-2 transition-colors hover:bg-white"
                >
                  <DepartmentArt
                    department={articlePhoto(art.category, art.id)}
                    zoom
                    className="h-[4.75rem] w-28 shrink-0 rounded-2xl"
                    sizes="112px"
                  />
                  <span className="min-w-0 pr-2">
                    <span className="line-clamp-2 block font-semibold leading-snug text-hull">{art.title}</span>
                    <span className="mt-0.5 block text-sm text-ink-2">{art.read_time_minutes || 5} menit baca</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Heading({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="mb-5 flex items-baseline justify-between gap-4">
      <h2 className="wide text-[clamp(1.5rem,2vw,2rem)] text-hull">{title}</h2>
      <Link href={href} className="link shrink-0 py-1 text-sm">
        {more}
      </Link>
    </div>
  );
}

function Stat({ label, value, children }: { label: string; value: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-t border-line py-3.5 last:pb-0">
      <dt className="text-[0.98rem] text-ink-2">{label}</dt>
      <dd className="font-data text-xl font-semibold tracking-[-0.02em] text-hull">{value}</dd>
      <dd className="col-span-2 -mt-0.5 text-sm text-ink-3">{children}</dd>
    </div>
  );
}
