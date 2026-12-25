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
      <div className="bg-white p-6 sm:p-7 rounded-xl border border-slate-100 leading-loose text-base sm:text-lg text-hull">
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
                    value={currentVal}
                    onChange={(e) => handleGapChange(gapIndex, e.target.value)}
                    className={`appearance-none font-bold px-4 py-2 pr-8 rounded-xl border min-h-[44px] text-base transition-colors cursor-pointer outline-none ${
                      currentVal
                        ? 'bg-sky-100 border-signal text-signal ring-2 ring-signal/20'
                        : 'bg-fog border-dashed border-line text-ink-2 hover:border-signal/60'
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
                  <ChevronDown className="w-4 h-4 text-signal absolute right-2.5 pointer-events-none" />
                </span>
              </span>
            );
          }

          return <span key={index}>{part}</span>;
        })}
      </div>

      <p className="text-xs text-slate-500 flex items-center gap-2 font-medium">
        <span className="w-2 h-2 rounded-full bg-signal" />
        <span>Pilih satu kata untuk setiap bagian yang kosong.</span>
      </p>
    </div>
  );
}
