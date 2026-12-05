'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  BookOpen,
  Bell,
  ChevronDown,
  User,
  ShieldCheck,
  KeyRound,
  LogOut,
  Menu,
  Award,
  FileCheck2,
  Check,
  CheckCheck,
  Trash2,
  Inbox,
  X,
  RefreshCw,
  Clock,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { useNotifications, ExtendedNotificationItem } from '@/lib/context/NotificationContext';
import { supabase } from '@/lib/supabase/client';
import StatusDetailModal from './StatusDetailModal';
import {
  AccessTokenIcon,
  SMCPBookIcon,
  MaritimeCertificateIcon,
  SeafarerProfileIcon,
} from '@/components/icons/maritime';

const DEFAULT_TESTS_DATA = [
  { id: '1', test_number: 1, test_name: 'Marlins Test 1 - Foundation & Basic Maritime English', category: 'Foundation / General', is_free: true, price: 0, description: 'Simulasi dasar Bahasa Inggris Maritim untuk seluruh kru & pelaut pemula.' },
  { id: '2', test_number: 2, test_name: 'Marlins Test 2 - Elementary Maritime Communication', category: 'F&B Service & Bar', is_free: false, price: 49000, description: 'Komunikasi maritim level dasar untuk kru perhotelan & kapal pesiar.' },
  { id: '3', test_number: 3, test_name: 'Marlins Test 3 - Pre-Intermediate Maritime English', category: 'F&B Service & Guest', is_free: false, price: 49000, description: 'Kecakapan dialog interaktif tamu & operasional kapal pesiar.' },
  { id: '4', test_number: 4, test_name: 'Marlins Test 4 - Intermediate Housekeeping & Public Area', category: 'Housekeeping & Laundry', is_free: false, price: 49000, description: 'Bahasa Inggris perhotelan spesialisasi departemen Housekeeping & Laundry.' },
  { id: '5', test_number: 5, test_name: 'Marlins Test 5 - Upper Intermediate Hospitality & Deck', category: 'Housekeeping & Deck', is_free: false, price: 49000, description: 'Terminologi hospitality kabin dan keselamatan navigasi geladak.' },
  { id: '6', test_number: 6, test_name: 'Marlins Test 6 - Advanced Maritime Culinary & Galley Operations', category: 'Culinary & Galley', is_free: false, price: 49000, description: 'Standar kuliner maritim, kitchen hygiene & operasional galley.' },
  { id: '7', test_number: 7, test_name: 'Marlins Test 7 - Beverage Service, Wine & Barista English', category: 'F&B Service & Bar', is_free: false, price: 49000, description: 'Kosakata pelayanan minuman, racikan wine, dan percakapan bar cruise.' },
  { id: '8', test_number: 8, test_name: 'Marlins Test 8 - Food Safety, Sanitation & Galley Terminology', category: 'Culinary & Safety', is_free: false, price: 49000, description: 'HACCP, sanitasi makanan, dan kepatuhan audit kebersihan kapal.' },
  { id: '9', test_number: 9, test_name: 'Marlins Test 9 - Cabin Steward & Guest Relations English', category: 'Housekeeping & Guest', is_free: false, price: 49000, description: 'Penanganan komplain tamu kabin, briefing keselamatan, dan perhotelan.' },
  { id: '10', test_number: 10, test_name: 'Marlins Test 10 - Comprehensive Maritime English Master', category: 'Comprehensive Master', is_free: false, price: 49000, description: 'Evaluasi komprehensif tingkat mahir seluruh departemen kapal.' },
];

