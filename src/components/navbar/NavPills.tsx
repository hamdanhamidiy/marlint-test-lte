'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';

export interface NavItem {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  /** Awalan alamat lain yang juga dianggap bagian dari menu ini. */
  also?: string[];
}

export function activeIndex(items: NavItem[], pathname: string) {
  return items.findIndex(
    (item) =>
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`) ||
      item.also?.some((prefix) => pathname.startsWith(prefix))
  );
}

interface NavPillsProps {
  items: NavItem[];
  pathname: string;
  label: string;
  className?: string;
  /** Baris yang bisa digeser, untuk layar kecil. */
  scroll?: boolean;
}

/** Menu mendatar. Satu kapsul meluncur ke menu yang disentuh, lalu kembali ke halaman yang aktif. */
export default function NavPills({ items, pathname, label, className = '', scroll }: NavPillsProps) {
  const active = activeIndex(items, pathname);
  const listRef = useRef<HTMLUListElement>(null);
  const [hover, setHover] = useState(-1);
  const [mark, setMark] = useState<{ x: number; w: number } | null>(null);
  const shown = hover >= 0 ? hover : active;

  const measure = useCallback(() => {
    const item = listRef.current?.children[shown] as HTMLElement | undefined;
    setMark((old) => (item ? { x: item.offsetLeft, w: item.offsetWidth } : old && { ...old, w: 0 }));
  }, [shown]);

  useLayoutEffect(measure, [measure, items.length]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  // Di ponsel, menu yang aktif selalu digeser ke tempat yang terlihat.
  useEffect(() => {
    if (!scroll) return;
    const item = listRef.current?.children[active] as HTMLElement | undefined;
    const box = listRef.current?.closest('nav')?.parentElement;
    if (item && box) box.scrollLeft = item.offsetLeft - (box.clientWidth - item.offsetWidth) / 2;
  }, [active, scroll]);

  const on = hover >= 0 ? 'bg-sky-100' : 'bg-signal';

  return (
    <nav aria-label={label} className={className}>
      <div className="relative inline-block" onPointerLeave={() => setHover(-1)}>
        {mark && mark.w > 0 && (
          <span
            aria-hidden="true"
            className={`absolute left-0 top-0 h-full rounded-full transition-[transform,background-color] duration-500 ease-hoist ${on}`}
            style={{ width: mark.w, transform: `translateX(${mark.x}px)` }}
          />
        )}
        <ul ref={listRef} className="relative flex">
          {items.map((item, i) => {
            const lit = i === active && hover < 0;
            return (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={i === active ? 'page' : undefined}
                  onPointerEnter={(event) => event.pointerType === 'mouse' && setHover(i)}
                  className={`flex min-h-[44px] items-center whitespace-nowrap rounded-full px-4 text-[0.9375rem] font-medium transition-colors duration-300 ${
                    lit ? 'text-white' : i === active ? 'text-signal' : 'text-hull'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
