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

/** Menu bilah sisi: halaman aktif ditandai latar indigo lembut dan garis laguna di kiri. */
export default function FlagNav({ items, pathname, label, onNavigate }: FlagNavProps) {
  const active = items.findIndex((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));

  return (
    <nav aria-label={label}>
      <ul className="space-y-1">
        {items.map((item, i) => {
          const Icon = item.icon;
          const on = i === active;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={on ? 'page' : undefined}
                className={`relative flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 text-sm font-medium transition-colors duration-200 ${
                  on ? 'bg-hull text-white' : 'text-ink-2 hover:bg-sky-100 hover:text-hull'
                }`}
              >
                {on && <span aria-hidden="true" className="absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-signal-soft" />}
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
