'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  QrCode,
  Clock,
  BookOpen,
  Award,
  Plus,
  Utensils,
  Radio,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import PublicNavbar from '@/components/navbar/PublicNavbar';
import Logo from '@/components/brand/Logo';
import {
  Reveal,
  RevealText,
  Magnetic,
  SpotlightCard,
  KineticMarquee,
  ParallaxDepth,
} from '@/components/ui/MotionPrimitives';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { useAuth } from '@/lib/context/AuthContext';

// Standard 6 official packages (fallback when Supabase catalog is empty)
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

const EVALUATION_DOMAINS = [
  { label: 'Grammar', count: 15, weight: 25 },
  { label: 'Vocabulary', count: 15, weight: 25 },
  { label: 'Pronunciation', count: 9, weight: 15 },
  { label: 'Reading', count: 8, weight: 13.3 },
  { label: 'Listening Audio', count: 7, weight: 11.7 },
  { label: 'Time & Numbers', count: 6, weight: 10 },
];

const PILLARS = [
  {
    index: '01',
    tag: 'HOSPITALITY & SERVICE',
    title: 'Cruise Hospitality & Pelayanan Tamu',
    description:
      'Kosakata operasional dan dialog terstruktur untuk departemen Food & Beverage, Housekeeping, Galley, serta pelayanan tamu kapal pesiar internasional.',
    metric: 'Simulasi percakapan operasional',
    icon: Utensils,
  },
  {
    index: '02',
    tag: 'IMO SMCP & SAFETY',
    title: 'Keselamatan & Standar IMO SMCP',
    description:
      'Evaluasi pemahaman instruksi darurat maritim, protokol komunikasi radio VHF, terminologi SOLAS, dan komando keselamatan di atas kapal.',
    metric: 'Format audio & visual listening',
    icon: Radio,
  },
  {
    index: '03',
    tag: 'VERIFIED CREDENTIAL',
    title: 'Sertifikasi & Verifikasi Instan',
    description:
      'Penerbitan e-Sertifikat kelulusan ber-QR Code dengan pemetaan level CEFR (A1–C1) yang dapat divalidasi langsung oleh agensi pelayaran 24/7.',
    metric: 'Otentikasi QR Code terpusat',
    icon: Award,
  },
];

