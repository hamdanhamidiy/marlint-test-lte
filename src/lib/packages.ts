/**
 * Isi sepuluh paket ujian.
 *
 * Topiknya mengikuti bank soal di `marlinsQuestionBank.ts` dan judul yang
 * tampil di ruang ujian (`getTestInfo`), supaya yang dijanjikan di katalog
 * sama dengan yang dikerjakan peserta. Harga dan status gratis tetap dibaca
 * dari tabel `marlint_tests` di Supabase.
 */
export interface PackageInfo {
  number: number;
  /** Judul singkat dalam bahasa Indonesia. */
  title: string;
  /** Judul resmi di ruang ujian. */
  exam: string;
  summary: string;
  /** Kelompok untuk penyaring di daftar paket. */
  group: 'penumpang' | 'niaga' | 'khusus' | 'perwira';
  /** Teks pengganti ilustrasi kapal. */
  ship: string;
}

export const PACKAGES: readonly PackageInfo[] = [
  {
    number: 1,
    title: 'Perhotelan kapal pesiar',
    exam: 'Cruise Hospitality & Maritime English',
    summary: 'Melayani tamu, kabin, restoran, dan keselamatan penumpang.',
    group: 'penumpang',
    ship: 'Kapal pesiar',
  },
  {
    number: 2,
    title: 'Dek dan kamar mesin',
    exam: 'Deck & Engine Operations',
    summary: 'Instruksi kerja dek, pengisian bahan bakar, dan laporan kamar mesin.',
    group: 'niaga',
    ship: 'Kapal kargo dengan kamar mesin terlihat dari samping',
  },
  {
    number: 3,
    title: 'Dinas jaga anjungan',
    exam: 'Bridge Watchkeeping & COLREGs',
    summary: 'Radar, jarak pandang, lego jangkar, dan aturan pencegahan tubrukan.',
    group: 'niaga',
    ship: 'Kapal latih dengan sektor lampu navigasi',
  },
  {
    number: 4,
    title: 'Tanker dan muatan berbahaya',
    exam: 'Tanker Operations & IMDG Cargo Handling',
    summary: 'Gas inert, manifold, pencucian tangki, dan muatan IMDG.',
    group: 'niaga',
    ship: 'Kapal tanker',
  },
  {
    number: 5,
    title: 'Lepas pantai',
    exam: 'Offshore Operations & Dynamic Positioning',
    summary: 'Anchor handling, operasi selam, dan dynamic positioning di dekat rig.',
    group: 'khusus',
    ship: 'Kapal anchor handling di dekat rig',
  },
  {
    number: 6,
    title: 'Peti kemas dan curah',
    exam: 'Container & Bulk Carrier Operations',
    summary: 'Lashing, batas tumpukan, muatan curah, dan keamanan siber kapal.',
    group: 'niaga',
    ship: 'Kapal peti kemas',
  },
  {
    number: 7,
    title: 'Feri ro-ro dan emisi',
    exam: 'Ro-Ro Passenger Safety & Green Shipping',
    summary: 'Evakuasi penumpang, kebakaran kendaraan listrik, dan aturan emisi.',
    group: 'penumpang',
    ship: 'Feri ro-ro dengan rotor sail',
  },
  {
    number: 8,
    title: 'Muatan berat dan dok kering',
    exam: 'Heavy Lift, Dry Docking & Ocean Towage',
    summary: 'Angkat tandem, naik turun dok, dan penundaan di laut lepas.',
    group: 'khusus',
    ship: 'Kapal muat berat yang menggendong kapal lain',
  },
  {
    number: 9,
    title: 'Kapal otonom dan GMDSS',
    exam: 'Autonomous Ships (MASS), GMDSS & BRM',
    summary: 'Pusat kendali jarak jauh, sistem marabahaya, dan kerja tim anjungan.',
    group: 'khusus',
    ship: 'Kapal otonom yang terhubung ke satelit',
  },
  {
    number: 10,
    title: 'Nakhoda dan KKM',
    exam: 'Master & Chief Engineer Capstone',
    summary: 'Charter party, general average, klaim, dan keputusan komando.',
    group: 'perwira',
    ship: 'Kapal pengangkut LNG',
  },
];

export const PACKAGE_GROUPS: ReadonlyArray<{ key: PackageInfo['group'] | 'semua'; label: string }> = [
  { key: 'semua', label: 'Semua' },
  { key: 'penumpang', label: 'Kapal penumpang' },
  { key: 'niaga', label: 'Kapal niaga' },
  { key: 'khusus', label: 'Operasi khusus' },
  { key: 'perwira', label: 'Perwira senior' },
];

export function getPackage(testNumber: number): PackageInfo {
  return PACKAGES.find((item) => item.number === testNumber) ?? PACKAGES[0];
}

/** Susunan soal yang sama di semua paket. */
export const EXAM_FORMAT = {
  questions: 60,
  passing: 70,
  sections: [
    { key: 'grammar', label: 'Grammar', count: 15 },
    { key: 'vocabulary', label: 'Vocabulary', count: 15 },
    { key: 'time_and_numbers', label: 'Time & numbers', count: 10 },
    { key: 'reading_comprehension', label: 'Reading', count: 10 },
    { key: 'listening_comprehension', label: 'Listening', count: 10 },
  ],
} as const;

/**
 * Ambang skor tiap level, sama dengan penilaian di `api/test/submit`.
 * A1 tidak ada di sini karena hanya dipakai sebagai level awal akun baru.
 */
export const CEFR_SCALE = [
  { code: 'A2', name: 'Elementary', min: 0 },
  { code: 'B1', name: 'Intermediate', min: 40 },
  { code: 'B1+', name: 'Strong intermediate', min: 55 },
  { code: 'B2', name: 'Upper intermediate', min: 70 },
  { code: 'C1', name: 'Advanced', min: 80 },
  { code: 'C2', name: 'Proficient', min: 90 },
] as const;

export function levelForScore(score: number) {
  return [...CEFR_SCALE].reverse().find((level) => score >= level.min) ?? CEFR_SCALE[0];
}
