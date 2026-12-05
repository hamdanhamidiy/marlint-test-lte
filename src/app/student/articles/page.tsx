'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Clock, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Article } from '@/lib/supabase/types';
import { PageHeader, EmptyState, getArticleImage } from '@/components/student';
import { MaritimeLearningBook } from '@/components/art/MaritimeArt';
import { EditorialImageMask } from '@/components/motion/MaritimeMotion';

const DEFAULT_ARTICLES: Article[] = [
  {
    id: 'art-1',
    title: 'Standard Marine Communication Phrases (SMCP) Essentials',
    summary:
      'Panduan lengkap frasa komunikasi standar IMO untuk percakapan radio VHF antar kapal, VTS, dan stasiun pandu pelabuhan.',
    content: `Standard Marine Communication Phrases (SMCP) merupakan instrumen penting keselamatan maritim internasional yang ditetapkan oleh International Maritime Organization (IMO).

Dalam komunikasi navigasi maritim, kejelasan informasi dan penggunaan frasa yang seragam adalah kunci utama untuk mencegah salah pengertian dan bahaya tabrakan di laut.

### 1. Penggunaan Message Markers
Message Markers digunakan pada awal transmisi radio VHF untuk menegaskan maksud dari pesan yang disampaikan:
- **INSTRUCTION**: Pesan yang mengikat secara regulasi navigasi (misal instruksi dari VTS).
- **ADVICE**: Saran navigasi dari stasiun pandu atau otoritas pelabuhan.
- **WARNING**: Peringatan bahaya navigasi mendesak (misal kapal hanyut, cuaca buruk, buoy padam).
- **INFORMATION**: Informasi umum mengenai posisi, draft, atau perkiraan waktu kedatangan (ETA).
- **QUESTION**: Permintaan informasi spesifik dari stasiun kapal lain.
- **ANSWER**: Jawaban langsung atas pertanyaan yang telah diajukan.
- **REQUEST**: Permintaan bantuan atau asistensi operasional (misal Tug assistance).
- **INTENTION**: Pernyataan tindakan manuver yang akan segera dilakukan oleh kapal.

### 2. Standar Respons Baku (Standard Responses)
Dalam komunikasi SMCP, setiap respons harus ringkas, tegas, dan tidak boleh ambigu:
- Hindari kata yang tidak pasti seperti *"Maybe"* atau *"I think so"*.
- Gunakan frasa resmi: **"Understood"**, **"Mistake - correction"**, **"Say again"**, dan **"Stand by on VHF Channel 16"**.

Pelajari dan praktikkan frasa ini secara teratur untuk memastikan kesiapan penuh menghadapi evaluasi Marlins English Test.`,
    category: 'Radio Communication',
    author: 'Capt. Maritime Instructor',
    read_time_minutes: 6,
    is_published: true,
    created_at: '2026-02-15T00:00:00.000Z',
  },
  {
    id: 'art-2',
    title: 'Essential Maritime Vocabulary: Deck & Engine Terminology',
    summary:
      'Daftar istilah kunci kosakata maritim seputar peralatan geladak kapal, kamar mesin, tali-temali, dan penataan kargo.',
    content: `Penguasaan kosakata teknis geladak (*deck*) dan kamar mesin (*engine room*) adalah fondasi mutlak bagi setiap pelaut yang bekerja di armada niaga maupun kapal pesiar internasional.

### 1. Istilah Geladak & Olah Gerak (Deck Terminology)
Kosakata harian operasional geladak kapal:
- **Windlass**: Mesin derek jangkar untuk mengangkat dan menurunkan rantai jangkar.
- **Fairlead**: Pemandu tali tambat agar tidak bergesekan langsung dengan lambung kapal.
- **Bollard**: Tiang besi kokoh di dermaga atau geladak untuk mengikatkan tali tambat (*mooring line*).
- **Heave Up**: Perintah untuk menarik tali atau rantai ke atas menggunakan mesin derek.
- **Slack Away**: Perintah untuk mengendurkan tali tambat secara bertahap dan aman.

### 2. Istilah Kamar Mesin (Engine Terminology)
Istilah penting permesinan kapal:
- **Auxiliary Engine**: Mesin bantu diesel penghasil daya listrik utama bagi seluruh sistem kapal.
- **Bilge Pump**: Pompa khusus untuk membuang akumulasi air got dari bagian terendah lambung kapal.
- **Scavenge Air**: Udara bertekanan bersih yang disuplai ke silinder mesin untuk pembakaran optimal.
- **Fuel Oil Purifier**: Alat pemisah sentrifugal untuk memurnikan bahan bakar minyak dari kotoran dan air.`,
    category: 'Vocabulary',
    author: 'Chief Engineer Consultant',
    read_time_minutes: 5,
    is_published: true,
    created_at: '2026-02-18T00:00:00.000Z',
  },
  {
    id: 'art-3',
    title: 'Mastering Prepositions and Directions at Sea',
    summary:
      'Memahami preposisi arah navigasi kapal: Ahead, Astern, Abeam, Port side, Starboard side, Forward, dan Aft.',
    content: `Bahasa Inggris Maritim memiliki tata cara penunjukan arah dan posisi spasial yang sangat spesifik untuk mencegah kesalahan navigasi antar perwira jaga di anjungan (*bridge*).

### 1. Kuadran Posisi Kapal (Relative Bearings)
Penunjukan posisi relatif objek terhadap haluan kapal:
- **Ahead**: Tepat lurus di depan haluan kapal (000° relatif).
- **Astern**: Tepat lurus di belakang buritan kapal (180° relatif).
- **Abeam Port**: Tepat 90 derajat di lambung kiri kapal.
- **Abeam Starboard**: Tepat 90 derajat di lambung kanan kapal.
- **On the Starboard Bow**: Berada di arah serong depan sebelah kanan kapal (kira-kira 045°).
- **On the Port Quarter**: Berada di arah serong belakang sebelah kiri kapal (kira-kira 225°).

### 2. Arah di Dalam Kapal (Internal Vessel Directions)
Pergerakan di atas kapal:
- **Forward (Fwd)**: Bergerak menuju ke arah haluan (depan kapal).
- **Aft**: Bergerak menuju ke arah buritan (belakang kapal).
- **Athwartships**: Melintang dari satu sisi lambung ke sisi lambung lainnya.`,
    category: 'Grammar & Navigation',
    author: 'Navigation Deck Officer',
    read_time_minutes: 4,
    is_published: true,
    created_at: '2026-02-20T00:00:00.000Z',
  },
  {
    id: 'art-4',
    title: 'Emergency Drill Commands and Life-Saving Appliances (LSA)',
    summary:
      'Perintah baku saat latihan darurat kapal: Fire Drill, Abandon Ship, Man Overboard (MOB), dan pengoperasian LSA.',
    content: `Kesiapan menghadapi situasi darurat di laut diatur secara ketat oleh konvensi SOLAS (*Safety of Life at Sea*). Setiap kru kapal wajib memahami komando audio dan terminologi keselamatan internasional.

### 1. Isyarat Darurat Umum (Alarm Signals)
Kenali bunyi tanda bahaya di atas kapal:
- **General Emergency Alarm**: Tujuh tiupan/bunyi pendek disusul satu bunyi panjang (7 short blasts + 1 prolonged blast).
- **Fire Alarm**: Bunyi sirine terus-menerus (*continuous ringing*).
- **Abandon Ship Order**: Hanya diberikan langsung secara verbal oleh Nakhoda (*Master*).

### 2. Peralatan Keselamatan Jiwa (Life-Saving Appliances)
Peralatan wajib standar IMO SOLAS:
- **Muster Station**: Titik kumpul yang telah ditentukan bagi seluruh penumpang dan awak kapal saat terjadi situasi darurat.
- **Immersion Suit**: Pakaian pelindung termal tahan air untuk mencegah hipotermia di air laut dingin.
- **EPIRB (Emergency Position Indicating Radio Beacon)**: Pemancar sinyal darurat satelit otomatis untuk lokasi kapal tenggelam.
- **SART (Search and Rescue Transponder)**: Perangkat radar pencari lokasi sekoci penolong oleh kapal penolong.
- **Lifebuoy with Self-Igniting Light**: Pelampung penolong yang dilengkapi lampu otomatis menyala saat tercebur ke laut.`,
    category: 'Safety & Emergency',
    author: 'Safety Officer & Auditor',
    read_time_minutes: 7,
    is_published: true,
    created_at: '2026-02-22T00:00:00.000Z',
  },
];

