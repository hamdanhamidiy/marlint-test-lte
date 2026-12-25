'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import Logo from '@/components/brand/Logo';
import { useSmoothScroll } from '@/components/motion/SmoothScroll';

const NAV = [
  { label: 'Departemen', href: '/#departemen' },
  { label: 'Coba soal', href: '/#coba' },
  { label: 'Paket', href: '/#paket' },
  { label: 'Tentang', href: '/#tentang' },
  { label: 'Cek sertifikat', href: '/verify' },
];

interface PublicNavbarProps {
  /** Halaman dibuka dengan foto penuh: bilah tembus pandang sampai digulir. */
  overlay?: boolean;
}

/** Bilah kapsul gelap. Di atas foto ia menyatu, lalu menciut menjadi kapsul saat digulir. */
export default function PublicNavbar({ overlay = false }: PublicNavbarProps) {
  const pathname = usePathname();
  const { user, isAdmin, isInstructor, isSuperAdmin } = useAuth();
  const { hold } = useSmoothScroll();
  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Menyingkir saat menggulir turun, kembali begitu arah gulir berbalik.
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setAtTop(y < 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 160);
        last = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    hold(open);
    if (!open) return;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      // Fokus berputar di dalam menu: tombol tutup lalu semua tautannya.
      const items = [toggleRef.current, ...Array.from(panel.querySelectorAll<HTMLElement>('a'))].filter(
        (el): el is HTMLElement => Boolean(el)
      );
      const first = items[0];
      const last = items[items.length - 1];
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
      hold(false);
    };
  }, [open, hold]);

  useEffect(() => setOpen(false), [pathname]);

  const portal = user
    ? {
        href: isAdmin ? '/admin/dashboard' : '/student/dashboard',
        label: isSuperAdmin ? 'Super Admin' : isInstructor ? 'Portal instruktur' : isAdmin ? 'Portal admin' : 'Buka portal',
      }
    : null;

  const solid = (!atTop || !overlay) && !open;

  return (
    <>
      <a
        href="#isi"
        className="fixed left-4 top-3 z-[130] -translate-y-20 rounded-full bg-hull px-5 py-3 font-semibold text-white focus-visible:translate-y-0"
      >
        Lewati ke isi halaman
      </a>

      <header
        data-tone="dark"
        className={`fixed inset-x-0 top-0 z-[120] px-3 pt-3 text-white transition-transform duration-500 ease-hoist sm:px-4 ${
          hidden && !open ? '-translate-y-[120%]' : ''
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-6 rounded-full transition-[max-width,background-color,padding,height] duration-500 ease-hoist ${
            solid
              ? 'h-16 max-w-[70rem] bg-hull/95 pl-3 pr-2.5'
              : 'h-[4.25rem] max-w-page bg-transparent pl-2 pr-2 lg:px-[clamp(0.5rem,2.4vw,2.25rem)]'
          }`}
        >
          <Logo variant="light" size="sm" />

          <nav aria-label="Navigasi utama" className="hidden items-center gap-8 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? 'page' : undefined}
                className="link-quiet text-[0.98rem] font-medium text-white aria-[current=page]:bg-[size:100%_1.5px]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-3">
            {portal ? (
              <Link href={portal.href} className="btn btn-white btn-sm hidden sm:inline-flex">
                {portal.label}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="link-quiet hidden px-1 text-[0.98rem] font-semibold text-white sm:inline-block"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className={`btn btn-white btn-sm ${open ? 'invisible' : ''} ml-2`}
                >
                  Daftar
                </Link>
              </>
            )}

            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="menu-publik"
              className={"inline-flex h-12 w-12 items-center justify-center text-white lg:hidden"}
            >
              <span className="sr-only">{open ? 'Tutup menu' : 'Buka menu'}</span>
              <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
                <path
                  d="M3 8h18"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className={`origin-center transition-transform duration-300 ease-hoist ${open ? 'translate-y-[4px] rotate-45' : ''}`}
                />
                <path
                  d="M3 16h18"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className={`origin-center transition-transform duration-300 ease-hoist ${open ? '-translate-y-[4px] -rotate-45' : ''}`}
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Menu ponsel: jendela yang membuka dari tombol menunya. */}
      <div
        id="menu-publik"
        ref={panelRef}
        data-tone="dark"
        aria-hidden={!open}
        className={`fixed inset-0 z-[110] flex flex-col justify-between overflow-y-auto bg-hull pb-8 pt-28 text-white transition-[clip-path,visibility] duration-500 ease-swap lg:hidden ${
          open ? 'visible [clip-path:inset(0_0_0_0_round_0px)]' : 'invisible [clip-path:inset(1rem_1rem_calc(100%-4.5rem)_calc(100%-4.5rem)_round_2rem)]'
        }`}
      >
        <nav aria-label="Menu" className="page-x">
          <ul>
            {NAV.map((item, i) => (
              <li key={item.href} className="border-b border-white/20">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`wide block py-4 text-[2.25rem] leading-tight transition-[opacity,transform] duration-500 ease-hoist ${
                    open ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
                  }`}
                  style={{ transitionDelay: open ? `${140 + i * 45}ms` : '0ms' }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="page-x flex flex-wrap gap-3 pt-10">
          {portal ? (
            <Link href={portal.href} className="btn btn-white">
              {portal.label}
            </Link>
          ) : (
            <>
              <Link href="/register" onClick={() => setOpen(false)} className="btn">
                Daftar gratis
              </Link>
              <Link href="/login" onClick={() => setOpen(false)} className="btn btn-glass">
                Masuk
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
