import type { Article } from '@/lib/supabase/types';

/**
 * Materi bawaan untuk portal siswa, dipakai kalau tabel `articles` di Supabase
 * masih kosong. Isinya untuk kru departemen hotel kapal pesiar.
 */
export const DEFAULT_ARTICLES: Article[] = [
  {
    id: 'art-1',
    title: 'Guest Service English: Menyapa, Membantu, dan Menutup Percakapan',
    summary: 'Frasa sopan untuk menyambut tamu, menawarkan bantuan, dan menutup percakapan di semua departemen hotel kapal.',
    content: `Di kapal pesiar, tamu menilai layanan dari kalimat pertama Anda. Bahasa yang sopan, jelas, dan ramah lebih penting daripada kosakata yang rumit.

### 1. Menyapa tamu
- **Good morning, sir / madam**: Sapaan standar sebelum pukul 12.00.
- **Welcome on board**: Untuk tamu yang baru naik kapal.
- **How are you enjoying the cruise?**: Pembuka percakapan ringan.

### 2. Menawarkan bantuan
- **How may I help you?**: Lebih sopan daripada "What do you want?".
- **Would you like me to ...?**: Menawarkan tindakan, misalnya "Would you like me to call housekeeping?".
- **Certainly. I'll take care of it right away.**: Jawaban saat menerima permintaan.

### 3. Saat tidak tahu jawabannya
- **Let me check that for you.**: Jangan menebak; cari informasinya dulu.
- **I'm sorry, could you say that again, please?**: Meminta tamu mengulang dengan sopan.

### 4. Menutup percakapan
- **Is there anything else I can do for you?**: Pastikan kebutuhan tamu selesai.
- **Enjoy your evening!**: Penutup yang hangat.

Latih frasa ini dengan suara keras sampai terasa alami. Di Marlins Test, bagian listening sering memakai situasi seperti ini.`,
    category: 'Guest Communication',
    author: 'Tim LTE Cruise',
    read_time_minutes: 5,
    is_published: true,
    created_at: '2026-01-10T00:00:00.000Z',
  },
  {
    id: 'art-2',
    title: 'Kosakata Kabin, Galley, dan Restoran',
    summary: 'Istilah kerja harian housekeeping, dapur, dan restoran kapal yang sering muncul di bagian vocabulary.',
    content: `Setiap departemen hotel punya istilahnya sendiri. Kenali yang paling sering dipakai agar Anda cepat memahami instruksi atasan dan permintaan tamu.

### 1. Housekeeping dan kabin
- **Turndown service**: Merapikan kabin pada sore hari dan menyiapkan tempat tidur.
- **Linen**: Seprai, sarung bantal, dan handuk.
- **Amenities**: Sabun, sampo, dan perlengkapan mandi untuk tamu.
- **Do Not Disturb sign**: Tanda di pintu agar kabin tidak dimasuki.

### 2. Galley (dapur kapal)
- **Mise en place**: Menyiapkan semua bahan dan alat sebelum memasak.
- **Allergen**: Bahan yang bisa memicu alergi, misalnya kacang atau udang.
- **Walk-in chiller**: Ruang pendingin untuk bahan segar.
- **FIFO (first in, first out)**: Bahan yang lebih dulu datang dipakai lebih dulu.

### 3. Restoran dan buffet
- **Main course / dessert**: Hidangan utama dan pencuci mulut.
- **Sitting**: Jadwal makan malam (first sitting, second sitting).
- **Refill**: Mengisi ulang minuman tamu.
- **Dietary requirement**: Kebutuhan makan khusus, misalnya vegetarian atau halal.`,
    category: 'Vocabulary',
    author: 'Tim LTE Cruise',
    read_time_minutes: 6,
    is_published: true,
    created_at: '2026-01-17T00:00:00.000Z',
  },
  {
    id: 'art-3',
    title: 'Grammar untuk Laporan Kerja: Past Simple dan Present Perfect',
    summary: 'Cara melapor ke supervisor dengan tenses yang tepat, lengkap dengan contoh dari kabin dan restoran.',
    content: `Saat melapor ke supervisor, tenses menentukan apakah pesan Anda jelas. Dua tenses yang paling sering dipakai adalah past simple dan present perfect.

### 1. Past simple: kejadian dengan waktu jelas
- **The guest in 8042 asked for extra towels this morning.**: Waktu kejadian disebut (this morning).
- **I cleaned cabin 7015 at 10 a.m.**: Kata kerja bentuk kedua.

### 2. Present perfect: hasil yang penting sekarang
- **I have finished all the cabins on Deck 9.**: Pekerjaan selesai, waktunya tidak penting.
- **The chef has already checked the allergen labels.**: Pakai already untuk sesuatu yang sudah selesai.

### 3. Kalimat sopan untuk permintaan
- **Could you ...?**: "Could you sign here, please?"
- **Would you mind ...ing?**: "Would you mind waiting for a moment?"

### 4. Kesalahan yang sering terjadi
- **Salah**: "I have cleaned the cabin yesterday." Kata *yesterday* menunjukkan waktu jelas, jadi pakai past simple.
- **Benar**: "I cleaned the cabin yesterday."`,
    category: 'Grammar',
    author: 'Tim LTE Cruise',
    read_time_minutes: 6,
    is_published: true,
    created_at: '2026-01-24T00:00:00.000Z',
  },
  {
    id: 'art-4',
    title: 'Keselamatan untuk Kru Hotel: Muster Drill dan Instruksi Darurat',
    summary: 'Kalimat singkat untuk mengarahkan tamu saat latihan darurat dan memahami pengumuman keselamatan di kapal.',
    content: `Setiap kru hotel punya tugas keselamatan, mulai dari mengarahkan tamu ke muster station sampai memeriksa kabin saat darurat. Instruksinya harus pendek dan jelas.

### 1. Istilah dasar
- **Muster station**: Titik kumpul tamu saat darurat.
- **Life jacket**: Jaket pelampung.
- **General emergency alarm**: Tujuh bunyi pendek dan satu bunyi panjang.
- **Assembly point**: Tempat berkumpul yang ditentukan untuk tiap kelompok.

### 2. Mengarahkan tamu
- **Please follow me to your muster station.**: Bicara tenang dan jelas.
- **Please do not use the elevators.**: Lift tidak dipakai saat darurat.
- **Please put on your life jacket.**: Bantu tamu yang kesulitan.

### 3. Melapor ke atasan
- **All cabins in my section are clear.**: Semua kabin sudah diperiksa dan kosong.
- **One guest needs assistance in cabin 6120.**: Sebut lokasi dengan jelas.`,
    category: 'Safety & Emergency',
    author: 'Tim LTE Cruise',
    read_time_minutes: 5,
    is_published: true,
    created_at: '2026-01-31T00:00:00.000Z',
  },
];

