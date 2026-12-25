import React from 'react';
import Link from 'next/link';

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

/** Angka ringkasan dalam satu lembar, dipisah garis tipis. */
export default function StatRow({ items }: { items: Stat[] }) {
  return (
    <dl
      className={`grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line ${COLUMNS[items.length] ?? ''}`}
    >
      {items.map((item) => (
        <div key={item.label} className="flex flex-col bg-white p-4 last:odd:col-span-2 last:odd:lg:col-span-1 sm:p-6">
          <dt className="text-[0.95rem] text-ink-2">{item.label}</dt>
          <dd className="font-data wide mt-3 text-[clamp(1.6rem,2.6vw,2.6rem)] leading-none text-hull">{item.value}</dd>
          {(item.note || item.href) && (
            <dd className="mt-3 text-sm text-ink-3">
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
