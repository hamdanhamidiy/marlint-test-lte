'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import HoistText from '@/components/motion/HoistText';
import { StatusMark } from '@/components/brand/Badges';
import { EXAM_FORMAT } from '@/lib/packages';

interface Sample {
  section: (typeof EXAM_FORMAT.sections)[number]['key'];
  /** Teks bacaan atau pengumuman, kalau ada. */
  passage?: string;
  /** Naskah yang dibacakan untuk soal listening. */
  speech?: string;
  question: string;
  options: string[];
  answer: number;
  why: string;
}

/**
 * Lima soal contoh, satu untuk tiap bagian. Sengaja ditulis baru, bukan dari
 * bank soal, supaya jawaban ujian tidak bocor di halaman depan.
 */
const SAMPLES: Sample[] = [
  {
    section: 'grammar',
    question: 'The guest in cabin 8042 _____ extra pillows this morning.',
    options: ['ask for', 'asked for', 'asking for', 'have asked for'],
    answer: 1,
    why: '“This morning” sudah lewat saat Anda melapor, jadi pakai past simple: “asked for”.',
  },
  {
    section: 'vocabulary',
    question: 'A guest says, “My bed is not made.” Which department should you call?',
    options: ['Galley', 'Housekeeping', 'Engine room', 'Shore excursions'],
    answer: 1,
    why: 'Merapikan tempat tidur dan kabin adalah tugas housekeeping (cabin steward).',
  },
  {
    section: 'time_and_numbers',
    question: 'Dinner starts at 18:30. It is now 17:45. How many minutes are left?',
    options: ['35 minutes', '45 minutes', '55 minutes', '75 minutes'],
    answer: 1,
    why: 'Dari 17:45 ke 18:00 ada 15 menit, ditambah 30 menit sampai 18:30. Jadi 45 menit.',
  },
  {
    section: 'reading_comprehension',
    passage:
      'NOTICE. The Lido Buffet on Deck 11 is closed for cleaning until 10:00. Breakfast is served in the Main Dining Room on Deck 5.',
    question: 'Where can guests have breakfast at 09:00?',
    options: ['At the Lido Buffet', 'In their cabins only', 'Nowhere', 'In the Main Dining Room'],
    answer: 3,
    why: 'Pukul 09:00 Lido Buffet masih ditutup, jadi sarapan disajikan di Main Dining Room, Deck 5.',
  },
  {
    section: 'listening_comprehension',
    speech:
      'Good afternoon, team. Tonight is the gala dinner. All waiters must be in the restaurant at five fifteen for the briefing. Please wear your white jacket.',
    question: 'What time is the briefing?',
    options: ['At 5:15', 'At 5:50', 'At 6:15', 'At 7:15'],
    answer: 0,
    why: '“Five fifteen” berarti 5:15. Lima puluh (fifty) akan diucapkan “five fifty”.',
  },
];

const LETTERS = ['A', 'B', 'C', 'D'];

interface TryQuestionsProps {
  ctaHref: string;
  ctaLabel: string;
}

