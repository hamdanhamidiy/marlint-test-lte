'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileCheck2,
  Award,
  TrendingUp,
  History,
  BookOpen,
  KeyRound,
  User,
  LogOut,
  X,
} from 'lucide-react';
import Logo from '@/components/brand/Logo';
import { useAuth } from '@/lib/context/AuthContext';

interface SidebarProps {
  onCloseMobile?: () => void;
}

export default function Sidebar({ onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { signOut } = useAuth();

  const mainNav = [
    { name: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
    { name: 'Paket Ujian', href: '/student/tests', icon: FileCheck2 },
    { name: 'Sertifikat Resmi', href: '/student/certificates', icon: Award },
    { name: 'Jenjang CEFR', href: '/student/level', icon: TrendingUp },
    { name: 'Riwayat Nilai', href: '/student/history', icon: History },
    { name: 'Materi SMCP', href: '/student/articles', icon: BookOpen, badge: 'NEW' },
  ];

  const secondaryNav = [
    { name: 'Aktivasi Token', href: '/student/redeem', icon: KeyRound },
    { name: 'Profil Pelaut', href: '/student/profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-white flex flex-col justify-between p-4 sm:p-5 border-r border-zinc-200/80 select-none h-full overflow-y-auto shrink-0 font-sans">
      <div className="space-y-7">
        {/* Brand Logo & Mobile Close */}
        <div className="flex items-center justify-between px-1 pt-0.5 pb-4 border-b border-zinc-100">
          <Logo size="sm" showSubtitle={true} subtitleText="LTE Cruise" href="/student/dashboard" />
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-950 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Main Navigation */}
        <div className="space-y-2">
          <div className="px-2.5">
            <span className="font-mono text-[10px] font-medium text-zinc-400 tracking-[0.14em] uppercase">
              Menu Utama
            </span>
          </div>

          <nav className="space-y-0.5">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/student/dashboard'
                  ? pathname === '/student/dashboard'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={`group flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-900'
                      }`}
                    />
                    <span>{item.name}</span>
                  </div>

                  {item.badge && !isActive && (
                    <span className="font-mono text-[9px] font-semibold px-1.5 py-0.5 rounded border border-zinc-200 bg-zinc-50 text-zinc-600">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Settings & Logout */}
      <div className="space-y-2 pt-5 border-t border-zinc-100">
        <div className="px-2.5">
          <span className="font-mono text-[10px] font-medium text-zinc-400 tracking-[0.14em] uppercase">
            Pengaturan
          </span>
        </div>

        <nav className="space-y-0.5">
          {secondaryNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onCloseMobile}
                className={`group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80'
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-900'
                  }`}
                />
                <span>{item.name}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => {
              if (onCloseMobile) onCloseMobile();
              signOut();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left mt-1"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Akun</span>
          </button>
        </nav>
      </div>
    </aside>
  );
}
