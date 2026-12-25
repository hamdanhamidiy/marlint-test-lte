'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import Logo from '@/components/brand/Logo';
import { useSmoothScroll } from '@/components/motion/SmoothScroll';
import MenuSheet, { MenuToggle } from './MenuSheet';
import NavPills, { type NavItem } from './NavPills';

const NAV: NavItem[] = [
  { label: 'Departemen', href: '/#departemen' },
  { label: 'Coba soal', href: '/#coba' },
  { label: 'Cara kerja', href: '/#cara' },
  { label: 'Paket', href: '/#paket' },
  { label: 'Cek sertifikat', href: '/verify' },
];

/** Navbar situs publik. Selalu di atas, di semua layar, dan tidak pernah bersembunyi saat digulir. */
export default function PublicNavbar() {
  const pathname = usePathname() ?? '/';
  const { user, isAdmin, isInstructor, isSuperAdmin } = useAuth();
  const { hold } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 12);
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
    if (!open) return;
    hold(true);
    return () => hold(false);
  }, [open, hold]);
  useEffect(() => setOpen(false), [pathname]);

  const portal = user
    ? {
        href: isAdmin ? '/admin/dashboard' : '/student/dashboard',
        label: isSuperAdmin ? 'Super Admin' : isInstructor ? 'Portal instruktur' : isAdmin ? 'Portal admin' : 'Buka portal',
      }
    : null;

  return (
    <>
      <a
        href="#isi"
        className="fixed left-4 top-3 z-[130] -translate-y-20 rounded-full bg-hull px-5 py-3 font-semibold text-white focus-visible:translate-y-0"
      >
        Lewati ke isi halaman
      </a>

      <header className="no-print fixed inset-x-0 top-0 z-40 bg-white">
        <div className="page-x mx-auto flex h-[var(--nav-h)] max-w-page items-center justify-between gap-4">
          <Logo size="sm" />
          <NavPills items={NAV} pathname={pathname} label="Navigasi utama" className="hidden lg:block" />
          <div className="flex items-center gap-2">
            {portal ? (
              <Link href={portal.href} className="btn btn-sm">
                {portal.label}
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn btn-sm btn-ghost !hidden sm:!inline-flex">
                  Masuk
                </Link>
                <Link href="/register" className="btn btn-sm">
                  Daftar
                </Link>
              </>
            )}
            <MenuToggle open={open} controls="menu-publik" buttonRef={toggleRef} onClick={() => setOpen((value) => !value)} />
          </div>
        </div>
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 bottom-0 h-px bg-line transition-opacity duration-300 ${scrolled ? 'opacity-100' : 'opacity-0'}`}
        />
      </header>

      <MenuSheet id="menu-publik" open={open} onClose={() => setOpen(false)} items={NAV} toggleRef={toggleRef}>
        {portal ? (
          <Link href={portal.href} className="btn">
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
      </MenuSheet>
    </>
  );
}
