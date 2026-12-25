'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, Pause, Play, Printer } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { Question } from '@/lib/supabase/types';
import { getCategoryInfo } from '@/lib/utils';
import { EXAM_FORMAT } from '@/lib/packages';
import { EmptyState, PageHeader } from '@/components/student';
import Arrow from '@/components/ui/Arrow';
import FilterPills from '@/components/ui/FilterPills';
import SearchField from '@/components/ui/SearchField';
import Skeleton from '@/components/ui/Skeleton';
import { authHeaders } from '@/lib/supabase/client';
import type { DetailedExplanation } from '@/lib/questionExplanations';

type ReviewQuestion = Question & { user_answer?: any; is_correct?: boolean; rich_explanation?: DetailedExplanation };

function isImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/images/') ||
    /\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(trimmed)
  );
}

/** Audio soal listening, dengan teksnya. */
function ReviewAudioPlayer({ audioUrl, transcript }: { audioUrl?: string | null; transcript?: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const handlePlayAudio = () => {
    if (!audioUrl) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && transcript) {
        if (isPlaying) {
          window.speechSynthesis.cancel();
          setIsPlaying(false);
        } else {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(transcript);
          utterance.lang = 'en-GB';
          utterance.rate = 0.9;
          utterance.onend = () => setIsPlaying(false);
          utterance.onerror = () => setIsPlaying(false);
          setIsPlaying(true);
          window.speechSynthesis.speak(utterance);
        }
      }
      return;
    }

    const audio = new Audio(audioUrl);
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      audio.play();
      audio.onended = () => setIsPlaying(false);
      audio.onerror = () => setIsPlaying(false);
    }
  };

  return (
    <div className="no-print rounded-2xl bg-sky-100 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handlePlayAudio} className="btn btn-sm btn-hull">
          {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
          {isPlaying ? 'Jeda' : 'Putar audio'}
        </button>
        {transcript && (
          <button type="button" onClick={() => setShowTranscript(!showTranscript)} aria-expanded={showTranscript} className="link py-2 text-sm">
            {showTranscript ? 'Tutup teks' : 'Lihat teksnya'}
          </button>
        )}
      </div>
      {showTranscript && transcript && (
        <p lang="en" className="settle-in mt-4 leading-relaxed text-hull">
          “{transcript}”
        </p>
      )}
    </div>
  );
}

// Formatter for Human-Readable User Answer (Removes raw JSON code displays)
function renderFormattedUserAnswer(userAns: any, q: Question) {
  if (userAns === undefined || userAns === null || String(userAns).trim() === '') {
    return <span className="text-ink-3">Tidak dijawab</span>;
  }

  // 1. Sentence Reorder: userAns is string[] of arranged words
  if (q.question_type === 'sentence_reorder' || (Array.isArray(userAns) && typeof userAns[0] === 'string')) {
    if (Array.isArray(userAns)) {
      return (
        <p className="font-medium leading-relaxed text-hull">“{userAns.join(' ')}”</p>
      );
    }
    return <p className="font-medium text-hull">“{String(userAns)}”</p>;
  }

  // 2. Paragraph Title Match: userAns is Record<paragraph_num, title>
  if (q.question_type === 'paragraph_title_match' && typeof userAns === 'object' && !Array.isArray(userAns)) {
    const entries = Object.entries(userAns);
    if (entries.length === 0) return <span className="text-ink-3">Tidak dijawab</span>;
    return (
      <div className="space-y-1">
        {entries.map(([k, v]) => (
          <div key={k} className="flex items-center gap-1.5">
            <span className="text-ink-2">Paragraf {k}:</span>
            <span className="text-hull font-medium">{String(v)}</span>
          </div>
        ))}
      </div>
    );
  }

  // 3. Drag Drop Label: userAns is Record<zone_id, label>
  if (q.question_type === 'drag_drop_label' && typeof userAns === 'object' && !Array.isArray(userAns)) {
    const entries = Object.entries(userAns);
    const dropZones = q.question_data?.drop_zones || [];
    if (entries.length === 0) return <span className="text-ink-3">Tidak dijawab</span>;
    return (
      <div className="space-y-1">
        {entries.map(([k, v], idx) => {
          const zone = dropZones.find((dz: any) => dz.id === k);
          const zoneName = zone?.label || `Posisi ${idx + 1}`;
          return (
            <div key={k} className="flex items-center gap-1.5">
              <span className="text-ink-2">{zoneName}:</span>
              <span className="text-hull font-medium">{String(v)}</span>
            </div>
          );
        })}
      </div>
    );
  }

  // 4. Gap Fill: userAns is Record or Array
  if (q.question_type === 'gap_fill' && typeof userAns === 'object') {
    const values = Array.isArray(userAns) ? userAns : Object.values(userAns);
    return (
      <div className="flex flex-wrap gap-2">
        {values.map((val, idx) => (
          <span key={idx} className="rounded-full bg-sky-100 px-3.5 py-1 font-medium text-hull">
            {idx + 1}. {String(val)}
          </span>
        ))}
      </div>
    );
  }

  // 5. Default clean string
  return <span className="font-medium text-hull">{String(userAns)}</span>;
}

