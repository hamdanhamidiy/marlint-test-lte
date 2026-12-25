'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import HoistText from '@/components/motion/HoistText';

interface ShelfProps {
  title: string;
  /** Tautan di sebelah judul. */
  more?: React.ReactNode;
  label: string;
  children: React.ReactNode;
}

/** Rak mendatar: digeser dengan jari, roda, tombol, atau keyboard. */
export default function Shelf({ title, more, label, children }: ShelfProps) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const check = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [check, children]);

  const move = (side: 1 | -1) => {
    const el = ref.current;
    el?.scrollBy({ left: side * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <section>
      <div className="mb-6 flex items-end justify-between gap-4">
        <HoistText as="h2" className="wide text-title text-hull">
          {title}
        </HoistText>
        <div className="flex items-center gap-2">
          {more}
          <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label="Geser ke kiri" className="btn btn-ghost !hidden !h-11 !min-h-0 !w-11 !p-0 lg:!inline-flex">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label="Geser ke kanan" className="btn btn-ghost !hidden !h-11 !min-h-0 !w-11 !p-0 lg:!inline-flex">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
      <ul
        ref={ref}
        onScroll={check}
        tabIndex={0}
        aria-label={label}
        className="no-scrollbar -mx-[clamp(1.25rem,3.4vw,3.25rem)] flex snap-x snap-mandatory scroll-px-[clamp(1.25rem,3.4vw,3.25rem)] gap-4 overflow-x-auto px-[clamp(1.25rem,3.4vw,3.25rem)] pb-3 pt-1"
      >
        {children}
      </ul>
    </section>
  );
}
