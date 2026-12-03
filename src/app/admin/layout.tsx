'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import AdminSidebar from '@/components/navbar/AdminSidebar';
import { Menu } from 'lucide-react';
import Logo from '@/components/brand/Logo';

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
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAF8] text-zinc-950">
        <div className="p-6 rounded-xl bg-white border border-zinc-200/90 flex flex-col items-center gap-3.5">
          <Logo size="md" showSubtitle={false} />
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
            <span className="w-3.5 h-3.5 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
            <span>Memuat Portal Pengelolaan...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const isInstructorRole = profile?.role === 'instructor' || isInstructor;
  const isSuperAdminRole = profile?.role === 'super_admin' || isSuperAdmin;
  const badgeText = isSuperAdminRole ? 'SUPER ADMIN' : isInstructorRole ? 'INSTRUKTUR' : 'ADMIN';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAFAF8] text-zinc-950 font-sans">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#FAFAF8]/95 backdrop-blur-md border-b border-zinc-200/90 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-700 hover:text-zinc-950 transition-colors"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <Logo size="sm" showBadge={false} href="/admin/dashboard" />
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono px-2.5 py-0.5 rounded bg-zinc-950 text-white text-[10px] font-medium uppercase tracking-wider">
            {badgeText}
          </span>
        </div>
      </header>

      {/* Admin Sidebar */}
      <AdminSidebar
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content */}
      <main
        key={pathname}
        className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto overflow-y-auto min-w-0 w-full animate-page-enter"
      >
        {children}
      </main>
    </div>
  );
}
