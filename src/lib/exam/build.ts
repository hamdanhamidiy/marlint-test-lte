import type { Question } from '@/lib/supabase/types';
import { createSeededRandom, shuffleArrayWithSeed } from '@/lib/utils';

/**
 * Bentuk ringkas soal, supaya bank soal mudah ditulis dan diperiksa.
 *
 * - Pilihan ganda: `[soal, [jawaban benar, pengecoh...], penjelasan?]`
 * - Isian:         `['gap', instruksi, template dengan {0} {1}, [[benar, [pengecoh...]], ...], penjelasan?]`
 * - Susun kalimat: `['order', instruksi, 'potongan|potongan|potongan', penjelasan?]`
 * - Listening:     `[transkrip, pertanyaan, [jawaban benar, pengecoh...], penjelasan?]` (hanya di bagian `l`)
 *
 * Jawaban benar selalu ditulis pertama; urutan pilihan diacak tetap (berbasis id)
 * saat bank dibangun, lalu diacak lagi per sesi ujian.
 */
export type McItem = [string, string[], string?];
export type GapItem = ['gap', string, string, [string, string[]][], string?];
export type OrderItem = ['order', string, string, string?];
export type ListenItem = [string, string, string[], string?];

export interface BankSections {
  g: Array<McItem | GapItem | OrderItem>;
  v: McItem[];
  t: McItem[];
  r: McItem[];
  l: ListenItem[];
}

const CATEGORY = {
  g: 'grammar',
  v: 'vocabulary',
  t: 'time_and_numbers',
  r: 'reading_comprehension',
  l: 'listening_comprehension',
} as const;

function base(id: string, category: string, order: number, level: string) {
  return {
    id,
    category,
    order_number: order,
    is_active: true,
    level,
    audio_url: null,
    image_url: null,
    pronunciation_text: null,
  };
}

export function buildBank(testNumber: number, level: string, sections: BankSections): Question[] {
  const out: Question[] = [];
  let order = 0;

  (Object.keys(CATEGORY) as Array<keyof BankSections>).forEach((key) => {
    const items = sections[key] as unknown[];
    items.forEach((raw, index) => {
      order += 1;
      const id = `h${testNumber}-${key}-${String(index + 1).padStart(2, '0')}`;
      const rng = createSeededRandom(id);
      const common = base(id, CATEGORY[key], order, level);
      const item = raw as any[];

      if (key === 'l') {
        const [transcript, question, options, explanation] = item as ListenItem;
        out.push({
          ...common,
          question_type: 'audio_listening',
          question_text: question,
          options: shuffleArrayWithSeed(options, rng),
          correct_answer: options[0],
          pronunciation_text: transcript,
          question_data: { audio_transcript: transcript, explanation: explanation || '' },
        } as Question);
        return;
      }

      if (item[0] === 'gap') {
        const [, instruction, template, gaps, explanation] = item as GapItem;
        out.push({
          ...common,
          question_type: 'gap_fill',
          question_text: instruction,

          correct_answer: gaps.map(([correct]) => correct).join(','),
          question_data: {
            text_template: template,
            gaps: gaps.map(([correct, wrong], gapIndex) => ({
              index: gapIndex,
              correct,
              options: shuffleArrayWithSeed([correct, ...wrong], rng),
            })),
            explanation: explanation || '',
          },
        } as Question);
        return;
      }

      if (item[0] === 'order') {
        const [, instruction, chunks, explanation] = item as OrderItem;
        const words = chunks.split('|').map((word) => word.trim());
        const sentence = words.join(' ');
        out.push({
          ...common,
          question_type: 'sentence_reorder',
          question_text: instruction,

          correct_answer: sentence,
          question_data: { words, correct_sentence: sentence, explanation: explanation || '' },
        } as Question);
        return;
      }

      const [text, options, explanation] = item as McItem;
      out.push({
        ...common,
        question_type: 'multiple_choice',
        question_text: text,
        options: shuffleArrayWithSeed(options, rng),
        correct_answer: options[0],
        question_data: { explanation: explanation || '' },
      } as Question);
    });
  });

  return out;
}
