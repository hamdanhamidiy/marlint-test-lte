'use client';

import React from 'react';
import { Question } from '@/lib/supabase/types';
import { RotateCcw } from 'lucide-react';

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
    <div className="space-y-6">
      {/* Constructed Sentence Zone */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 min-h-[120px] flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <span className="text-xs font-bold text-signal">
            Susunan Kalimat Anda:
          </span>
          {selectedOrder.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 text-xs font-bold text-fail hover:text-fail transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5 min-h-[50px] items-center">
          {selectedOrder.length === 0 ? (
            <p className="text-xs sm:text-sm text-slate-400 italic">
              Klik kata-kata di bawah ini secara berurutan untuk menyusun kalimat yang benar.
            </p>
          ) : (
            selectedOrder.map((word, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleRemoveWord(idx)}
                className="group flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-sky-100 text-signal border border-sky-200 hover:bg-fail-wash hover:text-fail hover:border-fail/30 transition-all cursor-pointer"
              >
                <span>{word}</span>
                <span className="text-2xs text-signal-soft group-hover:text-fail font-bold">✕</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Word Pool */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-400">
          Pilihan Kata Tersedia:
        </h4>
        <div className="flex flex-wrap gap-2.5 p-5 rounded-xl bg-fog border border-slate-100">
          {remainingWords.length === 0 ? (
            <p className="text-xs text-pass font-bold py-1">
              ✓ Semua kata telah digunakan dalam susunan kalimat.
            </p>
          ) : (
            remainingWords.map((word, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAddWord(word)}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white text-slate-800 border border-slate-200/80 hover:bg-sky-100 hover:border-signal/50 hover:text-signal transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                {word}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
