import React from 'react';
import Link from 'next/link';
import CountUp from '@/components/motion/CountUp';

export interface Stat {
  label: string;
  value: React.ReactNode;
  note?: React.ReactNode;
  href?: string;
}

const COLUMNS: Record<number, string> = {
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
};

/** Angka ringkasan di atas satu bidang biru muda. */
export default function StatRow({ items }: { items: Stat[] }) {
  return (
    <dl className={`grid grid-cols-2 gap-x-8 gap-y-7 rounded-window bg-sky-50 p-6 sm:p-8 ${COLUMNS[items.length] ?? ''}`}>
      {items.map((item, i) => (
        <div
          key={item.label}
          className="settle-in flex flex-col last:odd:col-span-2 last:odd:lg:col-span-1"
          style={{ '--delay': `${120 + i * 60}ms` } as React.CSSProperties}
        >
          <dt className="text-[0.95rem] text-ink-2">{item.label}</dt>
          <dd className="font-data wide mt-2.5 text-[clamp(1.8rem,3vw,3rem)] leading-none text-hull">
            {typeof item.value === 'number' ? <CountUp value={item.value} /> : item.value}
          </dd>
          {(item.note || item.href) && (
            <dd className="mt-2.5 text-sm text-ink-2">
              {item.href ? (
                <Link href={item.href} className="link text-hull">
                  {item.note}
                </Link>
              ) : (
                item.note
              )}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