const plain = (value: unknown) => String(value ?? '').trim().toLowerCase();

/**
 * Apakah pilihan ini kunci jawabannya. Pencocokan sebagian ("wear" di dalam
 * "wearing") hanya dipakai kalau tidak ada pilihan yang persis sama.
 */
function isKeyOption(q: Question, option: string) {
  const key = plain(q.correct_answer);
  if (!key) return false;
  const exact = (q.options || []).some((item) => plain(item) === key);
  return exact ? plain(option) === key : plain(option).includes(key);
}

// Formatter for Human-Readable Correct Answer
function renderFormattedCorrectAnswer(q: Question) {
  // 1. Sentence Reorder
  if (q.question_type === 'sentence_reorder') {
    const sent = q.correct_answer || q.question_data?.correct_sentence || '';
    return (
      <p className="font-semibold text-pass leading-relaxed">
        “{sent}”
      </p>
    );
  }

  // 2. Paragraph Title Match
  if (q.question_type === 'paragraph_title_match') {
    const correctMatches = q.question_data?.correct_matches || {};
    const entries = Object.entries(correctMatches);
    if (entries.length > 0) {
      return (
        <div className="space-y-1">
          {entries.map(([k, v]) => (
            <div key={k} className="flex items-center gap-1.5">
              <span className="font-bold text-pass">Paragraf {k}:</span>
              <span className="text-pass font-semibold">{String(v)}</span>
            </div>
          ))}
        </div>
      );
    }
  }

  // 3. Drag Drop Label
  if (q.question_type === 'drag_drop_label') {
    const dropZones = q.question_data?.drop_zones || [];
    if (dropZones.length > 0) {
      return (
        <div className="space-y-1">
          {dropZones.map((dz: any, idx: number) => (
            <div key={dz.id || idx} className="flex items-center gap-1.5">
              <span className="font-bold text-pass">{dz.label || `Posisi ${idx + 1}`}:</span>
              <span className="text-pass font-semibold">{dz.correct_label}</span>
            </div>
          ))}
        </div>
      );
    }
  }

  // 4. Gap Fill
  if (q.question_type === 'gap_fill') {
    const correctParts = String(q.correct_answer || '').split(',').map((s) => s.trim());
    return (
      <div className="flex flex-wrap gap-2">
        {correctParts.map((val, idx) => (
          <span key={idx} className="rounded-full bg-white px-3.5 py-1 font-semibold text-pass">
            {idx + 1}. {val}
          </span>
        ))}
      </div>
    );
  }

  // Default string
  return (
    <span className="font-semibold text-pass">
      {q.correct_answer || q.question_data?.correct_sentence || 'Kunci jawaban'}
    </span>
  );
}

