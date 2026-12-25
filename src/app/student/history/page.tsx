'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { hasViewCache, useViewCache } from '@/lib/viewCache';
import { StudentResult } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/student';
import { getPackage } from '@/lib/packages';
import CountUp from '@/components/motion/CountUp';
import ScoreTrend from '@/components/charts/ScoreTrend';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import FilterPills from '@/components/ui/FilterPills';
import Skeleton from '@/components/ui/Skeleton';

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '-';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m} menit ${s} detik`;
}

export default function StudentHistoryPage() {
  const { user, profile, isSuperAdmin, isInstructor } = useAuth();
  const [results, setResults] = useViewCache<StudentResult[]>('riwayat', []);
  const [loading, setLoading] = useState(() => !hasViewCache('riwayat'));
  const [activeFilter, setActiveFilter] = useState<'all' | 'passed' | 'failed'>('all');

  const isStaffRole =
    isSuperAdmin ||
    isInstructor ||
    profile?.role === 'super_admin' ||
    profile?.role === 'instructor' ||
    profile?.role === 'admin';

  const loadHistory = async () => {
    const activeId = user?.id || profile?.id;
    if (!activeId) return;

    try {
      const { data: dbResults } = await supabase
        .from('student_results')
        .select('*')
        .eq('student_id', activeId)
        .order('created_at', { ascending: false });

      let mergedResults: StudentResult[] = [];
      if (dbResults && dbResults.length > 0) {
        mergedResults = [...(dbResults as StudentResult[])];
      }


      mergedResults.sort(
        (a, b) =>
          new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime()
      );

      setResults(mergedResults);
    } catch (err) {
      console.error('Error loading history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();

    const activeId = user?.id || profile?.id;
    if (activeId) {
      const channel = supabase
        .channel(`history_realtime_${activeId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'student_results',
            filter: `student_id=eq.${activeId}`,
          },
          () => {
            loadHistory();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user, profile]);

  const totalSessions = results.length;
  const passedSessions = results.filter((r) => r.is_passed || r.score >= 70).length;
  const avgScore =
    totalSessions > 0
      ? Math.round(results.reduce((acc, r) => acc + (r.score || 0), 0) / totalSessions)
      : null;
  const highestLevel =
    results.length > 0
      ? results.find((r) => r.level)?.level || profile?.level_code || 'A1'
      : profile?.level_code || 'A1';

  const filteredResults = results.filter((r) => {
    const passed = r.is_passed || r.score >= 70;
    if (activeFilter === 'passed') return passed;
    if (activeFilter === 'failed') return !passed;
    return true;
  });

  return (
    <div className="min-w-0 space-y-10">
      {isStaffRole && (
        <div className="flex flex-col justify-between gap-3 rounded-3xl bg-sky-100 px-5 py-4 text-[0.98rem] sm:flex-row sm:items-center">
          <p>Anda masuk sebagai staf. Halaman ini hanya menampilkan ujian Anda sendiri.</p>
          <Link href="/admin/students" className="btn btn-sm shrink-0">
            Nilai semua siswa
          </Link>
        </div>
      )}

      <PageHeader title="Riwayat nilai" description="Semua ujian yang sudah Anda selesaikan, lengkap dengan pembahasannya." />

      <section className="grid gap-x-14 gap-y-10 rounded-[clamp(1.5rem,2.6vw,2.5rem)] bg-sky-50 p-6 sm:p-9 lg:grid-cols-[1fr_1.7fr] lg:p-12">
        <dl className="grid grid-cols-2 content-between gap-x-8 gap-y-8">
          {(
            [
              ['Ujian selesai', totalSessions],
              ['Rata-rata skor', avgScore ?? '-'],
              ['Lulus', totalSessions > 0 ? `${passedSessions} dari ${totalSessions}` : '-'],
              ['Level tercatat', highestLevel],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 text-sm text-ink-2">{label}</dt>
              <dd className="wide text-[clamp(2.1rem,3.4vw,3.25rem)] leading-none text-hull">{typeof value === 'number' ? <CountUp value={value} /> : value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <h2 className="text-lg font-semibold text-hull">Skor dari ujian ke ujian</h2>
          {results.length > 0 ? (
            <ScoreTrend
              className="mt-3"
              passing={70}
              height={240}
              points={[...results]
                .slice(0, 12)
                .reverse()
                .map((item) => ({
                  id: item.id,
                  score: item.score,
                  title: getPackage(item.marlint_test_number || 1).title,
                  date: formatDateIndo(item.created_at).split(',')[0],
                  level: item.level || 'A2',
                }))}
            />
          ) : (
            <p className="mt-3 max-w-[26rem] text-ink-2">Garis skornya muncul setelah ujian pertama selesai.</p>
          )}
        </div>
      </section>

      <FilterPills
        label="Saring riwayat"
        items={[
          { key: 'all', label: 'Semua' },
          { key: 'passed', label: `Lulus (${passedSessions})` },
          { key: 'failed', label: `Belum lulus (${totalSessions - passedSessions})` },
        ]}
        value={activeFilter}
        onChange={setActiveFilter}
      />

      {loading ? (
        <Skeleton className="h-64" />
      ) : filteredResults.length === 0 ? (
        <EmptyState
          title={activeFilter === 'all' ? 'Belum ada riwayat' : 'Tidak ada ujian di sini'}
          description={
            activeFilter === 'all'
              ? 'Selesaikan satu paket ujian, lalu skor dan pembahasannya tersimpan di halaman ini.'
              : activeFilter === 'passed'
                ? 'Belum ada ujian dengan skor 70 atau lebih.'
                : 'Semua ujian Anda sudah lulus.'
          }
          actionLabel="Pilih paket ujian"
          actionHref="/student/tests"
        />
      ) : (
        <ul className="daftar border-t border-line">
          {filteredResults.map((item, i) => {
            const passed = item.is_passed || item.score >= 70;
            const number = item.marlint_test_number || 1;
            return (
              <li
                key={item.id}
                className="settle-in grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-4 border-b border-line py-6 sm:grid-cols-[9rem_5rem_1fr] lg:grid-cols-[10rem_6rem_1fr_auto]"
                style={{ '--delay': `${Math.min(i, 8) * 50}ms` } as React.CSSProperties}
              >
                <DepartmentArt number={number} className="hidden aspect-[4/3] rounded-[1.1rem] sm:block" sizes="120px" />
                <p className="font-data wide text-[clamp(2.75rem,4vw,3.75rem)] leading-none text-hull">{item.score}</p>
                <div className="min-w-0">
                  <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-semibold leading-snug tracking-[-0.018em]">
                    {getPackage(number).title}
                    <span className={`tag tracking-normal ${passed ? 'bg-pass-wash text-pass' : 'bg-warn-wash text-warn'}`}>
                      {passed ? 'Lulus' : 'Belum lulus'}
                    </span>
                  </h2>
                  <p className="mt-1 text-sm text-ink-2">
                    Test {number}, {formatDateIndo(item.created_at)}, level {item.level || 'A2'}
                  </p>
                  <p className="text-sm text-ink-3">
                    Benar {item.correct_answers} dari {item.total_questions}, waktu {formatDuration(item.time_spent_seconds || 0)}
                  </p>
                </div>
                <div className="col-span-2 flex flex-wrap items-center gap-2 sm:col-span-3 lg:col-span-1 lg:pr-2">
                  <Link href={`/student/test/review/${item.attempt_id}`} className="btn btn-sm btn-ghost">
                    Pembahasan
                  </Link>
                  <Link href={`/student/test/result/${item.attempt_id}`} className="btn btn-sm">
                    Lihat hasil
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
