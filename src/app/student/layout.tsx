'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import Sidebar from '@/components/dashboard/Sidebar';
import TopHeader from '@/components/dashboard/TopHeader';
import Logo from '@/components/brand/Logo';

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
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAF8] text-zinc-950">
        <div className="p-6 rounded-xl bg-white border border-zinc-200/90 flex flex-col items-center gap-3.5">
          <Logo size="md" showSubtitle={false} />
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
            <span className="w-3.5 h-3.5 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
            <span>Memuat Portal...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Focused Full-Screen CBT Layout when actively taking an exam
  if (isExamTakingMode) {
    return (
      <div className="min-h-screen bg-[#F4F4F2] text-zinc-950 p-0 sm:p-3 lg:p-4 flex flex-col justify-center">
        <div className="w-full max-w-[1400px] mx-auto bg-white rounded-none sm:rounded-xl border-0 sm:border border-zinc-200/90 overflow-hidden flex flex-col min-h-[92vh]">
          <main className="flex-1 p-3 sm:p-5 bg-[#FAFAF8] overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-zinc-950 flex relative">
      {/* Mobile Left Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[85vw] h-full bg-white shadow-2xl">
            <Sidebar onCloseMobile={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Desktop Permanent Sidebar */}
      <div className="hidden lg:block shrink-0 sticky top-0 h-screen">
        <Sidebar />
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#FAFAF8]">
        {/* Sticky Formal Top Header */}
        <div className="px-4 sm:px-6 lg:px-8 py-2.5 border-b border-zinc-200/80 bg-[#FAFAF8]/90 backdrop-blur-md sticky top-0 z-20">
          <TopHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        </div>

        {/* Page Content */}
        <main key={pathname} className="flex-1 p-4 sm:p-6 lg:p-8 animate-page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