export default function TestReviewPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const attemptId = params.attemptId as string;

  const [loading, setLoading] = useState(true);
  const [testName, setTestName] = useState('Marlins Test');
  const [testNumber, setTestNumber] = useState(1);
  const [score, setScore] = useState(0);
  const [passingGrade, setPassingGrade] = useState(70);
  const [isPassed, setIsPassed] = useState(false);
  const [level, setLevel] = useState('B1');
  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [flagged] = useState<number[]>([]);
  const [completedAt, setCompletedAt] = useState<string>(new Date().toISOString());

  // Expand / Collapse explanation state
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<Set<string>>(new Set());
  const [allExpanded, setAllExpanded] = useState(false);

  // Filter states
  const [statusFilter, setStatusFilter] = useState<'all' | 'correct' | 'incorrect' | 'unanswered' | 'flagged'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [loadError, setLoadError] = useState<string | null>(null);
  const [hasAnswers, setHasAnswers] = useState(true);

  // Pembahasan dinilai ulang di server dari jawaban yang tersimpan bersama hasil ujian.
  useEffect(() => {
    if (!attemptId || !user) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/test/review?attempt=${encodeURIComponent(attemptId)}`, {
          headers: await authHeaders(),
          cache: 'no-store',
        });
        const payload = await response.json().catch(() => ({}));
        if (cancelled) return;
        if (!response.ok || !payload.success) {
          setLoadError(payload.error || 'Pembahasan tidak dapat dimuat.');
          return;
        }
        const result = payload.result || {};
        const list: ReviewQuestion[] = payload.questions || [];
        setQuestions(list);
        setAnswers(Object.fromEntries(list.map((q) => [q.id, q.user_answer])));
        setHasAnswers(Boolean(payload.has_answers));
        setTestName(result.test_name || 'Marlins Test');
        setTestNumber(Number(result.test_number || result.marlint_test_number || 1));
        setScore(result.score ?? result.overall_score ?? 0);
        setPassingGrade(result.passing_grade || 70);
        setIsPassed(Boolean(result.is_passed));
        setLevel(result.level || result.level_code || 'A2');
        setCompletedAt(result.end_time || result.created_at || new Date().toISOString());
      } catch {
        if (!cancelled) setLoadError('Tidak dapat terhubung ke server.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [attemptId, user]);

  // Helper to evaluate a question
  const evaluateQuestion = (q: Question, userAns: any): { isCorrect: boolean; isAnswered: boolean } => {
    const isAnswered = userAns !== undefined && userAns !== null && String(userAns).trim() !== '';
    if (!isAnswered) return { isCorrect: false, isAnswered: false };

    let isCorrect = false;
    if (q.question_type === 'paragraph_title_match') {
      if (typeof userAns === 'object') {
        const correctMatches = q.question_data?.correct_matches || {};
        const keys = Object.keys(correctMatches);
        const matchesCount = keys.filter((k) => userAns[k] === correctMatches[k]).length;
        if (keys.length > 0 && matchesCount === keys.length) isCorrect = true;
      }
    } else if (q.question_type === 'sentence_reorder') {
      const correctSent = String(q.correct_answer || q.question_data?.correct_sentence || '').trim().toLowerCase();
      let userSent = '';
      if (Array.isArray(userAns)) {
        userSent = userAns.join(' ').trim().toLowerCase();
      } else {
        userSent = String(userAns || '').trim().toLowerCase();
      }
      const cleanCorrect = correctSent.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '').replace(/\s+/g, ' ');
      const cleanUser = userSent.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '').replace(/\s+/g, ' ');
      if (cleanCorrect === cleanUser && cleanCorrect !== '') {
        isCorrect = true;
      }
    } else if (q.question_type === 'gap_fill') {
      if (typeof userAns === 'object') {
        const correctAnsStr = q.correct_answer || '';
        const correctParts = correctAnsStr.split(',').map((s) => s.trim().toLowerCase());
        const userParts = Object.values(userAns).map((s: any) => String(s).trim().toLowerCase());
        if (correctParts.length === userParts.length && correctParts.every((cp, i) => cp === userParts[i])) {
          isCorrect = true;
        }
      } else if (String(userAns).trim().toLowerCase() === String(q.correct_answer).trim().toLowerCase()) {
        isCorrect = true;
      }
    } else if (q.question_type === 'drag_drop_label') {
      if (typeof userAns === 'object') {
        const dropZones = q.question_data?.drop_zones || [];
        const allMatched = dropZones.every(
          (dz: any) => String(userAns[dz.id] || '').trim().toLowerCase() === String(dz.correct_label || '').trim().toLowerCase()
        );
        if (dropZones.length > 0 && allMatched) isCorrect = true;
      }
    } else if (q.question_type === 'image_choice') {
      const optLabels = q.question_data?.option_labels || [];
      const userStr = String(userAns).trim().toLowerCase();
      const correctStr = String(q.correct_answer).trim().toLowerCase();

      if (userStr === correctStr) {
        isCorrect = true;
      } else if (!isNaN(Number(userAns)) && optLabels[Number(userAns)]) {
        if (optLabels[Number(userAns)].toLowerCase() === correctStr) isCorrect = true;
      } else if (q.options) {
        const matchingOptIdx = q.options.findIndex((opt) => opt.trim() === String(userAns).trim());
        if (matchingOptIdx !== -1 && optLabels[matchingOptIdx]?.toLowerCase() === correctStr) {
          isCorrect = true;
        }
      }
    } else if (String(userAns).trim().toLowerCase() === String(q.correct_answer).trim().toLowerCase()) {
      isCorrect = true;
    }

    return { isCorrect, isAnswered: true };
  };

  // Compute stats across all questions
  const evaluatedQuestions = useMemo(() => {
    return questions.map((q, idx) => {
      const userAns = answers[q.id];
      const { isAnswered } = evaluateQuestion(q, userAns);
      // Status benar/salah berasal dari penilai server.
      const isCorrect = Boolean(q.is_correct);
      const isFlagged = flagged.includes(idx);
      const explanation: DetailedExplanation = q.rich_explanation || { summary: '', whyCorrect: '', distractors: [] };

      return {
        question: q,
        index: idx,
        number: idx + 1,
        userAnswer: userAns,
        isCorrect,
        isAnswered,
        isFlagged,
        explanation,
      };
    });
  }, [questions, answers, flagged]);

  const correctCount = evaluatedQuestions.filter((item) => item.isCorrect).length;
  const incorrectCount = evaluatedQuestions.filter((item) => item.isAnswered && !item.isCorrect).length;
  const unansweredCount = evaluatedQuestions.filter((item) => !item.isAnswered).length;
  const flaggedCount = evaluatedQuestions.filter((item) => item.isFlagged).length;

  // Filter questions according to user selection
  const filteredQuestions = useMemo(() => {
    return evaluatedQuestions.filter((item) => {
      // Status filter
      if (statusFilter === 'correct' && !item.isCorrect) return false;
      if (statusFilter === 'incorrect' && (!item.isAnswered || item.isCorrect)) return false;
      if (statusFilter === 'unanswered' && item.isAnswered) return false;
      if (statusFilter === 'flagged' && !item.isFlagged) return false;

      // Category filter
      if (categoryFilter !== 'all' && item.question.category !== categoryFilter) return false;

      // Search filter
      if (searchQuery.trim()) {
        const qText = item.question.question_text.toLowerCase();
        const query = searchQuery.toLowerCase();
        if (!qText.includes(query)) return false;
      }

      return true;
    });
  }, [evaluatedQuestions, statusFilter, categoryFilter, searchQuery]);

  const toggleQuestionExplanation = (qId: string) => {
    setExpandedQuestionIds((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) {
        next.delete(qId);
      } else {
        next.add(qId);
      }
      return next;
    });
  };

  const handleToggleAllExplanations = () => {
    if (allExpanded) {
      setExpandedQuestionIds(new Set());
      setAllExpanded(false);
    } else {
      const allIds = new Set(questions.map((q) => q.id));
      setExpandedQuestionIds(allIds);
      setAllExpanded(true);
    }
  };

  const scrollToQuestion = (qNum: number) => {
    const el = document.getElementById(`review-question-${qNum}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[84rem] space-y-5" role="status" aria-label="Memuat pembahasan">
        <Skeleton className="h-16 max-w-md" />
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-[44rem]">
        <EmptyState
          title="Pembahasan belum tersedia"
          description={loadError}
          actionLabel="Kembali ke riwayat"
          actionHref="/student/history"
        />
      </div>
    );
  }

  const statusTabs: Array<{ key: typeof statusFilter; label: string }> = [
    { key: 'all', label: 'Semua' },
    { key: 'incorrect', label: `Salah (${incorrectCount})` },
    { key: 'correct', label: `Benar (${correctCount})` },
    ...(unansweredCount > 0 ? [{ key: 'unanswered' as const, label: `Kosong (${unansweredCount})` }] : []),
    ...(flaggedCount > 0 ? [{ key: 'flagged' as const, label: `Ragu (${flaggedCount})` }] : []),
  ];

  return (
    <div className="printable mx-auto min-w-0 max-w-[84rem]">
      <PageHeader
        title={`Pembahasan Test ${testNumber}`}
        description={`Skor ${score}, ${isPassed ? 'lulus' : 'belum lulus'}, level ${level}. Benar ${correctCount} dan salah ${incorrectCount} dari ${questions.length} soal.`}
        backHref={`/student/test/result/${attemptId}`}
        backLabel="Hasil ujian"
        actions={
          <div className="no-print flex flex-wrap gap-2.5">
            <button type="button" onClick={() => window.print()} className="btn btn-ghost">
              <Printer className="h-[18px] w-[18px]" />
              Cetak
            </button>
            <Link href={`/student/test/${testNumber}`} className="btn">
              Ulangi ujian
              <Arrow />
            </Link>
          </div>
        }
      />

      {!hasAnswers && (
        <p className="mt-6 rounded-2xl bg-warn-wash px-5 py-4 text-warn">
          Jawaban Anda untuk ujian ini tidak tersimpan, jadi yang tampil hanya kunci dan penjelasannya.
        </p>
      )}

      <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0">
          <div className="no-print flex flex-col gap-3">
            <FilterPills label="Saring jawaban" items={statusTabs} value={statusFilter} onChange={setStatusFilter} />
            <div className="flex flex-wrap items-center gap-3">
              <label className="sr-only" htmlFor="saring-bagian">
                Bagian tes
              </label>
              <div className="relative">
                <select
                  id="saring-bagian"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-12 cursor-pointer appearance-none rounded-full border border-line bg-white pl-5 pr-11 text-[0.98rem] font-medium text-hull focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
                >
                  <option value="all">Semua bagian</option>
                  {EXAM_FORMAT.sections.map((section) => (
                    <option key={section.key} value={section.key}>
                      {section.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
              </div>
              <SearchField
                id="cari-soal"
                label="Cari kata di soal"
                placeholder="Cari kata"
                value={searchQuery}
                onChange={setSearchQuery}
                className="w-full sm:w-64"
              />
              <button type="button" onClick={handleToggleAllExplanations} className="link py-2 text-sm sm:ml-auto">
                {allExpanded ? 'Tutup semua penjelasan' : 'Buka semua penjelasan'}
              </button>
            </div>
          </div>

          <div className="mt-6" aria-live="polite">
            {filteredQuestions.length === 0 ? (
              <EmptyState
                title="Tidak ada soal di sini"
                description="Tidak ada soal yang cocok dengan saringan ini."
                actionLabel="Tampilkan semua soal"
                onAction={() => {
                  setStatusFilter('all');
                  setCategoryFilter('all');
                  setSearchQuery('');
                }}
              />
            ) : (
              <ol className="space-y-4">
                {filteredQuestions.map((item) => (
                  <ReviewItem
                    key={item.question.id}
                    item={item}
                    expanded={expandedQuestionIds.has(item.question.id) || allExpanded}
                    onToggle={() => toggleQuestionExplanation(item.question.id)}
                  />
                ))}
              </ol>
            )}
          </div>
        </div>

        <aside className="no-print rounded-window border border-line bg-white p-5 max-lg:hidden lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold tracking-[-0.018em]">Lompat ke soal</h2>
          <div className="mt-4 grid grid-cols-6 gap-1.5">
            {evaluatedQuestions.map((item) => (
              <button
                key={item.number}
                type="button"
                onClick={() => scrollToQuestion(item.number)}
                aria-label={`Soal ${item.number}, ${item.isCorrect ? 'benar' : item.isAnswered ? 'salah' : 'kosong'}`}
                className={`font-data grid h-10 place-items-center rounded-lg text-sm font-semibold transition-[filter] hover:brightness-95 ${
                  item.isCorrect ? 'bg-pass-wash text-pass' : item.isAnswered ? 'bg-fail text-white' : 'bg-sky-100 text-ink-2'
                }`}
              >
                {item.number}
              </button>
            ))}
          </div>
          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
            <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-pass" />Benar</li>
            <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-fail" />Salah</li>
            <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-sky-300" />Kosong</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

interface ReviewEntry {
  question: ReviewQuestion;
  number: number;
  userAnswer: any;
  isCorrect: boolean;
  isAnswered: boolean;
  explanation: DetailedExplanation;
}

/** Satu soal: jawaban Anda, kuncinya, dan alasannya. */
function ReviewItem({ item, expanded, onToggle }: { item: ReviewEntry; expanded: boolean; onToggle: () => void }) {
  const q = item.question;
  const expl = item.explanation;
  const optLabels = q.question_data?.option_labels || [];
  const given = String(item.userAnswer || '').trim();
  const hasOptions = Boolean(q.options && q.options.length > 0) && q.question_type !== 'paragraph_title_match';
  const showSummary = !hasOptions || q.question_type === 'sentence_reorder' || q.question_type === 'gap_fill';
  const pictures = (q.options || []).some((opt) => isImageUrl(opt));

  return (
    <li id={`review-question-${item.number}`} className="scroll-mt-28 rounded-window border border-line bg-white p-5 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-baseline gap-3">
          <span className="font-data wide text-[1.75rem] leading-none">{item.number}</span>
          <span className="text-ink-2">{getCategoryInfo(q.category).name}</span>
        </p>
        <span
          className={`tag ${
            item.isCorrect ? 'bg-pass-wash text-pass' : item.isAnswered ? 'bg-fail-wash text-fail' : 'bg-sky-100 text-ink-2'
          }`}
        >
          {item.isCorrect ? 'Benar' : item.isAnswered ? 'Salah' : 'Tidak dijawab'}
        </span>
      </div>

      <div className="mt-5 space-y-5">
        {(q.category === 'listening_comprehension' || q.audio_url || q.question_data?.audio_transcript) && (
          <ReviewAudioPlayer audioUrl={q.audio_url} transcript={q.question_data?.audio_transcript || q.question_text} />
        )}

        {q.image_url && (
          <img src={q.image_url} alt="Gambar soal" loading="lazy" className="mx-auto max-h-56 w-auto max-w-full rounded-2xl object-contain" />
        )}

        <h3 lang="en" className="text-xl font-medium leading-snug tracking-[-0.018em] text-hull">
          {q.question_text}
        </h3>

        {hasOptions && (
          <ul className={`grid gap-2.5 ${pictures ? 'grid-cols-2 sm:grid-cols-4' : 'sm:grid-cols-2'}`}>
            {(q.options || []).map((opt, optIdx) => {
              const optLabel = optLabels[optIdx];
              const chosen =
                given === opt.trim() || (optLabel && given.toLowerCase() === optLabel.toLowerCase()) || given === String(optIdx);
              const key =
                String(q.correct_answer || '').trim() === opt.trim() ||
                (optLabel && String(q.correct_answer || '').trim().toLowerCase() === optLabel.toLowerCase()) ||
                isKeyOption(q, opt);
              const wrong = chosen && !key;
              return (
                <li
                  key={optIdx}
                  className={`rounded-2xl border-[1.5px] px-4 py-3 ${
                    key ? 'border-pass bg-pass-wash' : wrong ? 'border-fail bg-fail-wash' : 'border-line'
                  }`}
                >
                  {isImageUrl(opt) && (
                    <img src={opt} alt={optLabel || `Pilihan ${String.fromCharCode(65 + optIdx)}`} loading="lazy" className="mb-2 h-28 w-full rounded-xl object-cover" />
                  )}
                  <span className="flex items-baseline justify-between gap-3">
                    <span lang="en" className={key || wrong ? 'font-semibold' : ''}>
                      <span className="font-data mr-2.5 text-ink-3">{String.fromCharCode(65 + optIdx)}</span>
                      {isImageUrl(opt) ? optLabel : opt}
                    </span>
                    {(key || wrong) && (
                      <span className={`shrink-0 text-sm font-semibold ${key ? 'text-pass' : 'text-fail'}`}>
                        {key ? (chosen ? 'Jawaban Anda' : 'Kunci') : 'Jawaban Anda'}
                      </span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        {showSummary && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className={`rounded-2xl p-4 ${item.isCorrect ? 'bg-pass-wash' : 'bg-fog'}`}>
              <p className="mb-2 text-sm text-ink-2">Jawaban Anda</p>
              {renderFormattedUserAnswer(item.userAnswer, q)}
            </div>
            <div className="rounded-2xl bg-pass-wash p-4">
              <p className="mb-2 text-sm text-pass">Kunci</p>
              {renderFormattedCorrectAnswer(q)}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-line pt-2">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="flex min-h-[48px] w-full items-center justify-between gap-4 text-left font-semibold"
        >
          Penjelasan
          <ChevronDown className={`h-5 w-5 text-ink-3 transition-transform duration-300 ease-hoist ${expanded ? 'rotate-180' : ''}`} />
        </button>
        {expanded && (
          <div className="settle-in space-y-4 pb-1 pt-2 leading-relaxed">
            <p className="max-w-[44rem]">{expl.whyCorrect}</p>
            {expl.ruleOrFormula && (
              <p className="max-w-[44rem] rounded-2xl bg-sky-100 px-5 py-4">
                <strong className="font-semibold">Kaidah.</strong> {expl.ruleOrFormula}
              </p>
            )}
            {expl.distractors && expl.distractors.length > 0 && (
              <dl className="max-w-[44rem] border-t border-line">
                {expl.distractors.map((d, i) => (
                  <div key={i} className="grid gap-x-6 gap-y-0.5 border-b border-line py-3 sm:grid-cols-[10rem_1fr]">
                    <dt lang="en" className="font-medium">
                      {d.option}
                    </dt>
                    <dd className="text-ink-2">{d.reason}</dd>
                  </div>
                ))}
              </dl>
            )}
            {expl.maritimeContext && <p className="max-w-[44rem] text-ink-2">Di kapal: {expl.maritimeContext}</p>}
          </div>
        )}
      </div>
    </li>
  );
}
