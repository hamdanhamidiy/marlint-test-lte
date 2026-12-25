'use client';

import React from 'react';
import { Question } from '@/lib/supabase/types';
import { ChevronDown } from 'lucide-react';

interface GapFillQuestionProps {
  question: Question;
  selectedAnswers?: Record<string, string>;
  onAnswer: (answers: Record<string, string>) => void;
}

export default function GapFillQuestion({
  question,
  selectedAnswers = {},
  onAnswer,
}: GapFillQuestionProps) {
  const template = question.question_data?.text_template || question.question_text || '';
  const gaps = question.question_data?.gaps || [];

  const handleGapChange = (gapIndex: number, value: string) => {
    const nextAnswers = { ...selectedAnswers, [String(gapIndex)]: value };
    onAnswer(nextAnswers);
  };

  const parts = template.split(/\{(\d+)\}/g);

  return (
    <div className="space-y-6">
      <div className="rounded-window bg-sky-50 p-6 text-lg leading-[2.6] text-hull sm:p-8 sm:text-xl sm:leading-[2.5]" lang="en">
        {parts.map((part, index) => {
          if (index % 2 === 1) {
            const gapIndex = parseInt(part, 10);
            const gapDef = gaps[gapIndex] || gaps.find((g: any) => g.index === gapIndex);
            const currentVal = selectedAnswers[String(gapIndex)] || '';
            const options = gapDef?.options || [];

            return (
              <span key={index} className="inline-block mx-1.5 my-1 align-middle">
                <span className="relative inline-flex items-center">
                  <select
                    aria-label={`Isian ${gapIndex + 1}`}
                    value={currentVal}
                    onChange={(e) => handleGapChange(gapIndex, e.target.value)}
                    className={`min-h-[48px] cursor-pointer appearance-none rounded-xl border-[1.5px] py-2 pl-5 pr-10 text-[1.0625rem] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 ${
                      currentVal
                        ? 'border-signal bg-signal text-white'
                        : 'border-dashed border-ink-3/70 bg-white text-ink-2 hover:border-signal'
                    }`}
                  >
                    <option value="" disabled className="bg-white text-slate-400">
                      Pilih kata
                    </option>
                    {options.map((opt: string, optIdx: number) => (
                      <option key={optIdx} value={opt} className="bg-white text-slate-800 py-1 font-medium">
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className={`pointer-events-none absolute right-4 h-4 w-4 ${currentVal ? 'text-white' : 'text-ink-3'}`} />
                </span>
              </span>
            );
          }

          return <span key={index}>{part}</span>;
        })}
      </div>

      <p className="text-[0.98rem] text-ink-2">Pilih satu kata untuk setiap bagian yang kosong.</p>
    </div>
  );
}
