import { NextResponse } from 'next/server';
import { getTestBank, getTestName, isValidTestNumber } from '@/lib/exam/bank';
import { toPublicQuestion } from '@/lib/exam/grading';
import { createExamSession, verifyExamToken, EXAM_DURATION_MINUTES, SUBMIT_GRACE_MS, type ExamSession } from '@/lib/exam/session';
import { canTakeTest, jsonError, requireExamUser } from '@/lib/exam/access';
import { randomizeTestQuestions } from '@/lib/utils';
import { EXAM_FORMAT } from '@/lib/packages';

export const dynamic = 'force-dynamic';

function attemptPayload(session: ExamSession, token: string) {
  // Urutan soal dan pilihan diacak tetap per sesi, jadi memuat ulang halaman memberi susunan yang sama.
  const questions = randomizeTestQuestions(getTestBank(session.testNumber), session.attemptId).map(toPublicQuestion);
  return NextResponse.json(
    {
      success: true,
      token,
      attempt: {
        attempt_id: session.attemptId,
        test_number: session.testNumber,
        test_name: getTestName(session.testNumber),
        started_at: new Date(session.startedAt).toISOString(),
        expires_at: new Date(session.expiresAt).toISOString(),
        duration_minutes: EXAM_DURATION_MINUTES,
        total_questions: questions.length,
        passing_grade: EXAM_FORMAT.passing,
        status: 'in_progress',
        questions,
      },
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

/**
 * Memulai sesi ujian (`{ test_number }`) atau melanjutkannya (`{ token }`).
 * Hak akses paket diperiksa di server; browser hanya menerima soal tanpa kunci.
 */
export async function POST(request: Request) {
  const auth = await requireExamUser(request);
  if ('error' in auth) return auth.error;
  const { user, admin, staff } = auth;

  let body: any;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, 'Permintaan tidak valid.');
  }

  if (body?.token) {
    const session = verifyExamToken(body.token);
    if (!session || session.userId !== user.id) return jsonError(403, 'Sesi ujian tidak valid.');
    if (Date.now() > session.expiresAt + SUBMIT_GRACE_MS) return jsonError(410, 'Waktu sesi ujian ini sudah habis.');
    const { data: existing } = await admin.from('student_results').select('id').eq('id', session.attemptId).maybeSingle();
    if (existing) return jsonError(409, 'Ujian ini sudah dikirim.', { result_id: existing.id });
    return attemptPayload(session, body.token);
  }

  const testNumber = Number(body?.test_number);
  if (!isValidTestNumber(testNumber)) return jsonError(400, 'Nomor paket tidak dikenal.');
  if (!(await canTakeTest(admin, user.id, testNumber, staff))) {
    return jsonError(403, 'Paket ini belum terbuka untuk akun Anda.', { locked: true });
  }

  const { session, token } = createExamSession(user.id, testNumber);
  return attemptPayload(session, token);
}
