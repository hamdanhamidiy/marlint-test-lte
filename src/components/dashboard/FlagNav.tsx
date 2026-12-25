'use client';

import React from 'react';
import Link from 'next/link';

export interface FlagNavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface FlagNavProps {
  items: FlagNavItem[];
  pathname: string;
  label: string;
  onNavigate?: () => void;
}

const ROW = 46;

/**
 * Menu dengan satu bendera penanda. Tepi kiri bilah sisi jadi tali kerek:
 * waktu pindah halaman, benderanya dikerek ke baris halaman itu.
 */
export default function FlagNav({ items, pathname, label, onNavigate }: FlagNavProps) {
  const active = items.findIndex((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));

  return (
    <nav aria-label={label} className="relative -ml-4">
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 h-[46px] w-full bg-signal transition-[transform,opacity] duration-500 ease-hoist"
        style={{
          clipPath: 'polygon(0 0, 100% 0, calc(100% - 13px) 50%, 100% 100%, 0 100%)',
          transform: `translateY(${Math.max(active, 0) * ROW}px)`,
          opacity: active < 0 ? 0 : 1,
        }}
      />
      <ul>
        {items.map((item, i) => {
          const Icon = item.icon;
          const on = i === active;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={on ? 'page' : undefined}
                className={`group relative flex h-[46px] items-center gap-3 pl-7 pr-6 text-sm font-medium transition-colors duration-300 ${
                  on ? 'text-white' : 'text-ink-2 hover:text-hull'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">{item.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
