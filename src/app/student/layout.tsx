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
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F8FB] text-[#0F172A]">
        <div className="p-6 rounded-xl bg-white border border-slate-200 flex flex-col items-center gap-3.5 shadow-sm">
          <Logo size="md" showSubtitle={false} />
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="w-3.5 h-3.5 border-2 border-[#0B56B3] border-t-transparent rounded-full animate-spin" />
            <span>Memuat Portal Siswa...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (isExamTakingMode) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] text-[#0F172A] flex flex-col">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0F172A] flex relative">
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0A1A36]/55 backdrop-blur-xs transition-opacity"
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

      <div className="flex-1 flex flex-col min-w-0 bg-[#F6F8FB]">
        <div className="px-4 sm:px-6 lg:px-8 py-2.5 border-b border-slate-200/90 bg-white/95 backdrop-blur-md sticky top-0 z-20">
          <TopHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        </div>

        <main key={pathname} className="flex-1 p-4 sm:p-6 lg:p-8 animate-page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
