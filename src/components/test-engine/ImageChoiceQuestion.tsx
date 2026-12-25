'use client';

import React from 'react';
import { Question } from '@/lib/supabase/types';
import { Check } from 'lucide-react';

interface ImageChoiceQuestionProps {
  question: Question;
  selectedAnswer?: string;
  onAnswer: (answer: string) => void;
}

export default function ImageChoiceQuestion({ question, selectedAnswer, onAnswer }: ImageChoiceQuestionProps) {
  const options = question.options || [];
  const optionLabels = question.question_data?.option_labels || [];

  return (
    <div className="grid grid-cols-2 gap-3 md:max-lg:grid-cols-4">
      {options.map((opt: string, idx: number) => {
        const optionLabel = String.fromCharCode(65 + idx);
        const customLabel = optionLabels[idx];
        const isSelected = selectedAnswer === opt || selectedAnswer === customLabel || selectedAnswer === String(idx);
        const isUrl = opt.startsWith('http://') || opt.startsWith('https://') || opt.startsWith('/');

        return (
          <button
            key={idx}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onAnswer(customLabel || opt)}
            className={`group flex flex-col rounded-3xl border-[1.5px] p-2.5 text-left transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] ${
              isSelected ? 'border-signal bg-signal text-white' : 'border-line bg-white text-hull hover:border-signal'
            }`}
          >
            <span className="grid aspect-square w-full place-items-center overflow-hidden rounded-2xl bg-sky-100">
              {isUrl ? (
                <img
                  src={opt}
                  alt={customLabel || `Gambar ${optionLabel}`}
                  className="pointer-events-none h-full w-full select-none object-contain transition-transform duration-500 ease-hoist group-hover:scale-105"
                />
              ) : (
                <span lang="en" className="p-3 text-center font-medium text-hull">
                  {opt}
                </span>
              )}
            </span>
            <span className="flex min-h-[3.25rem] items-center gap-2.5 px-1.5 pt-1.5">
              <span
                aria-hidden="true"
                className={`font-data grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                  isSelected ? 'bg-white text-signal' : 'bg-sky-100'
                }`}
              >
                {isSelected ? <Check className="h-4 w-4" strokeWidth={2.6} /> : optionLabel}
              </span>
              {customLabel && (
                <span lang="en" className="min-w-0 text-[0.98rem] font-medium leading-tight">
                  {customLabel}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
