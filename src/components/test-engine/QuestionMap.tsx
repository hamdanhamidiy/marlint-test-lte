'use client';

import React from 'react';
import { Question } from '@/lib/supabase/types';
import { getCategoryInfo } from '@/lib/utils';

interface QuestionMapProps {
  questions: Question[];
  currentIndex: number;
  flagged: Set<number>;
  isFilled: (question: Question) => boolean;
  onPick: (index: number) => void;
  /** Versi rapat untuk kolom samping di layar lebar. */
  dense?: boolean;
}

/** Peta soal: satu petak per soal, dikelompokkan per bagian ujian. */
export default function QuestionMap({ questions, currentIndex, flagged, isFilled, onPick, dense }: QuestionMapProps) {
  // Soal berurutan per bagian. Kalau urutannya diacak, judul bagian tidak ditampilkan.
  const runs: Array<{ name: string; items: number[] }> = [];
  questions.forEach((question, i) => {
    const name = getCategoryInfo(question.category).name;
    const last = runs[runs.length - 1];
    if (last && last.name === name) last.items.push(i);
    else runs.push({ name, items: [i] });
  });
  const groups = runs.length <= 7 ? runs : [{ name: '', items: questions.map((_, i) => i) }];

  return (
    <div className={dense ? 'space-y-5' : 'space-y-6'}>
      {groups.map((group, g) => (
        <section key={`${group.name}-${g}`}>
          {group.name && <h3 className="mb-2 text-sm font-medium text-ink-2">{group.name}</h3>}
          <div className={`grid ${dense ? 'grid-cols-6 gap-1.5' : 'grid-cols-6 gap-2 sm:grid-cols-10'}`}>
            {group.items.map((i) => {
              const question = questions[i];
              const doubt = flagged.has(i);
              const filled = isFilled(question);
              const here = i === currentIndex;
              return (
                <button
                  key={question.id || i}
                  type="button"
                  aria-current={here ? 'true' : undefined}
                  aria-label={`Soal ${i + 1}${doubt ? ', ragu' : ''}${filled ? ', terjawab' : ', belum dijawab'}`}
                  onClick={() => onPick(i)}
                  className={`font-data grid place-items-center font-semibold transition-[background-color,color,transform] duration-200 active:scale-95 ${
                    dense ? 'h-10 rounded-[0.7rem] text-sm' : 'h-12 rounded-xl text-[0.98rem]'
                  } ${
                    doubt
                      ? 'bg-flag text-hull'
                      : filled
                        ? 'bg-signal text-white hover:bg-signal-dark'
                        : 'bg-sky-100 text-hull hover:bg-sky-200'
                  } ${here ? 'ring-2 ring-hull ring-offset-2' : ''}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2" aria-hidden="true">
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-signal" />
          Terjawab
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-flag" />
          Ragu
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-sky-200" />
          Belum
        </li>
      </ul>
    </div>
  );
}