const DEFAULT_ARTICLES_DATA = [
  { id: 'art-1', title: 'Standard Marine Communication Phrases (SMCP) Essentials', category: 'Radio Communication', summary: 'Panduan lengkap frasa komunikasi standar IMO untuk percakapan radio VHF.' },
  { id: 'art-2', title: 'Essential Maritime Vocabulary: Deck & Engine Terminology', category: 'Vocabulary', summary: 'Daftar istilah kunci kosakata maritim seputar peralatan geladak dan kamar mesin.' },
  { id: 'art-3', title: 'Mastering Prepositions and Directions at Sea', category: 'Grammar & Navigation', summary: 'Memahami preposisi arah navigasi kapal: Ahead, Astern, Port, Starboard.' },
  { id: 'art-4', title: 'Emergency Drill Commands and Life-Saving Appliances (LSA)', category: 'Safety & Emergency', summary: 'Perintah baku saat latihan darurat kapal: Fire Drill, Abandon Ship, MOB.' },
];

const QUICK_SHORTCUTS = [
  { title: 'Klaim Token Voucher', subtitle: 'Aktivasi akses paket ujian dengan voucher', href: '/student/redeem', icon: KeyRound, badge: 'Aktivasi' },
  { title: 'Katalog Paket Ujian (Test 1–10)', subtitle: 'Pilihan simulasi asesmen Marlins Test', href: '/student/tests', icon: FileCheck2, badge: 'Katalog' },
  { title: 'Sertifikat Resmi Saya', subtitle: 'Cek & unduh sertifikat berstandar STCW 2010', href: '/student/certificates', icon: Award, badge: 'Sertifikat' },
  { title: 'Riwayat Hasil & Evaluasi', subtitle: 'Lihat progres skor dan analisis kemampuan', href: '/student/history', icon: Clock, badge: 'Riwayat' },
  { title: 'Matriks Jenjang CEFR', subtitle: 'Panduan level kemahiran A1–C2 Maritim', href: '/student/level', icon: TrendingUp, badge: 'Level' },
  { title: 'Materi & Modul SMCP', subtitle: 'Kumpulan materi pembelajaran & referensi', href: '/student/articles', icon: BookOpen, badge: 'Materi' },
];

const POPULAR_SEARCH_TAGS = [
  'Marlins Test 1',
  'SMCP Radio',
  'F&B Service',
  'Housekeeping',
  'Emergency Drill',
  'Klaim Token',
  'Sertifikat Resmi',
];

interface TopHeaderProps {
  onOpenMobileMenu?: () => void;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
}

