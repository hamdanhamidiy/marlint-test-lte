'use client';

import React, { useEffect, useState, ViewTransition } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import AdminSidebar from '@/components/navbar/AdminSidebar';
import { Menu } from 'lucide-react';
import Logo from '@/components/brand/Logo';
import PortalLoading from '@/components/dashboard/PortalLoading';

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
    return <PortalLoading />;
  }

  if (!user) {
    return null;
  }

  const isInstructorRole = profile?.role === 'instructor' || isInstructor;
  const isSuperAdminRole = profile?.role === 'super_admin' || isSuperAdmin;
  const badgeText = isSuperAdminRole ? 'Super Admin' : isInstructorRole ? 'Instruktur' : 'Admin';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-fog text-hull font-sans">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-white px-4 py-2.5 lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-100 text-hull"
            aria-label="Buka menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <Logo size="sm" showBadge={false} href="/admin/dashboard" />
        </div>

        <span className="rounded-full bg-hull px-3 py-1 text-2xs font-semibold text-white">
          {badgeText}
        </span>
      </header>

      <AdminSidebar
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
        <main id="isi" className="mx-auto w-full min-w-0 max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </ViewTransition>
    </div>
  );
}
