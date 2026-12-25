'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';

export interface FlagNavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Awalan alamat lain yang juga dianggap bagian dari menu ini. */
  also?: string[];
}

interface FlagNavProps {
  items: FlagNavItem[];
  pathname: string;
  label: string;
  onNavigate?: () => void;
}

/** Menu bilah sisi. Penanda halaman aktif meluncur ke menu yang baru dibuka. */
export default function FlagNav({ items, pathname, label, onNavigate }: FlagNavProps) {
  const active = items.findIndex(
    (item) =>
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`) ||
      item.also?.some((prefix) => pathname.startsWith(prefix))
  );
  const listRef = useRef<HTMLUListElement>(null);
  const [mark, setMark] = useState<{ top: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const item = listRef.current?.children[active] as HTMLElement | undefined;
    setMark(item ? { top: item.offsetTop, height: item.offsetHeight } : null);
  }, [active, items.length]);

  return (
    <nav aria-label={label} className="relative">
      {mark && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 rounded-xl bg-white transition-transform duration-500 ease-hoist"
          style={{ height: mark.height, transform: `translateY(${mark.top}px)` }}
        />
      )}
      <ul ref={listRef} className="relative space-y-1">
        {items.map((item, i) => {
          const Icon = item.icon;
          const on = i === active;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={on ? 'page' : undefined}
                className={`flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 text-[0.98rem] font-medium transition-colors duration-300 ${
                  on ? 'text-hull' : 'text-sky-200 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{item.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