export default function TopHeader({
  onOpenMobileMenu,
  searchValue = '',
  onSearchChange,
}: TopHeaderProps) {
  const router = useRouter();
  const { profile, signOut } = useAuth();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    refreshRealtimeNotifications,
  } = useNotifications();

  const [localQuery, setLocalQuery] = useState(searchValue || '');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [availableTests, setAvailableTests] = useState(DEFAULT_TESTS_DATA);
  const [availableArticles, setAvailableArticles] = useState(DEFAULT_ARTICLES_DATA);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread' | 'test' | 'cert_token' | 'system'>('all');
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchValue !== undefined && searchValue !== localQuery) {
      setLocalQuery(searchValue);
    }
  }, [searchValue]);

  useEffect(() => {
    async function fetchSearchDatasets() {
      try {
        const [testsRes, articlesRes] = await Promise.all([
          supabase
            .from('marlint_tests')
            .select('id, test_number, test_name, is_free, price, description')
            .eq('is_active', true)
            .order('test_number', { ascending: true }),
          supabase
            .from('articles')
            .select('id, title, category, summary')
            .eq('is_published', true)
            .order('created_at', { ascending: false }),
        ]);

        if (testsRes.data && testsRes.data.length > 0) {
          setAvailableTests(testsRes.data as any);
        }
        if (articlesRes.data && articlesRes.data.length > 0) {
          setAvailableArticles(articlesRes.data as any);
        }
      } catch (err) {
        console.error('Error prefetching search datasets:', err);
      }
    }

    fetchSearchDatasets();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setDropdownOpen(false);
        setNotifOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const displayName = profile?.full_name || 'Pelaut Indonesia';
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'LT';
  const levelCode = (profile?.level_code || 'A1').toUpperCase();

  const getRelativeTime = (dateStr: string) => {
    try {
      const now = Date.now();
      const diff = Math.max(0, now - new Date(dateStr).getTime());
      const mins = Math.floor(diff / (1000 * 60));
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));

      if (mins < 1) return 'Baru saja';
      if (mins < 60) return `${mins}m`;
      if (hours < 24) return `${hours}j`;
      if (days === 1) return 'Kemarin';
      return `${days}h`;
    } catch {
      return 'Baru saja';
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (notifFilter === 'unread') return !n.is_read;
    if (notifFilter === 'test') return n.category === 'test' || n.type.includes('test');
    if (notifFilter === 'cert_token') return n.category === 'certificate' || n.category === 'token' || n.type.includes('cert');
    if (notifFilter === 'system') return n.category === 'system' || n.category === 'article' || n.type.includes('system');
    return true;
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshRealtimeNotifications();
    } finally {
      setTimeout(() => setRefreshing(false), 500);
    }
  };

  const queryTrimmed = localQuery.trim().toLowerCase();

  const matchingTests = availableTests.filter((t) => {
    if (!queryTrimmed) return false;
    const name = (t.test_name || '').toLowerCase().replace(/marlint/g, 'marlins');
    const desc = (t.description || '').toLowerCase();
    const cat = (t.category || '').toLowerCase();
    const num = String(t.test_number);
    return name.includes(queryTrimmed) || desc.includes(queryTrimmed) || cat.includes(queryTrimmed) || num === queryTrimmed;
  });

  const matchingArticles = availableArticles.filter((a) => {
    if (!queryTrimmed) return false;
    const title = (a.title || '').toLowerCase();
    const summary = (a.summary || '').toLowerCase();
    const cat = (a.category || '').toLowerCase();
    return title.includes(queryTrimmed) || summary.includes(queryTrimmed) || cat.includes(queryTrimmed);
  });

  const matchingShortcuts = QUICK_SHORTCUTS.filter((s) => {
    if (!queryTrimmed) return false;
    const title = s.title.toLowerCase();
    const sub = s.subtitle.toLowerCase();
    return title.includes(queryTrimmed) || sub.includes(queryTrimmed);
  });

  const totalResultsCount = matchingTests.length + matchingArticles.length + matchingShortcuts.length;

  const handleInputChange = (val: string) => {
    setLocalQuery(val);
    if (onSearchChange) onSearchChange(val);
    setIsSearchOpen(true);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!localQuery.trim()) return;

    setIsSearchOpen(false);
    if (matchingArticles.length > 0 && matchingTests.length === 0) {
      router.push(`/student/articles?search=${encodeURIComponent(localQuery.trim())}`);
    } else {
      router.push(`/student/tests?search=${encodeURIComponent(localQuery.trim())}`);
    }
  };

  const handleClearSearch = () => {
    setLocalQuery('');
    if (onSearchChange) onSearchChange('');
  };

  const handleSelectTag = (tag: string) => {
    setLocalQuery(tag);
    if (onSearchChange) onSearchChange(tag);
    setIsSearchOpen(true);
  };

  const renderNotifIcon = (item: ExtendedNotificationItem) => {
    const category = item.category || 'system';
    const base = 'w-8 h-8 rounded-lg border flex items-center justify-center shrink-0';
    switch (category) {
      case 'test':
        return (
          <div className={`${base} bg-[#E8EDFC] text-[#2949B8] border-[#C7D4FA]`}>
            <FileCheck2 className="w-4 h-4" />
          </div>
        );
      case 'certificate':
        return (
          <div className={`${base} bg-emerald-50 text-emerald-700 border-emerald-200`}>
            <Award className="w-4 h-4" />
          </div>
        );
      case 'token':
        return (
          <div className={`${base} bg-amber-50 text-amber-700 border-amber-200`}>
            <KeyRound className="w-4 h-4" />
          </div>
        );
      case 'article':
        return (
          <div className={`${base} bg-slate-50 text-slate-700 border-slate-200`}>
            <BookOpen className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className={`${base} bg-slate-50 text-[#2949B8] border-slate-200`}>
            <ShieldCheck className="w-4 h-4" />
          </div>
        );
    }
  };

  const getCategoryBadge = (item: ExtendedNotificationItem) => {
    const category = item.category || 'system';
    switch (category) {
      case 'test':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#E8EDFC] text-[#2949B8]">Ujian</span>;
      case 'certificate':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700">Sertifikat</span>;
      case 'token':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700">Akses</span>;
      default:
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600">Sistem</span>;
    }
  };

  return (
    <>
      <header className="flex items-center justify-between gap-3 py-0.5 select-none font-sans">
        {/* Left: Mobile Toggle + Search */}
        <div className="flex items-center gap-2.5 flex-1 max-w-xl min-w-0" ref={searchRef}>
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="lg:hidden w-9 h-9 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-[#101D42] flex items-center justify-center shrink-0 transition-colors"
              aria-label="Toggle menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <div className="relative w-full min-w-0">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Cari paket ujian, materi SMCP, atau fitur..."
                value={localQuery}
                onChange={(e) => handleInputChange(e.target.value)}
                onFocus={() => setIsSearchOpen(true)}
                className="w-full pl-10 pr-8 py-2 rounded-lg bg-[#F6F7F9] border border-[#DDE2EC] text-xs sm:text-[13px] text-[#171C29] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
              />
              {localQuery.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="w-5 h-5 rounded bg-slate-200 hover:bg-slate-300 text-slate-600 absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center justify-center transition-colors"
                  title="Hapus pencarian"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </form>

            {isSearchOpen && (
              <div className="animate-dropdown-enter absolute top-full left-0 mt-2 w-full min-w-[290px] sm:min-w-[460px] max-w-[540px] bg-white rounded-lg shadow-2xl border border-[#DDE2EC] overflow-hidden z-50 font-sans">
                <div className="px-4 py-2.5 bg-[#101D42] text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 text-[#7DD3FC]" />
                    <span className="text-xs font-semibold">
                      {queryTrimmed ? `Hasil Pencarian: "${localQuery}"` : 'Pencarian Cepat'}
                    </span>
                  </div>
                  {queryTrimmed && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-blue-100 tabular-nums">
                      {totalResultsCount} hasil
                    </span>
                  )}
                </div>

                <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 p-2">
                  {!queryTrimmed && (
                    <div className="space-y-4 p-2">
                      <div>
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                          Paling Sering Dicari
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {POPULAR_SEARCH_TAGS.map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => handleSelectTag(tag)}
                              className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#F6F7F9] hover:bg-[#2949B8] text-slate-700 hover:text-white border border-slate-200 transition-colors"
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                          Navigasi Cepat
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {QUICK_SHORTCUTS.slice(0, 4).map((s) => {
                            const IconComponent = s.icon;
                            return (
                              <Link
                                key={s.href}
                                href={s.href}
                                onClick={() => setIsSearchOpen(false)}
                                className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-[#E8EDFC]/70 border border-transparent hover:border-[#C7D4FA] transition-colors group"
                              >
                                <div className="w-7 h-7 rounded-md bg-[#E8EDFC] text-[#2949B8] group-hover:bg-[#2949B8] group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                                  <IconComponent className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-semibold text-[#101D42] truncate">{s.title}</p>
                                  <p className="text-[10px] text-slate-500 truncate">{s.subtitle}</p>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {queryTrimmed && totalResultsCount > 0 && (
                    <div className="space-y-3 p-1">
                      {matchingTests.length > 0 && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between px-2 py-1">
                            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                              Paket Ujian ({matchingTests.length})
                            </span>
                            <Link
                              href={`/student/tests?search=${encodeURIComponent(queryTrimmed)}`}
                              onClick={() => setIsSearchOpen(false)}
                              className="text-[11px] font-semibold text-[#2949B8] hover:underline"
                            >
                              Lihat Semua
                            </Link>
                          </div>
                          {matchingTests.map((t) => {
                            const isTest1 = t.test_number === 1;
                            const testTitle = (t.test_name || `Marlins Test ${t.test_number}`).replace(/marlint/gi, 'Marlins');
                            return (
                              <Link
                                key={t.id || t.test_number}
                                href={`/student/test/${t.test_number}`}
                                onClick={() => setIsSearchOpen(false)}
                                className="flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-[#F6F7F9] transition-colors group"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-7 h-7 rounded-md bg-[#2949B8] text-white flex items-center justify-center text-xs font-semibold shrink-0 tabular-nums">
                                    #{t.test_number}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-[#101D42] truncate">{testTitle}</p>
                                    <p className="text-[10px] text-slate-500 truncate">{t.category || t.description}</p>
                                  </div>
                                </div>
                                <div className="shrink-0 flex items-center gap-2">
                                  <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                                    {t.is_free || isTest1 ? 'Gratis' : 'Rp 49K'}
                                  </span>
                                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#2949B8]" />
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      )}

                      {matchingArticles.length > 0 && (
                        <div className="space-y-1 pt-2 border-t border-slate-100">
                          <div className="flex items-center justify-between px-2 py-1">
                            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                              Materi SMCP ({matchingArticles.length})
                            </span>
                            <Link
                              href={`/student/articles?search=${encodeURIComponent(queryTrimmed)}`}
                              onClick={() => setIsSearchOpen(false)}
                              className="text-[11px] font-semibold text-[#2949B8] hover:underline"
                            >
                              Lihat Semua
                            </Link>
                          </div>
                          {matchingArticles.map((a) => (
                            <Link
                              key={a.id}
                              href="/student/articles"
                              onClick={() => setIsSearchOpen(false)}
                              className="flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-[#F6F7F9] transition-colors group"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-md bg-[#E8EDFC] text-[#2949B8] flex items-center justify-center shrink-0">
                                  <BookOpen className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#101D42] truncate">{a.title}</p>
                                  <p className="text-[10px] text-slate-500 truncate">{a.category}</p>
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#2949B8] shrink-0" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {matchingShortcuts.length > 0 && (
                        <div className="space-y-1 pt-2 border-t border-slate-100">
                          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 block">
                            Fitur Cepat ({matchingShortcuts.length})
                          </span>
                          {matchingShortcuts.map((s) => {
                            const IconComponent = s.icon;
                            return (
                              <Link
                                key={s.href}
                                href={s.href}
                                onClick={() => setIsSearchOpen(false)}
                                className="flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-[#F6F7F9] transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                                    <IconComponent className="w-3.5 h-3.5" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-[#101D42] truncate">{s.title}</p>
                                    <p className="text-[10px] text-slate-500 truncate">{s.subtitle}</p>
                                  </div>
                                </div>
                                <span className="text-[10px] font-medium text-slate-500">{s.badge}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {queryTrimmed && totalResultsCount === 0 && (
                    <div className="py-8 px-4 text-center space-y-3">
                      <p className="text-xs font-semibold text-[#101D42]">
                        Tidak ada hasil untuk &quot;{localQuery}&quot;
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Coba kata kunci seperti &quot;Test 1&quot;, &quot;SMCP&quot;, &quot;Housekeeping&quot;, atau &quot;Token&quot;.
                      </p>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleClearSearch}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                        >
                          Reset
                        </button>
                        <Link
                          href="/student/tests"
                          onClick={() => setIsSearchOpen(false)}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#2949B8] hover:bg-[#1E3A9A] transition-colors"
                        >
                          Buka Katalog
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {queryTrimmed && (
                  <div className="px-3 py-2 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">
                      Tekan <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-[10px]">Enter</kbd>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSearchSubmit()}
                      className="font-semibold text-[#2949B8] hover:underline flex items-center gap-1"
                    >
                      <span>Cari di Katalog</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions, Notifications & Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/student/redeem"
            className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#2949B8] hover:bg-[#1E3A9A] transition-colors"
          >
            <AccessTokenIcon size={15} className="text-blue-200" />
            <span>Klaim Token</span>
          </Link>

          <Link
            href="/student/articles"
            className="hidden sm:flex w-9 h-9 rounded-lg bg-white border border-[#DDE2EC] items-center justify-center text-slate-600 hover:text-[#2949B8] hover:border-[#C7D4FA] transition-colors"
            title="Materi SMCP"
            aria-label="Buka Materi SMCP"
          >
            <SMCPBookIcon size={17} />
          </Link>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              className={`w-9 h-9 rounded-lg border transition-colors flex items-center justify-center relative ${
                notifOpen
                  ? 'bg-[#2949B8] border-[#2949B8] text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-[#2949B8] hover:border-[#C7D4FA]'
              }`}
              title="Pusat Notifikasi"
              aria-label="Buka notifikasi"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] rounded-full bg-rose-600 text-white text-[9px] font-semibold flex items-center justify-center px-1 ring-2 ring-white tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="animate-dropdown-enter fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 w-auto sm:w-[400px] max-w-[calc(100vw-24px)] bg-white rounded-lg shadow-2xl border border-[#DDE2EC] overflow-hidden z-50 font-sans">
                <div className="p-4 bg-[#101D42] text-white flex items-center justify-between">
                  <div>
                    <h3 className="font-heading font-semibold text-sm text-white leading-none">
                      Pusat Notifikasi
                    </h3>
                    <p className="text-[11px] text-blue-200/80 mt-1">
                      Aktivitas &amp; Hasil Asesmen Maritim
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-[11px] font-medium bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-md text-white inline-flex items-center gap-1 transition-colors"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Baca Semua</span>
                    </button>
                  )}
                </div>

                <div className="px-3 py-2 bg-[#F8FAFC] border-b border-slate-100 flex items-center gap-1 overflow-x-auto text-[11px] font-medium text-slate-500">
                  {(
                    [
                      { id: 'all', label: `Semua (${notifications.length})` },
                      { id: 'unread', label: `Belum (${unreadCount})` },
                      { id: 'test', label: 'Ujian' },
                      { id: 'cert_token', label: 'Sertifikat' },
                      { id: 'system', label: 'Sistem' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setNotifFilter(t.id)}
                      className={`px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                        notifFilter === t.id
                          ? 'bg-[#2949B8] text-white font-semibold'
                          : 'hover:text-[#101D42]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100">
                  {filteredNotifications.length > 0 ? (
                    filteredNotifications.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => !item.is_read && markAsRead(item.id)}
                        className={`p-3.5 hover:bg-slate-50 transition-colors flex items-start gap-3 group ${
                          !item.is_read ? 'bg-[#E8EDFC]/45' : 'bg-white'
                        }`}
                      >
                        {renderNotifIcon(item)}
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              {getCategoryBadge(item)}
                              <h4 className="text-xs font-semibold text-[#101D42] truncate">
                                {item.title}
                              </h4>
                            </div>
                            <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                              {getRelativeTime(item.created_at)}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-relaxed">{item.body}</p>
                          <div className="pt-1 flex items-center justify-between">
                            {item.action_url ? (
                              <Link
                                href={item.action_url}
                                onClick={() => {
                                  markAsRead(item.id);
                                  setNotifOpen(false);
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2949B8] hover:underline"
                              >
                                <span>{item.action_label || 'Buka Rincian'}</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            ) : (
                              <span />
                            )}
                            <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100">
                              {!item.is_read && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsRead(item.id);
                                  }}
                                  className="p-1 rounded text-slate-400 hover:text-emerald-600"
                                  title="Tandai sudah dibaca"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(item.id);
                                }}
                                className="p-1 rounded text-slate-400 hover:text-rose-600"
                                title="Hapus notifikasi"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center space-y-2">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                        <Inbox className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-semibold text-[#101D42]">Tidak ada notifikasi</p>
                      <p className="text-[11px] text-slate-500 max-w-[220px] mx-auto">
                        Hasil evaluasi ujian maritim dan sertifikat resmi Anda akan muncul di sini.
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-2.5 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="text-slate-600 hover:text-[#2949B8] font-medium inline-flex items-center gap-1.5 px-2 py-1 rounded"
                  >
                    <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
                    <span>{refreshing ? 'Memperbarui...' : 'Segarkan'}</span>
                  </button>
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="text-rose-600 hover:text-rose-700 font-medium px-2 py-1 rounded inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Bersihkan</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2.5 p-1 sm:pr-3 rounded-lg bg-white hover:border-[#C7D4FA] border border-slate-200 text-[#101D42] transition-colors"
            >
              <div className="w-7 h-7 rounded-md bg-[#101D42] text-white flex items-center justify-center text-[11px] font-semibold overflow-hidden shrink-0">
                {profile?.photo_url ? (
                  <img src={profile.photo_url} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              <div className="text-left hidden sm:block">
                <p className="font-semibold text-xs text-[#101D42] max-w-[120px] truncate leading-tight">
                  {displayName}
                </p>
                <p className="text-[10px] font-medium text-[#2949B8] leading-none mt-0.5">
                  Level {levelCode} · Aktif
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {dropdownOpen && (
              <div className="animate-dropdown-enter absolute right-0 mt-2 w-64 bg-white rounded-lg p-1.5 shadow-xl border border-[#DDE2EC] z-50">
                <div className="px-3 py-2.5 border-b border-slate-100 bg-[#F8FAFC] rounded-lg mb-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#101D42] truncate">{displayName}</p>
                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[#E8EDFC] text-[#2949B8] border border-[#C7D4FA]">
                      Level {levelCode}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium truncate mt-0.5">
                    {profile?.job_title || 'Peserta LTE Cruise'} · {profile?.total_points ?? 0} XP
                  </p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">
                    {profile?.email}
                  </p>
                </div>

                <div className="py-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      setStatusModalOpen(true);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-[#E8EDFC] hover:text-[#2949B8] transition-colors text-left font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#2949B8]" />
                      <span>Status Kualifikasi STCW</span>
                    </span>
                    <span className="text-[10px] font-semibold text-[#2949B8]">{levelCode}</span>
                  </button>

                  <Link
                    href="/student/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-[#E8EDFC] hover:text-[#2949B8] transition-colors"
                  >
                    <SeafarerProfileIcon size={15} className="text-slate-400" />
                    <span>Profil &amp; Biodata Pelaut</span>
                  </Link>

                  <Link
                    href="/student/certificates"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-[#E8EDFC] hover:text-[#2949B8] transition-colors"
                  >
                    <MaritimeCertificateIcon size={15} className="text-slate-400" />
                    <span>Sertifikat Saya</span>
                  </Link>

                  <Link
                    href="/student/redeem"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-[#E8EDFC] hover:text-[#2949B8] transition-colors"
                  >
                    <AccessTokenIcon size={15} className="text-slate-400" />
                    <span>Klaim Token Voucher</span>
                  </Link>

                  <Link
                    href="/verify"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-[#E8EDFC] hover:text-[#2949B8] transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                    <span>Verifikasi Ijazah QR</span>
                  </Link>
                </div>

                <div className="pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      signOut();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar Akun</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <StatusDetailModal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
      />
    </>
  );
}
