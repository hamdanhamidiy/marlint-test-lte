import { NextResponse } from 'next/server';
import { getTestBank, getTestName } from '@/lib/exam/bank';
import { gradeAttempt, type AnswerValue } from '@/lib/exam/grading';
import { verifyExamToken, SUBMIT_GRACE_MS } from '@/lib/exam/session';
import { canTakeTest, jsonError, requireExamUser } from '@/lib/exam/access';
import { randomBytes, randomUUID } from 'crypto';

export const dynamic = 'force-dynamic';

const MAX_ANSWER_LENGTH = 2000;

/** Hanya simpan jawaban untuk soal yang ada di paket, dengan ukuran wajar. */
function cleanAnswers(raw: unknown, allowedIds: Set<string>): Record<string, AnswerValue> {
  const out: Record<string, AnswerValue> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!allowedIds.has(id)) continue;
    const size = JSON.stringify(value ?? '').length;
    if (size > MAX_ANSWER_LENGTH) continue;
    if (typeof value === 'string' || Array.isArray(value) || (value && typeof value === 'object')) {
      out[id] = value as AnswerValue;
    }
  }
  return out;
}

/**
 * Menilai ujian di server. Identitas peserta diambil dari sesi login, bukan dari
 * isi permintaan, dan sesi ujian harus berasal dari /api/test/start.
 * Kalau penyimpanan gagal, respons gagal (tidak pura-pura berhasil).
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

  const session = verifyExamToken(body?.token);
  if (!session || session.userId !== user.id) return jsonError(403, 'Sesi ujian tidak valid.');
  if (Date.now() > session.expiresAt + SUBMIT_GRACE_MS) return jsonError(410, 'Waktu ujian sudah lewat batas pengiriman.');
  if (!(await canTakeTest(admin, user.id, session.testNumber, staff))) return jsonError(403, 'Paket ini belum terbuka untuk akun Anda.');

  const { data: existing } = await admin.from('student_results').select('id').eq('id', session.attemptId).maybeSingle();
  if (existing) return jsonError(409, 'Ujian ini sudah dikirim.', { result_id: existing.id });

  const bank = getTestBank(session.testNumber);
  const answers = cleanAnswers(body?.answers, new Set(bank.map((q) => q.id)));
  const graded = gradeAttempt(bank, answers);
  const testName = getTestName(session.testNumber);
  const pointsEarned = Math.max(10, Math.round(graded.percentage * 1.5));
  const now = new Date().toISOString();

  const { data: profile } = await admin.from('users').select('full_name, email, total_points').eq('id', user.id).maybeSingle();

  const { error: resultError } = await admin.from('student_results').insert({
    id: session.attemptId,
    attempt_id: session.attemptId,
    student_id: user.id,
    student_email: (profile?.email || user.email || '').toLowerCase(),
    test_number: session.testNumber,
    marlint_test_number: session.testNumber,
    test_name: testName,
    score: graded.percentage,
    overall_score: graded.percentage,
    total_score: graded.totalScore,
    correct_answers: graded.totalScore,
    total_questions: graded.totalQuestions,
    passing_grade: 70,
    is_passed: graded.isPassed,
    level: graded.levelCode,
    level_code: graded.levelCode,
    category_scores: graded.categoryScores,
    answers,
    points_earned: pointsEarned,
    start_time: new Date(session.startedAt).toISOString(),
    end_time: now,
    created_at: now,
  });

  if (resultError) {
    // 23505 = kunci ganda: dua kiriman bersamaan untuk sesi yang sama.
    if (resultError.code === '23505') return jsonError(409, 'Ujian ini sudah dikirim.', { result_id: session.attemptId });
    console.error('Gagal menyimpan hasil ujian:', resultError.message);
    return jsonError(500, 'Hasil ujian gagal disimpan. Jawaban Anda masih ada di perangkat ini; coba kirim lagi.');
  }

  let certificateCode: string | null = null;
  if (graded.isPassed) {
    certificateCode = `LTE-MAR-${String(session.testNumber).padStart(2, '0')}-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`;
    const { error: certError } = await admin.from('certificates').insert({
      id: randomUUID(),
      certificate_number: certificateCode,
      verification_code: certificateCode,
      user_id: user.id,
      student_name: profile?.full_name || user.email,
      student_email: (profile?.email || user.email || '').toLowerCase(),
      test_name: testName,
      test_number: session.testNumber,
      result_id: session.attemptId,
      score: graded.percentage,
      grade: graded.levelCode,
      level: graded.levelCode,
      is_passed: true,
      category_scores: graded.categoryScores,
      total_questions: graded.totalQuestions,
      correct_answers: graded.totalScore,
      duration_minutes: Math.max(1, Math.round((Date.now() - session.startedAt) / 60000)),
      passing_grade: 70,
      issue_date: now,
      issued_at: now,
      is_valid: true,
      created_at: now,
    });
    if (certError) {
      console.error('Gagal membuat sertifikat:', certError.message);
      certificateCode = null;
    }
  }

  const { error: pointsError } = await admin
    .from('users')
    .update({
      total_points: (profile?.total_points || 0) + pointsEarned,
      level: graded.levelCode,
      level_code: graded.levelCode,
      placement_test_taken: true,
      placement_test_date: now,
      updated_at: now,
    })
    .eq('id', user.id);
  if (pointsError) console.error('Gagal memperbarui poin:', pointsError.message);

  return NextResponse.json(
    {
      success: true,
      result_id: session.attemptId,
      certificate_code: certificateCode,
      certificate_error: graded.isPassed && !certificateCode,
      score: graded.percentage,
      total_score: graded.totalScore,
      total_questions: graded.totalQuestions,
      level: graded.levelCode,
      is_passed: graded.isPassed,
      category_scores: graded.categoryScores,
      points_earned: pointsEarned,
      test_name: testName,
      test_number: session.testNumber,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
