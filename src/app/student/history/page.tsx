'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { StudentResult } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/student';
import { VoyageHistoryIcon } from '@/components/icons/maritime';

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}d`;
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
        <div className="px-5 py-4 rounded-xl bg-[#101D42] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-sky-300 shrink-0" />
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-[#101D42] font-semibold shrink-0 hover:bg-slate-100 transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Data Seluruh Siswa</span>
          </Link>
        </div>
      )}

      <PageHeader
        eyebrow="Rekam Jejak Asesmen"
        title="Riwayat Nilai"
        description="Catatan skor, status kelulusan, serta akses pembahasan soal dari setiap sesi Marlins Test yang telah Anda selesaikan."
        actions={
          <div
            className="flex items-center gap-1 bg-white p-1 rounded-lg border border-[#DDE2EC] text-xs font-semibold"
            role="tablist"
            aria-label="Filter status riwayat"
          >
            {(
              [
                { id: 'all', label: `Semua (${totalSessions})` },
                { id: 'passed', label: `Lulus (${passedSessions})` },
                { id: 'failed', label: `Remedial (${totalSessions - passedSessions})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  activeFilter === tab.id
                    ? 'bg-[#101D42] text-white'
                    : 'text-[#64748B] hover:text-[#101D42]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      {/* Unified 4-Column Honest Summary Strip */}
      <div className="bg-white border border-[#DDE2EC] rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#DDE2EC]">
        <div className="p-5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Total Sesi
          </p>
          <p className="font-heading text-2xl font-bold text-[#101D42] tabular-nums">
            {totalSessions}
          </p>
          <p className="text-xs text-[#64748B]">Sesi ujian selesai</p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Rata-rata Skor
          </p>
          <p className="font-heading text-2xl font-bold text-[#101D42] tabular-nums">
            {avgScore !== null ? `${avgScore}%` : '—'}
          </p>
          <p className="text-xs text-[#64748B]">Standar lulus 70%</p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Tingkat Lulus
          </p>
          <p className="font-heading text-2xl font-bold text-[#101D42] tabular-nums">
            {passRate !== null ? `${passRate}%` : '—'}
          </p>
          <p className="text-xs text-[#64748B]">
            {totalSessions > 0 ? `${passedSessions} dari ${totalSessions} sesi` : 'Belum ada data'}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Jenjang CEFR
          </p>
          <p className="font-heading text-2xl font-bold text-[#2949B8]">{highestLevel}</p>
          <p className="text-xs text-[#64748B]">Level tercatat</p>
        </div>
      </div>

      {/* Results List */}
      {loading ? (
        <div className="bg-white border border-[#DDE2EC] rounded-xl p-8 space-y-3 animate-pulse">
          <div className="h-5 w-1/2 bg-slate-200 rounded" />
          <div className="h-4 w-1/3 bg-slate-100 rounded" />
          <div className="h-5 w-2/3 bg-slate-200 rounded mt-4" />
        </div>
      ) : filteredResults.length === 0 ? (
        <EmptyState
          illustration={
            <div className="w-12 h-12 rounded-lg bg-[#E8EDFC] text-[#2949B8] flex items-center justify-center">
              <VoyageHistoryIcon size={24} />
            </div>
          }
          title="Belum ada riwayat asesmen"
          description={
            activeFilter === 'all'
              ? 'Anda belum menyelesaikan sesi simulasi Marlins Test. Mulai paket pertama untuk melihat skor dan analisis kompetensi.'
              : `Tidak ditemukan riwayat ujian dengan status "${activeFilter === 'passed' ? 'Lulus' : 'Remedial'}".`
          }
          actionLabel="Buka Paket Ujian"
          actionHref="/student/tests"
        />
      ) : (
        <div className="bg-white border border-[#DDE2EC] rounded-xl divide-y divide-slate-100 overflow-hidden">
          {filteredResults.map((item) => {
            const passed = item.is_passed || item.score >= 70;
            const cleanName = (item.test_name || `Marlins Test ${item.marlint_test_number || 1}`).replace(
              /Marlint/gi,
              'Marlins'
            );

            return (
              <div
                key={item.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F6F7F9]/60 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <div
                    className={`w-14 h-14 rounded-lg flex flex-col items-center justify-center border shrink-0 ${
                      passed
                        ? 'bg-emerald-50/70 border-emerald-200 text-[#16835B]'
                        : 'bg-amber-50/70 border-amber-200 text-[#A66D16]'
                    }`}
                  >
                    <span className="font-heading text-base font-bold leading-none tabular-nums">
                      {item.score}%
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-wider mt-1">
                      {passed ? 'Lulus' : 'Remedial'}
                    </span>
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-heading text-sm sm:text-[15px] font-bold text-[#101D42] truncate">
                        {cleanName}
                      </h3>
                      <span className="px-2 py-0.5 rounded bg-[#F6F7F9] border border-[#DDE2EC] font-mono text-[10px] font-semibold text-[#101D42]">
                        CEFR {item.level || 'A1'}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      {formatDateIndo(item.created_at)} · Benar {item.correct_answers}/{item.total_questions} · Durasi{' '}
                      {formatDuration(item.time_spent_seconds || 0)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 justify-end">
                  <Link
                    href={`/student/test/review/${item.attempt_id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DDE2EC] bg-white hover:bg-slate-50 text-xs font-semibold text-[#101D42] transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    <span>Pembahasan</span>
                  </Link>
                  <Link
                    href={`/student/test/result/${item.attempt_id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2949B8] hover:bg-[#1E3A9A] text-white text-xs font-semibold transition-colors"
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
  );
}
