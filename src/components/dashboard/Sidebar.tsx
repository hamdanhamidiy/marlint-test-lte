'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, X } from 'lucide-react';
import Logo from '@/components/brand/Logo';
import { useAuth } from '@/lib/context/AuthContext';
import {
  MaritimeDashboardIcon,
  AssessmentIcon,
  MaritimeCertificateIcon,
  CompetencyLevelIcon,
  VoyageHistoryIcon,
  SMCPBookIcon,
  AccessTokenIcon,
  SeafarerProfileIcon,
} from '@/components/icons/maritime';

interface SidebarProps {
  onCloseMobile?: () => void;
}

export default function Sidebar({ onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { signOut } = useAuth();

  const mainNav = [
    { name: 'Dashboard', href: '/student/dashboard', icon: MaritimeDashboardIcon },
    { name: 'Paket Ujian', href: '/student/tests', icon: AssessmentIcon },
    { name: 'Sertifikat', href: '/student/certificates', icon: MaritimeCertificateIcon },
    { name: 'Jenjang CEFR', href: '/student/level', icon: CompetencyLevelIcon },
    { name: 'Riwayat Nilai', href: '/student/history', icon: VoyageHistoryIcon },
    { name: 'Materi SMCP', href: '/student/articles', icon: SMCPBookIcon },
  ];

  const secondaryNav = [
    { name: 'Aktivasi Token', href: '/student/redeem', icon: AccessTokenIcon },
    { name: 'Profil Pelaut', href: '/student/profile', icon: SeafarerProfileIcon },
  ];

  return (
    <aside className="w-[248px] bg-white flex flex-col justify-between px-4 py-5 border-r border-[#E2E8F0] select-none h-full overflow-y-auto shrink-0 font-sans">
      <div className="space-y-8">
        {/* Institutional Brand Header */}
        <div className="flex items-center justify-between px-2 pb-5 border-b border-slate-100">
          <Logo size="sm" showSubtitle={true} subtitleText="LTE Cruise" href="/student/dashboard" />
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#081B32] transition-colors"
              aria-label="Tutup menu navigasi"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Main Navigation */}
        <div className="space-y-2">
          <div className="px-3">
            <span className="text-[10px] font-semibold text-slate-400 tracking-[0.14em] uppercase">
              Navigasi
            </span>
          </div>

          <nav className="space-y-0.5" aria-label="Navigasi utama siswa">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/student/dashboard'
                  ? pathname === '/student/dashboard'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] transition-all duration-150 ${
                    isActive
                      ? 'bg-[#EBF5FF] text-[#081B32] font-semibold'
                      : 'text-[#475569] font-medium hover:text-[#081B32] hover:bg-slate-50'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#0284C7]"
                    />
                  )}
                  <Icon
                    size={18}
                    className={`shrink-0 transition-colors ${
                      isActive ? 'text-[#0284C7]' : 'text-slate-400 group-hover:text-[#0284C7]'
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Account & Settings */}
      <div className="space-y-2 pt-5 border-t border-slate-100">
        <div className="px-3">
          <span className="text-[10px] font-semibold text-slate-400 tracking-[0.14em] uppercase">
            Akun
          </span>
        </div>

        <nav className="space-y-0.5" aria-label="Pengaturan akun siswa">
          {secondaryNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] transition-all duration-150 ${
                  isActive
                    ? 'bg-[#EBF5FF] text-[#081B32] font-semibold'
                    : 'text-[#475569] font-medium hover:text-[#081B32] hover:bg-slate-50'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#0284C7]"
                  />
                )}
                <Icon
                  size={18}
                  className={`shrink-0 transition-colors ${
                    isActive ? 'text-[#0284C7]' : 'text-slate-400 group-hover:text-[#0284C7]'
                  }`}
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => {
              if (onCloseMobile) onCloseMobile();
              signOut();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium text-slate-500 hover:text-[#B91C1C] hover:bg-rose-50/70 transition-colors text-left mt-1 cursor-pointer"
          >
            <LogOut className="w-[17px] h-[17px] shrink-0" />
            <span>Keluar</span>
          </button>
        </nav>
      </div>
    </aside>
  );
}
