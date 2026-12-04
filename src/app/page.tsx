'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  QrCode,
  Plus,
  ShieldCheck,
  Clock,
  BookOpen,
  Award,
  ArrowDown,
} from 'lucide-react';
import PublicNavbar from '@/components/navbar/PublicNavbar';
import Logo from '@/components/brand/Logo';
import SmoothScrollProvider from '@/components/motion/SmoothScrollProvider';
import { Magnetic, KineticMarquee } from '@/components/ui/MotionPrimitives';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { useAuth } from '@/lib/context/AuthContext';

gsap.registerPlugin(ScrollTrigger);

// Existing 6-package fallback catalog (preserved verbatim)
const DEFAULT_6_TESTS: MarlintTest[] = [
  {
    id: 'test-1',
    test_number: 1,
    test_name: 'Marlins Test 1 – Cruise Hospitality & Maritime English',
    description:
      'Placement & Diagnostic assessment untuk departemen Food & Beverage, Housekeeping, dan Guest Service.',
    duration: 60,
    total_questions: 60,
    passing_grade: 70,
    is_free: true,
    price: 0,
    is_active: true,
    created_at: new Date().toISOString(),
  } as MarlintTest,
  {
    id: 'test-2',
    test_number: 2,
    test_name: 'Marlins Test 2 – Deck & Engine Operations',
    description:
      'Komunikasi operasional dek kapal, perintah keselamatan, dan terminologi kamar mesin standar IMO STCW.',
    duration: 60,
    total_questions: 60,
    passing_grade: 70,
    is_free: false,
    price: 49000,
    is_active: true,
    created_at: new Date().toISOString(),
  } as MarlintTest,
  {
    id: 'test-3',
    test_number: 3,
    test_name: 'Marlins Test 3 – Bridge Watchkeeping & COLREGs',
    description:
      'Protokol radio komunikasi VHF, prosedur lookout, navigasi anjungan, dan koordinasi alur pelayaran.',
    duration: 60,
    total_questions: 60,
    passing_grade: 70,
    is_free: false,
    price: 49000,
    is_active: true,
    created_at: new Date().toISOString(),
  } as MarlintTest,
  {
    id: 'test-4',
    test_number: 4,
    test_name: 'Marlins Test 4 – Tanker Operations & IMDG Cargo Handling',
    description:
      'Komunikasi penanganan kargo berbahaya, protokol gas inert, lembar MSDS, dan keselamatan transfer muatan.',
    duration: 60,
    total_questions: 60,
    passing_grade: 70,
    is_free: false,
    price: 49000,
    is_active: true,
    created_at: new Date().toISOString(),
  } as MarlintTest,
  {
    id: 'test-5',
    test_number: 5,
    test_name: 'Marlins Test 5 – Offshore & Dynamic Positioning',
    description:
      'Logistik kapal pendukung lepas pantai, komunikasi station-keeping DP, dan prosedur helideck maritim.',
    duration: 60,
    total_questions: 60,
    passing_grade: 70,
    is_free: false,
    price: 69000,
    is_active: true,
    created_at: new Date().toISOString(),
  } as MarlintTest,
  {
    id: 'test-6',
    test_number: 6,
    test_name: 'Marlins Test 6 – Container & Bulk Operations',
    description:
      'Kepatuhan kode IMSBC bulk carrier, komunikasi lashing kontainer, dan protokol terminal pelabuhan.',
    duration: 60,
    total_questions: 60,
    passing_grade: 70,
    is_free: false,
    price: 69000,
    is_active: true,
    created_at: new Date().toISOString(),
  } as MarlintTest,
];

// Curated distinct maritime photograph mapped to each assessment package
const TEST_PACKAGE_IMAGES: Record<number, { src: string; alt: string; category: string }> = {
  1: {
    src: '/images/assessments/test-1-hospitality.jpg',
    alt: 'Interior perhotelan dan layanan tamu kapal pesiar',
    category: 'Cruise Hospitality',
  },
  2: {
    src: '/images/assessments/test-2-deck-engine.jpg',
    alt: 'Ruang mesin utama kapal niaga dan operasional dek',
    category: 'Deck & Engine',
  },
  3: {
    src: '/images/assessments/test-3-bridge.jpg',
    alt: 'Anjungan navigasi dan kemudi kapal menghadap laut',
    category: 'Bridge Watchkeeping',
  },
  4: {
    src: '/images/assessments/test-4-tanker.jpg',
    alt: 'Kapal tanker komersial berlayar di perairan laut lepas',
    category: 'Tanker & IMDG',
  },
  5: {
    src: '/images/assessments/test-5-offshore.jpg',
    alt: 'Kapal pendukung lepas pantai dengan sistem dynamic positioning',
    category: 'Offshore & DP',
  },
  6: {
    src: '/images/assessments/test-6-container.jpg',
    alt: 'Kapal kontainer dan derek pelabuhan di terminal internasional',
    category: 'Container & Bulk',
  },
};

