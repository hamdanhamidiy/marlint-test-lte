'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import AdminNavbar from '@/components/navbar/AdminNavbar';
import PortalLoading from '@/components/dashboard/PortalLoading';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, isAdmin, profile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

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

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-hull">
      <AdminNavbar />
      <main key={pathname} id="isi" className="page-rise page-x mx-auto w-full max-w-page flex-1 pb-20 pt-6 lg:pt-9">
        {children}
      </main>
    </div>
  );
}
