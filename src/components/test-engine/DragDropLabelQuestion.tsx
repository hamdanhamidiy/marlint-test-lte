'use client';

import React, { useState } from 'react';
import { Question } from '@/lib/supabase/types';
import { X } from 'lucide-react';

interface DragDropLabelQuestionProps {
  question: Question;
  selectedAnswers?: Record<string, string>;
  onAnswer: (answers: Record<string, string>) => void;
}

export default function DragDropLabelQuestion({
  question,
  selectedAnswers = {},
  onAnswer,
}: DragDropLabelQuestionProps) {
  const labels = question.question_data?.labels || question.options || [];
  const dropZones = question.question_data?.drop_zones || [];
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  const usedLabels = new Set(Object.values(selectedAnswers));

  const clearZone = (zoneId: string) => {
    const next = { ...selectedAnswers };
    delete next[zoneId];
    onAnswer(next);
  };

  const handleZoneClick = (zoneId: string) => {
    if (selectedLabel) {
      onAnswer({ ...selectedAnswers, [zoneId]: selectedLabel });
      setSelectedLabel(null);
    } else if (selectedAnswers[zoneId]) {
      clearZone(zoneId);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[0.98rem] text-ink-2" aria-live="polite">
          {selectedLabel ? (
            <>
              Sekarang pilih tempat untuk{' '}
              <strong lang="en" className="text-hull">
                {selectedLabel}
              </strong>
              .
            </>
          ) : (
            'Pilih satu label, lalu pilih tempatnya.'
          )}
        </p>
        <div className="mt-3 flex flex-wrap gap-2.5" lang="en">
          {labels.map((label: string, idx: number) => {
            const isUsed = usedLabels.has(label);
            const isSelected = selectedLabel === label;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedLabel(isSelected ? null : label)}
                className={`min-h-[48px] rounded-xl border-[1.5px] px-5 py-2 text-[1.0625rem] font-medium transition-[background-color,border-color,transform] duration-200 active:scale-95 ${
                  isSelected
                    ? 'border-buoy bg-buoy text-hull'
                    : isUsed
                      ? 'border-transparent bg-sky-100 text-ink-3 line-through'
                      : 'border-line bg-white text-hull hover:border-hull'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <ol className="overflow-hidden rounded-window bg-sky-50">
        {dropZones.map((zone: any, i: number) => {
          const currentLabel = selectedAnswers[zone.id];
          const target = zone.label || zone.description || zone.hint || `Bagian ${i + 1}`;
          return (
            <li key={zone.id} className="flex items-center gap-2 border-b border-line pr-3 last:border-b-0">
              <button
                type="button"
                onClick={() => handleZoneClick(zone.id)}
                aria-label={currentLabel ? `${target}: ${currentLabel}` : `${target}: kosong`}
                className={`flex min-h-[4.25rem] flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3.5 text-left transition-colors duration-200 ${
                  selectedLabel ? 'hover:bg-buoy-wash' : ''
                }`}
              >
                <span lang="en" className="min-w-0 flex-1 basis-48 font-medium">
                  {target}
                </span>
                {currentLabel ? (
                  <span lang="en" className="settle-in rounded-xl bg-signal px-5 py-2 font-medium text-white">
                    {currentLabel}
                  </span>
                ) : (
                  <span
                    className={`rounded-xl border-[1.5px] border-dashed px-5 py-2 text-sm transition-colors ${
                      selectedLabel ? 'border-hull text-hull' : 'border-ink-3/50 text-ink-3'
                    }`}
                  >
                    {selectedLabel ? 'Tempel di sini' : 'Kosong'}
                  </span>
                )}
              </button>
              {currentLabel && (
                <button
                  type="button"
                  onClick={() => clearZone(zone.id)}
                  aria-label={`Lepas ${currentLabel}`}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-ink-3 transition-colors hover:bg-white hover:text-fail"
                >
                  <X className="h-[18px] w-[18px]" />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
