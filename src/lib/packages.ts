/**
 * Sepuluh paket ujian untuk kru departemen hotel kapal pesiar
 * (housekeeping, galley, restoran, bar, front office), bukan dek atau mesin.
 *
 * Bank soalnya ada di `src/lib/exam/banks/` dan hanya dibaca oleh server.
 * Harga dan status gratis tetap dibaca dari tabel `marlint_tests` di Supabase.
 */
export type Department =
  | 'hospitality'
  | 'housekeeping'
  | 'galley'
  | 'restaurant'
  | 'bar'
  | 'front-office'
  | 'safety'
  | 'service'
  | 'hygiene'
  | 'final';

export interface PackageInfo {
  number: number;
  /** Judul singkat dalam bahasa Indonesia. */
  title: string;
  /** Judul resmi di ruang ujian. */
  exam: string;
  summary: string;
  /** Kelompok untuk penyaring di daftar paket. */
  group: 'dasar' | 'kabin' | 'kuliner' | 'layanan' | 'keselamatan';
  /** Ilustrasi departemen. */
  department: Department;
  /** Jabatan yang paling cocok mengambil paket ini. */
  roles: string;
  /** Perkiraan level CEFR soal. */
  level: 'A2' | 'B1' | 'B2';
}

export const PACKAGES: readonly PackageInfo[] = [
  {
    number: 1,
    title: 'Dasar perhotelan kapal pesiar',
    exam: 'Cruise Hospitality & Maritime English',
    summary: 'Sapaan tamu, kabin, restoran, dan keselamatan penumpang dalam satu paket pengenalan.',
    group: 'dasar',
    department: 'hospitality',
    roles: 'Semua posisi hotel',
    level: 'A2',
  },
  {
    number: 2,
    title: 'Housekeeping dan kabin',
    exam: 'Housekeeping & Cabin Stewarding',
    summary: 'Membersihkan kabin, turndown service, linen, dan permintaan tamu lewat telepon.',
    group: 'kabin',
    department: 'housekeeping',
    roles: 'Cabin Steward, Housekeeping Attendant, Laundry',
    level: 'A2',
  },
  {
    number: 3,
    title: 'Galley dan dapur',
    exam: 'Galley & Culinary',
    summary: 'Instruksi chef, takaran resep, suhu penyimpanan, dan alergen makanan.',
    group: 'kuliner',
    department: 'galley',
    roles: 'Commis Chef, Cook, Galley Utility, Pastry',
    level: 'A2',
  },
  {
    number: 4,
    title: 'Restoran dan buffet',
    exam: 'Restaurant & Buffet Service',
    summary: 'Menyambut tamu, mencatat pesanan, menu, tagihan, dan layanan buffet.',
    group: 'kuliner',
    department: 'restaurant',
    roles: 'Waiter, Assistant Waiter, Buffet Attendant',
    level: 'A2',
  },
  {
    number: 5,
    title: 'Bar dan minuman',
    exam: 'Bar & Beverage Service',
    summary: 'Koktail dan mocktail, paket minuman, batas usia, dan layanan yang bertanggung jawab.',
    group: 'kuliner',
    department: 'bar',
    roles: 'Bartender, Bar Waiter, Barista',
    level: 'B1',
  },
  {
    number: 6,
    title: 'Front office dan guest services',
    exam: 'Front Office & Guest Services',
    summary: 'Embarkasi, kartu kabin, tur darat, tagihan akun tamu, dan pengumuman.',
    group: 'layanan',
    department: 'front-office',
    roles: 'Guest Services Associate, Receptionist, Shore Excursion Staff',
    level: 'B1',
  },
  {
    number: 7,
    title: 'Keselamatan untuk kru hotel',
    exam: 'Safety & Emergency English for Hotel Crew',
    summary: 'Muster drill, memandu tamu saat darurat, kebakaran kecil, dan pertolongan pertama.',
    group: 'keselamatan',
    department: 'safety',
    roles: 'Semua kru hotel',
    level: 'B1',
  },
  {
    number: 8,
    title: 'Keluhan tamu',
    exam: 'Guest Complaints & Service Recovery',
    summary: 'Mendengar, meminta maaf, memberi solusi, dan menindaklanjuti keluhan tamu.',
    group: 'layanan',
    department: 'service',
    roles: 'Semua posisi yang bertemu tamu',
    level: 'B1',
  },
  {
    number: 9,
    title: 'Higiene dan kerja tim',
    exam: 'Hygiene, Health & Teamwork on Board',
    summary: 'Sanitasi, kesehatan kru, briefing, jadwal kerja, dan komunikasi dengan atasan.',
    group: 'keselamatan',
    department: 'hygiene',
    roles: 'Semua kru hotel',
    level: 'B1',
  },
  {
    number: 10,
    title: 'Simulasi ujian akhir',
    exam: 'Final Mock Exam – Hotel Department',
    summary: 'Campuran semua departemen di level B2, ditambah soal wawancara kerja.',
    group: 'layanan',
    department: 'final',
    roles: 'Persiapan sebelum tes resmi',
    level: 'B2',
  },
];

export const PACKAGE_GROUPS: ReadonlyArray<{ key: PackageInfo['group'] | 'semua'; label: string }> = [
  { key: 'semua', label: 'Semua' },
  { key: 'dasar', label: 'Pengenalan' },
  { key: 'kabin', label: 'Kabin' },
  { key: 'kuliner', label: 'Dapur, restoran & bar' },
  { key: 'layanan', label: 'Layanan tamu' },
  { key: 'keselamatan', label: 'Keselamatan & higiene' },
];

export function getPackage(testNumber: number): PackageInfo {
  return PACKAGES.find((item) => item.number === testNumber) ?? PACKAGES[0];
}

/** Susunan soal yang sama di semua paket. */
export const EXAM_FORMAT = {
  questions: 60,
  minutes: 60,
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
 * Ambang skor tiap level, dipakai oleh penilaian di server (`lib/exam/grading.ts`).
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

/** Nama tiap level, termasuk A1 untuk akun yang belum pernah ujian. */
export const LEVEL_NAMES: Record<string, string> = {
  A1: 'Beginner',
  A2: 'Elementary',
  B1: 'Intermediate',
  'B1+': 'Strong intermediate',
  B2: 'Upper intermediate',
  C1: 'Advanced',
  C2: 'Proficient',
};

export function levelForScore(score: number) {
  return [...CEFR_SCALE].reverse().find((level) => score >= level.min) ?? CEFR_SCALE[0];
}
