'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { EmptyState } from '@/components/student';
import Columns, { type Column } from '@/components/charts/Columns';
import CountUp from '@/components/motion/CountUp';
import HoistText from '@/components/motion/HoistText';
import Reveal from '@/components/motion/Reveal';
import StagePanel from '@/components/ui/StagePanel';
import Arrow from '@/components/ui/Arrow';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import { supabase } from '@/lib/supabase/client';
import { formatDateIndo, formatPriceIDR } from '@/lib/utils';
import { useAuth } from '@/lib/context/AuthContext';
import { CEFR_SCALE, EXAM_FORMAT, getPackage, levelForScore, PACKAGES } from '@/lib/packages';

const TOTAL_STANDARD_QUESTIONS_COUNT = EXAM_FORMAT.questions * PACKAGES.length;
/** Banyaknya hasil terbaru yang dipakai grafik. */
const CHART_ROWS = 500;
const CHART_DAYS = 14;

interface ResultRow {
  id: string;
  score: number;
  level: string | null;
  is_passed: boolean | null;
  created_at: string;
  marlint_test_number: number | null;
}

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/** Jumlah ujian per hari selama dua pekan terakhir, termasuk hari yang kosong. */
function examsPerDay(rows: ResultRow[]): Column[] {
  const counts = new Map<string, number>();
  rows.forEach((row) => {
    const key = dayKey(new Date(row.created_at));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return Array.from({ length: CHART_DAYS }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (CHART_DAYS - 1 - i));
    const value = counts.get(dayKey(date)) ?? 0;
    return {
      key: dayKey(date),
      label: String(date.getDate()),
      value,
      detail: `${date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}: ${value} ujian`,
    };
  });
}

