'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, Menu, X } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import Logo from '@/components/brand/Logo';
import { Magnetic } from '@/components/ui/MotionPrimitives';

export default function PublicNavbar() {
  const { user, isAdmin, isInstructor, isSuperAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Beranda', href: '/' },
    { label: 'Standar Evaluasi', href: '/#features' },
    { label: 'Paket Ujian', href: '/#tests' },
    { label: 'Verifikasi Sertifikat', href: '/verify', verify: true },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#FAFAF8]/88 backdrop-blur-md border-b border-zinc-200/80'
          : 'bg-[#FAFAF8]/65 backdrop-blur-sm border-b border-zinc-200/45'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Logo
          size="md"
          showBadge={false}
          showSubtitle={true}
          subtitleText="LTE Cruise"
          href="/"
          variant="dark"
          className="shrink-0"
        />

        {/* Desktop Minimalist Navigation */}
        <nav className="hidden md:flex items-center gap-7">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="editorial-link inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
            >
              {item.verify && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {user ? (
            <Magnetic>
              <Link
                href={isAdmin ? '/admin/dashboard' : '/student/dashboard'}
                data-cursor-label="OPEN"
                className="group inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-lg text-xs font-medium text-white bg-zinc-950 hover:bg-zinc-800 transition-colors"
              >
                <span className="truncate max-w-[120px] sm:max-w-none">
                  {isSuperAdmin
                    ? 'Super Admin'
                    : isInstructor
                    ? 'Portal Instruktur'
                    : isAdmin
                    ? 'Portal Admin'
                    : 'Dashboard Siswa'}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </Magnetic>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-zinc-700 hover:text-zinc-950 hover:bg-zinc-200/50 transition-colors"
              >
                Masuk
              </Link>
              <Magnetic>
                <Link
                  href="/register"
                  data-cursor-label="JOIN"
                  className="group inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-lg text-xs font-medium text-white bg-zinc-950 hover:bg-zinc-800 transition-colors"
                >
                  <span>Daftar</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </Magnetic>
            </>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden w-9 h-9 rounded-lg border border-zinc-200 bg-white flex items-center justify-center text-zinc-700 hover:text-zinc-950 transition-colors"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200/80 bg-[#FAFAF8] px-4 py-4 space-y-1 animate-page-enter">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 transition-colors"
            >
              <span className="flex items-center gap-2">
                {item.verify && <ShieldCheck className="w-4 h-4 text-emerald-600" />}
                {item.label}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
