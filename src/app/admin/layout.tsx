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
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F8FB] text-[#0F172A]">
        <div className="p-6 rounded-xl bg-white border border-slate-200 flex flex-col items-center gap-3.5 shadow-sm">
          <Logo size="md" showSubtitle={false} />
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="w-3.5 h-3.5 border-2 border-[#0284C7] border-t-transparent rounded-full animate-spin" />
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
  const badgeText = isSuperAdminRole ? 'Super Admin' : isInstructorRole ? 'Instruktur' : 'Admin';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F8FB] text-[#0F172A] font-sans">
      <header className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-[#081B32] transition-colors"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <Logo size="sm" showBadge={false} href="/admin/dashboard" />
        </div>

        <span className="px-2.5 py-0.5 rounded-md bg-[#081B32] text-white text-[11px] font-semibold">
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
