import { NextResponse } from 'next/server';
import { getTestBank, TEST_NUMBERS } from '@/lib/exam/bank';
import { jsonError, requireExamUser } from '@/lib/exam/access';
import { getRichQuestionExplanation } from '@/lib/questionExplanations';

export const dynamic = 'force-dynamic';

/** Bank soal lengkap (dengan kunci dan pembahasan) untuk halaman admin. Khusus staf. */
export async function GET(request: Request) {
  const auth = await requireExamUser(request);
  if ('error' in auth) return auth.error;
  if (!auth.staff) return jsonError(403, 'Khusus staf.');

  const questions = TEST_NUMBERS.flatMap((testNumber) =>
    getTestBank(testNumber).map((question) => ({
      ...question,
      marlint_test_number: testNumber,
      rich_explanation: getRichQuestionExplanation(question),
    })),
  );
  return NextResponse.json({ success: true, questions }, { headers: { 'Cache-Control': 'no-store' } });
}