// Section 02: Sticky Editorial Storytelling Chapters (FIND Real Estate inspired)
const STORY_CHAPTERS = [
  {
    number: '01',
    eyebrow: 'Cruise Hospitality & Guest Services',
    title: 'Komunikasi layanan tamu standar kapal pesiar internasional.',
    description:
      'Mengukur ketepatan tata bahasa, kosakata operasional, dan respons profesional untuk kru Food & Beverage, Housekeeping, Culinary, serta Front Office di lingkungan multinasional.',
    focus: 'F&B Service · Housekeeping · Guest Relations',
    image: '/images/assessments/test-1-hospitality.jpg',
    imageAlt: 'Interior ruang perhotelan mewah untuk layanan tamu kapal pesiar',
  },
  {
    number: '02',
    eyebrow: 'Deck & Engine Operations',
    title: 'Terminologi teknis geladak, permesinan, dan operasional kapal.',
    description:
      'Menguji penguasaan instruksi harian geladak, pemeliharaan kamar mesin, koordinasi bongkar muat, serta pembacaan prosedur keselamatan kerja di atas kapal.',
    focus: 'Deck Crew · Engine Room · Cargo Operations',
    image: '/images/assessments/test-2-deck-engine.jpg',
    imageAlt: 'Ruang mesin diesel utama kapal maritim',
  },
  {
    number: '03',
    eyebrow: 'Safety & IMO SMCP',
    title: 'Kejelasan instruksi darurat dan kepatuhan keselamatan laut.',
    description:
      'Mengevaluasi pemahaman Standard Marine Communication Phrases (SMCP), perintah latihan darurat SOLAS, evakuasi muster station, serta koordinasi perangkat keselamatan jiwa.',
    focus: 'SOLAS Drills · Muster Station · Emergency Commands',
    image: '/images/maritime/story-safety-smcp.jpg',
    imageAlt: 'Sekoci penyelamat dan stasiun keselamatan pada sisi kapal pesiar',
  },
  {
    number: '04',
    eyebrow: 'Bridge Communication & Listening',
    title: 'Evaluasi audio listening dan protokol komunikasi radio VHF.',
    description:
      'Simulasi audio terstandarisasi untuk melatih ketepatan pendengaran aksen internasional, pelafalan frasa navigasi, serta angka dan waktu maritim secara presisi.',
    focus: 'VHF Radio · Audio Listening · Pronunciation',
    image: '/images/maritime/story-listening-cbt.jpg',
    imageAlt: 'Konsol radar navigasi dan komunikasi radio di anjungan kapal',
  },
];

// Section 04: Official 6-Category Structure (matches existing question bank rules)
const ASSESSMENT_STRUCTURE = [
  {
    code: '01',
    category: 'Grammar',
    focus: 'Struktur kalimat operasional, tenses, preposisi navigasi, dan instruksi kerja.',
    questions: 15,
    share: 25,
  },
  {
    code: '02',
    category: 'Vocabulary',
    focus: 'Terminologi perhotelan kapal pesiar, geladak, kamar mesin, dan keselamatan.',
    questions: 15,
    share: 25,
  },
  {
    code: '03',
    category: 'Pronunciation',
    focus: 'Pengenalan tekanan kata dan bunyi istilah maritim dalam komunikasi lisan.',
    questions: 9,
    share: 15,
  },
  {
    code: '04',
    category: 'Reading Comprehension',
    focus: 'Pemahaman prosedur tertulis, memo operasional, dan instruksi keselamatan.',
    questions: 8,
    share: 13,
  },
  {
    code: '05',
    category: 'Listening Audio',
    focus: 'Simulasi transmisi radio VHF dan percakapan operasional kru berbasis audio.',
    questions: 7,
    share: 12,
  },
  {
    code: '06',
    category: 'Time & Numbers',
    focus: 'Ketepatan pembacaan waktu 24 jam, koordinat, takaran, dan angka prosedural.',
    questions: 6,
    share: 10,
  },
];

