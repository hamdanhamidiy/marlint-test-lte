'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FileCheck2,
  ChevronLeft,
  ChevronRight,
  Send,
  Flag,
  AlertCircle,
  Clock,
  LogOut,
  AlertTriangle,
  Loader2,
  Grid,
  X,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { Question } from '@/lib/supabase/types';
import { getCategoryInfo, formatStopwatch } from '@/lib/utils';
import Logo from '@/components/brand/Logo';
import MultipleChoiceQuestion from '@/components/test-engine/MultipleChoiceQuestion';
import GapFillQuestion from '@/components/test-engine/GapFillQuestion';
import SentenceReorderQuestion from '@/components/test-engine/SentenceReorderQuestion';
import DragDropLabelQuestion from '@/components/test-engine/DragDropLabelQuestion';
import ImageChoiceQuestion from '@/components/test-engine/ImageChoiceQuestion';
import ParagraphTitleMatchQuestion from '@/components/test-engine/ParagraphTitleMatchQuestion';
import AudioListeningQuestion from '@/components/test-engine/AudioListeningQuestion';
import { authHeaders } from '@/lib/supabase/client';
import { examTokenKey } from '@/lib/exam/client';

interface AttemptData {
  attempt_id: string;
  test_number: number;
  test_name: string;
  started_at: string;
  expires_at: string;
  duration_minutes: number;
  total_questions: number;
  passing_grade: number;
  status: string;
  questions: Question[];
}

