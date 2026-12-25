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
    <div className="space-y-3">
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
            style={{ '--delay': `${90 + idx * 45}ms` } as React.CSSProperties}
            aria-pressed={isSelected}
            onClick={() => onAnswer(option)}
            className={`soal-masuk group flex min-h-[4.25rem] w-full items-center gap-4 rounded-2xl border-[1.5px] px-4 py-3 text-left lg:min-h-[4.75rem] lg:gap-5 lg:px-5 transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.99] ${
              isSelected ? 'border-signal bg-signal text-white' : 'border-line bg-white text-hull hover:border-signal hover:bg-sky-50'
            }`}
          >
            <span
              aria-hidden="true"
              className={`font-data grid h-10 w-10 shrink-0 place-items-center rounded-full font-semibold transition-colors duration-200 ${
                isSelected ? 'bg-white text-signal' : 'bg-sky-100 text-hull group-hover:bg-white'
              }`}
            >
              {isSelected ? <Check className="h-[18px] w-[18px]" strokeWidth={2.6} /> : optionLabel}
            </span>
            <span lang="en" className="min-w-0 flex-1 break-words text-[1.0625rem] font-medium leading-snug lg:text-lg">
              {option}
            </span>
          </button>
        );
      })}
    </div>
  );
}
