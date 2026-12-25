'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';

interface FilterPillsProps<K extends string> {
  items: ReadonlyArray<{ key: K; label: React.ReactNode }>;
  value: string;
  onChange: (key: K) => void;
  label: string;
  className?: string;
}

/** Penyaring satu baris. Latar pilihan bergeser ke tombol yang baru dipilih. */
export default function FilterPills<K extends string>({ items, value, onChange, label, className = '' }: FilterPillsProps<K>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const on = track.querySelector<HTMLElement>('[aria-pressed="true"]');
      setMark(on ? { left: on.offsetLeft, width: on.offsetWidth } : null);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [value, items]);

  return (
    <div className={`no-scrollbar -mx-1 overflow-x-auto px-1 py-1 ${className}`}>
      <div ref={trackRef} role="group" aria-label={label} className="relative inline-flex gap-1 rounded-full bg-sky-100 p-1">
        {mark && (
          <span
            aria-hidden="true"
            className="absolute bottom-1 left-0 top-1 rounded-full bg-white shadow-[0_1px_3px_rgb(11_31_63/0.16)] transition-[transform,width] duration-[450ms] ease-hoist"
            style={{ width: mark.width, transform: `translateX(${mark.left}px)` }}
          />
        )}
        {items.map((item) => {
          const on = item.key === value;
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={on}
              onClick={(event) => {
                onChange(item.key);
                event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
              }}
              className={`relative z-10 min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors duration-300 ${
                on ? 'text-signal' : 'text-ink-2 hover:text-hull'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