const FAQS = [
  {
    q: 'Apakah sertifikat hasil ujian dapat diverifikasi oleh agensi kapal pesiar?',
    a: 'Ya. Setiap sertifikat yang diterbitkan memiliki Kode Unik & QR Code resmi yang dapat dipindai (scan) atau dicek secara langsung melalui menu Verifikasi Sertifikat selama 24/7.',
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

  // Fetch Test Catalog from Supabase (logic unchanged)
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

  const filteredTests = tests.filter((t) => {
    if (activeFilter === 'free') return t.is_free || t.test_number === 1;
    if (activeFilter === 'specialist') return !t.is_free && t.test_number > 1;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-zinc-950 flex flex-col font-sans antialiased overflow-x-clip">
      <PublicNavbar />

      {/* =========================================================================
          01 / EDITORIAL HERO — Architectural Precision & Clipped Typography
          ========================================================================= */}
      <section className="relative bg-editorial-grid border-b border-zinc-200/80">
        {/* Subtle radial fade over architectural grid so center stays crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_65%_at_50%_20%,rgba(250,250,248,0.12),rgba(250,250,248,0.92))]"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24">
          {/* Top Institutional Metadata Strip */}
          <Reveal delay={0} y={12}>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-8 mb-10 border-b border-zinc-200/90">
              <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-600">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                <span className="text-zinc-950 font-semibold">LTE CRUISE</span>
                <span className="text-zinc-300">/</span>
                <span>MARITIME ENGLISH ASSESSMENT BOARD</span>
              </div>
              <div className="hidden sm:flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                <span>IMO STCW 2010</span>
                <span className="text-zinc-300">·</span>
                <span>CEFR A1–C1</span>
                <span className="text-zinc-300">·</span>
                <span>60 ITEMS CBT</span>
              </div>
            </div>
          </Reveal>

          {/* Main 12-Col Editorial Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left 7 Cols: Display Headline + Lead + Primary CTAs */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-5">
                <h1 className="font-heading text-[40px] sm:text-[56px] lg:text-[66px] font-semibold text-zinc-950 tracking-[-0.04em] leading-[1.03]">
                  <RevealText delay={40}>Standardized</RevealText>
                  <br />
                  <RevealText delay={110}>Marlins Test</RevealText>
                  <br />
                  <RevealText delay={180} className="text-zinc-500">
                    Perhotelan &amp; Kapal Pesiar.
                  </RevealText>
                </h1>

                <Reveal delay={240} y={16}>
                  <p className="text-sm sm:text-base text-zinc-600 max-w-xl leading-relaxed">
                    Platform resmi evaluasi kecakapan Bahasa Inggris standar internasional Marlins Test untuk peserta didik sekolah perhotelan dan calon kru kapal pesiar dunia di lingkungan LTE Cruise Training Center.
                  </p>
                </Reveal>
              </div>

              {/* Action Controls */}
              <Reveal delay={300} y={16}>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <Magnetic>
                    <Link
                      href={user ? (isAdmin ? '/admin/dashboard' : '/student/dashboard') : '/student/test/1'}
                      data-cursor-label="START"
                      className="w-full sm:w-auto group inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors"
                    >
                      <span>
                        {user
                          ? isAdmin
                            ? 'Buka Portal Admin'
                            : 'Buka Dashboard Siswa'
                          : 'Mulai Ujian Gratis (Paket #1)'}
                      </span>
                      <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </Link>
                  </Magnetic>

                  <Magnetic>
                    <Link
                      href="/verify"
                      data-cursor-label="VERIFY"
                      className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-white hover:bg-zinc-100/80 text-zinc-900 border border-zinc-300/90 hover:border-zinc-900 text-[13px] font-medium transition-colors"
                    >
                      <QrCode className="w-4 h-4 text-zinc-600" />
                      <span>Verifikasi Sertifikat</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </Link>
                  </Magnetic>
                </div>
              </Reveal>
            </div>

            {/* Right 5 Cols: Dark Obsidian Architectural Assessment Dossier Card */}
            <div className="lg:col-span-5">
              <ParallaxDepth speed={-0.04}>
                <Reveal delay={220} y={24}>
                  <SpotlightCard
                    tone="dark"
                    data-cursor-theme="dark"
                    className="rounded-2xl bg-[#090A0D] border border-zinc-800/90 text-white p-6 sm:p-7 shadow-[0_24px_60px_-24px_rgba(9,9,11,0.45)]"
                  >
                    <div className="space-y-6">
                      {/* Dossier Header */}
                      <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
                        <div className="space-y-1">
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 block">
                            SPECIMEN / PROTOCOL 01
                          </span>
                          <h2 className="font-heading text-lg font-medium text-white tracking-tight">
                            Struktur Asesmen Marlins
                          </h2>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-emerald-500/30 bg-emerald-500/10 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          ACTIVE CBT
                        </span>
                      </div>

                      {/* 6 Domains Breakdown */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                          <span>Domain Kompetensi</span>
                          <span>Alokasi Butir</span>
                        </div>
                        <div className="space-y-2.5">
                          {EVALUATION_DOMAINS.map((item) => (
                            <div key={item.label} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-zinc-200 font-medium">{item.label}</span>
                                <span className="font-mono text-zinc-400">{item.count} soal</span>
                              </div>
                              <div className="h-[3px] w-full bg-white/10 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-white/85 rounded-full"
                                  style={{ width: `${(item.count / 15) * 100}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Footer Specs */}
                      <div className="grid grid-cols-3 gap-3 pt-5 border-t border-white/10">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 block">
                            Total
                          </span>
                          <span className="font-mono text-base font-semibold text-white">60 Soal</span>
                        </div>
                        <div className="border-x border-white/10 px-3">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 block">
                            Durasi
                          </span>
                          <span className="font-mono text-base font-semibold text-white">60 Mnt</span>
                        </div>
                        <div className="pl-1">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 block">
                            Passing
                          </span>
                          <span className="font-mono text-base font-semibold text-emerald-400">70%</span>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </Reveal>
              </ParallaxDepth>
            </div>
          </div>

          {/* Architectural 4-Column Verification & Specification Bar */}
          <Reveal delay={360} y={18}>
            <div className="mt-14 pt-8 border-t border-zinc-200/90 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                  01 / REGULASI
                </span>
                <p className="font-heading text-base font-semibold text-zinc-950">IMO STCW 2010</p>
                <p className="text-xs text-zinc-500">Standar kelayakan pelaut internasional</p>
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                  02 / SKALA KEMAHIRAN
                </span>
                <p className="font-heading text-base font-semibold text-zinc-950">CEFR A1 – C1</p>
                <p className="text-xs text-zinc-500">Pemetaan level otomatis berbasis skor</p>
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                  03 / ENGINE UJIAN
                </span>
                <p className="font-heading text-base font-semibold text-zinc-950">60 Menit CBT</p>
                <p className="text-xs text-zinc-500">Simulasi waktu & proteksi layar penuh</p>
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                  04 / VALIDASI
                </span>
                <p className="font-heading text-base font-semibold text-zinc-950">QR Digital 24/7</p>
                <p className="text-xs text-zinc-500">Terverifikasi untuk agensi pengawakan</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =========================================================================
          KINETIC MARQUEE — Pacome Pertant Rhythm Strip
          ========================================================================= */}
      <KineticMarquee
        dark
        items={[
          'IMO STCW 2010 COMPLIANT',
          'MARLINS ENGLISH ASSESSMENT',
          'CEFR A1 TO C1 MAPPING',
          'CRUISE HOSPITALITY & MARINE',
          'SMCP RADIO PROTOCOLS',
          'QR CODE VERIFICATION 24/7',
          'LTE CRUISE TRAINING CENTER',
        ]}
      />

      {/* =========================================================================
          02 / DARK EDITORIAL CHAPTER — Core Evaluation Pillars (Jupiter-inspired)
          ========================================================================= */}
      <section
        id="features"
        data-cursor-theme="dark"
        className="relative bg-[#08090C] text-white bg-editorial-grid-dark py-20 sm:py-28 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Section Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-white/10">
            <div className="lg:col-span-7 space-y-3">
              <Reveal>
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                  <Compass className="w-3.5 h-3.5 text-zinc-300" />
                  <span>01 / STANDAR EVALUASI</span>
                </span>
              </Reveal>
              <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-semibold text-white tracking-[-0.03em] leading-[1.1]">
                <RevealText>Standar Evaluasi Kompetensi Maritim</RevealText>
              </h2>
            </div>
            <Reveal delay={120} className="lg:col-span-5">
              <p className="text-sm text-zinc-400 leading-relaxed">
                Dirancang secara formal untuk mengukur kecakapan komunikasi operasional dan kesiapan kerja kru perhotelan serta kapal pesiar internasional.
              </p>
            </Reveal>
          </div>

          {/* 3-Column Architectural Dark Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 border border-white/10 rounded-2xl overflow-hidden">
            {PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.index} delay={index * 90} className="h-full bg-[#0A0B0F]">
                  <SpotlightCard
                    tone="dark"
                    className="h-full p-7 sm:p-8 flex flex-col justify-between space-y-10 group"
                  >
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-zinc-500 tracking-[0.14em]">
                          {pillar.index} / {pillar.tag}
                        </span>
                        <div className="w-9 h-9 rounded-lg border border-white/10 bg-white/[0.03] text-zinc-300 flex items-center justify-center group-hover:border-white/30 group-hover:text-white transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h3 className="font-heading text-xl font-medium text-white tracking-tight leading-snug">
                          {pillar.title}
                        </h3>
                        <p className="text-[13px] text-zinc-400 leading-relaxed">
                          {pillar.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-white/10 flex items-center gap-2 font-mono text-[11px] text-zinc-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{pillar.metric}</span>
                    </div>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          03 / ASSESSMENT CATALOG — Swiss Editorial Grid (6 Test Packages)
          ========================================================================= */}
      <section id="tests" className="py-20 sm:py-28 bg-[#FAFAF8] border-b border-zinc-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header & Sharp Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-zinc-200/90">
            <div className="space-y-2.5 max-w-xl">
              <Reveal>
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                  <BookOpen className="w-3.5 h-3.5 text-zinc-700" />
                  <span>02 / KATALOG ASESMEN</span>
                </span>
              </Reveal>
              <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-zinc-950 tracking-[-0.03em]">
                <RevealText>Paket Ujian Marlins Test</RevealText>
              </h2>
              <p className="text-sm text-zinc-600">
                Pilih paket evaluasi kompetensi sesuai divisi kerja dan jenjang karier pelayaran Anda.
              </p>
            </div>

            {/* Minimal Architectural Filter Tabs */}
            <Reveal delay={100}>
              <div className="inline-flex items-center p-1 rounded-lg bg-zinc-200/60 border border-zinc-200/90 self-start">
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
                    onClick={() => setActiveFilter(tab.id)}
                    className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
                      activeFilter === tab.id
                        ? 'bg-zinc-950 text-white shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </Reveal>
          </div>

          {/* 3-Column Editorial Package Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTests.slice(0, 6).map((test, idx) => {
              const isFree = test.is_free || test.test_number === 1;
              const formattedName = test.test_name
                ? test.test_name.replace(/marlint/gi, 'Marlins')
                : `Marlins Test ${test.test_number}`;
              const paddedNum = String(test.test_number).padStart(2, '0');

              return (
                <Reveal key={test.id} delay={(idx % 3) * 80} className="h-full">
                  <SpotlightCard
                    tone="light"
                    className={`h-full rounded-xl bg-white border transition-all duration-300 flex flex-col justify-between p-6 group ${
                      isFree
                        ? 'border-zinc-900 shadow-[0_8px_28px_-18px_rgba(9,9,11,0.22)]'
                        : 'border-zinc-200/90 hover:border-zinc-400'
                    }`}
                  >
                    <div className="space-y-5">
                      {/* Top Index & Price Row */}
                      <div className="flex items-center justify-between gap-2 pb-4 border-b border-zinc-100">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-zinc-950">
                            {paddedNum}
                          </span>
                          <span className="text-zinc-300">/</span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                            {isFree ? 'STARTER PACKAGE' : 'SPECIALIST'}
                          </span>
                        </div>

                        <span
                          className={`font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded border ${
                            isFree
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-zinc-50 text-zinc-800 border-zinc-200'
                          }`}
                        >
                          {isFree ? 'GRATIS' : formatPriceIDR(test.price || 49000)}
                        </span>
                      </div>

                      {/* Title & Description */}
                      <div className="space-y-2">
                        <h3 className="font-heading text-[17px] font-semibold text-zinc-950 leading-snug line-clamp-2 min-h-[46px] group-hover:text-signal-blue transition-colors">
                          {formattedName}
                        </h3>
                        <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2 min-h-[36px]">
                          {test.description ||
                            'Simulasi ujian standar Marlins untuk evaluasi kecakapan bahasa maritim.'}
                        </p>
                      </div>

                      {/* Tabular Specs Strip */}
                      <div className="grid grid-cols-3 border border-zinc-200/80 rounded-lg divide-x divide-zinc-200/80 bg-[#FAFAF8]">
                        <div className="py-2.5 px-2 text-center">
                          <span className="font-mono text-[10px] uppercase text-zinc-400 block">
                            Durasi
                          </span>
                          <span className="font-mono text-xs font-semibold text-zinc-900">
                            {test.duration || 60}m
                          </span>
                        </div>
                        <div className="py-2.5 px-2 text-center">
                          <span className="font-mono text-[10px] uppercase text-zinc-400 block">
                            Soal
                          </span>
                          <span className="font-mono text-xs font-semibold text-zinc-900">
                            {test.total_questions || 60}
                          </span>
                        </div>
                        <div className="py-2.5 px-2 text-center">
                          <span className="font-mono text-[10px] uppercase text-zinc-400 block">
                            Passing
                          </span>
                          <span className="font-mono text-xs font-semibold text-emerald-700">
                            {test.passing_grade || 70}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="pt-5 mt-5 border-t border-zinc-100">
                      <Link
                        href={`/student/test/${test.test_number}`}
                        data-cursor-label="START"
                        className={`w-full inline-flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-medium transition-all ${
                          isFree
                            ? 'bg-zinc-950 text-white hover:bg-zinc-800'
                            : 'bg-white text-zinc-900 border border-zinc-300 hover:bg-zinc-950 hover:text-white hover:border-zinc-950'
                        }`}
                      >
                        <span>{isFree ? 'Mulai Ujian Gratis' : 'Mulai Asesmen'}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>

          {/* Full 10-Package Directory Link Bar */}
          <Reveal>
            <div className="p-5 sm:p-6 rounded-xl bg-white border border-zinc-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                  <span>DIREKTORI LENGKAP</span>
                  <span>·</span>
                  <span className="text-zinc-900 font-semibold">10 PAKET TERSEDIA</span>
                </div>
                <p className="text-sm text-zinc-700">
                  Akses seluruh 10 paket ujian Marlins untuk persiapan wawancara kapal pesiar dan sertifikasi kompetensi di Portal Siswa.
                </p>
              </div>
              <Link
                href="/student/tests"
                data-cursor-label="EXPLORE"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium transition-colors shrink-0"
              >
                <span>Lihat Semua (10 Paket)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =========================================================================
          04 / EDITORIAL FAQ — Asymmetric Sticky Layout & Smooth Grid Accordion
          ========================================================================= */}
      <section className="py-20 sm:py-28 bg-white border-b border-zinc-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            {/* Left Sticky Column */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 self-start space-y-4">
              <Reveal>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500 block">
                  03 / INFORMASI UMUM
                </span>
              </Reveal>
              <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-zinc-950 tracking-[-0.03em]">
                <RevealText>Pertanyaan yang Sering Diajukan</RevealText>
              </h2>
              <p className="text-sm text-zinc-500 leading-relaxed">
                Penjelasan resmi seputar mekanisme asesmen, komposisi 60 soal, batas kelulusan CEFR, dan otentikasi sertifikat digital.
              </p>
            </div>

            {/* Right Hairline Accordion */}
            <div className="lg:col-span-8 divide-y divide-zinc-200 border-y border-zinc-200">
              {FAQS.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <Reveal key={index} delay={index * 60}>
                    <div className="py-5 sm:py-6">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : index)}
                        aria-expanded={isOpen}
                        className="w-full flex items-start justify-between gap-6 text-left group"
                      >
                        <div className="flex items-baseline gap-4 sm:gap-5">
                          <span className="font-mono text-xs text-zinc-400 shrink-0">
                            0{index + 1}
                          </span>
                          <span
                            className={`font-heading text-base sm:text-lg font-medium transition-colors ${
                              isOpen ? 'text-zinc-950' : 'text-zinc-800 group-hover:text-zinc-950'
                            }`}
                          >
                            {faq.q}
                          </span>
                        </div>
                        <span
                          className={`mt-1 w-7 h-7 rounded-full border border-zinc-200 flex items-center justify-center shrink-0 transition-all duration-300 ${
                            isOpen
                              ? 'bg-zinc-950 border-zinc-950 text-white rotate-45'
                              : 'text-zinc-500 group-hover:border-zinc-900 group-hover:text-zinc-950'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </span>
                      </button>

                      {/* Smooth CSS Grid Row Collapse */}
                      <div
                        className="grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                          gridTemplateRows: isOpen ? '1fr' : '0fr',
                          opacity: isOpen ? 1 : 0,
                        }}
                      >
                        <div className="overflow-hidden">
                          <p className="pl-8 sm:pl-9 pt-3.5 pr-4 text-sm text-zinc-600 leading-relaxed">
                            {faq.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          05 / VERIFICATION SPOTLIGHT — Obsidian Institutional Banner
          ========================================================================= */}
      <section className="py-16 sm:py-24 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SpotlightCard
              tone="dark"
              data-cursor-theme="dark"
              className="rounded-2xl bg-[#090A0D] bg-editorial-grid-dark border border-zinc-800 p-8 sm:p-12 lg:p-14 text-white"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>04 / OTENTIKASI DOKUMEN RESMI</span>
                  </div>
                  <h2 className="font-heading text-2xl sm:text-4xl font-semibold text-white tracking-[-0.03em] leading-tight">
                    Verifikasi Keaslian Sertifikat Marlins Secara Instan
                  </h2>
                  <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
                    Perusahaan pelayaran dan agensi pengawakan kapal (crewing agencies) dapat memvalidasi keaslian dokumen kelulusan kandidat melalui nomor sertifikat atau pemindaian QR Code terpusat.
                  </p>
                </div>

                <div className="lg:col-span-4 flex lg:justify-end">
                  <Magnetic>
                    <Link
                      href="/verify"
                      data-cursor-label="VERIFY"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 text-[13px] font-medium transition-colors"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>Buka Portal Verifikasi</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </Magnetic>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>

      {/* =========================================================================
          FOOTER — Clean Architectural Institution Footer
          ========================================================================= */}
      <footer className="border-t border-zinc-200/90 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <Logo
            size="sm"
            showSubtitle={true}
            subtitleText="LTE Cruise Training Center"
            variant="dark"
          />

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-500">
            <Link href="/#features" className="hover:text-zinc-950 transition-colors">
              Standar Evaluasi
            </Link>
            <Link href="/#tests" className="hover:text-zinc-950 transition-colors">
              Paket Ujian
            </Link>
            <Link href="/verify" className="hover:text-zinc-950 transition-colors">
              Verifikasi Sertifikat
            </Link>
            <Link href="/login" className="hover:text-zinc-950 transition-colors">
              Portal Masuk
            </Link>
          </div>

          <p className="font-mono text-[11px] text-zinc-400">
            &copy; {new Date().getFullYear()} LTE Cruise · Standardized Marlins Test
          </p>
        </div>
      </footer>
    </div>
  );
}
