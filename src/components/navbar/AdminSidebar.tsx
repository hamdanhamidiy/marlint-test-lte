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
    { name: 'Dashboard', href: '/admin/dashboard', icon: MaritimeDashboardIcon },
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
    <aside className="w-[248px] bg-white border-r border-line flex flex-col justify-between pl-4 pr-3 py-5 select-none font-sans h-full overflow-y-auto">
      <div className="space-y-8">
        <div className="flex items-center justify-between pl-2">
          <Logo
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
              className="lg:hidden p-1.5 rounded-lg border border-line text-ink-2 hover:text-hull transition-colors"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <FlagNav items={baseLinks} pathname={pathname} label="Menu admin" onNavigate={onCloseMobile} />
      </div>

      <div className="space-y-2.5 pt-5 border-t border-line/70">
        <Link
          href="/student/dashboard"
          onClick={onCloseMobile}
          className="flex min-h-[44px] items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink-2 hover:text-hull hover:bg-fog transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-ink-3" />
          <span>Lihat portal siswa</span>
        </Link>

        <div className="px-3 py-2.5 rounded-lg bg-fog border border-line flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-hull truncate">
              {profile?.full_name || 'Staff Marlins'}
            </p>
            <p className="text-2xs font-medium text-signal mt-0.5">
              {profile?.role === 'instructor'
                ? 'Instruktur'
                : profile?.role === 'super_admin'
                  ? 'Super Admin'
                  : profile?.role || 'Admin'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => signOut()}
          className="w-full flex min-h-[44px] items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink-2 hover:text-fail hover:bg-fail-wash transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:flex shrink-0 sticky top-0 h-screen">{sidebarContent}</div>

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-hull-deep/55 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[248px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
