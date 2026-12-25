'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import Sidebar from '@/components/dashboard/Sidebar';
import TopHeader from '@/components/dashboard/TopHeader';
import SignalFlag from '@/components/signal/SignalFlag';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isExamTakingMode = pathname?.includes('/student/test/take/');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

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

  if (isExamTakingMode) {
    return (
      <div className="min-h-screen bg-fog text-hull flex flex-col">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-fog text-hull flex relative">
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-hull/55 transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[85vw] h-full bg-white shadow-2xl">
            <Sidebar onCloseMobile={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      <div className="hidden lg:block shrink-0 sticky top-0 h-screen">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col min-w-0 bg-fog">
        <div className="no-print px-4 sm:px-6 lg:px-8 py-2.5 border-b border-line bg-white/95 backdrop-blur-md sticky top-0 z-20">
          <TopHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        </div>

        <main key={pathname} className="flex-1 p-4 sm:p-6 lg:p-8 animate-page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
