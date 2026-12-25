'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { StudentResult } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/student';
import Pennants from '@/components/signal/Pennants';
import { getPackage } from '@/lib/packages';

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '-';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m} menit ${s} detik`;
}

export default function StudentHistoryPage() {
  const { user, profile, isSuperAdmin, isInstructor } = useAuth();
  const [results, setResults] = useState<StudentResult[]>([]);
  const [loading, setLoading] = useState(true);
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
      setLoading(true);
      const { data: dbResults } = await supabase
        .from('student_results')
        .select('*')
        .eq('student_id', activeId)
        .order('created_at', { ascending: false });

      let mergedResults: StudentResult[] = [];
      if (dbResults && dbResults.length > 0) {
        mergedResults = [...(dbResults as StudentResult[])];
      }

      // Merge any locally stored offline/demo attempt results
      if (typeof window !== 'undefined') {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('marlins_result_')) {
            try {
              const raw = JSON.parse(localStorage.getItem(key) || '{}');
              const attemptId = raw.attempt_id || key.replace('marlins_result_', '');
              if (
                attemptId &&
                !mergedResults.some((r) => r.attempt_id === attemptId || r.id === raw.id)
              ) {
                mergedResults.push({
                  id: raw.id || `local-${attemptId}`,
                  student_id: activeId,
                  attempt_id: attemptId,
                  score: raw.overall_score !== undefined ? raw.overall_score : raw.score || 0,
                  correct_answers:
                    raw.total_score !== undefined ? raw.total_score : raw.correct_answers || 0,
                  total_questions: raw.total_questions || 60,
                  level:
                    raw.level ||
                    ((raw.overall_score || raw.score || 0) >= 85
                      ? 'C1'
                      : (raw.overall_score || raw.score || 0) >= 70
                      ? 'B2'
                      : 'B1'),
                  category_scores: raw.category_scores || {},
                  start_time: raw.start_time || raw.completed_at || new Date().toISOString(),
                  end_time: raw.completed_at || raw.end_time || new Date().toISOString(),
                  is_passed: raw.is_passed ?? (raw.overall_score || raw.score || 0) >= 70,
                  test_name: raw.test_name || `Marlins Test ${raw.test_number || 1}`,
                  marlint_test_number: raw.test_number || 1,
                  test_mode: 'standard',
                  points_earned: raw.points_earned || 0,
                  time_spent_seconds: raw.time_spent_seconds || 0,
                  created_at: raw.completed_at || new Date().toISOString(),
                });
              }
            } catch {}
          }
        }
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
  const passRate = totalSessions > 0 ? Math.round((passedSessions / totalSessions) * 100) : null;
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
    <div className="space-y-7 max-w-6xl mx-auto font-sans pb-16 min-w-0">
      {/* Staff Switch Banner */}
      {isStaffRole && (
        <div className="px-5 py-4 rounded-xl bg-hull text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-sky-100 shrink-0" />
            <div>
              <span className="font-semibold block text-white">
                Mode {profile?.role === 'super_admin' ? 'Super Administrator' : 'Instruktur'}
              </span>
              <span className="text-slate-300">
                Halaman ini menampilkan riwayat sesi asesmen pribadi Anda.
              </span>
            </div>
          </div>
          <Link
            href="/admin/students"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-hull font-semibold shrink-0 hover:bg-slate-100 transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Data Seluruh Siswa</span>
          </Link>
        </div>
      )}

      <PageHeader title="Riwayat nilai" description="Semua ujian yang sudah Anda selesaikan, lengkap dengan pembahasannya." />

      <dl className="grid grid-cols-2 border border-line bg-white lg:grid-cols-4">
        {[
          ['Ujian selesai', String(totalSessions)],
          ['Rata-rata skor', avgScore !== null ? String(avgScore) : '-'],
          ['Lulus', totalSessions > 0 ? `${passedSessions} dari ${totalSessions}` : '-'],
          ['Level tercatat', highestLevel],
        ].map(([label, value], i) => (
          <div
            key={label}
            className={`border-line p-5 ${i % 2 === 0 ? 'border-r' : ''} ${i < 2 ? 'border-b lg:border-b-0' : ''} ${i === 1 ? 'lg:border-r' : ''}`}
          >
            <dt className="text-sm text-ink-2">{label}</dt>
            <dd className="font-data mt-1 text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Saring riwayat">
        {(
          [
            { id: 'all', label: `Semua (${totalSessions})` },
            { id: 'passed', label: `Lulus (${passedSessions})` },
            { id: 'failed', label: `Belum lulus (${totalSessions - passedSessions})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeFilter === tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`h-11 px-4 text-sm font-semibold transition-colors ${
              activeFilter === tab.id ? 'bg-hull text-white' : 'bg-white text-ink-2 hover:text-hull'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 animate-pulse bg-sky-100" />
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
        <ul className="border border-line bg-white">
          {filteredResults.map((item) => {
            const passed = item.is_passed || item.score >= 70;
            const number = item.marlint_test_number || 1;
            return (
              <li
                key={item.id}
                className="grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-4 border-b border-line p-5 last:border-b-0 md:grid-cols-[5rem_1fr_auto]"
              >
                <div>
                  <p className="font-data text-3xl font-bold leading-none">{item.score}</p>
                  <p className={`mt-1.5 text-sm font-semibold leading-tight ${passed ? 'text-pass' : 'text-warn'}`}>
                    {passed ? 'Lulus' : 'Belum lulus'}
                  </p>
                </div>
                <div className="min-w-0">
                  <h2 className="flex items-center gap-2.5 font-semibold">
                    <Pennants number={number} className="h-5 w-auto" />
                    <span className="min-w-0">
                      Test {number}, {getPackage(number).title.toLowerCase()}
                    </span>
                  </h2>
                  <p className="mt-1 text-sm text-ink-2">
                    {formatDateIndo(item.created_at)}, level {item.level || 'A2'}
                  </p>
                  <p className="text-sm text-ink-2">
                    Benar {item.correct_answers} dari {item.total_questions} soal, waktu{' '}
                    {formatDuration(item.time_spent_seconds || 0)}
                  </p>
                </div>
                <div className="col-span-2 flex flex-wrap items-center gap-x-6 gap-y-2 md:col-span-1 md:justify-end">
                  <Link href={`/student/test/review/${item.attempt_id}`} className="link py-2 text-sm">
                    Pembahasan
                  </Link>
                  <Link href={`/student/test/result/${item.attempt_id}`} className="btn btn-sm btn-hull">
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
