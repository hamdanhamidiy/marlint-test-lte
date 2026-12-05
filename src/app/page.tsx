'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  QrCode,
  ShieldCheck,
  Unlock,
  Lock,
} from 'lucide-react';
import PublicNavbar from '@/components/navbar/PublicNavbar';
import Logo from '@/components/brand/Logo';
import SmoothScrollProvider from '@/components/motion/SmoothScrollProvider';
import { Magnetic } from '@/components/ui/MotionPrimitives';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { useAuth } from '@/lib/context/AuthContext';
import { getAssessmentMedia } from '@/components/student/assessmentMedia';
import {
  CruiseShipWireframeSVG,
  NauticalRadarDialSVG,
} from '@/components/art/MaritimeArt';

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_TESTS: MarlintTest[] = [
  {
    id: 'test-1',
    test_number: 1,
    test_name: 'Marlins Test 1 – Cruise Hospitality & Maritime English',
    description:
      'Asesmen diagnostik dasar untuk departemen Food & Beverage, Housekeeping, dan layanan tamu kapal pesiar.',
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
    test_name: 'Marlins Test 2 – F&B Service & Dining Communication',
    description:
      'Komunikasi ruang makan formal, pemesanan menu internasional, dan standar layanan tamu kapal pesiar.',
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
    test_name: 'Marlins Test 3 – Pre-Intermediate Maritime Communication',
    description:
      'Dialog operasional harian, koordinasi antardepartemen, dan protokol komunikasi standar kapal.',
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
    test_name: 'Marlins Test 4 – Housekeeping & Public Area Operations',
    description:
      'Kosakata tata graha kabin, manajemen linen, laundry, dan inspeksi kebersihan area penumpang.',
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
    test_name: 'Marlins Test 5 – Hospitality Safety & Deck Procedures',
    description:
      'Prosedur keselamatan penumpang, briefing darurat SOLAS, dan instruksi evakuasi di geladak kapal.',
    duration: 60,
    total_questions: 60,
    passing_grade: 70,
    is_free: false,
    price: 49000,
    is_active: true,
    created_at: new Date().toISOString(),
  } as MarlintTest,
  {
    id: 'test-6',
    test_number: 6,
    test_name: 'Marlins Test 6 – Maritime Culinary & Galley Operations',
    description:
      'Terminologi dapur kapal, koordinasi brigade galley, sanitasi bahan makanan, dan standar penyajian.',
    duration: 60,
    total_questions: 60,
    passing_grade: 70,
    is_free: false,
    price: 49000,
    is_active: true,
    created_at: new Date().toISOString(),
  } as MarlintTest,
];

const EDITORIAL_CHAPTERS = [
  {
    num: '01',
    tag: 'MARITIME ENGLISH & SMCP',
    title: 'Komunikasi presisi untuk lingkungan kerja lintas negara.',
    body: 'Pelajari tata bahasa maritim, kosakata operasional, angka dan waktu standar 24 jam, serta latihan audio VHF berbasis Standard Marine Communication Phrases.',
    image: '/images/maritime/story-listening-cbt.jpg',
    alt: 'Ruang anjungan kapal dengan perangkat navigasi dan komunikasi radio maritim',
  },
  {
    num: '02',
    tag: 'CRUISE HOSPITALITY',
    title: 'Dirancang khusus untuk jalur karier perhotelan kapal pesiar.',
    body: 'Materi asesmen dipetakan untuk departemen Food & Beverage Service, Barista & Wine, Housekeeping, Cabin Steward, hingga Culinary Galley.',
    image: '/images/assessments/v4/test-02.jpg',
    alt: 'Pramusaji kapal pesiar menyajikan hidangan fine dining kepada tamu di ruang makan',
  },
  {
    num: '03',
    tag: 'VERIFIED CREDENTIAL',
    title: 'Hasil transparan, level CEFR, dan verifikasi QR real-time.',
    body: 'Setiap sesi menghasilkan analisis skor per kategori, pemetaan kemahiran A1 hingga C2, pembahasan soal lengkap, serta sertifikat digital dengan kode verifikasi publik.',
    image: '/images/assessments/test-10-maritime-master.jpg',
    alt: 'Grand Lobby kapal pesiar samudra internasional',
  },
];

