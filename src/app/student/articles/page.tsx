'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Article } from '@/lib/supabase/types';
import { PageHeader, EmptyState, getArticleImage } from '@/components/student';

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
    { id: 'vocab', label: 'Kosakata' },
    { id: 'grammar', label: 'Navigasi dan arah' },
    { id: 'safety', label: 'Keselamatan' },
  ] as const;

  return (
    <div className="mx-auto min-w-0 max-w-[80rem] pb-16">
      <PageHeader
        title="Materi SMCP"
        description="Frasa standar IMO, kosakata kapal, dan perintah keselamatan untuk dibaca sebelum ujian."
      />

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0" role="group" aria-label="Saring materi">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`h-11 shrink-0 px-4 text-sm font-semibold transition-colors ${
                selectedCategory === cat.id ? 'bg-hull text-white' : 'bg-white text-ink-2 hover:text-hull'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div className="relative lg:w-72">
          <label htmlFor="cari-materi" className="sr-only">
            Cari materi
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <input
            id="cari-materi"
            type="search"
            placeholder="Cari topik atau frasa"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-11 w-full border border-line bg-white pl-10 pr-3 text-sm focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/25"
          />
        </div>
      </div>

      <div className="mt-6" aria-live="polite">
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 animate-pulse bg-sky-100" />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <EmptyState
            title="Materi tidak ditemukan"
            description={
              searchQuery ? `Tidak ada materi yang memuat “${searchQuery}”.` : 'Belum ada materi di kelompok ini.'
            }
            actionLabel="Tampilkan semua materi"
            onAction={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredArticles.map((art) => {
              const img = getArticleImage(art.category, art.id);
              return (
                <article
                  key={art.id}
                  className="group relative flex flex-col border border-line bg-white transition-colors hover:border-hull/40"
                >
                  <div className="aspect-[16/8] overflow-hidden bg-sky-200">
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-hoist group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h2 className="semiwide text-xl font-bold leading-tight tracking-[-0.02em]">
                      <Link href={`/student/articles/${art.id}`} className="after:absolute after:inset-0 after:content-['']">
                        {art.title}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm text-ink-2">{art.summary || art.content}</p>
                    <p className="mt-auto pt-4 text-sm font-medium">{art.read_time_minutes || 5} menit baca</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function StudentArticlesPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse bg-sky-100" />
      }
    >
      <ArticlesContent />
    </Suspense>
  );
}
