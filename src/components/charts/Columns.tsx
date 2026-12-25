'use client';

import React, { useState } from 'react';
import { useWidth } from './useWidth';

export interface Column {
  key: string;
  label: string;
  value: number;
  /** Keterangan lengkap saat disentuh kursor atau fokus. */
  detail: string;
  /** Batang yang diredupkan, misalnya level di bawah batas lulus. */
  muted?: boolean;
}

interface ColumnsProps {
  data: Column[];
  label: string;
  height?: number;
  /** Tampilkan tiap label sumbu ke-n supaya tidak bertabrakan. */
  every?: number;
  className?: string;
}

const PAD = { top: 24, right: 4, bottom: 28, left: 30 };

/** Batang tegak satu seri: ujung membulat, angkanya di atas batang tertinggi dan saat disentuh. */
export default function Columns({ data, label, height = 220, every = 1, className = '' }: ColumnsProps) {
  const [ref, width] = useWidth(520);
  const [active, setActive] = useState<number | null>(null);
  const peak = Math.max(1, ...data.map((item) => item.value));
  const step = peak <= 4 ? 1 : peak <= 10 ? 2 : peak <= 25 ? 5 : peak <= 50 ? 10 : Math.ceil(peak / 50) * 10;
  const ceiling = Math.ceil(peak / step) * step;
  const ticks = Array.from({ length: Math.floor(ceiling / step) + 1 }, (_, i) => i * step);
  const band = (width - PAD.left - PAD.right) / data.length;
  const bar = Math.min(24, band * 0.62);
  const y = (value: number) => PAD.top + (height - PAD.top - PAD.bottom) * (1 - value / ceiling);
  const base = y(0);
  const tallest = data.reduce((best, item, i) => (item.value > data[best].value ? i : best), 0);
  const labelAll = data.length <= 8;

  return (
    <div ref={ref} className={`relative ${className}`} style={{ height }}>
      <svg width={width} height={height} role="img" aria-label={`${label}: ${data.map((item) => item.detail).join('; ')}`} className="absolute left-0 top-0">
        {ticks.map((mark) => (
          <g key={mark}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(mark)} y2={y(mark)} className="stroke-line" />
            <text x={PAD.left - 9} y={y(mark) + 4} textAnchor="end" className="font-data fill-ink-3 text-[0.75rem]">
              {mark}
            </text>
          </g>
        ))}
        {data.map((item, i) => {
          const left = PAD.left + band * i + (band - bar) / 2;
          const top = y(item.value);
          const r = Math.min(4, base - top);
          return (
            <g key={item.key} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
              <rect x={PAD.left + band * i} y={PAD.top} width={band} height={base - PAD.top} fill="transparent" />
              {item.value > 0 && (
                <path
                  d={`M${left} ${base}V${top + r}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}V${base}Z`}
                  className={`batang transition-opacity duration-200 ${item.muted ? 'fill-sky-400' : 'fill-signal'} ${active !== null && active !== i ? 'opacity-45' : ''}`}
                  style={{ '--delay': `${i * 28}ms` } as React.CSSProperties}
                />
              )}
              {item.value > 0 && (labelAll || i === tallest) && (
                <text x={left + bar / 2} y={top - 7} textAnchor="middle" className="fill-hull text-[0.8125rem] font-semibold">
                  {item.value}
                </text>
              )}
              {(data.length - 1 - i) % every === 0 && (
                <text x={left + bar / 2} y={height - 8} textAnchor="middle" className="fill-ink-3 text-[0.75rem]">
                  {item.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {active !== null && (
        <p
          role="status"
          className="pointer-events-none absolute z-10 w-max -translate-x-1/2 rounded-xl bg-hull px-3.5 py-2 text-sm font-medium text-white shadow-[0_18px_40px_-20px_rgb(11_31_63/0.8)]"
          style={{ left: Math.min(width - 70, Math.max(70, PAD.left + band * (active + 0.5))), top: Math.max(-14, y(data[active].value) - 56) }}
        >
          {data[active].detail}
        </p>
      )}
    </div>
  );
}
