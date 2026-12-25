'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  User,
  Calendar,
  ArrowRight,
  Sparkles,
  Volume2,
  Square,
  Pause,
  Share2,
  CheckCircle2,
  Bookmark,
  Radio,
  FileText,
  Copy,
  Check,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  Award,
  RotateCcw,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Article } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';
import { getArticleImage } from '@/components/student/articleImage';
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
        <strong key={index} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={index} className="italic text-slate-800">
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

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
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
        setLoading(true);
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

  if (loading) {
    return (
      <div className="p-16 text-center bg-white border border-slate-200/80 rounded-lg max-w-md mx-auto space-y-3">
        <div className="w-8 h-8 rounded-full bg-sky-100 text-signal flex items-center justify-center mx-auto animate-spin">
          <BookOpen className="w-4 h-4" />
        </div>
        <h2 className="text-xs font-bold text-slate-700">Memuat Modul Pembelajaran Maritim...</h2>
      </div>
    );
  }

  if (!article) return null;

  // Custom typography size classes
  const textSizeClass =
    fontSize === 'large'
      ? 'text-base sm:text-lg leading-relaxed'
      : fontSize === 'medium'
      ? 'text-sm sm:text-base leading-relaxed'
      : 'text-xs sm:text-sm leading-relaxed';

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
          <div key={blockIdx} className="space-y-4 pt-6 border-t border-slate-100 first:pt-0 first:border-0">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-100 text-signal font-data text-2xs font-semibold border border-sky-200">
                <span>BAGIAN #{num}</span>
              </div>
              <h2 className="font-heading text-lg sm:text-2xl font-semibold text-slate-950 flex items-center gap-2.5 text-hull">
                <span className="w-1.5 h-6 rounded-full bg-signal shrink-0" />
                <span>{headingTitle}</span>
              </h2>
            </div>

            {restOfBlock && renderSubContent(restOfBlock, blockIdx, globalItemCounter, (val) => { globalItemCounter = val; })}
          </div>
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
          <div key={keyPrefix} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 pb-2">
            {lines.map((line, lIdx) => {
              const cleanLine = line.replace(/^[-*]\s*/, '');
              const match = cleanLine.match(/^\*\*(.*?)\*\*:\s*(.*)$/);
              const currentIndex = itemCounter + lIdx;

              if (match) {
                const [, key, val] = match;
                return (
                  <div
                    key={lIdx}
                    className="p-4.5 rounded-lg bg-fog border border-slate-200/90 hover:border-signal/50 hover:bg-sky-100/20 transition-all duration-200 flex flex-col justify-between space-y-2.5 group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-xl bg-sky-100 text-signal font-data text-xs font-semibold">
                        {key}
                      </span>
                      <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => handleSpeakPhrase(`${key}. ${val}`)}
                          className="p-1.5 rounded-lg hover:bg-white text-slate-400 hover:text-signal transition-colors cursor-pointer"
                          title="Dengarkan Pengucapan"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyPhrase(`${key}: ${val}`, currentIndex)}
                          className="p-1.5 rounded-lg hover:bg-white text-slate-400 hover:text-pass transition-colors cursor-pointer"
                          title="Salin Frasa"
                        >
                          {copiedPhraseIndex === currentIndex ? (
                            <Check className="w-3.5 h-3.5 text-pass" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                      {parseInlineMarkdown(val)}
                    </p>
                  </div>
                );
              }

              return (
                <div
                  key={lIdx}
                  className="col-span-full flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-700"
                >
                  <span className="w-2 h-2 rounded-full bg-signal mt-1.5 shrink-0" />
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
                className="flex items-start gap-3 p-3.5 rounded-lg bg-fog border border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium"
              >
                <div className="w-2 h-2 rounded-full bg-signal mt-1.5 shrink-0" />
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
                className="flex items-start gap-3 p-3.5 rounded-lg bg-fog border border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed"
              >
                <span className="w-2 h-2 rounded-full bg-signal mt-1.5 shrink-0" />
                <span>{parseInlineMarkdown(cleanLine)}</span>
              </div>
            );
          }
          return (
            <p key={lIdx} className="leading-relaxed font-normal text-slate-600">
              {parseInlineMarkdown(line)}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-16 font-sans min-w-0">
      
      {/* Sticky Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-slate-100 z-50">
        <div
          className="h-full bg-gradient-to-r from-signal via-signal-dark to-pass transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Top Header Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-xl border border-line">
        <Link
          href="/student/articles"
          className="group inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-signal transition-colors"
        >
          <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 group-hover:border-signal group-hover:text-signal transition-all">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          </div>
          <span>Pusat Materi</span>
        </Link>

        {/* Action Controls Toolbar: TTS Audio, Text Size, Bookmark, Share */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Audio Player Controls */}
          <div className="flex items-center gap-1 bg-sky-100 border border-sky-200 rounded-xl p-1">
            <button
              type="button"
              onClick={handleToggleAudio}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                isPlayingAudio && !isPausedAudio
                  ? 'bg-buoy text-white animate-pulse'
                  : 'bg-signal text-white hover:bg-signal-dark'
              }`}
              title="Dengarkan Audio Pelafalan Bahasa Inggris"
            >
              {isPlayingAudio && !isPausedAudio ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Jeda Audio</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isPausedAudio ? 'Lanjutkan' : 'Dengarkan Audio'}</span>
                </>
              )}
            </button>

            {isPlayingAudio && (
              <button
                type="button"
                onClick={handleStopAudio}
                className="p-1.5 rounded-lg bg-white text-slate-600 hover:text-fail border border-slate-200 text-xs cursor-pointer"
                title="Hentikan Audio"
              >
                <Square className="w-3 h-3" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const nextSpeed = playbackSpeed === 1.0 ? 0.8 : 1.0;
                setPlaybackSpeed(nextSpeed);
              }}
              className="px-2 py-1 rounded-lg text-2xs font-semibold text-signal bg-white border border-sky-200 cursor-pointer"
              title="Kecepatan Bicara"
            >
              {playbackSpeed}x
            </button>
          </div>

          {/* Text Size Adjuster */}
          <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-2xs font-bold text-slate-600">
            <button
              type="button"
              onClick={() => setFontSize('normal')}
              className={`px-2 py-1 rounded-lg cursor-pointer transition-colors ${fontSize === 'normal' ? 'bg-white text-slate-950 font-semibold' : ''}`}
            >
              A
            </button>
            <button
              type="button"
              onClick={() => setFontSize('medium')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors text-xs ${fontSize === 'medium' ? 'bg-white text-slate-950 font-semibold' : ''}`}
            >
              A+
            </button>
            <button
              type="button"
              onClick={() => setFontSize('large')}
              className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors text-sm ${fontSize === 'large' ? 'bg-white text-slate-950 font-semibold' : ''}`}
            >
              A++
            </button>
          </div>

          {/* Bookmark Button */}
          <button
            type="button"
            onClick={toggleBookmark}
            className={`p-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
              isBookmarked
                ? 'bg-warn-wash border-warn/30 text-warn'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-950 hover:border-slate-300'
            }`}
            title={isBookmarked ? 'Tersimpan di Bookmark' : 'Simpan ke Bookmark'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-warn text-warn' : ''}`} />
          </button>

          {/* Share Button */}
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-950 hover:border-slate-300 text-xs font-bold transition-all cursor-pointer"
            title="Bagikan Tautan"
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-pass" />
                <span className="text-pass text-2xs">Tersalin</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span className="text-2xs hidden sm:inline">Bagikan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Reading Card */}
      <article className="bg-white rounded-lg border border-line overflow-hidden">
        {/* Editorial Cover Photo */}
        <div className="relative h-48 sm:h-56 bg-hull overflow-hidden">
          <img
            src={getArticleImage(article.category, article.id).src}
            alt={getArticleImage(article.category, article.id).alt}
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-hull-deep/70 via-hull-deep/20 to-transparent"
          />
          <span className="absolute bottom-4 left-6 sm:left-10 px-2.5 py-0.5 rounded bg-hull-deep/85 text-white font-data text-2xs font-medium">
            {article.category || 'Materi'}
          </span>
        </div>

        <div className="p-6 sm:p-10 space-y-7">
        {/* Meta Header Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
          <span className="text-xs font-medium text-ink-2">
            {article.author || 'Instruktur Maritim LTE Cruise'}
          </span>

          <div className="flex items-center gap-4 text-xs text-ink-2 font-medium tabular-nums">
            <span className="flex items-center gap-1.5 text-signal font-semibold">
              <Clock className="w-3.5 h-3.5" />
              <span>{article.read_time_minutes || 5} menit baca</span>
            </span>
            <span className="flex items-center gap-1.5 text-ink-3">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatDateIndo(article.created_at)}</span>
            </span>
          </div>
        </div>

        {/* Article Title */}
        <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-hull leading-snug">
          {article.title}
        </h1>

        {/* Key Summary Block */}
        {article.summary && (
          <div className="p-4 sm:p-5 rounded-md bg-fog border-l-2 border-signal space-y-1">
            <span className="font-data text-2xs font-medium text-signal block">
              Ringkasan Materi
            </span>
            <p className="text-xs sm:text-sm text-hull leading-relaxed">
              {article.summary}
            </p>
          </div>
        )}

        {/* Structured Reading Content */}
        <div className={`space-y-6 pt-1 text-slate-700 ${textSizeClass}`}>
          {renderStructuredContent(article.content)}
        </div>

        {/* Interactive Mini-Quiz Checkpoint Section */}
        {currentQuizzes.length > 0 && (
          <div className="mt-8 pt-8 border-t border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-signal flex items-center justify-center border border-sky-200">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-950">
                    Kuis Cepat Uji Pemahaman (Checkpoint)
                  </h3>
                  <p className="text-2xs text-slate-500 font-normal">
                    Uji daya tangkap Anda terhadap materi sebelum melanjutkan ke simulasi ujian lengkap.
                  </p>
                </div>
              </div>

              {showQuizResults && (
                <button
                  type="button"
                  onClick={() => {
                    setUserAnswers({});
                    setShowQuizResults(false);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-signal hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Ulangi Kuis</span>
                </button>
              )}
            </div>

            <div className="space-y-4">
              {currentQuizzes.map((quiz, qIdx) => {
                const selectedOption = userAnswers[qIdx];
                const isAnswered = selectedOption !== undefined;
                const isCorrect = isAnswered && selectedOption === quiz.correctIndex;

                return (
                  <div
                    key={qIdx}
                    className="p-4 sm:p-5 rounded-lg bg-fog border border-slate-200/90 space-y-3"
                  >
                    <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                      <span className="text-signal font-data mr-1.5">{qIdx + 1}.</span>
                      {quiz.question}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {quiz.options.map((opt, optIdx) => {
                        const isChosen = selectedOption === optIdx;
                        let btnStyle = 'bg-white border-slate-200 text-slate-700 hover:border-signal/50';

                        if (showQuizResults) {
                          if (optIdx === quiz.correctIndex) {
                            btnStyle = 'bg-pass-wash border-pass/30 text-pass font-bold';
                          } else if (isChosen) {
                            btnStyle = 'bg-fail-wash border-fail/30 text-fail line-through';
                          }
                        } else if (isChosen) {
                          btnStyle = 'bg-signal border-signal text-white font-bold  ';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => {
                              if (!showQuizResults) {
                                setUserAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
                              }
                            }}
                            className={`p-3 rounded-xl border text-xs text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {showQuizResults && optIdx === quiz.correctIndex && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-pass shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {showQuizResults && (
                      <div className={`p-3 rounded-xl text-xs ${isCorrect ? 'bg-pass-wash text-pass border border-pass/30' : 'bg-fail-wash text-fail border border-fail/30'}`}>
                        <p className="font-bold">{isCorrect ? 'Benar! 🎉' : 'Kurang tepat!'}</p>
                        <p className="mt-0.5 text-2xs font-normal">{quiz.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              {!showQuizResults && (
                <button
                  type="button"
                  onClick={() => setShowQuizResults(true)}
                  disabled={Object.keys(userAnswers).length === 0}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    Object.keys(userAnswers).length > 0
                      ? 'bg-signal text-white'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Periksa Jawaban Kuis
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mark as Completed & Author Footer */}
        <div className="pt-7 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-sky-100 border border-sky-200 p-0.5 flex items-center justify-center shrink-0 text-xl">
              <BookOpen className="h-5 w-5 text-signal" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-xs sm:text-sm">
                {article.author || 'Tim LTE Cruise'}
              </p>
              <p className="text-2xs text-slate-400 font-normal">
                Pengajar LTE Cruise Kampung Inggris
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleCompleted}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isCompleted
                  ? 'bg-pass/10 text-pass border border-pass/30'
                  : 'bg-fog text-hull hover:bg-sky-100 border border-line'
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 ${isCompleted ? 'text-pass' : 'text-ink-3'}`} />
              <span>{isCompleted ? 'Selesai Dipelajari' : 'Tandai Selesai'}</span>
            </button>

            <Link
              href="/student/tests"
              className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-md bg-signal hover:bg-signal-dark text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              <span>Uji Pemahaman di Soal Marlins</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
        </div>
      </article>

      {/* Bottom Navigation: Previous & Next Article */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        {prevArticleId ? (
          <Link
            href={`/student/articles/${prevArticleId}`}
            className="p-4 rounded-lg bg-white border border-slate-200/90 hover:border-signal/50 hover-lift flex items-center gap-3 text-left group"
          >
            <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-500 group-hover:bg-sky-100 group-hover:text-signal transition-colors shrink-0">
              <ChevronLeft className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-2xs font-semibold text-slate-400 block">
                Modul Sebelumnya
              </span>
              <span className="text-xs font-bold text-slate-900 truncate block group-hover:text-signal transition-colors">
                Materi #{prevArticleId.replace('art-', '')}
              </span>
            </div>
          </Link>
        ) : <div />}

        {nextArticleId && (
          <Link
            href={`/student/articles/${nextArticleId}`}
            className="p-4 rounded-lg bg-white border border-slate-200/90 hover:border-signal/50 hover-lift flex items-center justify-between gap-3 text-right group ml-auto w-full sm:w-auto sm:min-w-[240px]"
          >
            <div className="min-w-0 text-left sm:text-right">
              <span className="text-2xs font-semibold text-slate-400 block">
                Modul Selanjutnya
              </span>
              <span className="text-xs font-bold text-slate-900 truncate block group-hover:text-signal transition-colors">
                Materi #{nextArticleId.replace('art-', '')}
              </span>
            </div>
            <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-500 group-hover:bg-sky-100 group-hover:text-signal transition-colors shrink-0">
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>
        )}
      </div>

    </div>
  );
}