export default function TestTakingPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const attemptId = params.attemptId as string;

  const [attempt, setAttempt] = useState<AttemptData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const answersRef = useRef<Record<string, any>>({});
  answersRef.current = answers;

  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [navigatorModalOpen, setNavigatorModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Helper to get or persist initial attempt start timestamp
  const getOrSetStartTime = useCallback((attemptId: string, serverStartedAt?: string | null): number => {
    if (typeof window === 'undefined') return Date.now();
    const storageKey = `marlins_attempt_start_${attemptId}`;
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = Number(stored);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    if (serverStartedAt) {
      const serverTime = new Date(serverStartedAt).getTime();
      if (!isNaN(serverTime) && serverTime > 0) {
        localStorage.setItem(storageKey, String(serverTime));
        return serverTime;
      }
    }
    const now = Date.now();
    localStorage.setItem(storageKey, String(now));
    return now;
  }, []);

  // Elapsed stopwatch timer state
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!attemptId) return;

    const calculateElapsed = () => {
      const startTimestamp = getOrSetStartTime(attemptId, attempt?.started_at);
      const now = Date.now();
      const elapsed = Math.max(0, Math.floor((now - startTimestamp) / 1000));
      setElapsedSeconds(elapsed);
      try {
        localStorage.setItem(`marlins_attempt_elapsed_${attemptId}`, String(elapsed));
      } catch (err) {}
    };

    calculateElapsed();
    const timer = setInterval(calculateElapsed, 1000);
    return () => clearInterval(timer);
  }, [attemptId, attempt?.started_at, getOrSetStartTime]);

  // Intercept browser back button & phone back gestures to trigger exit confirmation modal
  useEffect(() => {
    if (typeof window === 'undefined') return;

    window.history.pushState({ marlinsExamActive: true }, '', window.location.href);

    const handlePopState = () => {
      window.history.pushState({ marlinsExamActive: true }, '', window.location.href);
      setExitModalOpen(true);
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'Sesi ujian sedang berlangsung. Keluar akan membatalkan sesi ujian.';
      return e.returnValue;
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // Muat sesi ujian dari server dengan token yang dibuat saat ujian dimulai.
  useEffect(() => {
    if (!attemptId || !user) return;
    let cancelled = false;

    async function loadAttempt() {
      setLoading(true);
      try {
        const savedAnswers = localStorage.getItem(`marlins_attempt_answers_${attemptId}`);
        if (savedAnswers) {
          const parsed = JSON.parse(savedAnswers);
          if (parsed && typeof parsed === 'object') setAnswers(parsed);
        }
      } catch {
        /* jawaban tersimpan rusak: mulai kosong */
      }

      const token = localStorage.getItem(examTokenKey(attemptId));
      if (!token) {
        setErrorMsg('Sesi ujian ini tidak ditemukan di perangkat ini. Mulai ujian dari halaman paket.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/test/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
          body: JSON.stringify({ token }),
        });
        const payload = await response.json().catch(() => ({}));
        if (cancelled) return;
        if (response.status === 409 && payload.result_id) {
          router.replace(`/student/test/result/${payload.result_id}`);
          return;
        }
        if (!response.ok || !payload.attempt) {
          setErrorMsg(payload.error || 'Sesi ujian tidak dapat dimuat.');
          return;
        }
        setAttempt(payload.attempt as AttemptData);
      } catch {
        if (!cancelled) setErrorMsg('Tidak dapat terhubung ke server. Periksa koneksi lalu muat ulang halaman.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAttempt();
    return () => {
      cancelled = true;
    };
  }, [attemptId, user, router]);

  const handleAnswer = (questionId: string, answerValue: any) => {
    setAnswers((prev) => {
      const updated = {
        ...prev,
        [questionId]: answerValue,
      };
      try {
        localStorage.setItem(`marlins_attempt_answers_${attemptId}`, JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });
  };

  const handleToggleFlag = (index: number) => {
    setFlaggedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  // Keyboard Shortcuts (A/B/C/D, 1/2/3/4, Arrows, Flag)
  useEffect(() => {
    if (!attempt || !attempt.questions || attempt.questions.length === 0) return;
    const currentQ = attempt.questions[currentIndex];
    if (!currentQ) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT')) {
        return;
      }

      const key = e.key.toUpperCase();

      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        setCurrentIndex((prev) => prev - 1);
        return;
      }
      if (e.key === 'ArrowRight' && currentIndex < attempt.questions.length - 1) {
        e.preventDefault();
        setCurrentIndex((prev) => prev + 1);
        return;
      }

      if (key === 'F') {
        e.preventDefault();
        handleToggleFlag(currentIndex);
        return;
      }

      if (currentQ.question_type === 'multiple_choice' || !currentQ.question_type) {
        const options = currentQ.options || [];
        let optIndex = -1;

        if (key === 'A' || key === '1') optIndex = 0;
        else if (key === 'B' || key === '2') optIndex = 1;
        else if (key === 'C' || key === '3') optIndex = 2;
        else if (key === 'D' || key === '4') optIndex = 3;

        if (optIndex >= 0 && optIndex < options.length) {
          e.preventDefault();
          handleAnswer(currentQ.id, options[optIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [attempt, currentIndex]);

  // Handler: When user confirms to exit without completing, clear all stored session answers & progress
  const handleExitAndResetSession = () => {
    try {
      localStorage.removeItem(`marlins_attempt_answers_${attemptId}`);
      localStorage.removeItem(`marlins_attempt_questions_${attemptId}`);
      localStorage.removeItem(`marlins_attempt_start_${attemptId}`);
      localStorage.removeItem(`marlins_attempt_elapsed_${attemptId}`);
      localStorage.removeItem(examTokenKey(attemptId));
    } catch (err) {}

    setAnswers({});
    setExitModalOpen(false);
    router.replace('/student/tests');
  };

  const handleFinalSubmit = async () => {
    if (!attempt || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/test/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({ token: localStorage.getItem(examTokenKey(attemptId)), answers: answersRef.current }),
      });
      const payload = await response.json().catch(() => ({}));

      if (response.ok && payload.success) {
        ['answers', 'start', 'elapsed'].forEach((key) => localStorage.removeItem(`marlins_attempt_${key}_${attemptId}`));
        localStorage.removeItem(examTokenKey(attemptId));
        router.replace(`/student/test/result/${payload.result_id}`);
        return;
      }
      if (response.status === 409 && payload.result_id) {
        router.replace(`/student/test/result/${payload.result_id}`);
        return;
      }
      // Jawaban tetap tersimpan di perangkat; peserta bisa mencoba mengirim lagi.
      setErrorMsg(payload.error || 'Jawaban belum terkirim. Periksa koneksi lalu coba kirim lagi.');
      setSubmitModalOpen(true);
    } catch {
      setErrorMsg('Jawaban belum terkirim karena koneksi terputus. Jawaban Anda aman di perangkat ini; coba kirim lagi.');
      setSubmitModalOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-fog flex items-center justify-center p-4">
        <div className="p-8 text-center bg-white border border-slate-200 rounded-lg max-w-sm w-full space-y-3">
          <div className="w-10 h-10 rounded-lg bg-sky-100 text-signal flex items-center justify-center mx-auto animate-pulse">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
          <h2 className="text-lg font-bold">Menyiapkan soal…</h2>
        </div>
      </div>
    );
  }

  if (!attempt || !attempt.questions || attempt.questions.length === 0) {
    return (
      <div className="min-h-screen bg-fog flex items-center justify-center p-4">
        <div className="p-8 text-center bg-white border border-slate-200 rounded-lg max-w-md w-full space-y-4">
          <div className="w-12 h-12 rounded-lg bg-fail-wash text-fail flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Sesi ujian tidak ditemukan</h2>
          <p className="text-xs text-slate-500">{errorMsg || 'Data sesi telah berakhir atau sudah diselesaikan.'}</p>
          <Link
            href="/student/tests"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-signal text-white font-bold text-xs"
          >
            <span>Lihat paket ujian</span>
          </Link>
        </div>
      </div>
    );
  }

  const questions = attempt.questions;
  const currentQuestion = questions[currentIndex] || questions[0];
  const questionIds = questions.map((q) => q.id);
  const totalQuestionsCount = questions.length;
  const answeredCount = questionIds.filter((id) => {
    const ans = answers[id];
    return ans !== undefined && ans !== null && ans !== '' && (typeof ans !== 'object' || Object.keys(ans).length > 0);
  }).length;
  const unansweredCount = totalQuestionsCount - answeredCount;
  const flaggedCount = flaggedQuestions.size;
  const categoryInfo = getCategoryInfo(currentQuestion.category);
  const progressPercentage = Math.round(((currentIndex + 1) / totalQuestionsCount) * 100);

  const getInstructionText = (q: Question) => {
    if (q.question_type === 'paragraph_title_match') return 'Choose the correct title for each paragraph from the dropdown menu.';
    if (q.question_type === 'gap_fill') return 'Choose the correct word or phrase from the dropdown menu to complete each blank.';
    if (q.question_type === 'sentence_reorder') return 'Click on the words below to arrange them into a grammatically correct sentence.';
    if (q.question_type === 'audio_listening' || q.category === 'listening_comprehension') return 'Listen to the audio prompt carefully, then select the single correct answer.';
    if (q.category === 'time_and_numbers') return 'Look at the question and select the correct time, quantity, or number.';
    return 'Read the question carefully and select the single correct answer from the options below.';
  };

  const handleJumpToFirstUnanswered = () => {
    const firstEmptyIdx = questions.findIndex((q) => {
      const ans = answers[q.id];
      return ans === undefined || ans === null || ans === '' || (typeof ans === 'object' && Object.keys(ans).length === 0);
    });
    if (firstEmptyIdx !== -1) {
      setCurrentIndex(firstEmptyIdx);
      setNavigatorModalOpen(false);
    }
  };

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      className="fixed inset-0 h-[100dvh] w-screen bg-fog flex flex-col overflow-hidden select-none touch-manipulation exam-secure-mode font-sans text-hull"
    >
      {/* 1. TOP HEADER — Clean Formal CBT Standard */}
      <header className="shrink-0 w-full bg-white border-b border-slate-200 px-4 sm:px-8 py-3 z-30">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3 sm:gap-6">
          {/* Left: Logo & Test Title */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Logo size="sm" showSubtitle={false} href="/student/dashboard" hideTextOnMobile={true} />
            <div className="h-4 w-px bg-slate-200 hidden sm:block" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="sr-only sm:not-sr-only sm:block sm:truncate text-sm sm:text-base font-semibold text-hull" title={attempt.test_name}>
                  {attempt.test_name || 'Marlins Test'}
                </h1>
              </div>
            </div>
          </div>

          {/* Right: Stopwatch, Navigator Button & Exit */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 h-11 px-3 bg-fog border border-line text-hull font-data text-sm font-semibold tabular-nums">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{formatStopwatch(elapsedSeconds)}</span>
            </div>

            <button
              type="button"
              onClick={() => setNavigatorModalOpen(true)}
              aria-label="Buka daftar soal"
              className="inline-flex h-11 items-center gap-2 px-3 bg-sky-100 hover:bg-sky-200 text-hull text-sm font-semibold transition-colors cursor-pointer"
            >
              <Grid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Daftar soal</span>
              <span className="px-1.5 py-0.5 rounded bg-signal text-white text-2xs font-semibold tabular-nums">
                {answeredCount}/{totalQuestionsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setExitModalOpen(true)}
              aria-label="Keluar dari ujian"
              className="w-11 h-11 text-ink-2 hover:text-fail bg-white border border-line hover:border-fail flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Keluar dari ujian"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN QUESTION WORKSPACE */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-7 flex flex-col items-center">
        <div className="w-full max-w-3xl space-y-4 my-auto pb-4">
          {/* Active Question Card */}
          <div className="bg-white p-5 sm:p-9 border border-line space-y-6 relative">
            {/* Question Header */}
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-data text-lg font-bold">
                  Soal {currentIndex + 1}
                </span>

                <span
                  className={`text-sm text-ink-2`}
                >
                  {categoryInfo.name}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleToggleFlag(currentIndex)}
                aria-pressed={flaggedQuestions.has(currentIndex)}
                className={`inline-flex h-11 items-center gap-2 px-3 text-sm font-medium transition-colors cursor-pointer border ${
                  flaggedQuestions.has(currentIndex)
                    ? 'bg-buoy text-hull border-buoy font-semibold'
                    : 'bg-white hover:bg-slate-50 text-slate-600 hover:text-hull border-slate-200'
                }`}
              >
                <Flag className={`w-3.5 h-3.5 ${flaggedQuestions.has(currentIndex) ? 'fill-hull text-hull' : ''}`} />
                <span>{flaggedQuestions.has(currentIndex) ? 'Ditandai ragu' : 'Tandai ragu'}</span>
              </button>
            </div>

            {/* Instruction Strip */}
            <div className="border-l-4 border-signal bg-sky-50 px-4 py-3 text-sm flex items-center gap-2.5">
              <HelpCircle className="w-4 h-4 text-signal shrink-0" />
              <p className="leading-snug">{getInstructionText(currentQuestion)}</p>
            </div>

            {/* Audio Component for Listening Questions */}
            {(currentQuestion.question_type === 'audio_listening' ||
              currentQuestion.category === 'listening_comprehension') && (
              <AudioListeningQuestion
                audioUrl={currentQuestion.audio_url || undefined}
                pronunciationText={
                  currentQuestion.pronunciation_text ||
                  currentQuestion.question_text ||
                  undefined
                }
              />
            )}

            {/* Question Text */}
            {currentQuestion.question_type !== 'paragraph_title_match' && (
              <h2 className="text-xl sm:text-[1.4rem] font-semibold tracking-[-0.01em] leading-snug break-words">
                {currentQuestion.question_text}
              </h2>
            )}

            {/* Optional Image Illustration */}
            {currentQuestion.image_url && (
              <div className="flex justify-center p-3 rounded-lg bg-fog border border-slate-200">
                <img
                  src={currentQuestion.image_url}
                  alt="Ilustrasi Soal Marlins"
                  draggable={false}
                  className="max-h-48 sm:max-h-56 object-contain rounded-md pointer-events-none select-none"
                />
              </div>
            )}

            {/* Interactive Question Input Renderer */}
            <div className="pt-1">
              {currentQuestion.question_type === 'paragraph_title_match' ? (
                <ParagraphTitleMatchQuestion
                  question={currentQuestion}
                  selectedAnswers={answers[currentQuestion.id] || {}}
                  onAnswer={(ans) => handleAnswer(currentQuestion.id, ans)}
                />
              ) : currentQuestion.question_type === 'gap_fill' ? (
                <GapFillQuestion
                  question={currentQuestion}
                  selectedAnswers={answers[currentQuestion.id] || {}}
                  onAnswer={(ans) => handleAnswer(currentQuestion.id, ans)}
                />
              ) : currentQuestion.question_type === 'sentence_reorder' ? (
                <SentenceReorderQuestion
                  question={currentQuestion}
                  selectedOrder={answers[currentQuestion.id] || []}
                  onAnswer={(ans) => handleAnswer(currentQuestion.id, ans)}
                />
              ) : currentQuestion.question_type === 'drag_drop_label' ? (
                <DragDropLabelQuestion
                  question={currentQuestion}
                  selectedAnswers={answers[currentQuestion.id] || {}}
                  onAnswer={(ans) => handleAnswer(currentQuestion.id, ans)}
                />
              ) : currentQuestion.question_type === 'image_choice' ? (
                <ImageChoiceQuestion
                  question={currentQuestion}
                  selectedAnswer={answers[currentQuestion.id]}
                  onAnswer={(ans) => handleAnswer(currentQuestion.id, ans)}
                />
              ) : (
                <MultipleChoiceQuestion
                  question={currentQuestion}
                  selectedAnswer={answers[currentQuestion.id]}
                  onAnswer={(ans) => handleAnswer(currentQuestion.id, ans)}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      {/* 3. BOTTOM CONTROL BAR */}
      <footer className="shrink-0 w-full bg-white border-t border-slate-200 px-4 sm:px-8 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] z-30">
        <div className="max-w-3xl mx-auto space-y-3">
          {/* Progress Bar */}
          <div className="w-full bg-sky-100 h-2 overflow-hidden">
            <div
              className="h-full bg-signal transition-[width] duration-500 ease-hoist"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="inline-flex items-center justify-center gap-1.5 h-12 px-4 sm:px-5 bg-white hover:border-hull border border-line text-hull font-semibold text-sm disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="sr-only sm:not-sr-only">Sebelumnya</span>
            </button>

            <div className="text-center">
              <span className="whitespace-nowrap text-sm font-semibold text-hull tabular-nums block">
                Soal {currentIndex + 1} / {totalQuestionsCount}
              </span>
              <span className="text-2xs text-slate-500 hidden sm:block tabular-nums">
                {answeredCount} terjawab, {unansweredCount} belum
              </span>
            </div>

            <div>
              {currentIndex < totalQuestionsCount - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => prev + 1)}
                  className="inline-flex items-center justify-center gap-1.5 h-12 px-5 sm:px-7 bg-signal hover:bg-signal-dark text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 h-12 px-5 sm:px-7 bg-flagred hover:bg-fail text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Selesai</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* MODAL: 60 Question Grid Navigator */}
      {navigatorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-hull/55 backdrop-blur-sm">
          <div className="bg-white text-hull rounded-xl p-5 sm:p-6 max-w-xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-heading text-base font-bold text-hull">
                  Daftar {totalQuestionsCount} soal
                </h3>
                <p className="text-xs text-slate-500">
                  Pilih nomor soal untuk langsung menuju soal tersebut.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNavigatorModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-2.5 rounded-lg bg-pass-wash border border-pass/30 text-center">
                <span className="text-2xs font-medium text-pass block">Terjawab</span>
                <span className="text-base font-bold text-pass tabular-nums">{answeredCount}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-warn-wash border border-warn/30 text-center">
                <span className="text-2xs font-medium text-warn block">Ragu</span>
                <span className="text-base font-bold text-warn tabular-nums">{flaggedCount}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                <span className="text-2xs font-medium text-slate-600 block">Belum</span>
                <span className="text-base font-bold text-hull tabular-nums">{unansweredCount}</span>
              </div>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 pt-1">
              {questions.map((q, idx) => {
                const isAnswered =
                  answers[q.id] !== undefined &&
                  answers[q.id] !== null &&
                  answers[q.id] !== '';
                const isFlagged = flaggedQuestions.has(idx);
                const isCurrent = idx === currentIndex;

                return (
                  <button
                    key={q.id || idx}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setNavigatorModalOpen(false);
                    }}
                    className={`h-11 text-sm font-semibold tabular-nums transition-colors cursor-pointer relative flex items-center justify-center ${
                      isCurrent
                        ? 'ring-2 ring-signal ring-offset-1 bg-signal text-white z-10'
                        : isFlagged
                        ? 'bg-buoy text-hull'
                        : isAnswered
                        ? 'bg-hull text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-hull'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {isFlagged && !isCurrent && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-warn" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              {unansweredCount > 0 ? (
                <button
                  type="button"
                  onClick={handleJumpToFirstUnanswered}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-sky-100 hover:bg-sky-200 text-signal font-semibold text-xs border border-sky-200 transition-colors cursor-pointer"
                >
                  <span>Ke soal yang masih kosong</span>
                </button>
              ) : (
                <span className="text-xs font-semibold text-pass flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Semua {totalQuestionsCount} soal sudah terisi.</span>
                </span>
              )}

              <button
                type="button"
                onClick={() => setNavigatorModalOpen(false)}
                className="w-full sm:w-auto px-5 py-2 rounded-lg bg-hull hover:bg-signal text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Submit Confirmation */}
      {submitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-hull/55 backdrop-blur-sm">
          <div className="bg-white text-hull rounded-xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-center border border-slate-200">
            <div className="w-12 h-12 rounded-lg bg-sky-100 text-signal flex items-center justify-center mx-auto border border-sky-200">
              <FileCheck2 className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-heading text-base font-bold text-hull">
                Selesaikan ujian sekarang?
              </h3>
              <p className="text-sm text-ink-2">
                Anda telah menjawab <strong className="text-signal">{answeredCount}</strong> dari{' '}
                <strong className="text-hull">{totalQuestionsCount}</strong> soal.
                {unansweredCount > 0 && (
                  <span className="block text-warn font-medium mt-2.5 p-2.5 rounded-lg bg-warn-wash border border-warn/30 text-left">
                    Masih ada {unansweredCount} soal yang belum Anda isi.
                  </span>
                )}
              </p>
              {errorMsg && (
                <p role="alert" className="text-sm text-fail font-medium p-2.5 rounded-lg bg-fail-wash border border-fail/30 text-left">
                  {errorMsg}
                </p>
              )}
            </div>

            <div className="flex items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setSubmitModalOpen(false)}
                disabled={submitting}
                className="flex-1 min-h-[44px] py-2.5 px-3 bg-fog hover:bg-sky-100 text-hull font-semibold text-sm transition-colors cursor-pointer"
              >
                Periksa lagi
              </button>

              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={submitting}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] py-2.5 px-3 bg-signal hover:bg-signal-dark text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Menilai…</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim jawaban</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Exit Confirmation */}
      {exitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-hull/55 backdrop-blur-sm">
          <div className="bg-white text-hull rounded-xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-center border border-slate-200">
            <div className="w-12 h-12 rounded-lg bg-fail-wash text-fail flex items-center justify-center mx-auto border border-fail/30">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-heading text-base font-bold text-hull">
                Keluar dari ujian?
              </h3>
              <p className="text-sm text-ink-2">
                Jika Anda keluar sekarang, sesi ujian akan dibatalkan dan progres jawaban Anda{' '}
                <strong className="text-fail">tidak akan disimpan</strong>.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setExitModalOpen(false)}
                className="flex-1 min-h-[44px] py-2.5 px-3 bg-fog hover:bg-sky-100 text-hull font-semibold text-sm transition-colors cursor-pointer"
              >
                Lanjutkan ujian
              </button>
              <button
                type="button"
                onClick={handleExitAndResetSession}
                className="flex-1 min-h-[44px] py-2.5 px-3 bg-fail text-white font-semibold text-sm text-center transition-colors cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
