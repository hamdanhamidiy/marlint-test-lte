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
  const pathname = usePathname();
  const { profile, signOut, isSuperAdmin, isInstructor } = useAuth();

  const isInstructorRole = profile?.role === 'instructor' || isInstructor;
  const isSuperAdminRole = profile?.role === 'super_admin' || isSuperAdmin;

  const baseLinks = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: MaritimeDashboardIcon },
    ...(isSuperAdminRole
      ? [{ name: 'Instruktur', href: '/admin/instructors', icon: GraduationCap }]
      : []),
    { name: 'Data Siswa & Nilai', href: '/admin/students', icon: Users },
    { name: 'Pembayaran', href: '/admin/payments', icon: Wallet },
    { name: 'Bank Soal', href: '/admin/questions', icon: HelpCircle },
    { name: 'Kelola Ujian', href: '/admin/tests', icon: AssessmentIcon },
    { name: 'Token Akses', href: '/admin/tokens', icon: AccessTokenIcon },
  ];

  const subtitleText = isSuperAdminRole
    ? 'Master Control'
    : isInstructorRole
      ? 'Instructor Portal'
      : 'Control Center';

  const sidebarContent = (
    <aside className="w-[240px] bg-white border-r border-[#DDE2EC] flex flex-col justify-between px-4 py-5 select-none font-sans h-full overflow-y-auto">
      <div className="space-y-8">
        <div className="flex items-center justify-between px-2 pb-5 border-b border-[#DDE2EC]/70">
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
              className="lg:hidden p-1.5 rounded-lg border border-[#DDE2EC] text-[#667085] hover:text-[#101D42] transition-colors"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="space-y-2">
          <div className="px-3">
            <span className="text-[10px] font-semibold text-[#8490A4] tracking-[0.14em] uppercase">
              {isInstructorRole ? 'Pengajaran' : 'Manajemen'}
            </span>
          </div>

          <nav className="space-y-0.5" aria-label="Navigasi admin">
            {baseLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] transition-all duration-150 ${
                    isActive
                      ? 'bg-[#E8EDFC] text-[#2949B8] font-semibold'
                      : 'text-[#667085] font-medium hover:text-[#101D42] hover:bg-[#F6F7F9]'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#2949B8]"
                    />
                  )}
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                      isActive ? 'text-[#2949B8]' : 'text-[#8490A4] group-hover:text-[#2949B8]'
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="space-y-2.5 pt-5 border-t border-[#DDE2EC]/70">
        <Link
          href="/student/dashboard"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#667085] hover:text-[#101D42] hover:bg-[#F6F7F9] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#8490A4]" />
          <span>Portal Siswa</span>
        </Link>

        <div className="px-3 py-2.5 rounded-lg bg-[#F6F7F9] border border-[#DDE2EC] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#101D42] truncate">
              {profile?.full_name || 'Staff Marlins'}
            </p>
            <p className="text-[11px] font-medium text-[#2949B8] mt-0.5">
              {profile?.role === 'instructor'
                ? 'Instruktur'
                : profile?.role === 'super_admin'
                  ? 'Super Admin'
                  : profile?.role || 'Admin'}
            </p>
          </div>
          <span className="w-2 h-2 rounded-full bg-[#16835B] shrink-0" title="Online" />
        </div>

        <button
          type="button"
          onClick={() => signOut()}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#667085] hover:text-[#C43C46] hover:bg-rose-50/70 transition-colors cursor-pointer"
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
            className="fixed inset-0 bg-[#09132E]/55 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[240px] max-w-[80vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
