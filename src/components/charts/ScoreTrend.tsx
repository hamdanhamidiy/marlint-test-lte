'use client';

import React, { useState } from 'react';
import { useWidth } from './useWidth';

export interface ScorePoint {
  id: string;
  score: number;
  /** Nama paket, tampil di keterangan. */
  title: string;
  date: string;
  level: string;
}

interface ScoreTrendProps {
  /** Dari yang terlama ke yang terbaru. */
  points: ScorePoint[];
  passing: number;
  height?: number;
  className?: string;
}

const PAD = { top: 26, right: 46, bottom: 30, left: 34 };

/** Perjalanan skor dari ujian ke ujian, dengan garis batas lulus. */
export default function ScoreTrend({ points, passing, height = 260, className = '' }: ScoreTrendProps) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const inner = { w: width - PAD.left - PAD.right, h: height - PAD.top - PAD.bottom };
  const x = (i: number) => PAD.left + (points.length === 1 ? inner.w / 2 : (i / (points.length - 1)) * inner.w);
  const y = (score: number) => PAD.top + inner.h * (1 - score / 100);
  const line = points.map((point, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(point.score).toFixed(1)}`).join('');
  const area = points.length > 1 ? `${line}L${x(points.length - 1).toFixed(1)} ${y(0)}L${x(0).toFixed(1)} ${y(0)}Z` : '';
  const last = points.length - 1;
  const shown = active === null ? null : points[active];

  const nearest = (clientX: number, box: DOMRect) => {
    const at = clientX - box.left;
    let best = 0;
    points.forEach((_, i) => {
      if (Math.abs(x(i) - at) < Math.abs(x(best) - at)) best = i;
    });
    setActive(best);
  };

  return (
    <div ref={ref} className={`relative ${className}`} style={{ height }}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`Skor ${points.length} ujian terakhir: ${points.map((point) => point.score).join(', ')}. Batas lulus ${passing}.`}
        className="absolute left-0 top-0 touch-pan-y"
        onPointerMove={(event) => nearest(event.clientX, event.currentTarget.getBoundingClientRect())}
        onPointerLeave={() => setActive(null)}
      >
        {[0, 50, 100].map((mark) => (
          <g key={mark}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(mark)} y2={y(mark)} className="stroke-line" />
            <text x={PAD.left - 10} y={y(mark) + 4} textAnchor="end" className="font-data fill-ink-3 text-[0.75rem]">
              {mark}
            </text>
          </g>
        ))}
        <line x1={PAD.left} x2={width - PAD.right} y1={y(passing)} y2={y(passing)} strokeWidth="1.5" strokeDasharray="6 4" className="stroke-ink-3" />
        <text x={PAD.left + 4} y={y(passing) - 7} className="fill-ink-2 text-[0.75rem] font-medium">
          Batas lulus {passing}
        </text>

        <g key={points.map((point) => point.id).join()} className="grafik-buka">
          {area && <path d={area} className="fill-signal/10" />}
          {points.length > 1 && <path d={line} fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="stroke-signal" />}
          {points.map((point, i) => (
            <circle key={point.id} cx={x(i)} cy={y(point.score)} r={i === active ? 6 : 4.5} strokeWidth="2" className="fill-signal stroke-white transition-[r] duration-200" />
          ))}
        </g>
        {last >= 0 && (
          <text x={x(last) + 11} y={y(points[last].score) + 5} className="fill-hull text-[1rem] font-semibold">
            {points[last].score}
          </text>
        )}
        {active !== null && <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={height - PAD.bottom} className="stroke-hull/25" />}
        {points.map((point, i) =>
          i === 0 || i === last ? (
            <text key={point.id} x={x(i)} y={height - 8} textAnchor={points.length === 1 ? 'middle' : i ? 'end' : 'start'} className="fill-ink-3 text-[0.75rem]">
              {point.date}
            </text>
          ) : null
        )}
      </svg>
      {/* Tujuan fokus keyboard: isi keterangannya sama dengan saat disentuh kursor. */}
      <div className="pointer-events-none absolute inset-0">
        {points.map((point, i) => (
          <button
            key={point.id}
            type="button"
            aria-label={`${point.title}, ${point.date}: skor ${point.score}, level ${point.level}`}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            className="absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: x(i), top: y(point.score) }}
          />
        ))}
      </div>
      {shown && active !== null && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 w-max max-w-[14rem] rounded-2xl bg-hull px-4 py-3 text-white shadow-[0_18px_40px_-20px_rgb(11_31_63/0.8)]"
          style={{ left: Math.min(width - 236, Math.max(0, x(active) + 14)), top: Math.max(0, y(shown.score) - 84) }}
        >
          <p className="text-lg font-semibold leading-tight">
            {shown.score} <span className="text-sm font-medium text-sky-200">level {shown.level}</span>
          </p>
          <p className="mt-0.5 text-sm leading-snug text-sky-100">{shown.title}</p>
          <p className="text-xs text-sky-200">{shown.date}</p>
        </div>
      )}
    </div>
  );
}
