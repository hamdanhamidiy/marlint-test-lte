'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { EmptyState, PageHeader } from '@/components/student';
import StatRow from '@/components/admin/StatRow';
import Arrow from '@/components/ui/Arrow';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import { supabase } from '@/lib/supabase/client';
import { formatDateIndo, formatPriceIDR } from '@/lib/utils';
import { useAuth } from '@/lib/context/AuthContext';
import { EXAM_FORMAT, getPackage, PACKAGES } from '@/lib/packages';

const TOTAL_STANDARD_QUESTIONS_COUNT = EXAM_FORMAT.questions * PACKAGES.length;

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

  return (
    <div className="min-w-0 space-y-8">
      <PageHeader
        title="Ringkasan"
        description={
          isInstructor
            ? 'Anda bisa mengelola bank soal, paket ujian, dan token siswa.'
            : 'Siswa, ujian, dan sertifikat LTE Cruise hari ini.'
        }
        actions={
          <>
            <Link href="/admin/payments" className="btn btn-ghost">
              Pembayaran
            </Link>
            <Link href="/admin/tokens" className="btn">
              Terbitkan token
              <Arrow />
            </Link>
          </>
        }
      />

      <StatRow
        items={[
          {
            label: 'Siswa',
            value: loading ? '-' : stats.totalUsers,
            ...(canManageStudents ? { note: 'Lihat siswa', href: '/admin/students' } : {}),
          },
          { label: 'Soal', value: stats.totalQuestions, note: 'Buka bank soal', href: '/admin/questions' },
          { label: 'Paket ujian', value: stats.totalTests, note: 'Kelola ujian', href: '/admin/tests' },
          { label: 'Sertifikat terbit', value: loading ? '-' : stats.totalCertificates, note: `dari ${stats.totalAttempts} ujian selesai` },
        ]}
      />

      <div className="grid items-start gap-8 xl:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <section>
          <h2 className="wide text-2xl text-hull">Ujian terbaru</h2>
          {recentAttempts.length === 0 ? (
            <div className="mt-4">
              <EmptyState compact title="Belum ada ujian" description="Hasil ujian siswa muncul di sini begitu mereka mengirim jawaban." />
            </div>
          ) : (
            <ul className="mt-4 overflow-hidden rounded-3xl border border-line bg-white">
              {recentAttempts.map((attempt, i) => {
                const number = Number(attempt.marlint_test_number ?? attempt.test_number) || 1;
                return (
                  <li
                    key={attempt.id}
                    className="settle-in grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 border-b border-line p-3 pr-5 last:border-b-0 sm:grid-cols-[6rem_1fr_auto_auto]"
                    style={{ '--delay': `${Math.min(i, 8) * 45}ms` } as React.CSSProperties}
                  >
                    <DepartmentArt number={number} className="aspect-[4/3] rounded-2xl" sizes="100px" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-hull">{getPackage(number).title}</p>
                      <p className="text-sm text-ink-2">
                        Test {number}, {formatDateIndo(attempt.created_at)}
                      </p>
                    </div>
                    {attempt.is_passed !== null && (
                      <span className={`tag max-sm:hidden ${attempt.is_passed ? 'bg-pass-wash text-pass' : 'bg-warn-wash text-warn'}`}>
                        {attempt.is_passed ? 'Lulus' : 'Belum lulus'}
                      </span>
                    )}
                    <p className="font-data wide w-12 text-right text-[1.9rem] leading-none text-hull">{attempt.score ?? '-'}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="wide text-2xl text-hull">Paket</h2>
            <Link href="/admin/tests" className="link py-1 text-sm">
              Kelola
            </Link>
          </div>
          <ul className="mt-4 overflow-hidden rounded-3xl border border-line bg-white px-5">
            {testsSummary.map((test) => (
              <li key={test.id} className="flex items-center gap-4 border-b border-line py-3.5 last:border-b-0">
                <span className="font-data w-6 shrink-0 text-ink-3">{test.test_number}</span>
                <span className="min-w-0 flex-1 truncate font-medium text-hull">{getPackage(test.test_number).title}</span>
                <span className={`font-data shrink-0 text-[0.98rem] font-semibold ${test.is_free ? 'text-pass' : 'text-hull'}`}>
                  {test.is_active === false ? 'Nonaktif' : test.is_free ? 'Gratis' : formatPriceIDR(test.price)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
