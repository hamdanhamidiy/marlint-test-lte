'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Clock, Flag, Grid, LogOut, Send } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { Question } from '@/lib/supabase/types';
import { getCategoryInfo, formatStopwatch } from '@/lib/utils';
import Logo from '@/components/brand/Logo';
import PortalLoading from '@/components/dashboard/PortalLoading';
import { EmptyState } from '@/components/student';
import Modal from '@/components/ui/Modal';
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
  const workspaceRef = useRef<HTMLElement>(null);

  // Soal baru selalu mulai dari atas.
  useEffect(() => {
    workspaceRef.current?.scrollTo({ top: 0 });
  }, [currentIndex]);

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
    return <PortalLoading label="Menyiapkan soal…" />;
  }

  if (!attempt || !attempt.questions || attempt.questions.length === 0) {
    return (
      <div className="grid min-h-[100svh] place-items-center bg-fog p-4">
        <div className="w-full max-w-[44rem]">
          <EmptyState
            title="Sesi ujian tidak ditemukan"
            description={errorMsg || 'Sesi ini sudah berakhir atau sudah dikirim.'}
            actionLabel="Lihat paket ujian"
            actionHref="/student/tests"
          />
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
  const isFilled = (q: Question) => {
    const ans = answers[q.id];
    return ans !== undefined && ans !== null && ans !== '' && (typeof ans !== 'object' || Object.keys(ans).length > 0);
  };

  const getInstructionText = (q: Question) => {
    if (q.question_type === 'paragraph_title_match') return 'Choose the correct title for each paragraph from the dropdown menu.';
    if (q.question_type === 'gap_fill') return 'Choose the correct word or phrase from the dropdown menu to complete each blank.';
    if (q.question_type === 'sentence_reorder') return 'Click on the words below to arrange them into a grammatically correct sentence.';
    if (q.question_type === 'drag_drop_label') return 'Choose a label, then choose the place where it belongs.';
    if (q.question_type === 'image_choice') return 'Select the picture that answers the question.';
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
      <header className="z-30 w-full shrink-0 border-b border-line bg-white px-4 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-[84rem] items-center justify-between gap-3 sm:gap-6">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Logo size="sm" showSubtitle={false} href="" hideTextOnMobile={true} />
            <h1 className="sr-only text-[0.98rem] font-medium text-ink-2 sm:not-sr-only sm:truncate" title={attempt.test_name}>
              {attempt.test_name || 'Marlins Test'}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <p className="font-data flex h-11 items-center gap-2 rounded-full bg-sky-100 px-4 text-[0.98rem] font-semibold" title="Waktu berjalan">
              <Clock className="h-4 w-4 text-ink-3" />
              {formatStopwatch(elapsedSeconds)}
            </p>
            <button
              type="button"
              onClick={() => setNavigatorModalOpen(true)}
              aria-label={`Buka daftar soal, ${answeredCount} dari ${totalQuestionsCount} terjawab`}
              className="btn btn-sm btn-hull !px-4"
            >
              <Grid className="h-4 w-4" />
              <span className="hidden sm:inline">Daftar soal</span>
              <span className="font-data">
                {answeredCount}/{totalQuestionsCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setExitModalOpen(true)}
              aria-label="Keluar dari ujian"
              title="Keluar dari ujian"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-ink-2 transition-colors hover:border-fail hover:text-fail"
            >
              <LogOut className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </header>

      <main ref={workspaceRef} className="flex flex-1 flex-col items-center overflow-y-auto px-4 py-5 sm:px-6 sm:py-8">
        <div className="my-auto w-full max-w-[52rem]">
          <div key={currentQuestion.id} className="settle-in space-y-7 rounded-window border border-line bg-white p-5 sm:p-10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-baseline gap-3">
                  <span className="font-data wide text-[2rem] leading-none">{currentIndex + 1}</span>
                  <span className="font-medium text-ink-2">{categoryInfo.name}</span>
                </p>
                <p lang="en" className="mt-3 max-w-[34rem] text-[0.98rem] leading-snug text-ink-2">
                  {getInstructionText(currentQuestion)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleToggleFlag(currentIndex)}
                aria-pressed={flaggedQuestions.has(currentIndex)}
                aria-label={flaggedQuestions.has(currentIndex) ? 'Hapus tanda ragu' : 'Tandai ragu'}
                className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                  flaggedQuestions.has(currentIndex)
                    ? 'border-buoy bg-buoy text-hull'
                    : 'border-line text-ink-2 hover:border-hull hover:text-hull'
                }`}
              >
                <Flag className={`h-4 w-4 ${flaggedQuestions.has(currentIndex) ? 'fill-hull' : ''}`} />
                <span className="hidden sm:inline">{flaggedQuestions.has(currentIndex) ? 'Ditandai ragu' : 'Tandai ragu'}</span>
              </button>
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
              <h2 lang="en" className="break-words text-[clamp(1.35rem,2.3vw,1.85rem)] font-medium leading-[1.28] tracking-[-0.022em]">
                {currentQuestion.question_text}
              </h2>
            )}

            {/* Optional Image Illustration */}
            {currentQuestion.image_url && (
              <div className="flex justify-center rounded-2xl bg-fog p-4">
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

      <footer className="z-30 w-full shrink-0 border-t border-line bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
        <div className="mx-auto max-w-[52rem]">
          {/* Satu garis untuk tiap soal: tinggi = sedang dibuka, biru = terisi, emas = ragu. */}
          <div aria-hidden="true" className="flex h-7 items-end gap-[2px] sm:gap-[4px]">
            {questions.map((q, i) => (
              <span
                key={q.id || i}
                className={`h-full flex-1 origin-bottom rounded-full transition-[transform,background-color] duration-300 ease-hoist ${
                  i === currentIndex ? 'scale-y-100' : 'scale-y-[0.45]'
                } ${flaggedQuestions.has(i) ? 'bg-buoy' : isFilled(q) ? 'bg-signal' : i === currentIndex ? 'bg-hull' : 'bg-sky-200'}`}
              />
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="btn btn-ghost !min-h-[3rem] !px-4 sm:!px-6"
            >
              <ChevronLeft className="h-5 w-5" />
              <span className="sr-only sm:not-sr-only">Sebelumnya</span>
            </button>

            <p className="font-data text-center text-[0.98rem] font-semibold" aria-live="polite">
              Soal {currentIndex + 1} dari {totalQuestionsCount}
              <span className="hidden text-sm font-normal text-ink-2 sm:block">{unansweredCount} belum dijawab</span>
            </p>

            {currentIndex < totalQuestionsCount - 1 ? (
              <button type="button" onClick={() => setCurrentIndex((prev) => prev + 1)} className="btn !min-h-[3rem]">
                Berikutnya
                <ChevronRight className="h-5 w-5" />
              </button>
            ) : (
              <button type="button" onClick={() => setSubmitModalOpen(true)} className="btn !min-h-[3rem]">
                Selesai
                <Send className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </footer>

      {navigatorModalOpen && (
        <Modal
          wide
          title={`Daftar ${totalQuestionsCount} soal`}
          description={`${answeredCount} terjawab, ${flaggedCount} ragu, ${unansweredCount} belum. Pilih nomor untuk membukanya.`}
          onClose={() => setNavigatorModalOpen(false)}
        >
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
            {questions.map((q, idx) => {
              const flagged = flaggedQuestions.has(idx);
              const filled = isFilled(q);
              return (
                <button
                  key={q.id || idx}
                  type="button"
                  aria-current={idx === currentIndex ? 'true' : undefined}
                  aria-label={`Soal ${idx + 1}${flagged ? ', ragu' : ''}${filled ? ', terjawab' : ', belum dijawab'}`}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setNavigatorModalOpen(false);
                  }}
                  className={`font-data grid h-12 place-items-center rounded-xl text-[0.98rem] font-semibold transition-colors ${
                    flagged
                      ? 'bg-buoy text-hull'
                      : filled
                        ? 'bg-signal text-white hover:bg-signal-dark'
                        : 'bg-sky-100 text-hull hover:bg-sky-200'
                  } ${idx === currentIndex ? 'ring-2 ring-hull ring-offset-2' : ''}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2" aria-hidden="true">
              <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-signal" />Terjawab</li>
              <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-buoy" />Ragu</li>
              <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-sky-200" />Belum</li>
            </ul>
            {unansweredCount > 0 ? (
              <button type="button" onClick={handleJumpToFirstUnanswered} className="btn btn-sm btn-hull">
                Ke soal yang masih kosong
              </button>
            ) : (
              <p className="font-semibold text-pass">Semua soal sudah terisi.</p>
            )}
          </div>
        </Modal>
      )}

      {submitModalOpen && (
        <Modal
          title="Kirim jawaban sekarang?"
          description={`${answeredCount} dari ${totalQuestionsCount} soal sudah dijawab. Setelah dikirim, jawaban tidak bisa diubah.`}
          onClose={() => !submitting && setSubmitModalOpen(false)}
        >
          {unansweredCount > 0 && (
            <p className="rounded-2xl bg-warn-wash px-5 py-4 font-medium text-warn">
              Masih ada {unansweredCount} soal kosong. Soal kosong dihitung salah.
            </p>
          )}
          {errorMsg && (
            <p role="alert" className="mt-3 rounded-2xl bg-fail-wash px-5 py-4 font-medium text-fail">
              {errorMsg}
            </p>
          )}
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setSubmitModalOpen(false)} disabled={submitting} className="btn btn-ghost">
              Periksa lagi
            </button>
            <button type="button" onClick={handleFinalSubmit} disabled={submitting} className="btn">
              {submitting ? 'Menilai…' : 'Kirim jawaban'}
            </button>
          </div>
        </Modal>
      )}

      {exitModalOpen && (
        <Modal
          title="Keluar dari ujian?"
          description="Sesi ini dibatalkan dan jawaban Anda tidak disimpan."
          onClose={() => setExitModalOpen(false)}
        >
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleExitAndResetSession}
              className="btn btn-ghost [--btn-bg-hover:rgb(var(--fail))] [--btn-fg:rgb(var(--fail))] [--btn-fg-hover:#fff]"
            >
              Keluar tanpa menyimpan
            </button>
            <button type="button" onClick={() => setExitModalOpen(false)} className="btn">
              Lanjutkan ujian
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
