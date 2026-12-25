import { EXAM_FORMAT, getPackage } from '@/lib/packages';

/** Bagian data sertifikat yang dipakai untuk menggambar lembarnya. */
export interface CertificateLike {
  student_name?: string | null;
  test_number?: number | null;
  test_name?: string | null;
  score?: number | null;
  level?: string | null;
  certificate_number?: string | null;
  verification_code?: string | null;
  issued_at?: string | null;
  completion_date?: string | null;
  issue_date?: string | null;
  category_scores?: Record<string, { correct?: number; total?: number }> | null;
}

const SECTION_LABELS: Record<string, string> = {
  ...Object.fromEntries(EXAM_FORMAT.sections.map((section) => [section.key, section.label])),
  pronunciation: 'Pronunciation',
  voice_recording: 'Pronunciation',
  audio_question: 'Listening',
};

export function sectionLabel(key: string): string {
  return SECTION_LABELS[key] ?? key.replace(/_/g, ' ');
}

/** Tanggal terbit dalam bahasa Inggris, mengikuti bahasa lembar sertifikat. */
export function certificateDate(cert: CertificateLike): string {
  const raw = cert.issued_at || cert.completion_date || cert.issue_date;
  if (!raw) return '';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

/** Kode yang dipakai untuk mencari sertifikat di halaman cek. */
export function certificateCode(cert: CertificateLike): string {
  return cert.verification_code || cert.certificate_number || '';
}

export function certificateVerifyUrl(cert: CertificateLike): string {
  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  return `${origin}/verify?code=${encodeURIComponent(certificateCode(cert))}`;
}

/** Ubah satu baris sertifikat menjadi isian untuk `CertificateSheet`. */
export function toCertificateSheet(cert: CertificateLike) {
  const testNumber = Number(cert.test_number) || 1;
  return {
    name: cert.student_name || 'Tanpa nama',
    assessment: `Test ${testNumber}: ${getPackage(testNumber).exam}`,
    score: Math.round(Number(cert.score) || 0),
    level: cert.level || 'A2',
    issued: certificateDate(cert),
    number: cert.certificate_number || '',
    verifyUrl: certificateVerifyUrl(cert),
    sections: Object.entries(cert.category_scores ?? {})
      .filter(([, value]) => Number(value?.total) > 0)
      .map(([key, value]) => ({
        label: sectionLabel(key),
        correct: Number(value?.correct) || 0,
        total: Number(value?.total) || 0,
      })),
  };
}