export default function TryQuestions({ ctaHref, ctaLabel }: TryQuestionsProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => SAMPLES.map(() => null));
  const headingRef = useRef<HTMLParagraphElement>(null);

  const sample = SAMPLES[index];
  const chosen = answers[index];
  const answered = chosen !== null;
  const right = chosen === sample.answer;
  const done = answers.every((value) => value !== null);
  const score = answers.filter((value, i) => value === SAMPLES[i].answer).length;

  const select = (option: number) => {
    if (answered) return;
    setAnswers((prev) => prev.map((value, i) => (i === index ? option : value)));
  };

  const go = (next: number) => {
    setIndex(next);
    // Fokus pindah ke soal baru supaya keyboard dan pembaca layar tidak tertinggal.
    requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
  };

  const nextOpen = SAMPLES.findIndex((_, i) => i !== index && answers[i] === null);

  // Posisi garis: tiap bagian memakai panjang sesuai jumlah soalnya.
  let tick = 0;

  return (
    <section id="coba" className="bg-white px-2 pt-2 sm:px-3 sm:pt-3">
      <div className="overflow-hidden rounded-[clamp(1.75rem,3.4vw,3.25rem)] bg-sky-100">
      <div className="page-x mx-auto max-w-page py-20 lg:py-28">
        <div className="grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:items-end">
          <HoistText className="wide text-display text-hull lg:col-span-7">
            Coba lima soal, tanpa daftar.
          </HoistText>
          <p className="max-w-[34rem] text-lead text-ink-2 lg:col-span-5 lg:justify-self-end">
            Satu contoh dari tiap bagian tes. Tes lengkapnya 60 soal, seperti jumlah garis di bawah ini.
          </p>
        </div>

        {/* Enam puluh garis untuk enam puluh soal, dikelompokkan per bagian. */}
        <div role="tablist" aria-label="Bagian tes" className="mt-10 grid grid-cols-2 gap-x-2 gap-y-4 sm:flex sm:gap-1.5 lg:mt-14">
          {EXAM_FORMAT.sections.map((section, i) => {
            const on = i === index;
            const state = answers[i];
            const start = tick;
            tick += section.count;
            return (
              <button
                key={section.key}
                type="button"
                role="tab"
                id={`tab-${section.key}`}
                aria-selected={on}
                aria-controls="panel-soal"
                tabIndex={on ? 0 : -1}
                onClick={() => go(i)}
                onKeyDown={(event) => {
                  const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
                  if (!step) return;
                  event.preventDefault();
                  const next = (i + step + SAMPLES.length) % SAMPLES.length;
                  setIndex(next);
                  document.getElementById(`tab-${EXAM_FORMAT.sections[next].key}`)?.focus();
                }}
                className="group min-w-0 pt-2 text-left"
                style={{ flex: `${section.count} 1 0%` }}
              >
                <span className="flex h-9 items-end gap-[3px] lg:h-12" aria-hidden="true">
                  {Array.from({ length: section.count }, (_, t) => (
                    <span
                      key={start + t}
                      className={`w-full max-w-[9px] flex-1 origin-bottom rounded-full transition-[transform,background-color] duration-500 ease-hoist ${
                        on ? 'bg-signal' : 'scale-y-[0.42] bg-sky-300 group-hover:scale-y-[0.62] group-hover:bg-sky-400'
                      }`}
                      style={{ height: '100%', transitionDelay: on ? `${t * 16}ms` : '0ms' }}
                    />
                  ))}
                </span>
                <span className={`mt-3 block truncate text-sm sm:text-base ${on ? 'font-semibold text-hull' : 'text-ink-2'}`}>
                  {section.label}
                </span>
                <span className="font-data block text-sm text-ink-3">
                  {section.count} soal
                  {state !== null && (
                    <strong className={`ml-2 font-semibold ${state === SAMPLES[i].answer ? 'text-pass' : 'text-fail'}`}>
                      {state === SAMPLES[i].answer ? 'Benar' : 'Salah'}
                    </strong>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="panel-soal"
          role="tabpanel"
          aria-labelledby={`tab-${sample.section}`}
          className="mt-8 grid overflow-hidden rounded-window bg-white text-hull lg:mt-10 lg:grid-cols-12"
        >
          <div className="p-6 sm:p-10 lg:col-span-6 lg:p-12">
            <p className="mb-6 text-sm font-semibold text-signal">{EXAM_FORMAT.sections[index].label}</p>
            {sample.passage && (
              <p lang="en" className="mb-8 rounded-2xl bg-sky-100 p-5 text-base leading-relaxed">
                {sample.passage}
              </p>
            )}
            {sample.speech && <Radio key={sample.section} text={sample.speech} revealed={answered} />}
            <p
              ref={headingRef}
              tabIndex={-1}
              lang="en"
              className="text-[clamp(1.35rem,2.1vw,1.95rem)] font-semibold leading-[1.28] tracking-[-0.02em] text-hull outline-none"
            >
              {sample.question}
            </p>
          </div>

          <div className="border-t border-line p-6 sm:p-10 lg:col-span-6 lg:border-l lg:border-t-0 lg:p-12">
            <ul className="space-y-2.5" lang="en">
              {sample.options.map((option, i) => {
                const isAnswer = answered && i === sample.answer;
                const isWrong = answered && i === chosen && !right;
                return (
                  <li key={option} className="settle-in" style={{ '--delay': `${i * 45}ms` } as React.CSSProperties}>
                    <button
                      type="button"
                      onClick={() => select(i)}
                      aria-disabled={answered}
                      aria-pressed={chosen === i}
                      className={`flex min-h-[3.5rem] w-full items-center gap-4 rounded-full border-[1.5px] px-6 py-3 text-left text-lg transition-[background-color,border-color,transform] duration-200 active:scale-[0.99] ${
                        isAnswer
                          ? 'border-pass bg-pass-wash font-semibold'
                          : isWrong
                            ? 'border-fail bg-fail-wash'
                            : answered
                              ? 'border-line text-ink-2'
                              : 'border-line hover:border-signal hover:bg-sky-50'
                      } ${answered ? 'cursor-default' : ''}`}
                    >
                      <span aria-hidden="true" className="font-data w-5 shrink-0 font-semibold text-ink-2">
                        {LETTERS[i]}
                      </span>
                      <span className="flex-1">{option}</span>
                      {isAnswer && <span className="text-sm font-semibold text-pass">Benar</span>}
                      {isWrong && <span className="text-sm font-semibold text-fail">Pilihan Anda</span>}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div aria-live="polite" className="lg:min-h-[9.5rem]">
              {answered && (
                <div key={index} className="settle-in mt-7 flex gap-5">
                  <StatusMark code={right ? 'C' : 'N'} className="h-12 w-12" />
                  <div>
                    <p className="font-semibold">{right ? 'Tepat sekali.' : 'Belum tepat.'}</p>
                    <p className="mt-1 text-base leading-snug text-ink-2">{sample.why}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                      {done ? (
                        <>
                          <p className="font-semibold">
                            Benar {score} dari {SAMPLES.length}.
                          </p>
                          <Link href={ctaHref} className="btn btn-sm">
                            {ctaLabel}
                          </Link>
                        </>
                      ) : (
                        <button type="button" onClick={() => go(nextOpen)} className="btn btn-sm">
                          Soal berikutnya
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}

/** Pengumuman untuk kru, dibacakan suara bahasa Inggris milik peramban. */
function Radio({ text, revealed }: { text: string; revealed: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [supported, setSupported] = useState(true);
  const [transcript, setTranscript] = useState(false);

  useEffect(() => {
    setSupported('speechSynthesis' in window);
    // Sebagian peramban baru memuat daftar suara setelah diminta.
    window.speechSynthesis?.getVoices();
    return () => window.speechSynthesis?.cancel();
  }, []);

  const toggle = useCallback(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (playing) {
      synth.cancel();
      setPlaying(false);
      return;
    }
    synth.cancel();
    const line = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    line.voice =
      voices.find((voice) => voice.lang.startsWith('en-GB')) ??
      voices.find((voice) => voice.lang.startsWith('en')) ??
      null;
    line.lang = line.voice?.lang ?? 'en-GB';
    line.rate = 0.92;
    line.onend = () => setPlaying(false);
    line.onerror = () => setPlaying(false);
    setPlaying(true);
    synth.speak(line);
  }, [playing, text]);

  const showText = transcript || revealed || !supported;

  return (
    <div className="mb-9 rounded-2xl bg-signal p-5 text-white" data-tone="dark">
      <div className="flex items-center gap-5">
        {supported && (
          <button
            type="button"
            onClick={toggle}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-signal transition-transform duration-200 active:scale-95"
          >
            <span className="sr-only">{playing ? 'Hentikan pengumuman' : 'Putar pengumuman'}</span>
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M7 4l13 8-13 8z" />}
            </svg>
          </button>
        )}
        <span className="flex h-12 flex-1 items-center gap-[3px]" aria-hidden="true">
          {Array.from({ length: 34 }, (_, i) => (
            <span
              key={i}
              className={`radio-bar w-full max-w-[4px] flex-1 rounded-full bg-sky-300 ${playing ? 'is-live' : ''}`}
              style={
                {
                  '--h': 0.16 + 0.84 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53)),
                  animationDelay: `${-(i % 9) * 0.11}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </span>
      </div>
      {showText ? (
        <p lang="en" className="mt-4 text-base leading-relaxed text-sky-100">
          {text}
        </p>
      ) : (
        <button type="button" onClick={() => setTranscript(true)} className="link mt-4 text-sm font-medium">
          Tampilkan teksnya
        </button>
      )}
    </div>
  );
}
