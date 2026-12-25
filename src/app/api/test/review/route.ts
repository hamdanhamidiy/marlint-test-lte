import { NextResponse } from 'next/server';
import { getTestBank, isValidTestNumber } from '@/lib/exam/bank';
import { isAnswerCorrect, type AnswerValue } from '@/lib/exam/grading';
import { jsonError, requireExamUser } from '@/lib/exam/access';
import { getRichQuestionExplanation } from '@/lib/questionExplanations';

export const dynamic = 'force-dynamic';

/**
 * Pembahasan satu hasil ujian: soal lengkap dengan kunci, jawaban peserta, dan
 * penjelasan. Hanya untuk pemilik hasil atau staf, dan hanya setelah ujian dikirim.
 */
export async function GET(request: Request) {
  const auth = await requireExamUser(request);
  if ('error' in auth) return auth.error;
  const { user, admin, staff } = auth;

  const attemptId = new URL(request.url).searchParams.get('attempt') || '';
  if (!/^[0-9a-f-]{36}$/i.test(attemptId)) return jsonError(400, 'Kode hasil tidak valid.');

  const { data: result, error } = await admin.from('student_results').select('*').eq('id', attemptId).maybeSingle();
  if (error) return jsonError(500, 'Gagal memuat hasil.');
  if (!result || (!staff && result.student_id !== user.id)) return jsonError(404, 'Hasil ujian tidak ditemukan.');

  const testNumber = Number(result.test_number ?? result.marlint_test_number);
  if (!isValidTestNumber(testNumber)) return jsonError(404, 'Paket ujian tidak dikenal.');

  const answers: Record<string, AnswerValue> = (result.answers as Record<string, AnswerValue>) || {};
  const questions = getTestBank(testNumber).map((question) => ({
    ...question,
    user_answer: answers[question.id] ?? null,
    is_correct: isAnswerCorrect(question, answers[question.id]),
    rich_explanation: getRichQuestionExplanation(question),
  }));

  return NextResponse.json(
    { success: true, result, questions, has_answers: Boolean(result.answers) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
