/**
 * Pemeriksaan bank soal: 60 soal per paket, susunan bagian sesuai format,
 * id unik, kunci ada di pilihan, dan jawaban sempurna mendapat 60/60
 * dengan penilai server. Jalankan: npx tsx scripts/verifyExamBanks.ts
 */
import { TEST_1 } from '../src/lib/exam/banks/test-1';
import { TEST_2, TEST_3, TEST_4 } from '../src/lib/exam/banks/hospitality-a';
import { TEST_5, TEST_6, TEST_7 } from '../src/lib/exam/banks/hospitality-b';
import { TEST_8, TEST_9, TEST_10 } from '../src/lib/exam/banks/hospitality-c';
import { gradeAttempt, toPublicQuestion } from '../src/lib/exam/grading';
import { EXAM_FORMAT } from '../src/lib/packages';
import type { Question } from '../src/lib/supabase/types';

const banks: Question[][] = [TEST_1, TEST_2, TEST_3, TEST_4, TEST_5, TEST_6, TEST_7, TEST_8, TEST_9, TEST_10];
const seen = new Set<string>();
let failures = 0;
const fail = (msg: string) => { failures += 1; console.log('  ✗', msg); };

function perfectAnswer(q: Question): any {
  const d: any = q.question_data || {};
  switch (q.question_type) {
    case 'gap_fill':
      return d.gaps?.length ? Object.fromEntries(d.gaps.map((g: any, i: number) => [String(g.index ?? i), g.correct])) : q.correct_answer;
    case 'sentence_reorder':
      return d.correct_sentence || q.correct_answer;
    case 'paragraph_title_match':
      return d.correct_matches;
    case 'drag_drop_label':
      return Object.fromEntries((d.drop_zones || []).map((z: any) => [z.id, z.correct_label || z.label]));
    case 'image_choice': {
      // Browser hanya tahu gambar (tanpa label), jadi jawabannya berupa alamat gambar.
      const labels: string[] = d.option_labels || [];
      return q.options![labels.indexOf(q.correct_answer as string)];
    }
    default:
      return q.correct_answer;
  }
}

banks.forEach((bank, i) => {
  const n = i + 1;
  console.log(`Test ${n}: ${bank.length} soal`);
  if (bank.length !== EXAM_FORMAT.questions) fail(`Test ${n} punya ${bank.length} soal`);
  for (const section of EXAM_FORMAT.sections) {
    const count = bank.filter((q) => q.category === section.key).length;
    if (count !== section.count) fail(`Test ${n} ${section.key}: ${count}, seharusnya ${section.count}`);
  }
  for (const q of bank) {
    if (seen.has(q.id)) fail(`id ganda ${q.id}`);
    seen.add(q.id);
    const d: any = q.question_data || {};
    const labels: string[] = d.option_labels || [];
    if (q.question_type === 'image_choice' ? !labels.includes(q.correct_answer as string) : q.options && ['multiple_choice', 'audio_listening'].includes(q.question_type) && !q.options.includes(q.correct_answer as string)) {
      fail(`${q.id}: kunci "${q.correct_answer}" tidak ada di pilihan`);
    }
    if (q.options && new Set(q.options).size !== q.options.length) fail(`${q.id}: pilihan ganda kembar`);
    if (q.question_type === 'gap_fill') {
      for (const g of d.gaps || []) if (!g.options.includes(g.correct)) fail(`${q.id}: isian ${g.index} tidak memuat kunci`);
    }
    if (q.question_type === 'sentence_reorder') {
      const words = (d.words || []).join(' ').split(/\s+/).sort().join(' ');
      const target = String(d.correct_sentence || q.correct_answer).split(/\s+/).sort().join(' ');
      if (words !== target) fail(`${q.id}: potongan kata tidak membentuk kalimat kunci`);
    }
    const publicQuestion = toPublicQuestion(q);
    const pub = JSON.stringify(publicQuestion);
    if (/"(correct\w*|explanation|audio_transcript|option_labels)":/.test(pub) || 'hint' in ((publicQuestion.question_data as any) || {})) {
      fail(`${q.id}: versi publik masih membawa kunci/penjelasan`);
    }
  }
  const perfect = Object.fromEntries(bank.map((q) => [q.id, perfectAnswer(q)]));
  const graded = gradeAttempt(bank, perfect);
  if (graded.totalScore !== bank.length) {
    const wrong = Object.entries(graded.evaluations).filter(([, ok]) => !ok).map(([id]) => id);
    fail(`Test ${n} jawaban sempurna = ${graded.totalScore}/${bank.length}: ${wrong.join(', ')}`);
  }
  const empty = gradeAttempt(bank, {});
  if (empty.totalScore !== 0) fail(`Test ${n} jawaban kosong dapat ${empty.totalScore}`);
  // Jawaban salah: pilih opsi pertama yang bukan kunci.
  const wrongAnswers = Object.fromEntries(
    bank.filter((q) => q.options).map((q) => {
      const labels: string[] = (q.question_data as any)?.option_labels || [];
      const keyIndex = q.question_type === 'image_choice' ? labels.indexOf(q.correct_answer as string) : q.options!.indexOf(q.correct_answer as string);
      return [q.id, q.options!.find((_, i) => i !== keyIndex)];
    }),
  );
  const wrongGrade = gradeAttempt(bank, wrongAnswers as any);
  if (wrongGrade.totalScore !== 0) fail(`Test ${n} jawaban salah dapat ${wrongGrade.totalScore}`);
});

console.log(failures ? `\n${failures} masalah ditemukan` : '\nSemua bank soal lolos.');
process.exit(failures ? 1 : 0);
