'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import Logo from '@/components/brand/Logo';
import { useAuth } from '@/lib/context/AuthContext';
import MenuSheet, { MenuToggle } from './MenuSheet';
import NavPills, { type NavItem } from './NavPills';

/** Navbar admin dan instruktur. Selalu di atas; di layar kecil menunya bisa digeser. */
export default function AdminNavbar() {
  const pathname = usePathname() ?? '';
  const { profile, signOut, isSuperAdmin, isInstructor } = useAuth();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const superAdmin = profile?.role === 'super_admin' || isSuperAdmin;
  const instructor = profile?.role === 'instructor' || isInstructor;

  const items = useMemo<NavItem[]>(
    () => [
      { label: 'Ringkasan', href: '/admin/dashboard' },
      { label: 'Siswa', href: '/admin/students' },
      { label: 'Pembayaran', href: '/admin/payments' },
      { label: 'Bank soal', href: '/admin/questions' },
      { label: 'Ujian', href: '/admin/tests' },
      { label: 'Token', href: '/admin/tokens' },
      ...(superAdmin ? [{ label: 'Instruktur', href: '/admin/instructors' }] : []),
    ],
    [superAdmin]
  );

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-line bg-white">
        <div className="page-x mx-auto flex h-[var(--nav-h)] max-w-page items-center justify-between gap-3">
          <Logo
            size="sm"
            href="/admin/dashboard"
            subtitleText={superAdmin ? 'Super admin' : instructor ? 'Portal instruktur' : 'Portal admin'}
          />
          <NavPills items={items} pathname={pathname} label="Menu admin" className="hidden lg:block" />
          <div className="flex items-center gap-2">
            <Link href="/student/dashboard" className="btn btn-sm btn-ghost !hidden xl:!inline-flex">
              Portal siswa
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              aria-label={`Keluar dari akun ${profile?.full_name || 'staf'}`}
              title="Keluar"
              className="icon-btn !hidden lg:!inline-grid"
            >
              <LogOut className="h-5 w-5" strokeWidth={1.7} />
            </button>
            <MenuToggle open={open} controls="menu-admin" buttonRef={toggleRef} onClick={() => setOpen((value) => !value)} />
          </div>
        </div>
      </header>
      <div className="no-print no-scrollbar page-x overflow-x-auto border-b border-line bg-white py-1.5 lg:hidden">
        <NavPills items={items} pathname={pathname} label="Pintasan menu admin" scroll />
      </div>

      <MenuSheet id="menu-admin" open={open} onClose={() => setOpen(false)} items={items} toggleRef={toggleRef}>
        <Link href="/student/dashboard" className="btn">
          Portal siswa
        </Link>
        <button type="button" onClick={() => signOut()} className="btn btn-glass">
          Keluar
        </button>
      </MenuSheet>
    </>
  );
}
