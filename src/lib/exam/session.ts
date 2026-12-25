import 'server-only';

import { createHmac, randomUUID, timingSafeEqual } from 'crypto';

/**
 * Token sesi ujian bertanda tangan (HMAC-SHA256). Isinya siapa pesertanya,
 * paket ke berapa, dan kapan mulai. Browser tidak bisa mengubahnya tanpa
 * merusak tanda tangan, jadi server tahu sesi itu benar-benar dibuat olehnya.
 */
export interface ExamSession {
  attemptId: string;
  userId: string;
  testNumber: number;
  startedAt: number;
  expiresAt: number;
}

/** Lama pengerjaan yang disarankan (tes resmi 60 menit). Halaman ujian memakai stopwatch, bukan hitung mundur. */
export const EXAM_DURATION_MINUTES = 60;
/**
 * Token sesi berlaku 6 jam: cukup longgar untuk latihan tanpa batas waktu,
 * tapi tetap kedaluwarsa supaya token lama tidak bisa dipakai selamanya.
 */
export const EXAM_SESSION_MS = 6 * 60 * 60 * 1000;
/** Kelonggaran setelah sesi habis, untuk koneksi lambat saat mengirim. */
export const SUBMIT_GRACE_MS = 10 * 60 * 1000;

function secret(): string {
  const value = process.env.EXAM_SIGNING_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!value || value.length < 16) {
    throw new Error('EXAM_SIGNING_SECRET (atau SUPABASE_SERVICE_ROLE_KEY) belum diatur di server.');
  }
  return value;
}

const encode = (value: string) => Buffer.from(value).toString('base64url');
const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url');

export function createExamSession(userId: string, testNumber: number, now = Date.now()) {
  const session: ExamSession = {
    attemptId: randomUUID(),
    userId,
    testNumber,
    startedAt: now,
    expiresAt: now + EXAM_SESSION_MS,
  };
  const payload = encode(JSON.stringify(session));
  return { session, token: `${payload}.${sign(payload)}` };
}

export function verifyExamToken(token: unknown): ExamSession | null {
  if (typeof token !== 'string' || token.length > 2048) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;

  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as ExamSession;
    if (!session.attemptId || !session.userId || !session.testNumber) return null;
    return session;
  } catch {
    return null;
  }
}
