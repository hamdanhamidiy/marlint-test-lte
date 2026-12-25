'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { LogOut, X } from 'lucide-react';
import Logo from '@/components/brand/Logo';
import FlagNav from '@/components/dashboard/FlagNav';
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

const MAIN = [
  { name: 'Beranda', href: '/student/dashboard', icon: MaritimeDashboardIcon },
  { name: 'Paket ujian', href: '/student/tests', icon: AssessmentIcon, also: ['/student/test/', '/student/checkout/'] },
  { name: 'Sertifikat', href: '/student/certificates', icon: MaritimeCertificateIcon },
  { name: 'Jenjang CEFR', href: '/student/level', icon: CompetencyLevelIcon },
  { name: 'Riwayat nilai', href: '/student/history', icon: VoyageHistoryIcon },
  { name: 'Materi belajar', href: '/student/articles', icon: SMCPBookIcon },
];

const ACCOUNT = [
  { name: 'Aktivasi token', href: '/student/redeem', icon: AccessTokenIcon },
  { name: 'Profil', href: '/student/profile', icon: SeafarerProfileIcon },
];

export default function Sidebar({ onCloseMobile }: SidebarProps) {
  const pathname = usePathname() ?? '';
  const { signOut } = useAuth();

  return (
    <aside data-tone="dark" className="no-scrollbar flex h-full w-[256px] shrink-0 select-none flex-col justify-between overflow-y-auto rounded-window bg-hull p-3.5 text-white">
      <div>
        <div className="flex items-center justify-between pb-8 pl-1.5 pt-2">
          <Logo variant="light" size="sm" showSubtitle subtitleText="LTE Cruise" href="/student/dashboard" />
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
        <FlagNav items={MAIN} pathname={pathname} label="Menu utama" onNavigate={onCloseMobile} />
      </div>

      <div className="mt-8 border-t border-white/15 pt-3.5">
        <FlagNav items={ACCOUNT} pathname={pathname} label="Akun" onNavigate={onCloseMobile} />
        <button
          type="button"
          onClick={() => {
            onCloseMobile?.();
            signOut();
          }}
          className="mt-1 flex h-[46px] w-full items-center gap-3 rounded-xl px-3.5 text-left text-[0.98rem] font-medium text-sky-200 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <LogOut className="h-5 w-5 shrink-0" strokeWidth={1.65} />
          Keluar
        </button>
      </div>
    </aside>
  );
}
