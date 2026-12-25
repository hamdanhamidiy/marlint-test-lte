import { authHeaders } from '@/lib/supabase/client';

/** Kunci penyimpanan token sesi ujian di perangkat peserta. */
export const examTokenKey = (attemptId: string) => `marlins_exam_token_${attemptId}`;

/** Memulai ujian di server dan menyimpan token sesinya. Mengembalikan id percobaan. */
export async function startExam(testNumber: number): Promise<{ attemptId?: string; error?: string; locked?: boolean }> {
  try {
    const response = await fetch('/api/test/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
      body: JSON.stringify({ test_number: testNumber }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.token) {
      return { error: payload.error || 'Ujian tidak dapat dimulai.', locked: Boolean(payload.locked) };
    }
    const attemptId = payload.attempt.attempt_id as string;
    localStorage.setItem(examTokenKey(attemptId), payload.token);
    return { attemptId };
  } catch {
    return { error: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.' };
  }
}