const STRUCTURE_DOMAINS = [
  { code: '01', name: 'Grammar', count: '15 soal', desc: 'Struktur kalimat instruksi kerja, tenses operasional, dan preposisi maritim.' },
  { code: '02', name: 'Vocabulary', count: '15 soal', desc: 'Istilah perhotelan kapal pesiar, geladak, galley, serta keselamatan kerja.' },
  { code: '03', name: 'Time & Numbers', count: '10 soal', desc: 'Format waktu 24 jam, jadwal pelayaran, kuantitas logistik, dan koordinat.' },
  { code: '04', name: 'Reading', count: '10 soal', desc: 'Pemahaman prosedur keselamatan, pengumuman kabin, dan dokumen operasional.' },
  { code: '05', name: 'Listening VHF', count: '10 soal', desc: 'Audio percakapan kru, layanan tamu, dan instruksi darurat standar SMCP.' },
];

const FAQ_ITEMS = [
  {
    q: 'Apakah saya bisa langsung mencoba asesmen secara gratis?',
    a: 'Ya. Setelah mendaftar akun peserta, Paket Marlins Test 1 (60 soal lengkap) langsung terbuka gratis agar Anda dapat mengukur level awal sebelum mengambil paket lanjutan.',
  },
  {
    q: 'Berapa batas skor minimal untuk menerbitkan sertifikat digital?',
    a: 'Ambang kelulusan standar sistem adalah 70%. Peserta yang mencapai skor minimal 70% akan otomatis memperoleh sertifikat digital beserta kode verifikasi QR.',
  },
  {
    q: 'Bagaimana cara membuka akses Paket 2 sampai Paket 10?',
    a: 'Anda dapat membuka paket melalui pembayaran QRIS langsung di portal siswa atau memasukkan kode token/voucher resmi dari LTE Cruise Training Center.',
  },
  {
    q: 'Bagaimana agensi memverifikasi keaslian sertifikat peserta?',
    a: 'Cukup pindai QR Code pada lembar sertifikat atau masukkan nomor sertifikat di halaman Verifikasi Publik (/verify) kapan saja tanpa perlu login.',
  },
];