/** Banyaknya hasil di tiap level. Level di bawah batas lulus diredupkan. */
function resultsPerLevel(rows: ResultRow[]): Column[] {
  return CEFR_SCALE.map((level) => {
    const value = rows.filter((row) => levelForScore(row.score ?? 0).code === level.code).length;
    return { key: level.code, label: level.code, value, muted: level.min < EXAM_FORMAT.passing, detail: `${level.code}: ${value} hasil` };
  });
}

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
  const [results, setResults] = useState<ResultRow[]>([]);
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

        // Kolom ringan saja untuk grafik, tanpa jawaban peserta.
        const { data: rows } = await supabase
          .from('student_results')
          .select('id, score, level, is_passed, created_at, marlint_test_number')
          .order('created_at', { ascending: false })
          .limit(CHART_ROWS);
        setResults((rows as ResultRow[] | null) ?? []);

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

  const passedCount = results.filter((row) => row.is_passed || (row.score ?? 0) >= EXAM_FORMAT.passing).length;
  const days = examsPerDay(results);
  const recentCount = days.reduce((sum, day) => sum + day.value, 0);
  const byPackage = (number: number) => {
    const rows = results.filter((row) => (row.marlint_test_number || 1) === number);
    return { total: rows.length, passed: rows.filter((row) => row.is_passed || (row.score ?? 0) >= EXAM_FORMAT.passing).length };
  };

  return (
    <div className="min-w-0 space-y-14 lg:space-y-20">
      <div>
        <StagePanel model="kapal" modelLabel="Kapal pesiar 3D, bisa diputar" photo="sea" className="lg:min-h-[29rem]">
          <HoistText as="h1" className="wide text-display text-hull">
            Ringkasan
          </HoistText>
          <p className="settle-in mt-4 max-w-[28rem] text-lead text-ink-2" style={{ '--delay': '180ms' } as React.CSSProperties}>
            {isInstructor
              ? 'Anda bisa mengelola bank soal, paket ujian, dan token siswa.'
              : 'Siswa, ujian, dan sertifikat LTE Cruise hari ini.'}
          </p>
          <div className="settle-in mt-8 flex flex-wrap gap-3" style={{ '--delay': '260ms' } as React.CSSProperties}>
            <Link href="/admin/tokens" className="btn">
              Terbitkan token
              <Arrow />
            </Link>
            <Link href="/admin/payments" className="btn btn-ghost">
              Pembayaran
            </Link>
          </div>
        </StagePanel>

        <Reveal as="dl" group className="mt-8 grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
          <Figure label="Siswa" value={stats.totalUsers} loading={loading} href={canManageStudents ? '/admin/students' : undefined} action="Lihat siswa" />
          <Figure label="Ujian selesai" value={stats.totalAttempts} loading={loading} note={results.length ? `${Math.round((passedCount / results.length) * 100)}% lulus` : undefined} />
          <Figure label="Sertifikat terbit" value={stats.totalCertificates} loading={loading} href="/verify" action="Cek sertifikat" />
          <Figure label="Soal di bank soal" value={stats.totalQuestions} loading={false} href="/admin/questions" action="Buka bank soal" />
        </Reveal>
      </div>

      <section className="grid gap-x-14 gap-y-12 lg:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <div>
          <HoistText as="h2" className="wide text-title text-hull">
            Ujian dua pekan terakhir
          </HoistText>
          <p className="mt-2 text-ink-2">{recentCount} ujian dikirim dalam {CHART_DAYS} hari.</p>
          <Columns className="mt-6" data={days} label="Ujian per hari" height={250} every={2} />
        </div>
        <div>
          <HoistText as="h2" className="wide text-title text-hull">
            Sebaran level
          </HoistText>
          <p className="mt-2 text-ink-2">
            {results.length ? `Dari ${results.length} hasil terbaru.` : 'Terisi setelah ada hasil ujian.'} Biru tua berarti lulus.
          </p>
          <Columns className="mt-6" data={resultsPerLevel(results)} label="Hasil per level" height={250} />
        </div>
      </section>

      <div className="grid items-start gap-x-14 gap-y-12 xl:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <section>
          <HoistText as="h2" className="wide text-title text-hull">
            Ujian terbaru
          </HoistText>
          {recentAttempts.length === 0 ? (
            <div className="mt-6">
              <EmptyState compact title="Belum ada ujian" description="Hasil ujian siswa muncul di sini begitu mereka mengirim jawaban." />
            </div>
          ) : (
            <Reveal as="ul" group className="daftar mt-6 border-t border-line">
              {recentAttempts.map((attempt) => {
                const number = Number(attempt.marlint_test_number ?? attempt.test_number) || 1;
                return (
                  <li
                    key={attempt.id}
                    className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 border-b border-line py-3.5 sm:grid-cols-[6.5rem_1fr_auto_auto] sm:gap-5"
                  >
                    <DepartmentArt number={number} className="aspect-[4/3] rounded-[0.9rem]" sizes="110px" />
                    <div className="min-w-0">
                      <p className="truncate text-lg font-semibold tracking-[-0.018em] text-hull">{getPackage(number).title}</p>
                      <p className="text-sm text-ink-2">
                        Test {number}, {formatDateIndo(attempt.created_at)}
                      </p>
                    </div>
                    {attempt.is_passed !== null && (
                      <span className={`tag max-sm:hidden ${attempt.is_passed ? 'bg-pass-wash text-pass' : 'bg-warn-wash text-warn'}`}>
                        {attempt.is_passed ? 'Lulus' : 'Belum lulus'}
                      </span>
                    )}
                    <p className="font-data wide w-14 text-right text-[2.25rem] leading-none text-hull">{attempt.score ?? '-'}</p>
                  </li>
                );
              })}
            </Reveal>
          )}
        </section>

        <section>
          <div className="flex items-end justify-between gap-4">
            <HoistText as="h2" className="wide text-title text-hull">
            Kelulusan per paket
          </HoistText>
            <Link href="/admin/tests" className="btn btn-sm btn-ghost shrink-0">
              Kelola
            </Link>
          </div>
          <ul className="mt-6 border-t border-line">
            {testsSummary.map((test, i) => {
              const tally = byPackage(test.test_number);
              const share = tally.total ? tally.passed / tally.total : 0;
              return (
                <li key={test.id} className="border-b border-line py-3.5">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="min-w-0 truncate font-medium text-hull">{getPackage(test.test_number).title}</span>
                    <span className="font-data shrink-0 text-sm text-ink-2">
                      {tally.total ? `${tally.passed} dari ${tally.total} lulus` : 'Belum ada ujian'}
                    </span>
                  </div>
                  <span aria-hidden="true" className="mt-2.5 block h-2 overflow-hidden rounded-full bg-sky-100">
                    <span
                      className="fill-bar block h-full rounded-full bg-signal"
                      style={{ width: `${share * 100}%`, '--delay': `${i * 50}ms` } as React.CSSProperties}
                    />
                  </span>
                  <span className="mt-1.5 block text-sm text-ink-3">
                    Test {test.test_number}, {test.is_active === false ? 'nonaktif' : test.is_free ? 'gratis' : formatPriceIDR(test.price)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}

interface FigureProps {
  label: string;
  value: number;
  loading: boolean;
  note?: string;
  href?: string;
  action?: string;
}

function Figure({ label, value, loading, note, href, action }: FigureProps) {
  return (
    <div className="flex flex-col border-t border-line pt-5">
      <dt className="text-ink-2">{label}</dt>
      <dd className="wide mt-3 text-[clamp(2.5rem,4.6vw,4.5rem)] leading-none text-hull">{loading ? '-' : <CountUp value={value} />}</dd>
      <dd className="mt-3 text-sm text-ink-2">
        {href ? (
          <Link href={href} className="link text-hull">
            {action}
          </Link>
        ) : (
          note
        )}
      </dd>
    </div>
  );
}