// Existing FAQS preserved verbatim
const FAQS = [
  {
    q: 'Apakah sertifikat hasil ujian dapat diverifikasi oleh agensi kapal pesiar?',
    a: 'Ya! Setiap sertifikat yang diterbitkan memiliki Kode Unik & QR Code resmi yang dapat dipindai (scan) atau dicek secara langsung melalui menu Verifikasi Sertifikat selama 24/7.',
  },
  {
    q: 'Bagaimana pembagian materi 60 soal dalam setiap simulasi ujian?',
    a: 'Materi terdiri dari 6 kategori terstandarisasi: Grammar (15 soal), Vocabulary (15 soal), Time & Numbers (6 soal), Reading Comprehension (8 soal), Pronunciation (9 soal), dan Listening Audio (7 soal).',
  },
  {
    q: 'Berapa standar nilai kelulusan (passing grade)?',
    a: 'Standar minimum kelulusan resmi adalah 70% (Level B2 ke atas). Nilai akhir dihitung secara otomatis dan dipetakan ke skala CEFR internasional dari A1 hingga C2.',
  },
  {
    q: 'Apakah simulasi ujian paket #1 benar-benar gratis?',
    a: 'Ya, Paket Marlins Test #1 (Hospitality & Maritime English) 100% gratis untuk semua peserta didik tanpa perlu memasukkan metode pembayaran apa pun.',
  },
];

