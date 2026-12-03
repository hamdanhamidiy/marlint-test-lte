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
            onClick={() => onAnswer(option)}
            className={`group relative w-full flex items-center justify-between p-3.5 sm:p-4 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
              isSelected
                ? 'bg-[#EFF6FF] border-[#0B56B3] text-[#0A1A36] ring-1 ring-[#0B56B3]/30'
                : 'bg-white border-slate-200 text-slate-700 hover:border-[#93C5FD] hover:bg-[#F8FAFC]'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1 pr-2">
              <span
                className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-colors shrink-0 ${
                  isSelected
                    ? 'bg-[#0B56B3] text-white'
                    : 'bg-slate-100 text-slate-700 group-hover:bg-[#DBEAFE] group-hover:text-[#0B56B3]'
                }`}
              >
                {optionLabel}
              </span>
              <span
                className={`text-xs sm:text-sm leading-relaxed transition-colors break-words ${
                  isSelected
                    ? 'font-semibold text-[#0A1A36]'
                    : 'font-medium text-slate-800 group-hover:text-[#0A1A36]'
                }`}
              >
                {option}
              </span>
            </div>

            <div
              className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                isSelected
                  ? 'bg-[#0B56B3] border-[#0B56B3] text-white'
                  : 'border-slate-300 bg-white group-hover:border-[#0B56B3]'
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
