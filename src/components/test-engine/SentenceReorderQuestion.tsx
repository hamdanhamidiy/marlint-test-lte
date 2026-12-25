'use client';

import React from 'react';
import { Question } from '@/lib/supabase/types';
import { RotateCcw, X } from 'lucide-react';

interface SentenceReorderQuestionProps {
  question: Question;
  selectedOrder?: string[];
  onAnswer: (orderedWords: string[]) => void;
}

export default function SentenceReorderQuestion({
  question,
  selectedOrder = [],
  onAnswer,
}: SentenceReorderQuestionProps) {
  const allWords = question.question_data?.words || question.options || [];

  const remainingWords = [...allWords];
  selectedOrder.forEach((w) => {
    const idx = remainingWords.indexOf(w);
    if (idx !== -1) {
      remainingWords.splice(idx, 1);
    }
  });

  const handleAddWord = (word: string) => {
    onAnswer([...selectedOrder, word]);
  };

  const handleRemoveWord = (indexToRemove: number) => {
    const nextOrder = selectedOrder.filter((_, idx) => idx !== indexToRemove);
    onAnswer(nextOrder);
  };

  const handleReset = () => {
    onAnswer([]);
  };

  return (
    <div className="space-y-5" lang="en">
      <div className="rounded-window bg-sky-50 p-5 sm:p-7">
        <div className="flex min-h-[1.75rem] items-center justify-between gap-4" lang="id">
          <p className="font-semibold">Kalimat Anda</p>
          {selectedOrder.length > 0 && (
            <button type="button" onClick={handleReset} className="link inline-flex items-center gap-1.5 py-1 text-sm">
              <RotateCcw className="h-4 w-4" />
              Ulangi
            </button>
          )}
        </div>
        <div className="mt-4 flex min-h-[3.5rem] flex-wrap items-center gap-2.5">
          {selectedOrder.length === 0 ? (
            <p lang="id" className="text-ink-2">
              Pilih kata di bawah ini sesuai urutannya.
            </p>
          ) : (
            selectedOrder.map((word, idx) => (
              <button
                key={`${word}-${idx}`}
                type="button"
                onClick={() => handleRemoveWord(idx)}
                aria-label={`Keluarkan ${word}`}
                className="settle-in inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-signal py-2 pl-5 pr-4 text-[1.0625rem] font-medium text-white transition-colors hover:bg-fail"
              >
                {word}
                <X className="h-4 w-4 opacity-70" />
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {remainingWords.length === 0 ? (
          <p lang="id" className="py-3 font-medium text-pass">
            Semua kata sudah dipakai.
          </p>
        ) : (
          remainingWords.map((word, idx) => (
            <button
              key={`${word}-${idx}`}
              type="button"
              onClick={() => handleAddWord(word)}
              className="min-h-[48px] rounded-xl border-[1.5px] border-line bg-white px-5 py-2 text-[1.0625rem] font-medium text-hull transition-[border-color,transform] duration-200 hover:border-hull active:scale-95"
            >
              {word}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
