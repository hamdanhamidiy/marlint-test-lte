'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  HelpCircle,
  FileCheck2,
  KeyRound,
  Users,
  GraduationCap,
  LogOut,
  ArrowLeft,
  X,
  Wallet,
} from 'lucide-react';
import Logo from '@/components/brand/Logo';
import { useAuth } from '@/lib/context/AuthContext';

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
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    ...(isSuperAdminRole
      ? [{ name: 'Manajemen Instruktur', href: '/admin/instructors', icon: GraduationCap }]
      : []),
    { name: 'Data Siswa & Nilai', href: '/admin/students', icon: Users },
    { name: 'Pembayaran & Keuangan', href: '/admin/payments', icon: Wallet },
    { name: 'Bank Soal', href: '/admin/questions', icon: HelpCircle },
    { name: 'Kelola Ujian', href: '/admin/tests', icon: FileCheck2 },
    { name: 'Token Akses', href: '/admin/tokens', icon: KeyRound },
  ];

  const subtitleText = isSuperAdminRole
    ? 'Master Control'
    : isInstructorRole
    ? 'Instructor Portal'
    : 'Control Center';

  const sidebarContent = (
    <aside className="w-64 bg-white border-r border-slate-200/90 flex flex-col justify-between p-4 sm:p-5 select-none font-sans h-full overflow-y-auto">
      <div className="space-y-7">
        <div className="flex items-center justify-between px-1 pt-0.5 pb-4 border-b border-slate-100">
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
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#0A1A36] transition-colors"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="space-y-2">
          <div className="px-2.5">
            <span className="text-[11px] font-semibold text-slate-400 tracking-wider uppercase">
              {isInstructorRole ? 'Modul Pengajaran' : 'Manajemen Sistem'}
            </span>
          </div>

          <nav className="space-y-1">
            {baseLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0B56B3] text-white font-semibold'
                      : 'text-slate-600 hover:text-[#0B56B3] hover:bg-[#EFF6FF]/70'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-[#0B56B3]'
                    }`}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <Link
          href="/student/dashboard"
          onClick={onCloseMobile}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-[#0B56B3] hover:bg-[#EFF6FF]/70 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
          <span>Lihat Portal Siswa</span>
        </Link>

        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0A1A36] truncate">
              {profile?.full_name || 'Staff Marlins'}
            </p>
            <p className="text-[11px] font-medium text-[#0B56B3] mt-0.5">
              {profile?.role === 'instructor'
                ? 'Instruktur'
                : profile?.role === 'super_admin'
                ? 'Super Admin'
                : profile?.role || 'Admin'}
            </p>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Online" />
        </div>

        <button
          type="button"
          onClick={() => signOut()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar Akun</span>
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
            className="fixed inset-0 bg-[#0A1A36]/55 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
