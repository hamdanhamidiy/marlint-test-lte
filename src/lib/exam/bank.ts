import 'server-only';

import type { Question } from '@/lib/supabase/types';
import { TEST_1 } from './banks/test-1';
import { TEST_2, TEST_3, TEST_4 } from './banks/hospitality-a';
import { TEST_5, TEST_6, TEST_7 } from './banks/hospitality-b';
import { TEST_8, TEST_9, TEST_10 } from './banks/hospitality-c';
import { getPackage } from '@/lib/packages';

/**
 * Bank soal lengkap dengan kunci jawaban. Hanya boleh diimpor dari kode server
 * (route API); `server-only` membuat build gagal kalau ada komponen klien yang
 * mengimpornya, sehingga kunci jawaban tidak pernah ikut terkirim ke browser.
 */
const BANKS: Record<number, Question[]> = {
  1: TEST_1,
  2: TEST_2,
  3: TEST_3,
  4: TEST_4,
  5: TEST_5,
  6: TEST_6,
  7: TEST_7,
  8: TEST_8,
  9: TEST_9,
  10: TEST_10,
};

export const TEST_NUMBERS = Object.keys(BANKS).map(Number);

export function isValidTestNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value in BANKS;
}

export function getTestBank(testNumber: number): Question[] {
  return BANKS[testNumber] ?? [];
}

export function getTestName(testNumber: number): string {
  const pkg = getPackage(testNumber);
  return `Marlins Test ${testNumber} – ${pkg.exam}`;
}
