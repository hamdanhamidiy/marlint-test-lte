'use client';

import React from 'react';
import { Question } from '@/lib/supabase/types';
import { ChevronDown } from 'lucide-react';

interface ParagraphTitleMatchQuestionProps {
  question: Question;
  selectedAnswers?: Record<string, string>;
  onAnswer: (answers: Record<string, string>) => void;
}

export default function ParagraphTitleMatchQuestion({
  question,
  selectedAnswers = {},
  onAnswer,
}: ParagraphTitleMatchQuestionProps) {
  const articleTitle = question.question_data?.article_title || question.question_text || 'Reading passage';
  const paragraphs = question.question_data?.paragraphs || [];
  const titles = question.question_data?.titles || [];

  return (
    <div className="space-y-8" lang="en">
      <h2 className="text-[clamp(1.35rem,2.3vw,1.85rem)] font-medium leading-[1.28] tracking-[-0.022em]">
        {articleTitle.replace(/\.?$/, '.')}
      </h2>

      {paragraphs.map((p: any, idx: number) => {
        const currentTitle = selectedAnswers[p.id] || '';
        return (
          <div key={p.id || idx} className="border-t border-line pt-6">
            <div className="relative w-full sm:w-fit sm:min-w-[20rem]">
              <select
                aria-label={`Judul paragraf ${idx + 1}`}
                value={currentTitle}
                onChange={(e) => onAnswer({ ...selectedAnswers, [p.id]: e.target.value })}
                className={`min-h-[48px] w-full cursor-pointer appearance-none rounded-xl border-[1.5px] py-2 pl-5 pr-11 text-[1.0625rem] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 ${
                  currentTitle
                    ? 'border-signal bg-signal text-white'
                    : 'border-dashed border-ink-3/70 bg-white text-ink-2 hover:border-signal'
                }`}
              >
                <option value="" className="bg-white text-ink-2">
                  Select a title
                </option>
                {titles.map((title: string, tIdx: number) => (
                  <option key={tIdx} value={title} className="bg-white text-hull">
                    {title}
                  </option>
                ))}
              </select>
              <ChevronDown
                className={`pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 ${
                  currentTitle ? 'text-white' : 'text-ink-3'
                }`}
              />
            </div>
            <p className="mt-4 text-[1.0625rem] leading-relaxed text-hull">{p.text}</p>
          </div>
        );
      })}
    </div>
  );
}
