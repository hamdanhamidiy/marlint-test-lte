'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ShieldCheck, Menu, X } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import Logo from '@/components/brand/Logo';
import { Magnetic } from '@/components/ui/MotionPrimitives';

export default function PublicNavbar() {
  const pathname = usePathname();
  const { user, isAdmin, isInstructor, isSuperAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLandingHero = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Beranda', href: '/' },
    { label: 'Kompetensi', href: '/#competencies' },
    { label: 'Paket Ujian', href: '/#tests' },
    { label: 'Struktur', href: '/#structure' },
    { label: 'Verifikasi Sertifikat', href: '/verify', verify: true },
  ];

  const isTransparentDark = isLandingHero && !scrolled && !mobileOpen;

  return (
    <header
      data-cursor-theme={isTransparentDark ? 'dark' : 'light'}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparentDark
          ? 'bg-transparent border-b border-white/10'
          : 'bg-white/95 backdrop-blur-md border-b border-[#DDE2EC] shadow-[0_1px_12px_rgba(9,19,46,0.05)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        <Logo
          size="md"
          showBadge={false}
          showSubtitle={true}
          subtitleText="LTE Cruise Training Center"
          href="/"
          variant={isTransparentDark ? 'light' : 'dark'}
          className="shrink-0"
        />

        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`editorial-link inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors ${
                isTransparentDark
                  ? 'text-blue-100 hover:text-white'
                  : 'text-[#667085] hover:text-[#101D42]'
              }`}
            >
              {item.verify && (
                <ShieldCheck
                  className={`w-3.5 h-3.5 ${
                    isTransparentDark ? 'text-[#D8B66B]' : 'text-[#16835B]'
                  }`}
                />
              )}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {user ? (
            <Magnetic>
              <Link
                href={isAdmin ? '/admin/dashboard' : '/student/dashboard'}
                data-cursor-label="BUKA"
                className={`group inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isTransparentDark
                    ? 'bg-white text-[#101D42] hover:bg-[#E8EDFC]'
                    : 'bg-[#2949B8] text-white hover:bg-[#1E3A9A]'
                }`}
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
                <ArrowUpRight className="w-3.5 h-3.5 opacity-75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </Magnetic>
          ) : (
            <>
              <Link
                href="/login"
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isTransparentDark
                    ? 'text-blue-100 hover:text-white hover:bg-white/10'
                    : 'text-[#171C29] hover:text-[#2949B8] hover:bg-[#E8EDFC]/60'
                }`}
              >
                Masuk
              </Link>
              <Magnetic>
                <Link
                  href="/register"
                  data-cursor-label="MULAI"
                  className={`group inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    isTransparentDark
                      ? 'bg-[#09132E] text-white hover:bg-[#101D42] border border-white/15'
                      : 'bg-[#2949B8] text-white hover:bg-[#1E3A9A]'
                  }`}
                >
                  <span>Daftar</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </Magnetic>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className={`lg:hidden w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${
              isTransparentDark
                ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                : 'border-[#DDE2EC] bg-white text-[#171C29] hover:text-[#2949B8]'
            }`}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#DDE2EC] bg-white px-4 py-4 space-y-1 animate-page-enter">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-[#171C29] hover:text-[#2949B8] hover:bg-[#E8EDFC]/60 transition-colors"
            >
              <span className="flex items-center gap-2">
                {item.verify && <ShieldCheck className="w-4 h-4 text-[#16835B]" />}
                {item.label}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#8490A4]" />
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
