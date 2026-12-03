'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  QrCode,
  Plus,
  Utensils,
  Radio,
  Award,
  CheckCircle2,
  Clock,
  BookOpen,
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
  { label: 'Grammar', count: 15 },
  { label: 'Vocabulary', count: 15 },
  { label: 'Pronunciation', count: 9 },
  { label: 'Reading Comprehension', count: 8 },
  { label: 'Listening Audio', count: 7 },
  { label: 'Time & Numbers', count: 6 },
];

const PILLARS = [
  {
    index: '01',
    title: 'Cruise Hospitality & Pelayanan Tamu',
    description:
      'Kosakata operasional dan dialog terstruktur untuk departemen Food & Beverage, Housekeeping, Galley, serta pelayanan tamu kapal pesiar internasional.',
    metric: 'Simulasi percakapan operasional',
    icon: Utensils,
  },
  {
    index: '02',
    title: 'Keselamatan & Standar IMO SMCP',
    description:
      'Evaluasi pemahaman instruksi darurat maritim, protokol komunikasi radio VHF, terminologi SOLAS, dan komando keselamatan di atas kapal.',
    metric: 'Format audio & visual listening',
    icon: Radio,
  },
  {
    index: '03',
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
    <div className="min-h-screen bg-[#F6F8FB] text-[#0F172A] flex flex-col font-sans antialiased overflow-x-clip">
      <PublicNavbar />

      {/* =========================================================================
          01 / CINEMATIC PHOTOGRAPHIC MARITIME HERO — Pacome Pertant + LTE Cruise Navy
          ========================================================================= */}
      <section
        data-cursor-theme="dark"
        className="relative bg-[#08152C] text-white overflow-hidden border-b border-white/10"
      >
        {/* Full-bleed Photographic Backdrop with Deep Admiralty Navy Veil */}
        <div aria-hidden="true" className="absolute inset-0">
          <img
            src="/images/cruise-hero.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-45 scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071226]/95 via-[#0A1A36]/82 to-[#0A1A36]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071226] via-transparent to-[#071226]/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24">
          {/* Institutional Top Metadata Bar */}
          <Reveal delay={0} y={10}>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-7 mb-10 border-b border-white/15">
              <div className="inline-flex items-center gap-2.5 text-xs font-medium text-blue-100/90">
                <span className="h-2 w-2 rounded-full bg-[#00A3E0]" />
                <span className="font-semibold text-white">LTE Cruise Training Center</span>
                <span className="text-white/30">|</span>
                <span className="text-blue-200/80">Official Maritime English Assessment</span>
              </div>
              <div className="hidden sm:flex items-center gap-5 text-xs font-medium text-blue-200/80 tabular-nums">
                <span>IMO STCW 2010</span>
                <span className="text-white/25">·</span>
                <span>CEFR A1–C1</span>
                <span className="text-white/25">·</span>
                <span>60 Soal CBT</span>
              </div>
            </div>
          </Reveal>

          {/* Main 12-Col Hero Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 7 Cols: Authoritative Headline + Lead + CTAs */}
            <div className="lg:col-span-7 space-y-7">
              <div className="space-y-4">
                <h1 className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-bold text-white tracking-[-0.03em] leading-[1.08]">
                  <RevealText delay={40}>Standardized Marlins Test</RevealText>
                  <br />
                  <RevealText delay={110} className="text-[#7DD3FC]">
                    Perhotelan &amp; Kapal Pesiar
                  </RevealText>
                </h1>

                <Reveal delay={200} y={14}>
                  <p className="text-sm sm:text-base text-blue-100/80 max-w-xl leading-relaxed font-normal">
                    Platform resmi evaluasi kecakapan Bahasa Inggris standar internasional Marlins Test untuk peserta didik sekolah perhotelan dan calon kru kapal pesiar dunia di lingkungan LTE Cruise.
                  </p>
                </Reveal>
              </div>

              <Reveal delay={260} y={14}>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <Magnetic>
                    <Link
                      href={user ? (isAdmin ? '/admin/dashboard' : '/student/dashboard') : '/student/test/1'}
                      data-cursor-label="START"
                      className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#0B56B3] hover:bg-[#0D66D4] text-white text-sm font-semibold transition-colors shadow-lg shadow-black/20"
                    >
                      <span>
                        {user
                          ? isAdmin
                            ? 'Buka Portal Admin'
                            : 'Buka Dashboard Siswa'
                          : 'Mulai Ujian Gratis (Paket #1)'}
                      </span>
                      <ArrowRight className="w-4 h-4 text-blue-200 group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </Link>
                  </Magnetic>

                  <Magnetic>
                    <Link
                      href="/verify"
                      data-cursor-label="VERIFY"
                      className="w-full sm:w-auto group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white/10 hover:bg-white/18 backdrop-blur-md text-white border border-white/20 text-sm font-medium transition-colors"
                    >
                      <QrCode className="w-4 h-4 text-[#7DD3FC]" />
                      <span>Verifikasi Sertifikat</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-blue-200/70 group-hover:text-white transition-colors" />
                    </Link>
                  </Magnetic>
                </div>
              </Reveal>
            </div>

            {/* Right 5 Cols: Formal Assessment Blueprint Card */}
            <div className="lg:col-span-5">
              <ParallaxDepth speed={-0.03}>
                <Reveal delay={220} y={20}>
                  <SpotlightCard
                    tone="dark"
                    className="rounded-xl bg-[#0A1A36]/88 backdrop-blur-md border border-white/15 p-6 sm:p-7 shadow-2xl"
                  >
                    <div className="space-y-5">
                      <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
                        <div>
                          <span className="text-[11px] font-medium text-[#7DD3FC] block">
                            Struktur Simulasi Resmi
                          </span>
                          <h2 className="font-heading text-lg font-semibold text-white mt-0.5">
                            Komposisi 60 Soal Marlins
                          </h2>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-semibold text-emerald-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          CBT Aktif
                        </span>
                      </div>

                      <div className="space-y-3">
                        {EVALUATION_DOMAINS.map((item) => (
                          <div key={item.label} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-blue-50 font-medium">{item.label}</span>
                              <span className="tabular-nums text-blue-200/80 font-medium">
                                {item.count} soal
                              </span>
                            </div>
                            <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#00A3E0] rounded-full"
                                style={{ width: `${(item.count / 15) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10">
                        <div>
                          <span className="text-[11px] text-blue-200/70 block">Total Soal</span>
                          <span className="text-base font-bold text-white tabular-nums">60 Butir</span>
                        </div>
                        <div className="border-x border-white/10 px-3">
                          <span className="text-[11px] text-blue-200/70 block">Durasi</span>
                          <span className="text-base font-bold text-white tabular-nums">60 Menit</span>
                        </div>
                        <div className="pl-1">
                          <span className="text-[11px] text-blue-200/70 block">Passing</span>
                          <span className="text-base font-bold text-emerald-400 tabular-nums">70%</span>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </Reveal>
              </ParallaxDepth>
            </div>
          </div>

          {/* 4-Column Trust Strip */}
          <Reveal delay={320} y={14}>
            <div className="mt-14 pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div>
                <p className="text-xs font-medium text-[#7DD3FC]">Standar Resmi</p>
                <p className="font-heading text-base font-semibold text-white mt-1">IMO STCW 2010</p>
                <p className="text-xs text-blue-200/70 mt-0.5">Kepatuhan internasional pelaut</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#7DD3FC]">Pemetaan Skala</p>
                <p className="font-heading text-base font-semibold text-white mt-1">CEFR A1 – C1</p>
                <p className="text-xs text-blue-200/70 mt-0.5">Penilaian level otomatis</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#7DD3FC]">Sistem Pengujian</p>
                <p className="font-heading text-base font-semibold text-white mt-1">60 Menit CBT</p>
                <p className="text-xs text-blue-200/70 mt-0.5">Mode ujian layar penuh aman</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#7DD3FC]">Otentikasi</p>
                <p className="font-heading text-base font-semibold text-white mt-1">QR Digital 24/7</p>
                <p className="text-xs text-blue-200/70 mt-0.5">Validasi langsung oleh agensi</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =========================================================================
          KINETIC MARQUEE — Pacome Pertant Rhythm Strip in Admiralty Navy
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
          02 / PHOTOGRAPHIC EDITORIAL SHOWCASE — Core Evaluation Pillars
          ========================================================================= */}
      <section id="features" className="py-20 sm:py-28 bg-white border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left 5 Cols: Tall Fine-Art Maritime Photograph (Pacome Pertant Editorial Style) */}
            <div className="lg:col-span-5">
              <ParallaxDepth speed={0.04}>
                <Reveal>
                  <div
                    data-cursor-theme="dark"
                    data-cursor-label="LTE CRUISE"
                    className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-[0_24px_56px_-24px_rgba(10,26,54,0.28)] aspect-[4/5] group"
                  >
                    <img
                      src="/images/cruise-deck.jpg"
                      alt="Dek kapal pesiar LTE Cruise di perairan laut biru"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A1A36]/90 via-[#0A1A36]/15 to-transparent" />
                    <div className="absolute bottom-0 inset-x-0 p-6 text-white space-y-1.5">
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
                        Hotel &amp; Marine Training Center
                      </span>
                      <p className="font-heading text-lg font-semibold leading-snug text-white">
                        Mempersiapkan kru perhotelan &amp; pelaut berstandar global.
                      </p>
                    </div>
                  </div>
                </Reveal>
              </ParallaxDepth>
            </div>

            {/* Right 7 Cols: Structured Evaluation Pillars */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-3">
                <Reveal>
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0B56B3]">
                    Standar Evaluasi
                  </span>
                </Reveal>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0A1A36] tracking-[-0.025em]">
                  <RevealText>Standar Evaluasi Kompetensi Maritim</RevealText>
                </h2>
                <Reveal delay={100}>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                    Dirancang secara formal untuk mengukur kecakapan komunikasi operasional dan kesiapan kerja kru perhotelan serta kapal pesiar internasional.
                  </p>
                </Reveal>
              </div>

              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {PILLARS.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  return (
                    <Reveal key={pillar.index} delay={idx * 80}>
                      <div className="py-6 flex items-start gap-4 sm:gap-5 group">
                        <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#0B56B3] flex items-center justify-center shrink-0 group-hover:bg-[#0B56B3] group-hover:text-white transition-colors">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <h3 className="font-heading text-base sm:text-lg font-semibold text-[#0A1A36]">
                              {pillar.title}
                            </h3>
                            <span className="text-xs font-semibold text-slate-400 tabular-nums">
                              {pillar.index}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {pillar.description}
                          </p>
                          <div className="pt-1 flex items-center gap-1.5 text-xs font-medium text-[#0B56B3]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{pillar.metric}</span>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          03 / ASSESSMENT CATALOG — Clean Formal 6 Test Packages
          ========================================================================= */}
      <section id="tests" className="py-20 sm:py-28 bg-[#F6F8FB] border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Header & Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-slate-200">
            <div className="space-y-2 max-w-xl">
              <Reveal>
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0B56B3]">
                  Katalog Asesmen
                </span>
              </Reveal>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0A1A36] tracking-[-0.025em]">
                <RevealText>Paket Ujian Marlins Test Pilihan</RevealText>
              </h2>
              <p className="text-sm text-slate-600">
                Pilih paket evaluasi kompetensi sesuai divisi kerja dan jenjang karier pelayaran Anda.
              </p>
            </div>

            <Reveal delay={90}>
              <div className="inline-flex items-center p-1 rounded-lg bg-white border border-slate-200 self-start">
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
                    className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      activeFilter === tab.id
                        ? 'bg-[#0B56B3] text-white'
                        : 'text-slate-600 hover:text-[#0A1A36]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </Reveal>
          </div>

          {/* 3-Column Formal Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTests.slice(0, 6).map((test, idx) => {
              const isFree = test.is_free || test.test_number === 1;
              const formattedName = test.test_name
                ? test.test_name.replace(/marlint/gi, 'Marlins')
                : `Marlins Test ${test.test_number}`;

              return (
                <Reveal key={test.id} delay={(idx % 3) * 70} className="h-full">
                  <SpotlightCard
                    tone="light"
                    className={`h-full rounded-xl bg-white border transition-all duration-300 flex flex-col justify-between p-6 group ${
                      isFree
                        ? 'border-[#0B56B3]/50 shadow-[0_8px_28px_-16px_rgba(11,86,179,0.22)]'
                        : 'border-slate-200 hover:border-[#0B56B3]/40'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
                        <span className="text-xs font-semibold text-[#0B56B3] bg-[#EFF6FF] px-2.5 py-1 rounded-md">
                          Paket #{test.test_number}
                        </span>

                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-md tabular-nums ${
                            isFree
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-50 text-[#0A1A36] border border-slate-200'
                          }`}
                        >
                          {isFree ? 'Gratis' : formatPriceIDR(test.price || 49000)}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-heading text-base font-semibold text-[#0A1A36] leading-snug line-clamp-2 min-h-[44px] group-hover:text-[#0B56B3] transition-colors">
                          {formattedName}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 min-h-[36px]">
                          {test.description ||
                            'Simulasi ujian standar Marlins untuk evaluasi kecakapan bahasa maritim.'}
                        </p>
                      </div>

                      <div className="grid grid-cols-3 border border-slate-200/80 rounded-lg divide-x divide-slate-200/80 bg-[#F8FAFC] text-center">
                        <div className="py-2 px-2">
                          <span className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                            <Clock className="w-3 h-3" /> Durasi
                          </span>
                          <span className="text-xs font-semibold text-[#0A1A36] tabular-nums">
                            {test.duration || 60} Menit
                          </span>
                        </div>
                        <div className="py-2 px-2">
                          <span className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                            <BookOpen className="w-3 h-3" /> Soal
                          </span>
                          <span className="text-xs font-semibold text-[#0A1A36] tabular-nums">
                            {test.total_questions || 60} Butir
                          </span>
                        </div>
                        <div className="py-2 px-2">
                          <span className="text-[11px] text-slate-500 block">Passing</span>
                          <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                            {test.passing_grade || 70}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-5 mt-5 border-t border-slate-100">
                      <Link
                        href={`/student/test/${test.test_number}`}
                        data-cursor-label="START"
                        className={`w-full inline-flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                          isFree
                            ? 'bg-[#0B56B3] text-white hover:bg-[#08428C]'
                            : 'bg-white text-[#0A1A36] border border-slate-300 hover:bg-[#0B56B3] hover:text-white hover:border-[#0B56B3]'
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

          {/* All 10 Packages Strip */}
          <Reveal>
            <div className="p-5 sm:p-6 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#0A1A36]">
                  Tersedia 10 Paket Ujian Lengkap di Portal Siswa
                </p>
                <p className="text-xs text-slate-600">
                  Akses katalog lengkap untuk persiapan wawancara kapal pesiar dan sertifikasi kompetensi maritim.
                </p>
              </div>
              <Link
                href="/student/tests"
                data-cursor-label="EXPLORE"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0A1A36] hover:bg-[#0B56B3] text-white text-xs font-semibold transition-colors shrink-0"
              >
                <span>Lihat Semua (10 Paket)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =========================================================================
          04 / EDITORIAL FAQ ACCORDION
          ========================================================================= */}
      <section className="py-20 sm:py-24 bg-white border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-4 lg:sticky lg:top-24 self-start space-y-3">
              <Reveal>
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0B56B3]">
                  Informasi Umum
                </span>
              </Reveal>
              <h2 className="font-heading text-3xl font-bold text-[#0A1A36] tracking-[-0.025em]">
                <RevealText>Pertanyaan yang Sering Diajukan</RevealText>
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Penjelasan resmi mengenai mekanisme asesmen, komposisi 60 soal, batas kelulusan CEFR, dan validasi sertifikat digital.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
              {FAQS.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <Reveal key={index} delay={index * 55}>
                    <div className="py-5">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : index)}
                        aria-expanded={isOpen}
                        className="w-full flex items-start justify-between gap-6 text-left group"
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="text-xs font-semibold text-[#0B56B3] tabular-nums shrink-0">
                            0{index + 1}
                          </span>
                          <span
                            className={`font-heading text-base font-semibold transition-colors ${
                              isOpen ? 'text-[#0B56B3]' : 'text-[#0A1A36] group-hover:text-[#0B56B3]'
                            }`}
                          >
                            {faq.q}
                          </span>
                        </div>
                        <span
                          className={`mt-0.5 w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-all duration-300 ${
                            isOpen
                              ? 'bg-[#0B56B3] border-[#0B56B3] text-white rotate-45'
                              : 'border-slate-200 text-slate-500 group-hover:border-[#0B56B3] group-hover:text-[#0B56B3]'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </span>
                      </button>

                      <div
                        className="grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                          gridTemplateRows: isOpen ? '1fr' : '0fr',
                          opacity: isOpen ? 1 : 0,
                        }}
                      >
                        <div className="overflow-hidden">
                          <p className="pl-8 pt-3 pr-4 text-sm text-slate-600 leading-relaxed">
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
          05 / PHOTOGRAPHIC VERIFICATION SPOTLIGHT — Deep Admiralty Navy Banner
          ========================================================================= */}
      <section className="py-16 sm:py-24 bg-[#F6F8FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div
              data-cursor-theme="dark"
              className="relative rounded-2xl overflow-hidden bg-[#0A1A36] border border-[#1E3A6E]/50 p-8 sm:p-12 lg:p-14 text-white"
            >
              <div aria-hidden="true" className="absolute inset-0">
                <img
                  src="/images/cruise-hero.jpg"
                  alt=""
                  className="w-full h-full object-cover object-right opacity-25"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0A1A36] via-[#0A1A36]/92 to-[#0B56B3]/55" />
              </div>

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-3.5">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#7DD3FC]">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Otentikasi Dokumen Resmi</span>
                  </div>
                  <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-[-0.025em] leading-tight">
                    Verifikasi Keaslian Sertifikat Marlins Secara Instan
                  </h2>
                  <p className="text-sm text-blue-100/80 leading-relaxed max-w-2xl">
                    Perusahaan pelayaran dan agensi pengawakan kapal (crewing agencies) dapat memvalidasi keaslian dokumen kelulusan kandidat melalui nomor sertifikat atau pemindaian QR Code terpusat.
                  </p>
                </div>

                <div className="lg:col-span-4 flex lg:justify-end">
                  <Magnetic>
                    <Link
                      href="/verify"
                      data-cursor-label="VERIFY"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-white hover:bg-blue-50 text-[#0A1A36] text-sm font-semibold transition-colors shadow-lg"
                    >
                      <QrCode className="w-4 h-4 text-[#0B56B3]" />
                      <span>Buka Portal Verifikasi</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </Magnetic>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <Logo
            size="sm"
            showSubtitle={true}
            subtitleText="LTE Cruise Training Center"
            variant="dark"
          />

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <Link href="/#features" className="hover:text-[#0B56B3] transition-colors">
              Standar Evaluasi
            </Link>
            <Link href="/#tests" className="hover:text-[#0B56B3] transition-colors">
              Paket Ujian
            </Link>
            <Link href="/verify" className="hover:text-[#0B56B3] transition-colors">
              Verifikasi Sertifikat
            </Link>
            <Link href="/login" className="hover:text-[#0B56B3] transition-colors">
              Portal Masuk
            </Link>
          </div>

          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} LTE Cruise Training Center. Standardized Marlins Test.
          </p>
        </div>
      </footer>
    </div>
  );
}
