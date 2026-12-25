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
  { name: 'Dashboard', href: '/student/dashboard', icon: MaritimeDashboardIcon },
  { name: 'Paket ujian', href: '/student/tests', icon: AssessmentIcon },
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
    <aside className="flex h-full w-[248px] shrink-0 select-none flex-col justify-between overflow-y-auto border-r border-line bg-white py-5 pl-4 pr-3">
      <div>
        <div className="flex items-center justify-between pb-7 pl-2">
          <Logo size="sm" showSubtitle subtitleText="LTE Cruise" href="/student/dashboard" />
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="flex h-11 w-11 items-center justify-center text-ink-2 hover:text-hull lg:hidden"
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        <FlagNav items={MAIN} pathname={pathname} label="Menu utama" onNavigate={onCloseMobile} />
      </div>

      <div className="mt-8 border-t border-line pt-4">
        <FlagNav items={ACCOUNT} pathname={pathname} label="Akun" onNavigate={onCloseMobile} />
        <button
          type="button"
          onClick={() => {
            onCloseMobile?.();
            signOut();
          }}
          className="flex h-[46px] w-full items-center gap-3 pl-3 text-left text-sm font-medium text-ink-2 transition-colors hover:text-fail"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          Keluar
        </button>
      </div>
    </aside>
  );
}
