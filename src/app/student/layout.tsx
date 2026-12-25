'use client';

import React, { useCallback, useState, useEffect, ViewTransition } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import Sidebar from '@/components/dashboard/Sidebar';
import TopHeader from '@/components/dashboard/TopHeader';
import BottomNav from '@/components/dashboard/BottomNav';
import MobileDrawer from '@/components/dashboard/MobileDrawer';
import PortalLoading from '@/components/dashboard/PortalLoading';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMobileMenuOpen(false), []);

  const isExamTakingMode = pathname?.includes('/student/test/take/');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return <PortalLoading />;
  }

  if (!user) {
    return null;
  }

  if (isExamTakingMode) {
    return (
      <div className="min-h-screen bg-fog text-hull flex flex-col">
        {children}
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen bg-fog text-hull">
      <MobileDrawer open={mobileMenuOpen} onClose={closeMenu}>
        <Sidebar onCloseMobile={closeMenu} />
      </MobileDrawer>

      <div className="no-print sticky top-0 hidden h-screen shrink-0 p-3 pr-0 lg:block">
        <Sidebar />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="no-print sticky top-0 z-20 bg-fog/95 px-4 py-3 sm:px-6 lg:px-9">
          <TopHeader />
        </div>

        <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
          <main id="isi" className="flex-1 px-4 pb-28 pt-3 sm:px-6 lg:px-9 lg:pb-12 lg:pt-5">
            {children}
          </main>
        </ViewTransition>
      </div>

      <BottomNav onOpenMenu={() => setMobileMenuOpen(true)} />
    </div>
  );
}
