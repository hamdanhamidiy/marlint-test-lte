'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  HelpCircle,
  Users,
  GraduationCap,
  LogOut,
  ArrowLeft,
  X,
  Wallet,
} from 'lucide-react';
import Logo from '@/components/brand/Logo';
import MobileDrawer from '@/components/dashboard/MobileDrawer';
import FlagNav from '@/components/dashboard/FlagNav';
import { useAuth } from '@/lib/context/AuthContext';
import {
  MaritimeDashboardIcon,
  AssessmentIcon,
  AccessTokenIcon,
} from '@/components/icons/maritime';

interface AdminSidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export default function AdminSidebar({
  isOpenMobile = false,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname() ?? '';
  const { profile, signOut, isSuperAdmin, isInstructor } = useAuth();

  const isInstructorRole = profile?.role === 'instructor' || isInstructor;
  const isSuperAdminRole = profile?.role === 'super_admin' || isSuperAdmin;

  const baseLinks = [
    { name: 'Ringkasan', href: '/admin/dashboard', icon: MaritimeDashboardIcon },
    ...(isSuperAdminRole
      ? [{ name: 'Instruktur', href: '/admin/instructors', icon: GraduationCap }]
      : []),
    { name: 'Siswa dan nilai', href: '/admin/students', icon: Users },
    { name: 'Pembayaran', href: '/admin/payments', icon: Wallet },
    { name: 'Bank soal', href: '/admin/questions', icon: HelpCircle },
    { name: 'Kelola ujian', href: '/admin/tests', icon: AssessmentIcon },
    { name: 'Token akses', href: '/admin/tokens', icon: AccessTokenIcon },
  ];

  const subtitleText = isSuperAdminRole
    ? 'Super admin'
    : isInstructorRole
      ? 'Portal instruktur'
      : 'Portal admin';

  const sidebarContent = (
    <aside data-tone="dark" className="no-scrollbar flex h-full w-[256px] select-none flex-col justify-between overflow-y-auto rounded-window bg-hull p-3.5 text-white">
      <div className="space-y-8">
        <div className="flex items-center justify-between pl-1.5 pt-2">
          <Logo
            variant="light"
            size="sm"
            showBadge={false}
            showSubtitle={true}
            subtitleText={subtitleText}
            href="/admin/dashboard"
          />
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="flex h-11 w-11 items-center justify-center text-sky-200 hover:text-white lg:hidden"
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <FlagNav items={baseLinks} pathname={pathname} label="Menu admin" onNavigate={onCloseMobile} />
      </div>

      <div className="mt-8 space-y-1 border-t border-white/15 pt-3.5">
        <Link
          href="/student/dashboard"
          onClick={onCloseMobile}
          className="flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 text-[0.98rem] font-medium text-sky-200 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.65} />
          Lihat portal siswa
        </Link>
        <div className="flex items-center gap-3 rounded-2xl bg-white/[0.08] py-2.5 pl-3.5 pr-1.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{profile?.full_name || 'Staf Marlins'}</p>
            <p className="mt-0.5 text-2xs text-sky-200">
              {profile?.role === 'instructor' ? 'Instruktur' : profile?.role === 'super_admin' ? 'Super admin' : 'Admin'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOut()}
            aria-label="Keluar"
            title="Keluar"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sky-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-5 w-5" strokeWidth={1.65} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="sticky top-0 hidden h-screen shrink-0 p-3 pr-0 lg:block">{sidebarContent}</div>
      <MobileDrawer open={isOpenMobile} onClose={() => onCloseMobile?.()}>
        {sidebarContent}
      </MobileDrawer>
    </>
  );
}