export default function LandingPage() {
  const { user, isAdmin } = useAuth();
  const [tests, setTests] = useState<MarlintTest[]>(FALLBACK_TESTS);
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadPublicTests() {
      try {
        const { data } = await supabase
          .from('marlint_tests')
          .select('*')
          .eq('is_active', true)
          .order('test_number', { ascending: true })
          .limit(6);

        if (data && data.length > 0) {
          setTests(data as MarlintTest[]);
        }
      } catch {}
    }
    loadPublicTests();
  }, []);

  // Coordinated GSAP & ScrollTrigger animations (FIND x Transix x TechSphere)
  useEffect(() => {
    if (!pageRef.current || typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // 1. Hero Entrance Timeline
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTl
        .from('.hero-line-inner', {
          yPercent: 108,
          duration: 0.85,
          stagger: 0.09,
          clearProps: 'transform',
        })
        .from(
          '.hero-fade-up',
          {
            y: 18,
            opacity: 0,
            duration: 0.65,
            stagger: 0.07,
            clearProps: 'transform,opacity',
          },
          '-=0.5'
        )
        .from(
          '.hero-panel-mask',
          {
            clipPath: 'inset(14% 0% 0% 0%)',
            opacity: 0,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power4.inOut',
            clearProps: 'clipPath,opacity',
          },
          '-=0.65'
        );

      // 2. Scroll-scrubbed oversized background word
      gsap.to('.hero-bg-word', {
        xPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.1,
        },
      });

      // 3. Scroll-driven image masking & subtle image parallax on editorial chapters
      gsap.utils.toArray<HTMLElement>('.story-mask-frame').forEach((frame) => {
        gsap.from(frame, {
          clipPath: 'inset(12% 0% 12% 0%)',
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: frame,
            start: 'top 82%',
            once: true,
          },
        });

        const img = frame.querySelector('img');
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.08, yPercent: -3 },
            {
              scale: 1,
              yPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            }
          );
        }
      });

      // 4. Scroll-scrubbed horizontal typography band
      gsap.to('.swiss-scrub-marquee', {
        xPercent: -14,
        ease: 'none',
        scrollTrigger: {
          trigger: '.swiss-scrub-band',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });

      // 5. Controlled stagger reveals for sections
      gsap.utils.toArray<HTMLElement>('.v3-reveal-block').forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // 6. Oversized Footer Display Reveal
      gsap.from('.footer-brand-display', {
        yPercent: 45,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.footer-section',
          start: 'top 88%',
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const primaryCtaHref = user
    ? isAdmin
      ? '/admin/dashboard'
      : '/student/dashboard'
    : '/register';
  const primaryCtaLabel = user ? 'Buka Portal Asesmen' : 'Mulai Asesmen Gratis';

  const featuredTest = tests[activePreviewIdx] || tests[0];
  const featuredMedia = getAssessmentMedia(featuredTest?.test_number || 1);

  return (
    <SmoothScrollProvider>
      <div ref={pageRef} className="min-h-screen bg-[#F6F7F9] text-[#171C29] font-sans overflow-x-clip">
        <PublicNavbar />

        {/* ================================================================
            SECTION 1 — ASYMMETRIC ROYAL BLUE SWISS HERO (Transix × TechSphere)
        ================================================================ */}
        <section
          data-cursor-theme="dark"
          className="hero-section relative bg-[#2949B8] text-white pt-24 sm:pt-28 lg:pt-32 pb-0 overflow-hidden bg-swiss-grid-dark"
        >
          {/* Oversized Translucent Display Word Behind Right Composition (TechSphere Direction) */}
          <div
            aria-hidden="true"
            className="hero-bg-word pointer-events-none select-none absolute top-[18%] right-[-4%] font-heading font-bold text-[120px] sm:text-[180px] lg:text-[240px] leading-none tracking-[-0.05em] text-white/[0.06] whitespace-nowrap"
          >
            VOYAGE
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pb-14 lg:pb-16">
              {/* Left 6 Cols: Oversized Swiss Typography & Transix-inspired CTAs */}
              <div className="lg:col-span-6 space-y-7 relative z-10">
                <div className="hero-fade-up inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#E8EDFC]">
                  <span className="w-6 h-[1.5px] bg-[#D8B66B]" />
                  <span>LTE Cruise · Maritime English Assessment</span>
                </div>

                <h1 className="font-heading text-editorial-hero font-semibold text-white tracking-[-0.035em] leading-[0.98]">
                  <span className="block overflow-hidden pb-1">
                    <span className="hero-line-inner block">Navigate your</span>
                  </span>
                  <span className="block overflow-hidden pb-1">
                    <span className="hero-line-inner block">
                      future <span className="text-[#E8EDFC]">at sea.</span>
                    </span>
                  </span>
                </h1>

                <p className="hero-fade-up text-sm sm:text-base text-blue-100/90 max-w-lg leading-relaxed">
                  Platform asesmen Bahasa Inggris maritim dan perhotelan kapal pesiar terstruktur dengan pemetaan level CEFR serta sertifikat digital terverifikasi QR.
                </p>

                <div className="hero-fade-up flex flex-wrap items-center gap-3.5 pt-2">
                  <Magnetic>
                    <Link
                      href={primaryCtaHref}
                      data-cursor-label="MULAI"
                      className="group inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-[#09132E] hover:bg-[#101D42] text-white text-xs sm:text-sm font-semibold transition-colors border border-white/15"
                    >
                      <span>{primaryCtaLabel}</span>
                      <span className="w-8 h-8 rounded-full bg-white text-[#101D42] flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </Link>
                  </Magnetic>

                  <Link
                    href="/verify"
                    data-cursor-label="CEK QR"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-medium transition-colors"
                  >
                    <QrCode className="w-4 h-4 text-[#D8B66B]" />
                    <span>Verifikasi Sertifikat</span>
                  </Link>
                </div>
              </div>

              {/* Right 6 Cols: Layered Photographic Panels + Deep Navy Wireframe Vessel Slice */}
              <div className="lg:col-span-6 relative z-10">
                <div className="grid grid-cols-12 gap-3 sm:gap-4 items-stretch">
                  {/* Tall Deep Navy Technical Wireframe Column (Transix Inspired) */}
                  <div className="hero-panel-mask col-span-5 bg-[#09132E] border border-white/10 p-4 sm:p-5 flex flex-col justify-between min-h-[300px] sm:min-h-[380px] relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D8B66B]">
                        CBT · 01–10
                      </span>
                      <span className="w-2 h-2 rounded-full bg-[#D8B66B]" />
                    </div>

                    <div className="my-auto py-4 flex flex-col items-center gap-4">
                      <NauticalRadarDialSVG
                        levelLabel="CEFR"
                        className="w-24 h-24 sm:w-28 sm:h-28 text-white"
                      />
                      <CruiseShipWireframeSVG className="w-full h-auto text-blue-200/85" />
                    </div>

                    <div className="pt-3 border-t border-white/10">
                      <p className="font-mono text-[10px] text-blue-200/75 uppercase tracking-wider">
                        60 Soal · 60 Menit
                      </p>
                      <p className="text-xs font-medium text-white mt-0.5">
                        Passing Grade 70%
                      </p>
                    </div>
                  </div>

                  {/* Layered Maritime Photography Stack (TechSphere Inspired) */}
                  <div className="col-span-7 flex flex-col gap-3 sm:gap-4">
                    <Link
                      href={primaryCtaHref}
                      data-cursor-label="JELAJAHI"
                      className="hero-panel-mask relative flex-1 min-h-[185px] sm:min-h-[225px] overflow-hidden bg-[#101D42] group block"
                    >
                      <img
                        src="/images/cruise-hero.jpg"
                        alt="Kapal pesiar samudra berlayar di perairan biru terbuka"
                        className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#09132E]/70 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between">
                        <span className="text-xs font-semibold text-white">
                          Cruise Hospitality Track
                        </span>
                        <span className="font-mono text-[10px] text-[#E8EDFC] bg-[#2949B8]/90 px-2 py-0.5">
                          A1 – C2
                        </span>
                      </div>
                    </Link>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                      <div
                        data-cursor-label="LIHAT"
                        className="hero-panel-mask relative h-[125px] sm:h-[140px] overflow-hidden bg-[#101D42]"
                      >
                        <img
                          src="/images/assessments/v4/test-01.jpg"
                          alt="Kru perhotelan kapal pesiar menyambut penumpang"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="hero-panel-mask bg-[#4866E8] p-4 flex flex-col justify-between h-[125px] sm:h-[140px]">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-blue-100">
                          Departemen
                        </span>
                        <div>
                          <p className="font-heading text-2xl sm:text-3xl font-bold text-white leading-none tabular-nums">
                            10
                          </p>
                          <p className="text-[11px] text-blue-100 mt-1 leading-tight">
                            Paket simulasi Marlins aktif
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Flush Swiss Color-Blocked Bento Strip Anchored at Hero Base */}
            <div className="grid grid-cols-1 md:grid-cols-12 border-t border-white/15">
              <div className="md:col-span-5 bg-white text-[#101D42] p-6 sm:p-8 flex flex-col justify-between gap-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2949B8]">
                  01 · Evaluasi Terukur
                </span>
                <div className="space-y-2">
                  <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#101D42] tracking-[-0.02em]">
                    Pemetaan Kemahiran Bahasa Inggris Maritim Secara Objektif.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#667085] leading-relaxed">
                    Setiap jawaban terekam otomatis, dilengkapi skor per domain dan pembahasan terperinci.
                  </p>
                </div>
              </div>

              <div className="md:col-span-4 bg-[#101D42] text-white p-6 sm:p-8 flex flex-col justify-between gap-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D8B66B]">
                  02 · Jalur Perhotelan
                </span>
                <div className="space-y-2">
                  <h2 className="font-heading text-lg sm:text-xl font-semibold text-white">
                    F&amp;B, Housekeeping &amp; Culinary Galley
                  </h2>
                  <p className="text-xs text-blue-100/80 leading-relaxed">
                    Materi soal selaras dengan skenario layanan tamu, sanitasi, dan protokol keselamatan kapal.
                  </p>
                </div>
              </div>

              <div className="md:col-span-3 bg-[#4866E8] text-white p-6 sm:p-8 flex flex-col justify-between gap-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-100">
                  03 · Akses Awal
                </span>
                <div className="space-y-3">
                  <p className="font-heading text-2xl font-bold text-white leading-tight">
                    Paket #1 Gratis
                  </p>
                  <Link
                    href={primaryCtaHref}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#E8EDFC] transition-colors"
                  >
                    <span>Coba sekarang</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 2 — EDITORIAL STORYTELLING (#competencies — FIND Motion)
        ================================================================ */}
        <section id="competencies" className="py-20 sm:py-28 bg-[#F6F7F9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 sm:space-y-24">
            <div className="v3-reveal-block grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#DDE2EC]">
              <div className="lg:col-span-7 space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#2949B8]">
                  Editorial Overview
                </p>
                <h2 className="font-heading text-editorial-section font-semibold text-[#101D42] tracking-[-0.03em]">
                  Standar pelatihan kru kapal pesiar modern.
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm sm:text-base text-[#667085] leading-relaxed">
                Dirancang untuk menjembatani kurikulum pelatihan perhotelan maritim LTE Cruise dengan standar evaluasi internasional.
              </p>
            </div>

            <div className="space-y-20 sm:space-y-28">
              {EDITORIAL_CHAPTERS.map((chapter, idx) => {
                const isReversed = idx % 2 === 1;
                return (
                  <div
                    key={chapter.num}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                  >
                    <div
                      className={`lg:col-span-7 ${isReversed ? 'lg:order-2' : ''}`}
                    >
                      <div
                        data-cursor-label="LIHAT"
                        className="story-mask-frame relative aspect-[16/10] overflow-hidden bg-[#09132E]"
                      >
                        <img
                          src={chapter.image}
                          alt={chapter.alt}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    <div
                      className={`v3-reveal-block lg:col-span-5 space-y-4 ${
                        isReversed ? 'lg:order-1' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 font-mono text-xs text-[#2949B8]">
                        <span className="font-bold">{chapter.num}</span>
                        <span className="w-8 h-[1px] bg-[#2949B8]/40" />
                        <span className="tracking-[0.12em] uppercase text-[11px]">
                          {chapter.tag}
                        </span>
                      </div>

                      <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-[#101D42] tracking-[-0.025em] leading-snug">
                        {chapter.title}
                      </h3>

                      <p className="text-sm sm:text-[15px] text-[#667085] leading-relaxed">
                        {chapter.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Scroll-Scrubbed Typographic Rhythm Band */}
        <div
          aria-hidden="true"
          className="swiss-scrub-band py-8 border-y border-[#DDE2EC] bg-white overflow-hidden select-none"
        >
          <div className="swiss-scrub-marquee flex items-center gap-10 whitespace-nowrap font-heading text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#101D42]/15">
            <span>PRECISION</span>
            <span className="text-[#2949B8]">·</span>
            <span>MARITIME ENGLISH</span>
            <span className="text-[#2949B8]">·</span>
            <span>CEFR A1–C2</span>
            <span className="text-[#2949B8]">·</span>
            <span>CRUISE HOSPITALITY</span>
            <span className="text-[#2949B8]">·</span>
            <span>SMCP VERIFIED</span>
            <span className="text-[#2949B8]">·</span>
            <span>LTE CRUISE</span>
          </div>
        </div>

        {/* ================================================================
            SECTION 3 — ASSESSMENT CATALOG EDITORIAL SHOWCASE (#tests)
        ================================================================ */}
        <section id="tests" className="py-20 sm:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="v3-reveal-block flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#2949B8]">
                  Assessment Catalog
                </p>
                <h2 className="font-heading text-editorial-section font-semibold text-[#101D42] tracking-[-0.03em]">
                  Paket ujian Marlins.
                </h2>
              </div>

              <Link
                href={user ? '/student/tests' : '/register'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#101D42] hover:bg-[#2949B8] text-white text-xs sm:text-[13px] font-semibold transition-colors w-fit"
              >
                <span>Buka seluruh 10 paket</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Asymmetric Interactive Showcase: Left Royal-Blue + Photo Preview, Right Swiss Directory List */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left 5 cols: Active Featured Assessment Visual Card */}
              <div className="lg:col-span-5 bg-[#2949B8] text-white rounded-lg overflow-hidden flex flex-col justify-between">
                <Link
                  href={user ? `/student/test/${featuredTest?.test_number || 1}` : '/register'}
                  data-cursor-theme="dark"
                  data-cursor-label="JELAJAHI"
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#09132E] block group"
                >
                  <img
                    src={featuredMedia.image}
                    alt={featuredMedia.alt}
                    className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09132E]/75 via-transparent to-transparent" />
                  <span className="absolute bottom-3.5 left-4 font-mono text-xs font-semibold text-white bg-[#09132E]/85 px-2.5 py-1">
                    PAKET {String(featuredTest?.test_number || 1).padStart(2, '0')}
                  </span>
                </Link>

                <div className="p-6 sm:p-7 space-y-5 relative overflow-hidden flex-1 flex flex-col justify-between">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -right-2 -bottom-4 font-heading font-bold text-[120px] leading-none text-white/[0.08] tabular-nums"
                  >
                    {String(featuredTest?.test_number || 1).padStart(2, '0')}
                  </span>

                  <div className="relative z-10 space-y-2.5">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E8EDFC]">
                      {featuredMedia.categoryLabel}
                    </span>
                    <h3 className="font-heading text-xl sm:text-2xl font-semibold text-white leading-snug">
                      {(featuredTest?.test_name || 'Marlins Test 1').replace(/Marlint/gi, 'Marlins')}
                    </h3>
                    <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                      {featuredTest?.description || featuredMedia.focusSummary}
                    </p>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-white/15 flex items-center justify-between gap-4">
                    <span className="font-mono text-xs text-blue-100 tabular-nums">
                      {featuredTest?.duration || 60}m · {featuredTest?.total_questions || 60} soal · Min. {featuredTest?.passing_grade || 70}%
                    </span>
                    <Link
                      href={user ? `/student/test/${featuredTest?.test_number || 1}` : '/register'}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-white text-[#101D42] hover:bg-[#E8EDFC] text-xs font-semibold transition-colors shrink-0"
                    >
                      <span>Akses</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right 7 cols: Structured Swiss Index List */}
              <div className="lg:col-span-7 border border-[#DDE2EC] rounded-lg divide-y divide-[#DDE2EC] bg-white overflow-hidden">
                {tests.map((t, idx) => {
                  const isActive = idx === activePreviewIdx;
                  const cleanTitle = (t.test_name || `Marlins Test ${t.test_number}`).replace(
                    /Marlint/gi,
                    'Marlins'
                  );
                  return (
                    <div
                      key={t.id}
                      onMouseEnter={() => setActivePreviewIdx(idx)}
                      onClick={() => setActivePreviewIdx(idx)}
                      className={`p-4 sm:p-5 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                        isActive ? 'bg-[#E8EDFC]/65' : 'hover:bg-[#F6F7F9]'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${
                            isActive ? 'text-[#2949B8]' : 'text-[#8490A4]'
                          }`}
                        >
                          {String(t.test_number).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <h3
                            className={`font-heading text-sm sm:text-[15px] font-semibold truncate ${
                              isActive ? 'text-[#2949B8]' : 'text-[#101D42]'
                            }`}
                          >
                            {cleanTitle}
                          </h3>
                          <p className="font-mono text-[11px] text-[#667085] mt-0.5 tabular-nums">
                            {t.duration || 60} menit · {t.total_questions || 60} soal · Min. {t.passing_grade || 70}%
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold tabular-nums ${
                            t.is_free
                              ? 'bg-[#16835B]/10 text-[#16835B]'
                              : 'bg-[#F6F7F9] text-[#101D42] border border-[#DDE2EC]'
                          }`}
                        >
                          {t.is_free ? (
                            <>
                              <Unlock className="w-3 h-3" />
                              <span>Gratis</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3 text-[#667085]" />
                              <span>{formatPriceIDR(t.price)}</span>
                            </>
                          )}
                        </span>

                        <Link
                          href={user ? `/student/test/${t.test_number}` : '/register'}
                          className="p-2 rounded-md border border-[#DDE2EC] bg-white hover:bg-[#2949B8] hover:border-[#2949B8] text-[#101D42] hover:text-white transition-colors"
                          aria-label={`Buka ${cleanTitle}`}
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 4 — MIDNIGHT NAVY STRUCTURE & TECHNICAL BLUEPRINT (#structure)
        ================================================================ */}
        <section
          id="structure"
          data-cursor-theme="dark"
          className="py-20 sm:py-28 bg-[#101D42] text-white relative overflow-hidden bg-swiss-grid-dark"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-3 v3-reveal-block">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D8B66B]">
                  Assessment Blueprint
                </p>
                <h2 className="font-heading text-editorial-section font-semibold text-white tracking-[-0.03em]">
                  Lima pilar evaluasi kompetensi maritim.
                </h2>
                <p className="text-sm sm:text-base text-blue-100/80 leading-relaxed max-w-lg">
                  Setiap paket asesmen dirancang dengan komposisi 60 butir soal yang mengukur penguasaan bahasa tulis, prosedur operasional, dan pemahaman audio.
                </p>
              </div>

              <div className="lg:col-span-6 v3-reveal-block">
                <div className="p-6 sm:p-8 bg-[#09132E] border border-white/10 rounded-lg">
                  <CruiseShipWireframeSVG className="w-full h-auto text-blue-200/85" />
                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between font-mono text-[11px] text-blue-200/75">
                    <span>SIMULASI CBT · STOPWATCH</span>
                    <span className="text-[#D8B66B]">SKALA CEFR A1 – C2</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-white/15">
              {STRUCTURE_DOMAINS.map((domain) => (
                <div
                  key={domain.code}
                  className="v3-reveal-block py-6 sm:pr-6 border-b lg:border-b-0 lg:border-r last:border-r-0 border-white/15 space-y-2.5"
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-[#D8B66B]">{domain.code}</span>
                    <span className="text-blue-200/75">{domain.count}</span>
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-white">
                    {domain.name}
                  </h3>
                  <p className="text-xs text-blue-100/75 leading-relaxed">
                    {domain.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 5 — CONCISE FAQ & FINAL CALL TO ACTION
        ================================================================ */}
        <section className="py-20 sm:py-24 bg-[#F6F7F9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-4 v3-reveal-block">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2949B8]">
                Informasi Umum
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-[#101D42] tracking-[-0.025em]">
                Pertanyaan yang sering diajukan.
              </h2>
              <p className="text-sm text-[#667085] leading-relaxed">
                Ringkasan akses paket ujian, syarat kelulusan sertifikat, dan prosedur verifikasi QR.
              </p>

              <div className="pt-4">
                <Link
                  href="/verify"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#2949B8] hover:text-[#1E3A9A]"
                >
                  <ShieldCheck className="w-4 h-4 text-[#16835B]" />
                  <span>Buka halaman verifikasi sertifikat</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#DDE2EC] rounded-lg divide-y divide-[#DDE2EC]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="p-5 sm:p-6">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-heading text-sm sm:text-base font-semibold text-[#101D42]">
                        {item.q}
                      </span>
                      <Plus
                        className={`w-4 h-4 text-[#2949B8] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-45' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-xs sm:text-sm text-[#667085] leading-relaxed pr-6">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 6 — DEEP NAVY SWISS FOOTER (#09132E)
        ================================================================ */}
        <footer
          data-cursor-theme="dark"
          className="footer-section bg-[#09132E] text-white pt-16 sm:pt-20 pb-10 overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
              <div className="md:col-span-5 space-y-3">
                <Logo
                  size="md"
                  variant="light"
                  showSubtitle={true}
                  subtitleText="LTE Cruise Training Center"
                  href="/"
                />
                <p className="text-xs sm:text-sm text-blue-200/70 max-w-sm leading-relaxed">
                  Platform resmi evaluasi Bahasa Inggris maritim dan perhotelan kapal pesiar LTE Cruise.
                </p>
              </div>

              <div className="md:col-span-4 space-y-2.5 text-xs">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D8B66B]">
                  Navigasi
                </p>
                <div className="flex flex-col gap-2 text-blue-100/80">
                  <Link href="/#competencies" className="hover:text-white transition-colors w-fit">
                    Kompetensi Maritim
                  </Link>
                  <Link href="/#tests" className="hover:text-white transition-colors w-fit">
                    Paket Ujian Marlins
                  </Link>
                  <Link href="/verify" className="hover:text-white transition-colors w-fit">
                    Verifikasi Sertifikat QR
                  </Link>
                </div>
              </div>

              <div className="md:col-span-3 space-y-2.5 text-xs">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D8B66B]">
                  Akses Portal
                </p>
                <div className="flex flex-col gap-2 text-blue-100/80">
                  <Link href="/login" className="hover:text-white transition-colors w-fit">
                    Masuk Akun
                  </Link>
                  <Link href="/register" className="hover:text-white transition-colors w-fit">
                    Daftar Peserta Baru
                  </Link>
                  <Link href={primaryCtaHref} className="hover:text-white transition-colors w-fit">
                    {user ? 'Buka Dashboard' : 'Mulai Paket Gratis'}
                  </Link>
                </div>
              </div>
            </div>

            {/* Oversized Architectural Display Wordmark */}
            <div className="overflow-hidden">
              <p className="footer-brand-display font-heading font-bold text-[clamp(3rem,11.5vw,9.5rem)] leading-[0.88] tracking-[-0.045em] text-white/95 select-none">
                MARLINS<span className="text-[#4866E8]">TEST</span>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-blue-200/60 font-mono">
              <span>© {new Date().getFullYear()} LTE Cruise Training Center</span>
              <span>MARITIME SWISS EDITORIAL · CEFR ASSESSMENT</span>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
