import type { Question } from '@/lib/supabase/types';
import { levelForScore, EXAM_FORMAT } from '@/lib/packages';

export type AnswerValue = string | string[] | Record<string, string> | null | undefined;

const clean = (value: unknown) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[.,!?;:"'’()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Menilai satu jawaban terhadap kunci di bank soal. */
export function isAnswerCorrect(question: Question, answer: AnswerValue): boolean {
  if (answer === undefined || answer === null || answer === '') return false;
  const data: any = question.question_data || {};

  switch (question.question_type) {
    case 'paragraph_title_match': {
      if (typeof answer !== 'object' || Array.isArray(answer)) return false;
      const matches: Record<string, string> = data.correct_matches || {};
      const keys = Object.keys(matches);
      return keys.length > 0 && keys.every((key) => clean(answer[key]) === clean(matches[key]));
    }
    case 'sentence_reorder': {
      const expected = clean(question.correct_answer || data.correct_sentence);
      const given = clean(Array.isArray(answer) ? answer.join(' ') : answer);
      return expected !== '' && given === expected;
    }
    case 'drag_drop_label': {
      if (typeof answer !== 'object' || Array.isArray(answer)) return false;
      const zones: any[] = data.drop_zones || [];
      return zones.length > 0 && zones.every((zone) => clean(answer[zone.id]) === clean(zone.correct_label || zone.label));
    }
    case 'gap_fill': {
      const gaps: any[] = data.gaps || [];
      if (gaps.length > 0) {
        if (typeof answer !== 'object' || Array.isArray(answer)) return false;
        return gaps.every((gap, position) => {
          const key = String(gap.index ?? position);
          return clean((answer as Record<string, string>)[key]) === clean(gap.correct);
        });
      }
      return clean(answer) === clean(question.correct_answer);
    }
    default: {
      if (typeof answer === 'object') return false;
      const given = clean(answer);
      if (given === clean(question.correct_answer)) return true;
      // Pilihan gambar boleh dijawab dengan labelnya.
      const labels: string[] = data.option_labels || [];
      const options: string[] = question.options || [];
      const index = options.findIndex((option) => clean(option) === given);
      return index >= 0 && clean(labels[index]) === clean(question.correct_answer);
    }
  }
}

export interface GradeResult {
  totalScore: number;
  totalQuestions: number;
  percentage: number;
  isPassed: boolean;
  levelCode: string;
  categoryScores: Record<string, { correct: number; total: number }>;
  evaluations: Record<string, boolean>;
}

export function gradeAttempt(questions: Question[], answers: Record<string, AnswerValue>): GradeResult {
  const categoryScores: GradeResult['categoryScores'] = {};
  const evaluations: Record<string, boolean> = {};
  let totalScore = 0;

  for (const question of questions) {
    const category = question.category || 'general';
    categoryScores[category] ??= { correct: 0, total: 0 };
    categoryScores[category].total += 1;

    const correct = isAnswerCorrect(question, answers[question.id]);
    evaluations[question.id] = correct;
    if (correct) {
      totalScore += 1;
      categoryScores[category].correct += 1;
    }
  }

  const totalQuestions = Math.max(1, questions.length);
  const percentage = Math.round((totalScore / totalQuestions) * 100);

  return {
    totalScore,
    totalQuestions,
    percentage,
    isPassed: percentage >= EXAM_FORMAT.passing,
    levelCode: levelForScore(percentage).code,
    categoryScores,
    evaluations,
  };
}

/**
 * Soal untuk browser: hanya kolom yang dibutuhkan untuk menampilkan soal.
 * Kunci, penjelasan, dan pasangan jawaban dibuang.
 */
export function toPublicQuestion(question: Question): Question {
  const data: any = question.question_data || {};
  const publicData: Record<string, unknown> = {};

  if (data.text_template) publicData.text_template = data.text_template;
  if (Array.isArray(data.gaps)) {
    publicData.gaps = data.gaps.map((gap: any) => ({ index: gap.index, options: gap.options }));
  }
  if (Array.isArray(data.words)) publicData.words = data.words;
  if (Array.isArray(data.labels)) publicData.labels = data.labels;
  if (Array.isArray(data.drop_zones)) {
    publicData.drop_zones = data.drop_zones.map((zone: any) => ({ id: zone.id, hint: zone.hint, label: zone.label }));
  }
  if (Array.isArray(data.titles)) publicData.titles = data.titles;
  if (Array.isArray(data.paragraphs)) publicData.paragraphs = data.paragraphs;
  if (data.article_title) publicData.article_title = data.article_title;
  if (data.option_type) publicData.option_type = data.option_type;
  if (data.image_url) publicData.image_url = data.image_url;

  return {
    id: question.id,
    category: question.category,
    question_type: question.question_type,
    question_text: question.question_text,
    options: question.options ?? undefined,
    order_number: question.order_number,
    is_active: true,
    level: question.level,
    audio_url: question.audio_url ?? null,
    image_url: question.image_url ?? null,
    // Teks untuk suara (text-to-speech) soal listening dibutuhkan di browser.
    pronunciation_text: question.pronunciation_text ?? null,
    question_data: publicData,
  } as Question;
}