export interface MiniQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/** Kuis singkat di akhir tiap materi bawaan. */
export const ARTICLE_QUIZZES: Record<string, MiniQuizQuestion[]> = {
  'art-1': [
    {
      question: 'Tamu bertanya sesuatu yang tidak Anda ketahui. Jawaban mana yang paling tepat?',
      options: ['I don’t know.', 'Let me check that for you.', 'Ask someone else.', 'Maybe yes.'],
      correctIndex: 1,
      explanation: '“Let me check that for you” sopan dan menunjukkan Anda akan membantu, bukan menebak.',
    },
    {
      question: 'Kalimat mana yang paling sopan untuk menawarkan bantuan?',
      options: ['What do you want?', 'You need what?', 'How may I help you?', 'Tell me now.'],
      correctIndex: 2,
      explanation: '“How may I help you?” adalah frasa standar layanan tamu.',
    },
  ],
  'art-2': [
    {
      question: 'Apa arti “turndown service”?',
      options: ['Mematikan lampu kabin', 'Merapikan kabin dan tempat tidur pada sore hari', 'Menolak permintaan tamu', 'Mengganti kunci kabin'],
      correctIndex: 1,
      explanation: 'Turndown service adalah layanan sore hari: merapikan kabin dan menyiapkan tempat tidur.',
    },
    {
      question: 'Dalam galley, “FIFO” berarti …',
      options: ['Bahan terbaru dipakai dulu', 'Bahan yang datang lebih dulu dipakai lebih dulu', 'Semua bahan dibuang tiap hari', 'Bahan beku saja'],
      correctIndex: 1,
      explanation: 'First in, first out: stok lama dipakai lebih dulu agar tidak kedaluwarsa.',
    },
  ],
  'art-3': [
    {
      question: 'Pilih kalimat yang benar.',
      options: ['I have cleaned the cabin yesterday.', 'I cleaned the cabin yesterday.', 'I clean the cabin yesterday.', 'I cleaning the cabin yesterday.'],
      correctIndex: 1,
      explanation: '“Yesterday” menunjukkan waktu lampau yang jelas, jadi pakai past simple.',
    },
    {
      question: '“The chef ___ already checked the allergen labels.”',
      options: ['have', 'has', 'is', 'did'],
      correctIndex: 1,
      explanation: 'Present perfect untuk subjek tunggal: has + V3.',
    },
  ],
  'art-4': [
    {
      question: 'Apa yang harus Anda katakan kepada tamu saat alarm darurat berbunyi?',
      options: ['Please use the elevator.', 'Please follow me to your muster station.', 'Go back to your cabin and sleep.', 'Wait at the bar.'],
      correctIndex: 1,
      explanation: 'Arahkan tamu ke muster station dengan tenang. Lift tidak dipakai saat darurat.',
    },
    {
      question: 'Sinyal general emergency alarm adalah …',
      options: ['Satu bunyi panjang', 'Tiga bunyi pendek', 'Tujuh bunyi pendek dan satu bunyi panjang', 'Bunyi terus-menerus'],
      correctIndex: 2,
      explanation: 'General emergency alarm: tujuh bunyi pendek diikuti satu bunyi panjang.',
    },
  ],
};