function ArticlesContent() {
  const searchParams = useSearchParams();
  const [articles, setArticles] = useState<Article[]>(DEFAULT_ARTICLES);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get('search') || searchParams.get('q') || ''
  );
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'radio' | 'vocab' | 'grammar' | 'safety'
  >('all');

  useEffect(() => {
    const q = searchParams.get('search') || searchParams.get('q');
    if (q !== null && q !== undefined) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  useEffect(() => {
    async function loadArticles() {
      try {
        setLoading(true);
        const { data } = await supabase
          .from('articles')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false });

        if (data && data.length > 0) {
          setArticles(data as Article[]);
        } else {
          setArticles(DEFAULT_ARTICLES);
        }
      } catch (err) {
        console.error('Error loading articles:', err);
        setArticles(DEFAULT_ARTICLES);
      } finally {
        setLoading(false);
      }
    }

    loadArticles();
  }, []);

  const filteredArticles = articles.filter((art) => {
    const matchesSearch =
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (art.summary && art.summary.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (art.category && art.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (art.content && art.content.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (selectedCategory === 'radio') return art.category?.toLowerCase().includes('radio');
    if (selectedCategory === 'vocab') return art.category?.toLowerCase().includes('vocab');
    if (selectedCategory === 'grammar')
      return (
        art.category?.toLowerCase().includes('grammar') ||
        art.category?.toLowerCase().includes('navig')
      );
    if (selectedCategory === 'safety')
      return (
        art.category?.toLowerCase().includes('safe') ||
        art.category?.toLowerCase().includes('emerg')
      );

    return true;
  });

  const categories = [
    { id: 'all', label: `Semua (${articles.length})` },
    { id: 'radio', label: 'Radio SMCP' },
    { id: 'vocab', label: 'Vocabulary' },
    { id: 'grammar', label: 'Navigasi & Arah' },
    { id: 'safety', label: 'Keselamatan SOLAS' },
  ] as const;

  return (
    <div className="space-y-7 max-w-6xl mx-auto font-sans pb-16 min-w-0">
      <PageHeader
        eyebrow="Perpustakaan Maritim"
        title="Materi SMCP"
        description="Modul referensi Bahasa Inggris maritim, komunikasi radio VHF, kosakata teknis, serta komando keselamatan kapal lengkap dengan pelafalan audio."
        actions={<MaritimeLearningBook className="hidden sm:block w-20 h-14 shrink-0" />}
      />

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
        <div
          className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none"
          role="tablist"
          aria-label="Filter kategori materi SMCP"
        >
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#101D42] text-white'
                  : 'bg-white text-[#475569] border border-[#DDE2EC] hover:border-[#2949B8]/50 hover:text-[#101D42]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari topik atau frasa SMCP..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-[#DDE2EC] text-xs sm:text-[13px] text-[#171C29] placeholder-slate-400 focus:outline-none focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
          />
        </div>
      </div>

      {/* Editorial Article Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white border border-[#DDE2EC] rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[16/9] bg-slate-200/70" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 bg-slate-200 rounded" />
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-3 w-full bg-slate-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredArticles.length === 0 ? (
        <EmptyState
          illustration={<MaritimeLearningBook showGrid className="w-28 h-22" />}
          title="Materi tidak ditemukan"
          description={`Tidak ada modul yang cocok dengan pencarian "${searchQuery}".`}
          actionLabel="Reset Filter"
          onAction={() => {
            setSearchQuery('');
            setSelectedCategory('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArticles.map((art) => {
            const img = getArticleImage(art.category, art.id);
            return (
              <article
                key={art.id}
                className="group bg-white border border-[#DDE2EC] hover:border-[#2949B8]/50 rounded-lg overflow-hidden flex flex-col justify-between transition-[border-color,box-shadow] duration-200 hover:shadow-[0_14px_32px_-18px_rgba(9,19,46,0.22)]"
              >
                <div>
                  <EditorialImageMask direction="bottom">
                    <Link
                      href={`/student/articles/${art.id}`}
                      data-cursor-area="editorial"
                      data-cursor-theme="dark"
                      data-cursor-label="BACA"
                      className="relative block aspect-[16/9] overflow-hidden bg-[#101D42]"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#101D42]/50 via-transparent to-transparent"
                      />
                      <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded bg-[#101D42]/85 backdrop-blur-xs text-white font-mono text-[10px] font-semibold tracking-wider uppercase">
                        {art.category || 'IMO SMCP'}
                      </span>
                    </Link>
                  </EditorialImageMask>

                  <div className="p-5 sm:p-6 space-y-2">
                    <h2 className="font-heading text-base sm:text-lg font-semibold text-[#101D42] group-hover:text-[#2949B8] transition-colors leading-snug tracking-[-0.02em]">
                      <Link href={`/student/articles/${art.id}`}>{art.title}</Link>
                    </h2>
                    <p className="text-xs sm:text-[13px] text-[#667085] leading-relaxed line-clamp-2">
                      {art.summary || art.content}
                    </p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#64748B] tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#2949B8]" />
                    <span>{art.read_time_minutes || 5} menit baca</span>
                  </span>

                  <Link
                    href={`/student/articles/${art.id}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#101D42] group-hover:text-[#2949B8] transition-colors"
                  >
                    <span>Pelajari modul</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function StudentArticlesPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto p-12 text-center text-xs text-slate-500">
          Memuat materi SMCP...
        </div>
      }
    >
      <ArticlesContent />
    </Suspense>
  );
}
