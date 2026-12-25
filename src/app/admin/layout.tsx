'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import AdminSidebar from '@/components/navbar/AdminSidebar';
import { Menu } from 'lucide-react';
import Logo from '@/components/brand/Logo';
import SignalFlag from '@/components/signal/SignalFlag';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, isAdmin, profile, isSuperAdmin, isInstructor } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (profile && !isAdmin) {
        router.push('/student/dashboard');
      }
    }
  }, [user, loading, profile, isAdmin, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-fog text-hull" role="status">
        <SignalFlag code="K" className="flag-sway h-14 w-auto" />
        <p className="font-medium">Memuat portal…</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const isInstructorRole = profile?.role === 'instructor' || isInstructor;
  const isSuperAdminRole = profile?.role === 'super_admin' || isSuperAdmin;
  const badgeText = isSuperAdminRole ? 'Super Admin' : isInstructorRole ? 'Instruktur' : 'Admin';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-fog text-hull font-sans">
      <header className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center border border-line bg-white text-hull"
            aria-label="Buka menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <Logo size="sm" showBadge={false} href="/admin/dashboard" />
        </div>

        <span className="px-2.5 py-0.5 rounded-md bg-hull text-white text-2xs font-semibold">
          {badgeText}
        </span>
      </header>

      <AdminSidebar
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main
        key={pathname}
        className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto overflow-y-auto min-w-0 w-full animate-page-enter"
      >
        {children}
      </main>
    </div>
  );
}
