'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bookmark, Check, CheckCircle2, Copy, Pause, RotateCcw, Share2, Square, Volume2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Article } from '@/lib/supabase/types';
import { BackLink, articlePhoto } from '@/components/student';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import Arrow from '@/components/ui/Arrow';
import Skeleton from '@/components/ui/Skeleton';
import { ARTICLE_QUIZZES, DEFAULT_ARTICLES } from '@/lib/articles';

const SAMPLE_MODULE_QUIZZES = ARTICLE_QUIZZES;

const ALL_MODULE_IDS = ['art-1', 'art-2', 'art-3', 'art-4'];

// Helper to parse inline markdown like **bold** text and *italic* text
function parseInlineMarkdown(text: string): React.ReactNode[] {
  if (!text) return [];
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-semibold text-hull">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={index} className="italic text-hull">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

export default function SingleArticlePage() {
  const params = useParams();
  const router = useRouter();
  const articleId = (params.id as string) || 'art-1';

  // Materi bawaan langsung tampil; versi dari basis data menggantikannya kalau ada.
  const bundled = DEFAULT_ARTICLES.find((item) => item.id === articleId) ?? null;
  const [article, setArticle] = useState<Article | null>(bundled);
  const [loading, setLoading] = useState(!bundled);
  const [isCopied, setIsCopied] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [copiedPhraseIndex, setCopiedPhraseIndex] = useState<number | null>(null);
  const [fontSize, setFontSize] = useState<'normal' | 'medium' | 'large'>('normal');

  // Text-To-Speech (TTS Audio Player)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isPausedAudio, setIsPausedAudio] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Scroll Progress
  const [scrollProgress, setScrollProgress] = useState(0);

  // Mini-Quiz State
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [showQuizResults, setShowQuizResults] = useState(false);

  // 1. Scroll progress listener
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, currentProgress)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 2. Load Article Data
  useEffect(() => {
    async function loadArticle() {
      try {
        setLoading(!bundled);
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          window.speechSynthesis.cancel();
          setIsPlayingAudio(false);
          setIsPausedAudio(false);
        }

        const { data } = await supabase
          .from('articles')
          .select('*')
          .eq('id', articleId)
          .maybeSingle();

        const fallbackData: Record<string, Article> = Object.fromEntries(DEFAULT_ARTICLES.map((item) => [item.id, item]));

        const currentArticle = (data as Article) || fallbackData[articleId] || fallbackData['art-1'];
        setArticle(currentArticle);

        // Restore bookmarks & completed status from localStorage
        if (typeof window !== 'undefined') {
          const savedBookmarks = JSON.parse(localStorage.getItem('marlins_article_bookmarks') || '[]');
          setIsBookmarked(savedBookmarks.includes(articleId));

          const savedCompleted = JSON.parse(localStorage.getItem('marlins_article_completed') || '[]');
          setIsCompleted(savedCompleted.includes(articleId));
        }
      } catch (err) {
        console.error('Error loading article:', err);
      } finally {
        setLoading(false);
      }
    }

    loadArticle();

    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [articleId]);

  // Handle Text-To-Speech (Native Web Speech API)
  const handleToggleAudio = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      alert('Fitur audio browser tidak didukung pada peramban ini.');
      return;
    }

    if (isPlayingAudio && !isPausedAudio) {
      window.speechSynthesis.pause();
      setIsPausedAudio(true);
      return;
    }

    if (isPausedAudio) {
      window.speechSynthesis.resume();
      setIsPausedAudio(false);
      return;
    }

    // Start fresh audio playback
    window.speechSynthesis.cancel();

    const plainText = `${article?.title}. ${article?.summary || ''}. ${article?.content?.replace(/[#*_-]/g, '') || ''}`;
    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.lang = 'en-US';
    utterance.rate = playbackSpeed;

    const voices = window.speechSynthesis.getVoices();
    const enVoice = voices.find((v) => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha')));
    if (enVoice) utterance.voice = enVoice;

    utterance.onstart = () => {
      setIsPlayingAudio(true);
      setIsPausedAudio(false);
    };

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setIsPausedAudio(false);
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setIsPausedAudio(false);
    };

    speechUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleStopAudio = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setIsPausedAudio(false);
  };

  // Speak single term/phrase on card
  const handleSpeakPhrase = (text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleCopyPhrase = (phrase: string, index: number) => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(phrase);
      setCopiedPhraseIndex(index);
      setTimeout(() => setCopiedPhraseIndex(null), 2000);
    }
  };

  const toggleBookmark = () => {
    const nextState = !isBookmarked;
    setIsBookmarked(nextState);
    if (typeof window !== 'undefined') {
      const saved = JSON.parse(localStorage.getItem('marlins_article_bookmarks') || '[]');
      const updated = nextState ? [...saved, articleId] : saved.filter((id: string) => id !== articleId);
      localStorage.setItem('marlins_article_bookmarks', JSON.stringify(updated));
    }
  };

  const toggleCompleted = () => {
    const nextState = !isCompleted;
    setIsCompleted(nextState);
    if (typeof window !== 'undefined') {
      const saved = JSON.parse(localStorage.getItem('marlins_article_completed') || '[]');
      const updated = nextState ? [...saved, articleId] : saved.filter((id: string) => id !== articleId);
      localStorage.setItem('marlins_article_completed', JSON.stringify(updated));
    }
  };

  // Previous & Next navigation
  const currentIndex = ALL_MODULE_IDS.indexOf(articleId);
  const prevArticleId = currentIndex > 0 ? ALL_MODULE_IDS[currentIndex - 1] : null;
  const nextArticleId = currentIndex < ALL_MODULE_IDS.length - 1 ? ALL_MODULE_IDS[currentIndex + 1] : null;
  const currentQuizzes = SAMPLE_MODULE_QUIZZES[articleId] || [];

  if (loading || !article) {
    return (
      <div className="mx-auto max-w-[84rem]" role="status" aria-label="Memuat materi">
        <Skeleton className="h-[24rem]" />
        <Skeleton className="mt-10 h-40 max-w-[46rem]" />
      </div>
    );
  }

  const textSizeClass =
    fontSize === 'large'
      ? 'text-[1.35rem] leading-relaxed'
      : fontSize === 'medium'
        ? 'text-[1.2rem] leading-relaxed'
        : 'text-[1.0625rem] leading-relaxed';

  /**
   * ROBUST ARTICLE PARSER:
   * Accurately parses and structures markdown content into headings,
   * definition cards for key terms, bullet lists, and paragraphs.
   */
  const renderStructuredContent = (rawText: string) => {
    if (!rawText) return null;

    // 1. Normalize line endings and inline bullet points
    let normalized = rawText
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n');

    // Split concatenated inline bullets like "...disampaikan: - **INSTRUCTION**: ... - **ADVICE**: ..."
    normalized = normalized.replace(/([^\n])\s+-\s+\*\*/g, '$1\n- **');
    normalized = normalized.replace(/([^\n])\s+-\s+([A-Z])/g, '$1\n- $2');

    // Separate headings if stuck to preceding text
    normalized = normalized.replace(/([^\n])\s*(###?\s*\d+\.|\d+\.\s+[A-Z])/g, '$1\n\n$2');

    const rawBlocks = normalized.split(/\n\n+/);

    let globalItemCounter = 0;

    return rawBlocks.map((block, blockIdx) => {
      const trimmed = block.trim();
      if (!trimmed) return null;

      // Case A: Section Headings (e.g. "### 1. Penggunaan Message Markers" or "1. Penggunaan Message Markers")
      const headingMatch = trimmed.match(/^(?:###?\s*)?(\d+)\.\s+(.*)$/);
      if (headingMatch && !trimmed.includes('\n')) {
        const [, num, headingTitle] = headingMatch;
        return (
          <div key={blockIdx} className="pt-6 pb-2 border-t border-slate-100 first:pt-0 first:border-0 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-100 text-signal font-data text-2xs font-semibold border border-sky-200">
              <span>BAGIAN #{num}</span>
            </div>
            <h2 className="font-heading text-lg sm:text-2xl font-semibold text-slate-950 flex items-center gap-2.5 text-hull">
              <span className="w-1.5 h-6 rounded-full bg-signal shrink-0" />
              <span>{headingTitle}</span>
            </h2>
          </div>
        );
      }

      // If a heading was combined with description text in the same block (e.g. "### 1. Title\nDescription text...")
      const firstLine = trimmed.split('\n')[0].trim();
      const combinedHeadingMatch = firstLine.match(/^(?:###?\s*)?(\d+)\.\s+(.*)$/);
      if (combinedHeadingMatch) {
        const [, num, headingTitle] = combinedHeadingMatch;
        const restOfBlock = trimmed.split('\n').slice(1).join('\n').trim();

        return (
          <section key={blockIdx} className="space-y-5 pt-4 first:pt-0">
            <h2 className="wide flex items-baseline gap-4 text-[clamp(1.5rem,2.2vw,2rem)] text-hull">
              <span className="font-data text-ink-3">{num}</span>
              {headingTitle}
            </h2>

            {restOfBlock && renderSubContent(restOfBlock, blockIdx, globalItemCounter, (val) => { globalItemCounter = val; })}
          </section>
        );
      }

      return renderSubContent(trimmed, blockIdx, globalItemCounter, (val) => { globalItemCounter = val; });
    });
  };

  const renderSubContent = (
    subText: string,
    keyPrefix: string | number,
    itemCounter: number,
    updateCounter: (val: number) => void
  ) => {
    const lines = subText.split('\n').map((l) => l.trim()).filter(Boolean);

    // Extract bullet items vs normal paragraphs
    const isBulletList = lines.every((l) => l.startsWith('- ') || l.startsWith('* '));

    if (isBulletList) {
      // Check if items follow the key-value dictionary pattern: "- **KEY**: Description"
      const isKeyValue = lines.some((l) => l.includes('**') && l.includes(':'));

      if (isKeyValue) {
        return (
          <div key={keyPrefix} className="grid grid-cols-1 border-t border-line">
            {lines.map((line, lIdx) => {
              const cleanLine = line.replace(/^[-*]\s*/, '');
              const match = cleanLine.match(/^\*\*(.*?)\*\*:\s*(.*)$/);
              const currentIndex = itemCounter + lIdx;

              if (match) {
                const [, key, val] = match;
                return (
                  <div key={lIdx} className="group flex items-start justify-between gap-3 border-b border-line py-4">
                    <div className="min-w-0">
                      <p lang="en" className="text-[1.15em] font-semibold leading-snug tracking-[-0.015em] text-hull">
                        {key}
                      </p>
                      <p className="mt-1 leading-relaxed text-ink-2">{parseInlineMarkdown(val)}</p>
                    </div>
                    <div className="flex shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSpeakPhrase(key)}
                        className="grid h-11 w-11 place-items-center rounded-full text-signal transition-colors hover:bg-sky-100"
                        aria-label={`Dengarkan: ${key}`}
                        title="Dengarkan"
                      >
                        <Volume2 className="h-5 w-5" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyPhrase(`${key}: ${val}`, currentIndex)}
                        className="grid h-11 w-11 place-items-center rounded-full text-ink-3 transition-colors hover:bg-sky-100 hover:text-hull"
                        aria-label={`Salin: ${key}`}
                        title="Salin"
                      >
                        {copiedPhraseIndex === currentIndex ? (
                          <Check className="h-5 w-5 text-pass" />
                        ) : (
                          <Copy className="h-[18px] w-[18px]" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={lIdx}
                  className="flex items-start gap-3.5 leading-relaxed text-ink-2"
                >
                  <span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                  <span>{parseInlineMarkdown(cleanLine)}</span>
                </div>
              );
            })}
          </div>
        );
      }

      // Regular clean bullet list
      return (
        <div key={keyPrefix} className="space-y-2.5 py-1">
          {lines.map((line, lIdx) => {
            const cleanLine = line.replace(/^[-*]\s*/, '');
            return (
              <div
                key={lIdx}
                className="flex items-start gap-3.5 leading-relaxed text-ink-2"
              >
                <div className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                <span>{parseInlineMarkdown(cleanLine)}</span>
              </div>
            );
          })}
        </div>
      );
    }

    // Standard styled paragraphs
    return (
      <div key={keyPrefix} className="space-y-3">
        {lines.map((line, lIdx) => {
          if (line.startsWith('- ') || line.startsWith('* ')) {
            const cleanLine = line.replace(/^[-*]\s*/, '');
            return (
              <div
                key={lIdx}
                className="flex items-start gap-3.5 leading-relaxed text-ink-2"
              >
                <span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                <span>{parseInlineMarkdown(cleanLine)}</span>
              </div>
            );
          }
          return (
            <p key={lIdx} className="leading-relaxed text-ink-2">
              {parseInlineMarkdown(line)}
            </p>
          );
        })}
      </div>
    );
  };

  const TEXT_SIZES = [
    { key: 'normal', label: 'Teks normal', className: 'text-sm' },
    { key: 'medium', label: 'Teks sedang', className: 'text-lg' },
    { key: 'large', label: 'Teks besar', className: 'text-[1.4rem]' },
  ] as const;
  const siblingTitle = (id: string) => DEFAULT_ARTICLES.find((item) => item.id === id)?.title ?? 'Materi berikutnya';
  const listening = isPlayingAudio && !isPausedAudio;

  return (
    <div className="mx-auto min-w-0 max-w-[84rem]">
      {/* Kemajuan baca */}
      <div aria-hidden="true" className="no-print fixed inset-x-0 top-0 z-50 h-1">
        <div className="h-full origin-left bg-buoy" style={{ transform: `scaleX(${scrollProgress / 100})` }} />
      </div>

      <BackLink href="/student/articles">Semua materi</BackLink>

      <div className="relative">
        <DepartmentArt
          department={articlePhoto(article.category, article.id)}
          morph={`materi-${article.id}`}
          priority
          className="h-[20rem] rounded-window sm:h-[24rem] lg:h-[28rem]"
          sizes="(min-width: 1024px) 80vw, 100vw"
        >
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-hull-deep/90 via-hull-deep/35 to-transparent" />
        </DepartmentArt>
        <div className="settle-in absolute inset-x-6 bottom-6 text-white sm:inset-x-9 sm:bottom-9" style={{ '--delay': '140ms' } as React.CSSProperties}>
          <h1 className="wide max-w-[52rem] text-[clamp(1.75rem,3.6vw,3.4rem)] leading-[1.04]">{article.title}</h1>
          <p className="mt-4 text-sky-100">
            {article.author || 'Tim LTE Cruise'}, {article.read_time_minutes || 5} menit baca
          </p>
        </div>
      </div>

      <div className="mt-10 grid items-start gap-x-16 gap-y-8 lg:grid-cols-[1fr_17rem]">
        <aside className="no-print space-y-3 lg:sticky lg:top-24 lg:order-2">
          <div className="flex gap-2">
            <button type="button" onClick={handleToggleAudio} className={`btn flex-1 ${listening ? '' : 'btn-hull'}`}>
              {listening ? <Pause className="h-[18px] w-[18px]" /> : <Volume2 className="h-[18px] w-[18px]" />}
              {listening ? 'Jeda' : isPausedAudio ? 'Lanjutkan' : 'Dengarkan'}
            </button>
            {isPlayingAudio && (
              <button type="button" onClick={handleStopAudio} aria-label="Hentikan audio" className="btn btn-ghost !px-4">
                <Square className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setPlaybackSpeed(playbackSpeed === 1.0 ? 0.8 : 1.0)}
              aria-label={`Kecepatan bicara ${playbackSpeed} kali`}
              className="btn btn-ghost font-data !px-4"
            >
              {playbackSpeed}x
            </button>
          </div>
          <div role="group" aria-label="Ukuran teks" className="flex rounded-full bg-sky-100 p-1">
            {TEXT_SIZES.map((size) => (
              <button
                key={size.key}
                type="button"
                aria-pressed={fontSize === size.key}
                aria-label={size.label}
                onClick={() => setFontSize(size.key)}
                className={`h-11 flex-1 rounded-full font-semibold leading-none transition-colors duration-300 ${size.className} ${
                  fontSize === size.key ? 'bg-white text-hull' : 'text-ink-2 hover:text-hull'
                }`}
              >
                A
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={toggleBookmark} aria-pressed={isBookmarked} className="btn btn-sm btn-ghost">
              <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-buoy' : ''}`} />
              {isBookmarked ? 'Tersimpan' : 'Simpan'}
            </button>
            <button type="button" onClick={handleCopyLink} className="btn btn-sm btn-ghost">
              {isCopied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              {isCopied ? 'Tersalin' : 'Bagikan'}
            </button>
          </div>
        </aside>

        <article className="min-w-0 max-w-[46rem]">
          {article.summary && <p className="mb-10 text-lead font-medium text-hull">{article.summary}</p>}

          <div className={`space-y-9 ${textSizeClass}`}>{renderStructuredContent(article.content)}</div>

          {currentQuizzes.length > 0 && (
            <section className="mt-14 rounded-window bg-white p-6 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="wide text-2xl text-hull">Cek pemahaman</h2>
                {showQuizResults && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserAnswers({});
                      setShowQuizResults(false);
                    }}
                    className="link inline-flex items-center gap-2 py-1 text-sm"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Ulangi
                  </button>
                )}
              </div>

              <ol className="mt-7 space-y-9">
                {currentQuizzes.map((quiz, qIdx) => {
                  const selectedOption = userAnswers[qIdx];
                  const isCorrect = selectedOption === quiz.correctIndex;
                  return (
                    <li key={qIdx}>
                      <p className="text-lg font-semibold leading-snug text-hull">{quiz.question}</p>
                      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                        {quiz.options.map((opt, optIdx) => {
                          const chosen = selectedOption === optIdx;
                          const answer = showQuizResults && optIdx === quiz.correctIndex;
                          const wrong = showQuizResults && chosen && !answer;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              aria-pressed={chosen}
                              aria-disabled={showQuizResults}
                              onClick={() => {
                                if (!showQuizResults) setUserAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
                              }}
                              className={`flex min-h-[3.25rem] items-center justify-between gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-left transition-colors duration-200 ${
                                answer
                                  ? 'border-pass bg-pass-wash font-semibold text-pass'
                                  : wrong
                                    ? 'border-fail bg-fail-wash text-fail'
                                    : chosen
                                      ? 'border-hull bg-hull text-white'
                                      : 'border-line text-hull hover:border-hull'
                              }`}
                            >
                              <span lang="en">{opt}</span>
                              {answer && <Check className="h-5 w-5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                      {showQuizResults && (
                        <p className="settle-in mt-4 text-[0.98rem] text-ink-2">
                          <strong className={isCorrect ? 'text-pass' : 'text-fail'}>{isCorrect ? 'Tepat.' : 'Belum tepat.'}</strong>{' '}
                          {quiz.explanation}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
              {!showQuizResults && (
                <button
                  type="button"
                  onClick={() => setShowQuizResults(true)}
                  disabled={Object.keys(userAnswers).length === 0}
                  className="btn btn-hull mt-8"
                >
                  Periksa jawaban
                </button>
              )}
            </section>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link href="/student/tests" className="btn">
              Latihan di paket ujian
              <Arrow />
            </Link>
            <button type="button" onClick={toggleCompleted} aria-pressed={isCompleted} className="btn btn-ghost">
              <CheckCircle2 className={`h-[18px] w-[18px] ${isCompleted ? 'text-pass' : ''}`} />
              {isCompleted ? 'Sudah dipelajari' : 'Tandai selesai'}
            </button>
          </div>

          {(prevArticleId || nextArticleId) && (
            <nav aria-label="Materi lain" className="mt-14 border-t border-line">
              {[prevArticleId, nextArticleId]
                .filter((id): id is string => Boolean(id))
                .map((id) => (
                  <Link
                    key={id}
                    href={`/student/articles/${id}`}
                    className="group flex items-center justify-between gap-6 border-b border-line py-5 text-hull"
                  >
                    <span>
                      <span className="block text-sm text-ink-3">{id === prevArticleId ? 'Sebelumnya' : 'Berikutnya'}</span>
                      <span className="mt-0.5 block text-lg font-semibold leading-snug">{siblingTitle(id)}</span>
                    </span>
                    <Arrow className="text-xl" />
                  </Link>
                ))}
            </nav>
          )}
        </article>
      </div>
    </div>
  );
}
