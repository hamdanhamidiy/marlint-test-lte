'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest, StudentResult, Article } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';
import { getPackage } from '@/lib/packages';
import ShipArt from '@/components/fleet/ShipArt';
import SeaLayer from '@/components/fleet/Sea';
import LevelFlags from '@/components/signal/LevelFlags';
import Pennants from '@/components/signal/Pennants';
import { getUserUnlockedTests } from '@/lib/entitlements';
import { AssessmentCard, LearningJourney, EmptyState, getArticleImage } from '@/components/student';

const LEVEL_NAMES: Record<string, string> = {
  A1: 'Beginner',
  A2: 'Elementary',
  B1: 'Intermediate',
  'B1+': 'Strong intermediate',
  B2: 'Upper intermediate',
  C1: 'Advanced',
  C2: 'Proficient',
};

/** Langit di dashboard mengikuti jam di perangkat peserta. */
function skyForHour(hour: number) {
  if (hour >= 4 && hour < 10)
    return { greeting: 'Selamat pagi', sky: 'linear-gradient(#93CBF2, #DCEDFA)', sea: '#1F6FC4', sun: ['76%', '16%', '#FFFDF2'], night: false };
  if (hour >= 10 && hour < 15)
    return { greeting: 'Selamat siang', sky: 'linear-gradient(#5AA6E6, #BFE1F8)', sea: '#0B49BD', sun: ['62%', '9%', '#FFFFFF'], night: false };
  if (hour >= 15 && hour < 18)
    return { greeting: 'Selamat sore', sky: 'linear-gradient(#FFC27A, #FFF1C9)', sea: '#3F66A6', sun: ['50%', '30%', '#FFE07A'], night: false };
  return { greeting: 'Selamat malam', sky: 'linear-gradient(#0A2147, #234A9A)', sea: '#0F2A66', sun: ['64%', '14%', '#EEF6FD'], night: true };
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

  const recommendedTest =
    tests.find((t) => t.is_free || entitlements.has(t.test_number)) || tests[0] || null;
  const recommendedCollection = [
    ...(recommendedTest ? [recommendedTest] : []),
    ...tests.filter((t) => !recommendedTest || t.test_number !== recommendedTest.test_number),
  ].slice(0, 3);

  const nextNumber = recommendedTest?.test_number ?? 1;
  const nextPackage = getPackage(nextNumber);
  const time = skyForHour(hour);
  const tone = time.night ? 'text-white' : 'text-hull';

  return (
    <div className="mx-auto min-w-0 max-w-[80rem] space-y-10 pb-16">
      <section
        className={`relative flex min-h-[21rem] flex-col justify-between overflow-hidden p-6 pb-[10.5rem] sm:p-8 sm:pb-24 lg:min-h-[23rem] lg:p-10 lg:pb-24 ${tone}`}
        style={{ backgroundImage: time.sky }}
      >
        <span
          aria-hidden="true"
          className="absolute h-16 w-16 rounded-full lg:h-20 lg:w-20"
          style={{ left: time.sun[0], top: time.sun[1], backgroundColor: time.sun[2] }}
        />
        <div className="relative z-10 max-w-[31rem]">
          <h1 className="wide text-page-title font-bold">
            {time.greeting}, {firstName}.
          </h1>
          <p className="mt-3 max-w-[24rem] text-base">
            Ujian berikutnya: Test {nextNumber}, {nextPackage.title.toLowerCase()}.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href={recommendedTest ? `/student/test/${nextNumber}` : '/student/tests'}
              className={`btn ${time.night ? 'btn-white' : 'btn-hull'}`}
            >
              Buka Test {nextNumber}
            </Link>
            <Link href="/student/tests" className="link-quiet font-medium">
              Semua paket
            </Link>
          </div>
        </div>
        <div className="absolute bottom-7 left-[16%] w-[92%] sm:bottom-8 sm:left-auto sm:right-[2%] sm:w-[58%] lg:right-[4%] lg:w-[52%]">
          <div className="ship-bob">
            <ShipArt number={nextNumber} night={time.night} className="block w-full" />
          </div>
        </div>
        <SeaLayer className="bottom-0 h-12 lg:h-14" fill={time.sea} length={160} swell={6} period={9} />
      </section>

      <section aria-label="Ringkasan" className="grid border border-line bg-white sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr]">
        <div className="flex items-center gap-5 border-b border-line p-5 sm:col-span-2 lg:col-span-1 lg:border-b-0 lg:border-r">
          <LevelFlags level={levelCode} className="h-12 w-auto" />
          <div className="min-w-0">
            <p className="semiwide text-xl font-bold leading-tight">
              {levelCode} {levelTitle}
            </p>
            <Link href="/student/level" className="link mt-1 inline-block py-1 text-sm">
              Arti level ini
            </Link>
          </div>
        </div>
        <Stat label="Skor terakhir" value={latestResult ? String(latestResult.score) : '-'}>
          {latestResult ? formatDateIndo(latestResult.created_at) : 'Belum ada ujian'}
        </Stat>
        <Stat label="Sesi lulus" value={hasResults ? `${passedRecentCount} dari ${recentResults.length}` : '-'}>
          {avgScore !== null ? `Rata-rata skor ${avgScore}` : 'Batas lulus 70'}
        </Stat>
        <Stat label="Paket terbuka" value={`${unlockedCount} dari 10`}>
          <Link href="/student/redeem" className="link">
            Pakai kode token
          </Link>
        </Stat>
      </section>

      <LearningJourney currentLevel={latestResult?.level || levelCode} score={latestResult?.score ?? null} />

      <section>
        <Heading title="Paket ujian" href="/student/tests" more="Semua paket" />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {loading
            ? [1, 2, 3].map((i) => <div key={i} className="h-80 animate-pulse bg-sky-100" />)
            : recommendedCollection.map((t, i) => (
                <AssessmentCard
                  key={t.id}
                  test={t}
                  isUnlocked={t.is_free || entitlements.has(t.test_number)}
                  className={i === 2 ? 'md:hidden xl:flex' : ''}
                />
              ))}
        </div>
      </section>

      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-8">
        <section className="lg:col-span-7">
          <Heading title="Hasil terbaru" href="/student/history" more="Semua riwayat" />
          {loading ? (
            <div className="h-48 animate-pulse bg-sky-100" />
          ) : recentResults.length === 0 ? (
            <EmptyState
              compact
              title="Belum ada hasil"
              description="Selesaikan Test 1. Skor, level CEFR, dan pembahasannya muncul di sini."
              actionLabel="Buka Test 1"
              actionHref="/student/test/1"
            />
          ) : (
            <ul className="border border-line bg-white">
              {recentResults.map((res) => {
                const passed = res.is_passed || res.score >= 70;
                const number = res.marlint_test_number || 1;
                return (
                  <li key={res.id} className="border-b border-line last:border-b-0">
                    <Link
                      href={`/student/test/result/${res.attempt_id}`}
                      className="grid grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-4 transition-colors hover:bg-sky-50"
                    >
                      <Pennants number={number} className="h-6 w-auto" />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">
                          Test {number}, {getPackage(number).title.toLowerCase()}
                        </span>
                        <span className="block text-sm text-ink-2">
                          {formatDateIndo(res.created_at)}, level {res.level || 'A2'}
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="font-data block text-xl font-bold leading-tight">{res.score}</span>
                        <span className={`block text-sm font-semibold ${passed ? 'text-pass' : 'text-warn'}`}>
                          {passed ? 'Lulus' : 'Belum lulus'}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="lg:col-span-5">
          <Heading title="Materi SMCP" href="/student/articles" more="Semua materi" />
          {articles.length === 0 ? (
            <EmptyState
              compact
              title="Materi belum tersedia"
              description="Materi baru akan muncul di sini setelah diterbitkan LTE Cruise."
            />
          ) : (
            <ul className="border border-line bg-white">
              {articles.slice(0, 4).map((art) => {
                const img = getArticleImage(art.category, art.id);
                return (
                  <li key={art.id} className="border-b border-line last:border-b-0">
                    <Link
                      href={`/student/articles/${art.id}`}
                      className="flex items-center gap-4 p-3.5 transition-colors hover:bg-sky-50"
                    >
                      <img src={img.src} alt="" loading="lazy" className="h-14 w-20 shrink-0 object-cover" />
                      <span className="min-w-0">
                        <span className="line-clamp-2 block font-semibold leading-snug">{art.title}</span>
                        <span className="block text-sm text-ink-2">{art.read_time_minutes || 5} menit baca</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Heading({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 className="semiwide text-2xl font-bold tracking-[-0.02em]">{title}</h2>
      <Link href={href} className="link shrink-0 py-1 text-sm">
        {more}
      </Link>
    </div>
  );
}

function Stat({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line p-5 last:border-b-0 sm:[&:nth-child(2)]:border-r sm:[&:nth-child(4)]:col-span-2 lg:border-b-0 lg:border-r lg:last:border-r-0 lg:[&:nth-child(4)]:col-span-1">
      <p className="text-sm text-ink-2">{label}</p>
      <p className="font-data mt-1 text-2xl font-bold leading-tight">{value}</p>
      <p className="mt-1 text-sm text-ink-2">{children}</p>
    </div>
  );
}
