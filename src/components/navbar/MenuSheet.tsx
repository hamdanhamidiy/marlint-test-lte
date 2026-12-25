'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Arrow from '@/components/ui/Arrow';
import { usePathname } from 'next/navigation';
import { activeIndex, type NavItem } from './NavPills';

interface MenuSheetProps {
  id: string;
  open: boolean;
  onClose: () => void;
  items: NavItem[];
  /** Tombol pembuka, ikut dalam putaran fokus. */
  toggleRef: React.RefObject<HTMLButtonElement | null>;
  children?: React.ReactNode;
}

/** Menu layar kecil. Turun dari bawah navbar, jadi navbarnya sendiri tetap di atas. */
export default function MenuSheet({ id, open, onClose, items, toggleRef, children }: MenuSheetProps) {
  const active = activeIndex(items, usePathname() ?? '');
  const panelRef = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    document.documentElement.style.overflow = 'hidden';
    panel?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close.current();
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const stops = [toggleRef.current, ...Array.from(panel.querySelectorAll<HTMLElement>('a, button'))].filter(
        (el): el is HTMLElement => Boolean(el)
      );
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [open, toggleRef]);

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-0 top-[var(--nav-h)] z-[35] overflow-hidden lg:hidden">
      <div
        id={id}
        ref={panelRef}
        data-tone="dark"
        inert={!open}
        className={`flex h-full flex-col justify-between overflow-y-auto bg-signal pb-8 pt-4 text-white transition-[transform,visibility] duration-500 ease-hoist ${
          open ? 'pointer-events-auto visible translate-y-0' : 'invisible -translate-y-full'
        }`}
      >
        <nav aria-label="Menu" className="page-x">
          <ul>
            {items.map((item, i) => (
              <li key={item.href} className="border-b border-white/20">
                <Link
                  href={item.href}
                  aria-current={i === active ? 'page' : undefined}
                  onClick={() => close.current()}
                  className="wide group flex min-h-[3.75rem] items-center justify-between py-2.5 text-[1.6rem] leading-tight"
                >
                  {item.label}
                  {i === active ? (
                    <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold tracking-normal text-signal">Sedang dibuka</span>
                  ) : (
                    <Arrow className="text-xl opacity-70" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="page-x flex flex-wrap gap-3 pt-8">{children}</div>
      </div>
    </div>
  );
}

interface MenuToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  open: boolean;
  controls: string;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}

/** Dua garis yang bersilang saat menu terbuka. */
export function MenuToggle({ open, controls, buttonRef, ...rest }: MenuToggleProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sky-100 text-hull lg:hidden"
      {...rest}
    >
      <span className="sr-only">{open ? 'Tutup menu' : 'Buka menu'}</span>
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M4.5 9h15" className={`origin-center transition-transform duration-300 ease-hoist ${open ? 'translate-y-[3px] rotate-45' : ''}`} />
        <path d="M4.5 15h15" className={`origin-center transition-transform duration-300 ease-hoist ${open ? '-translate-y-[3px] -rotate-45' : ''}`} />
      </svg>
    </button>
  );
}