export default function LandingPage() {
  const { user, isAdmin } = useAuth();
  const [tests, setTests] = useState<MarlintTest[]>(DEFAULT_6_TESTS);
  const [activeFilter, setActiveFilter] = useState<'all' | 'free' | 'specialist'>('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeStory, setActiveStory] = useState<number>(0);

  const pageRef = useRef<HTMLDivElement>(null);

  // Preserve exact Supabase catalog fetching
  useEffect(() => {
    async function loadTests() {
      try {
        const { data } = await supabase
          .from('marlint_tests')
          .select('*')
          .eq('is_active', true)
          .order('test_number', { ascending: true })
          .limit(6);

        if (data && data.length > 0) {
          setTests(data.slice(0, 6) as MarlintTest[]);
        } else {
          setTests(DEFAULT_6_TESTS);
        }
      } catch (e) {
        console.error('Error loading tests:', e);
        setTests(DEFAULT_6_TESTS);
      }
    }

    loadTests();
  }, []);

  // Coordinated GSAP + ScrollTrigger choreography with matchMedia & prefers-reduced-motion safety
  useEffect(() => {
    if (!pageRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Coordinated Hero Entrance Timeline
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        heroTl
          .fromTo(
            '.hero-bg-img',
            { scale: 1.12, opacity: 0.25 },
            { scale: 1.02, opacity: 0.48, duration: 1.4, ease: 'power2.out' }
          )
          .fromTo(
            '.hero-line-inner',
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.95, stagger: 0.1 },
            '-=1.05'
          )
          .fromTo(
            '.hero-fade',
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, stagger: 0.08 },
            '-=0.55'
          );

        // 2. Hero Scroll-Scrubbed Parallax & Typography Shift (Desktop)
        mm.add('(min-width: 1024px)', () => {
          gsap.to('.hero-bg-img', {
            yPercent: 14,
            scale: 1.1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero-section',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });

          gsap.to('.hero-content-parallax', {
            y: -48,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero-section',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });

          // 3. Sticky Storytelling Chapter Triggers (Zero Scroll Hijacking)
          STORY_CHAPTERS.forEach((_, index) => {
            const chapterEl = document.querySelector(`[data-story-chapter="${index}"]`);
            if (!chapterEl) return;
            ScrollTrigger.create({
              trigger: chapterEl,
              start: 'top center',
              end: 'bottom center',
              onEnter: () => setActiveStory(index),
              onEnterBack: () => setActiveStory(index),
            });
          });
        });

        // 4. Section Editorial Reveals
        gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.78,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });

        // 5. Clip-Path Image Mask Reveals
        gsap.utils.toArray<HTMLElement>('.gsap-clip-reveal').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(8% 0% 8% 0% round 16px)', opacity: 0.6 },
            {
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              opacity: 1,
              duration: 0.95,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 84%',
                once: true,
              },
            }
          );
        });

        // 6. Assessment Structure Proportion Bars
        gsap.utils.toArray<HTMLElement>('.structure-bar-fill').forEach((bar) => {
          const targetWidth = bar.dataset.width || '0%';
          gsap.fromTo(
            bar,
            { width: '0%' },
            {
              width: targetWidth,
              duration: 0.9,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: '.structure-table',
                start: 'top 82%',
                once: true,
              },
            }
          );
        });

        // 7. Oversized Footer Wordmark Subtle Reveal
        gsap.fromTo(
          '.footer-wordmark',
          { yPercent: 28, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.editorial-footer',
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, pageRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  // Refresh ScrollTrigger measurements when filter changes layout height
  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(id);
  }, [activeFilter, tests]);

  const filteredTests = tests.filter((t) => {
    if (activeFilter === 'free') return t.is_free || t.test_number === 1;
    if (activeFilter === 'specialist') return !t.is_free && t.test_number > 1;
    return true;
  });

  const primaryCtaHref = user
    ? isAdmin
      ? '/admin/dashboard'
      : '/student/dashboard'
    : '/student/test/1';

  const primaryCtaLabel = user
    ? isAdmin
      ? 'Buka Portal Admin'
      : 'Buka Dashboard Siswa'
    : 'Mulai Ujian Gratis (Paket #1)';

  return (
    <SmoothScrollProvider>
      <div
        ref={pageRef}
        className="min-h-screen bg-[#F6F8FB] text-[#0F172A] flex flex-col font-sans antialiased overflow-x-clip"
      >
        <PublicNavbar />

        {/* =========================================================================
            SECTION 01 — CINEMATIC MARITIME HERO (No Dashboard Clutter)
            ========================================================================= */}
        <section
          data-cursor-theme="dark"
          className="hero-section relative min-h-[92vh] flex flex-col justify-end bg-[#081B32] text-white overflow-hidden"
        >
          {/* Full-bleed Aerial Cruise Ship Photography */}
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
            <img
              src="/images/cruise-hero.jpg"
              alt="Kapal pesiar melintasi laut biru dari sudut udara"
              className="hero-bg-img w-full h-full object-cover object-center opacity-48 will-change-transform"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081B32] via-[#081B32]/58 to-[#081B32]/45" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#081B32]/85 via-[#081B32]/35 to-transparent" />
          </div>

          <div className="hero-content-parallax relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-14 sm:pb-20 will-change-transform">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              {/* Editorial Display Headline & Actions */}
              <div className="lg:col-span-9 space-y-7">
                <p className="hero-fade text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-sky-300">
                  LTE Cruise Training Center · Maritime English Assessment
                </p>

                <h1 className="font-heading text-editorial-hero font-bold text-white">
                  <span className="block overflow-hidden pb-1">
                    <span className="hero-line-inner inline-block">Your journey</span>
                  </span>
                  <span className="block overflow-hidden pb-1">
                    <span className="hero-line-inner inline-block text-sky-200">
                      starts at sea.
                    </span>
                  </span>
                </h1>

                <p className="hero-fade text-base sm:text-lg text-slate-200/90 max-w-xl leading-relaxed font-normal">
                  Persiapkan kompetensi Bahasa Inggris untuk karier perhotelan dan kapal pesiar internasional melalui platform asesmen Marlins Test terstandarisasi.
                </p>

                <div className="hero-fade flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <Magnetic>
                    <Link
                      href={primaryCtaHref}
                      data-cursor-label="START"
                      className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
                    >
                      <span>{primaryCtaLabel}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Magnetic>

                  <Magnetic>
                    <Link
                      href="/verify"
                      data-cursor-label="VERIFY"
                      className="w-full sm:w-auto group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white/10 hover:bg-white/18 backdrop-blur-sm text-white border border-white/25 text-sm font-medium transition-colors"
                    >
                      <QrCode className="w-4 h-4 text-sky-300" />
                      <span>Verifikasi Sertifikat</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </Link>
                  </Magnetic>
                </div>
              </div>

              {/* Minimal Editorial Scroll Cue */}
              <div className="hero-fade lg:col-span-3 hidden lg:flex flex-col items-end justify-end pb-2">
                <a
                  href="#competencies"
                  className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-slate-300 hover:text-white transition-colors group"
                >
                  <span>Gulir ke bawah</span>
                  <span className="w-8 h-8 rounded-full border border-white/25 flex items-center justify-center group-hover:border-white transition-colors">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Subtle Editorial Rhythm Strip */}
        <KineticMarquee
          dark
          items={[
            'LTE CRUISE TRAINING CENTER',
            'MARLINS ENGLISH ASSESSMENT',
            'CRUISE HOSPITALITY & MARINE',
            'IMO STCW & SMCP VOCABULARY',
            'CEFR LEVEL MAPPING',
            'DIGITAL QR VERIFICATION',
          ]}
        />

        {/* =========================================================================
            SECTION 02 — MARITIME COMPETENCY STORYTELLING (Sticky Editorial Split)
            ========================================================================= */}
        <section
          id="competencies"
          className="bg-white border-b border-slate-200 py-20 sm:py-28 lg:py-32"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section Intro */}
            <div className="gsap-reveal grid grid-cols-1 lg:grid-cols-12 gap-6 pb-14 lg:pb-20 border-b border-slate-200">
              <div className="lg:col-span-7 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                  01 / Ruang Lingkup Kompetensi
                </span>
                <h2 className="font-heading text-editorial-section font-bold text-[#081B32]">
                  Dirancang untuk realitas komunikasi di atas kapal.
                </h2>
              </div>
              <div className="lg:col-span-5 flex items-end">
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Setiap paket simulasi mengukur kecakapan komunikasi nyata yang dibutuhkan kru perhotelan kapal pesiar maupun personel dek dan kamar mesin.
                </p>
              </div>
            </div>

            {/* Desktop Sticky Split Composition */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-14 pt-16 items-start">
              {/* Left 6 Cols: Sticky Photographic Frame with Crossfade */}
              <div className="lg:col-span-6 sticky top-24">
                <div
                  data-cursor-theme="dark"
                  className="relative aspect-[4/4.6] max-h-[72vh] w-full rounded-2xl overflow-hidden bg-[#081B32] border border-slate-200 shadow-[0_24px_60px_-28px_rgba(8,27,50,0.3)]"
                >
                  {STORY_CHAPTERS.map((chapter, idx) => (
                    <div
                      key={chapter.number}
                      aria-hidden={activeStory !== idx}
                      className={`absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        activeStory === idx
                          ? 'opacity-100 scale-100 z-10'
                          : 'opacity-0 scale-105 z-0 pointer-events-none'
                      }`}
                    >
                      <img
                        src={chapter.image}
                        alt={chapter.imageAlt}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#081B32]/85 via-[#081B32]/15 to-transparent" />
                      <div className="absolute bottom-0 inset-x-0 p-7 text-white flex items-end justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300">
                            {chapter.eyebrow}
                          </span>
                          <p className="text-sm text-slate-100 font-medium">{chapter.focus}</p>
                        </div>
                        <span className="font-mono text-xs text-white/75 tabular-nums">
                          {chapter.number} / 04
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 6 Cols: Scrolling Editorial Chapters */}
              <div className="lg:col-span-6 divide-y divide-slate-200">
                {STORY_CHAPTERS.map((chapter, idx) => {
                  const isActive = activeStory === idx;
                  return (
                    <article
                      key={chapter.number}
                      data-story-chapter={idx}
                      onMouseEnter={() => setActiveStory(idx)}
                      className={`min-h-[48vh] flex flex-col justify-center py-14 first:pt-4 transition-opacity duration-500 ${
                        isActive ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                      }`}
                    >
                      <div className="space-y-4 max-w-lg">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-semibold text-[#0284C7]">
                            {chapter.number}
                          </span>
                          <span className="h-px w-8 bg-slate-300" />
                          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                            {chapter.eyebrow}
                          </span>
                        </div>

                        <h3 className="font-heading text-2xl xl:text-3xl font-bold text-[#081B32] leading-snug">
                          {chapter.title}
                        </h3>

                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                          {chapter.description}
                        </p>

                        <p className="pt-2 text-xs font-medium text-[#102A43]">
                          {chapter.focus}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Mobile & Tablet Clean Stacked Editorial Layout */}
            <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-8 pt-12">
              {STORY_CHAPTERS.map((chapter) => (
                <article key={chapter.number} className="gsap-reveal space-y-4">
                  <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                    <img
                      src={chapter.image}
                      alt={chapter.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0284C7]">
                      <span className="font-mono">{chapter.number}</span>
                      <span>·</span>
                      <span>{chapter.eyebrow}</span>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-[#081B32]">
                      {chapter.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{chapter.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 03 — ASSESSMENT CATALOG (Editorial Photographic Cards)
            ========================================================================= */}
        <section id="tests" className="py-20 sm:py-28 bg-[#F6F8FB] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Header & Existing Filter Controls */}
            <div className="gsap-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
              <div className="space-y-3 max-w-2xl">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                  02 / Katalog Paket Asesmen
                </span>
                <h2 className="font-heading text-editorial-section font-bold text-[#081B32]">
                  Paket Ujian Marlins Test
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Pilih simulasi sesuai bidang tugas perhotelan kapal pesiar atau spesialisasi operasional pelayaran Anda.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter paket ujian"
                className="inline-flex items-center p-1 rounded-lg bg-white border border-slate-200 self-start"
              >
                {(
                  [
                    { id: 'all', label: 'Semua (6)' },
                    { id: 'free', label: 'Gratis' },
                    { id: 'specialist', label: 'Spesialisasi' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === tab.id}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                      activeFilter === tab.id
                        ? 'bg-[#081B32] text-white'
                        : 'text-slate-600 hover:text-[#081B32]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 6 Photographic Editorial Assessment Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTests.slice(0, 6).map((test) => {
                const isFree = test.is_free || test.test_number === 1;
                const formattedName = test.test_name
                  ? test.test_name.replace(/marlint/gi, 'Marlins')
                  : `Marlins Test ${test.test_number}`;
                const media =
                  TEST_PACKAGE_IMAGES[test.test_number] || TEST_PACKAGE_IMAGES[1];

                return (
                  <article
                    key={test.id}
                    className="group bg-white rounded-xl border border-slate-200 hover:border-[#0284C7]/50 transition-all duration-300 overflow-hidden flex flex-col justify-between shadow-[0_2px_10px_rgba(8,27,50,0.03)] hover:shadow-[0_16px_36px_-18px_rgba(8,27,50,0.16)]"
                  >
                    <div>
                      {/* Photographic Area with Contextual VIEW Cursor */}
                      <Link
                        href={`/student/test/${test.test_number}`}
                        data-cursor-theme="dark"
                        data-cursor-label="VIEW"
                        className="block relative aspect-[16/10] w-full overflow-hidden bg-[#081B32]"
                      >
                        <img
                          src={media.src}
                          alt={media.alt}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#081B32]/75 via-[#081B32]/15 to-transparent" />
                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-md bg-[#081B32]/80 backdrop-blur-sm text-white text-[11px] font-medium">
                            Paket #{test.test_number}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold tabular-nums ${
                              isFree
                                ? 'bg-[#15803D] text-white'
                                : 'bg-white/95 text-[#081B32]'
                            }`}
                          >
                            {isFree ? 'Gratis' : formatPriceIDR(test.price || 49000)}
                          </span>
                        </div>
                        <span className="absolute bottom-3 left-3.5 text-[11px] font-medium tracking-wider uppercase text-sky-200">
                          {media.category}
                        </span>
                      </Link>

                      {/* Essential Metadata & Copy */}
                      <div className="p-6 space-y-3">
                        <h3 className="font-heading text-base font-bold text-[#081B32] leading-snug line-clamp-2 min-h-[44px] group-hover:text-[#0284C7] transition-colors">
                          {formattedName}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-2 min-h-[40px]">
                          {test.description ||
                            'Simulasi ujian standar Marlins untuk evaluasi kecakapan bahasa maritim.'}
                        </p>
                      </div>
                    </div>

                    {/* Specs & Action */}
                    <div className="px-6 pb-6 space-y-4">
                      <div className="flex items-center justify-between pt-3.5 border-t border-slate-100 text-xs text-slate-500 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {test.duration || 60} Menit
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                          {test.total_questions || 60} Soal
                        </span>
                        <span className="font-semibold text-[#15803D]">
                          Pass {test.passing_grade || 70}%
                        </span>
                      </div>

                      <Link
                        href={`/student/test/${test.test_number}`}
                        data-cursor-label="START"
                        className={`w-full inline-flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                          isFree
                            ? 'bg-[#081B32] text-white hover:bg-[#0284C7]'
                            : 'bg-[#F6F8FB] text-[#081B32] border border-slate-200 hover:bg-[#081B32] hover:text-white hover:border-[#081B32]'
                        }`}
                      >
                        <span>{isFree ? 'Mulai Ujian Gratis' : 'Mulai Asesmen'}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Full Catalog Navigation Bar (10 Packages) */}
            <div className="gsap-reveal pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#081B32]">
                  Tersedia 10 paket asesmen lengkap di Portal Siswa
                </p>
                <p className="text-xs text-slate-600">
                  Mencakup simulasi lanjutan untuk seluruh departemen perhotelan kapal pesiar dan pelayaran niaga.
                </p>
              </div>
              <Link
                href="/student/tests"
                data-cursor-label="EXPLORE"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#081B32] hover:bg-[#0284C7] text-white text-xs font-semibold transition-colors shrink-0 self-start sm:self-auto"
              >
                <span>Lihat Katalog Lengkap (10 Paket)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 04 — ASSESSMENT STRUCTURE (Restrained Editorial Table)
            ========================================================================= */}
        <section id="structure" className="py-20 sm:py-28 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left 4 Cols: Concise Structural Summary */}
              <div className="gsap-reveal lg:col-span-4 space-y-6">
                <div className="space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                    03 / Struktur Asesmen
                  </span>
                  <h2 className="font-heading text-editorial-section font-bold text-[#081B32]">
                    Komposisi 60 Soal Terstandarisasi
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Setiap sesi ujian memiliki bobot domain yang konsisten dan dipetakan otomatis ke skala CEFR A1 hingga C2 setelah pengerjaan selesai.
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-200">
                  <div>
                    <dt className="text-xs text-slate-500">Total Butir</dt>
                    <dd className="font-heading text-2xl font-bold text-[#081B32] tabular-nums mt-0.5">
                      60 Soal
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Durasi Simulasi</dt>
                    <dd className="font-heading text-2xl font-bold text-[#081B32] tabular-nums mt-0.5">
                      60 Menit
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Passing Grade</dt>
                    <dd className="font-heading text-2xl font-bold text-[#15803D] tabular-nums mt-0.5">
                      70%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Pemetaan Level</dt>
                    <dd className="font-heading text-2xl font-bold text-[#0284C7] mt-0.5">
                      CEFR A1–C2
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right 8 Cols: Editorial Structure Table */}
              <div className="structure-table lg:col-span-8 border-t border-slate-200 divide-y divide-slate-200">
                {ASSESSMENT_STRUCTURE.map((row) => (
                  <div
                    key={row.code}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-center"
                  >
                    <div className="sm:col-span-4 flex items-baseline gap-3">
                      <span className="font-mono text-xs text-slate-400">{row.code}</span>
                      <span className="font-heading text-base font-semibold text-[#081B32]">
                        {row.category}
                      </span>
                    </div>

                    <p className="sm:col-span-5 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {row.focus}
                    </p>

                    <div className="sm:col-span-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="font-semibold text-[#081B32]">{row.questions} soal</span>
                        <span className="text-slate-400">{row.share}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="structure-bar-fill h-full rounded-full bg-[#0284C7]"
                          data-width={`${(row.questions / 15) * 100}%`}
                          style={{ width: `${(row.questions / 15) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 05 — CERTIFICATE VERIFICATION (Representative Specimen Preview)
            ========================================================================= */}
        <section className="py-20 sm:py-28 bg-[#F6F8FB] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left 6 Cols: Clear Institutional Explanation + CTA */}
              <div className="gsap-reveal lg:col-span-6 space-y-6">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                  04 / Verifikasi Sertifikat Digital
                </span>
                <h2 className="font-heading text-editorial-section font-bold text-[#081B32]">
                  Validasi keaslian dokumen secara langsung melalui kode &amp; QR.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Setiap sertifikat kelulusan yang diterbitkan melalui sistem Marlins Test LTE Cruise dilengkapi nomor seri unik dan tautan verifikasi QR Code yang dapat diperiksa kapan saja melalui portal verifikasi publik.
                </p>

                <div className="pt-2">
                  <Magnetic>
                    <Link
                      href="/verify"
                      data-cursor-label="VERIFY"
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#081B32] hover:bg-[#0284C7] text-white text-sm font-semibold transition-colors"
                    >
                      <QrCode className="w-4 h-4 text-sky-300" />
                      <span>Buka Portal Verifikasi</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </Magnetic>
                </div>
              </div>

              {/* Right 6 Cols: Representative Non-Personal Specimen Mockup */}
              <div className="lg:col-span-6">
                <div className="gsap-clip-reveal relative rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(8,27,50,0.16)]">
                  {/* Explicit Sample Notice Banner */}
                  <div className="flex items-center justify-between gap-2 pb-5 mb-6 border-b border-slate-200">
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/images/lte-cruise-logo.png"
                        alt="Logo LTE Cruise"
                        className="w-8 h-8 object-contain"
                      />
                      <div>
                        <p className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-[#081B32]">
                          Certificate of Proficiency
                        </p>
                        <p className="text-[11px] text-slate-500">
                          LTE Cruise · Marlins English Assessment
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                      Format Specimen
                    </span>
                  </div>

                  {/* Specimen Body (Zero Personal Data) */}
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <span className="text-[11px] uppercase tracking-wider text-slate-400">
                        Participant Name
                      </span>
                      <p className="font-heading text-xl font-bold text-[#081B32]">
                        Nama Peserta Terdaftar
                      </p>
                      <p className="text-xs text-slate-500">
                        Marlins Test — Maritime English Evaluation
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 p-4 rounded-lg bg-[#F6F8FB] border border-slate-200/80">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                          Skor Akhir
                        </span>
                        <span className="font-heading text-lg font-bold text-[#081B32] tabular-nums">
                          ≥ 70%
                        </span>
                      </div>
                      <div className="border-x border-slate-200 px-3">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                          Skala CEFR
                        </span>
                        <span className="font-heading text-lg font-bold text-[#0284C7]">
                          A1 – C2
                        </span>
                      </div>
                      <div className="pl-1">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                          Status
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] mt-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      </div>
                    </div>

                    {/* Specimen Verification Footer */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                      <div className="space-y-0.5">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                          Contoh Format Kode Verifikasi
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#081B32]">
                          MARLINS-X-XXXXXX · VER-XXXXXXXX
                        </span>
                        <span className="text-[11px] text-slate-400 block">
                          Ilustrasi format dokumen — bukan sertifikat aktif.
                        </span>
                      </div>
                      <div
                        aria-hidden="true"
                        className="w-14 h-14 rounded-lg bg-[#081B32] text-white flex items-center justify-center shrink-0"
                      >
                        <QrCode className="w-8 h-8 text-sky-200" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 06 — MINIMALIST EDITORIAL FAQ ACCORDION
            ========================================================================= */}
        <section id="faq" className="py-20 sm:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
              <div className="gsap-reveal lg:col-span-4 lg:sticky lg:top-24 self-start space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
                  05 / Informasi Umum
                </span>
                <h2 className="font-heading text-editorial-section font-bold text-[#081B32]">
                  Pertanyaan yang Sering Diajukan
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Penjelasan mengenai pembagian soal, batas kelulusan, paket gratis, dan validasi sertifikat.
                </p>
              </div>

              <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
                {FAQS.map((faq, index) => {
                  const isOpen = openFaq === index;
                  const panelId = `faq-panel-${index}`;
                  const buttonId = `faq-button-${index}`;
                  return (
                    <div key={index} className="py-6">
                      <button
                        id={buttonId}
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : index)}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        className="w-full flex items-start justify-between gap-6 text-left group"
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="font-mono text-xs font-semibold text-[#0284C7] shrink-0">
                            0{index + 1}
                          </span>
                          <span
                            className={`font-heading text-base sm:text-lg font-semibold transition-colors ${
                              isOpen ? 'text-[#0284C7]' : 'text-[#081B32] group-hover:text-[#0284C7]'
                            }`}
                          >
                            {faq.q}
                          </span>
                        </div>
                        <span
                          className={`mt-0.5 w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-all duration-300 ${
                            isOpen
                              ? 'bg-[#081B32] border-[#081B32] text-white rotate-45'
                              : 'border-slate-200 text-slate-500 group-hover:border-[#081B32] group-hover:text-[#081B32]'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </span>
                      </button>

                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        className="grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                          gridTemplateRows: isOpen ? '1fr' : '0fr',
                          opacity: isOpen ? 1 : 0,
                        }}
                      >
                        <div className="overflow-hidden">
                          <p className="pl-8 pt-3.5 pr-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                            {faq.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 07 — HIGH-CHARACTER DEEP NAVY EDITORIAL FOOTER
            ========================================================================= */}
        <footer
          data-cursor-theme="dark"
          className="editorial-footer bg-[#081B32] text-white pt-16 sm:pt-20 pb-8 mt-auto overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
            {/* Top Footer Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
              <div className="md:col-span-5 space-y-4">
                <Logo
                  size="md"
                  showSubtitle={true}
                  subtitleText="LTE Cruise Training Center"
                  variant="light"
                />
                <p className="text-xs sm:text-sm text-slate-300/80 max-w-sm leading-relaxed">
                  Platform asesmen kecakapan Bahasa Inggris maritim dan perhotelan kapal pesiar untuk peserta didik LTE Cruise.
                </p>
              </div>

              <div className="md:col-span-3 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">
                  Navigasi
                </p>
                <ul className="space-y-2.5 text-sm text-slate-300">
                  <li>
                    <Link href="/#competencies" className="hover:text-white transition-colors">
                      Ruang Lingkup Kompetensi
                    </Link>
                  </li>
                  <li>
                    <Link href="/#tests" className="hover:text-white transition-colors">
                      Paket Ujian Marlins
                    </Link>
                  </li>
                  <li>
                    <Link href="/#structure" className="hover:text-white transition-colors">
                      Struktur 60 Soal
                    </Link>
                  </li>
                  <li>
                    <Link href="/#faq" className="hover:text-white transition-colors">
                      Pertanyaan Umum
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">
                  Akses Portal
                </p>
                <ul className="space-y-2.5 text-sm text-slate-300">
                  <li>
                    <Link href="/verify" className="hover:text-white transition-colors inline-flex items-center gap-1.5">
                      <span>Verifikasi Sertifikat QR</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-sky-300" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/student/tests" className="hover:text-white transition-colors">
                      Katalog Lengkap (10 Paket)
                    </Link>
                  </li>
                  <li>
                    <Link href="/login" className="hover:text-white transition-colors">
                      Masuk Akun Peserta / Staf
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className="hover:text-white transition-colors">
                      Daftar Akun Baru
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Oversized Editorial Brand Display Wordmark */}
            <div className="overflow-hidden pt-2">
              <p
                aria-hidden="true"
                className="footer-wordmark font-heading font-extrabold uppercase tracking-[-0.04em] leading-[0.88] text-white/[0.08] select-none text-[clamp(3.2rem,11.5vw,10.5rem)] whitespace-nowrap"
              >
                MARLINS TEST
              </p>
            </div>

            {/* Bottom Legal Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs text-slate-400">
              <p>
                &copy; {new Date().getFullYear()} LTE Cruise Training Center. Marlins English Assessment System.
              </p>
              <p className="font-mono text-[11px] text-slate-400">
                Hotel &amp; Marine Training Center
              </p>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
