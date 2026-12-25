'use client';

import React from 'react';
import { Question } from '@/lib/supabase/types';
import { Check } from 'lucide-react';

interface MultipleChoiceQuestionProps {
  question: Question;
  selectedAnswer?: string;
  onAnswer: (answer: string) => void;
}

export default function MultipleChoiceQuestion({
  question,
  selectedAnswer,
  onAnswer,
}: MultipleChoiceQuestionProps) {
  const options = question.options || [];

  return (
    <div className="space-y-2.5 pt-1">
      {options.map((option, idx) => {
        const optionLabel = String.fromCharCode(65 + idx);
        const isSelected =
          selectedAnswer !== undefined &&
          (selectedAnswer === option ||
            selectedAnswer.toLowerCase() === option.toLowerCase() ||
            selectedAnswer === String(idx));

        return (
          <button
            key={idx}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onAnswer(option)}
            className={`group relative w-full flex items-center justify-between min-h-[56px] p-3 sm:p-3.5 border text-left transition-all duration-150 cursor-pointer ${
              isSelected
                ? 'bg-sky-100 border-signal text-hull ring-1 ring-signal/30'
                : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-fog'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1 pr-2">
              <span
                className={`w-9 h-9 text-sm font-bold flex items-center justify-center transition-colors shrink-0 ${
                  isSelected
                    ? 'bg-signal text-white'
                    : 'bg-slate-100 text-slate-700 group-hover:bg-sky-200 group-hover:text-signal'
                }`}
              >
                {optionLabel}
              </span>
              <span
                className={`text-base leading-snug transition-colors break-words ${
                  isSelected
                    ? 'font-semibold text-hull'
                    : 'font-medium text-slate-800 group-hover:text-hull'
                }`}
              >
                {option}
              </span>
            </div>

            <div
              className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                isSelected
                  ? 'bg-signal border-signal text-white'
                  : 'border-slate-300 bg-white group-hover:border-signal'
              }`}
            >
              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
            </div>
          </button>
        );
      })}
    </div>
  );
}
