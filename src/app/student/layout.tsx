'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import TopHeader from '@/components/dashboard/TopHeader';
import PortalLoading from '@/components/dashboard/PortalLoading';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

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
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-hull">
      <TopHeader />
      <main key={pathname} id="isi" className="page-rise page-x mx-auto w-full max-w-page flex-1 pb-20 pt-6 lg:pt-9">
        {children}
      </main>
    </div>
  );
}
