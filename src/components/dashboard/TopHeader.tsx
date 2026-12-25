'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Logo from '@/components/brand/Logo';
import MenuSheet, { MenuToggle } from '@/components/navbar/MenuSheet';
import NavPills, { type NavItem } from '@/components/navbar/NavPills';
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
import { getPackage, PACKAGES } from '@/lib/packages';
import { formatPriceIDR } from '@/lib/utils';
import {
  AccessTokenIcon,
  SMCPBookIcon,
  MaritimeCertificateIcon,
  SeafarerProfileIcon,
} from '@/components/icons/maritime';
import { NumberBadge } from '@/components/brand/Badges';
import { DEFAULT_ARTICLES } from '@/lib/articles';

const DEFAULT_TESTS_DATA = PACKAGES.map((item) => ({
  id: String(item.number),
  test_number: item.number,
  test_name: `Test ${item.number}`,
  category: item.title,
  is_free: item.number === 1,
  // Harga diisi setelah data dari Supabase datang, supaya tidak pernah menampilkan harga lama.
  price: null as number | null,
  description: item.summary,
}));

const DEFAULT_ARTICLES_DATA = DEFAULT_ARTICLES.map(({ id, title, category, summary }) => ({ id, title, category, summary }));

const QUICK_SHORTCUTS = [
  { title: 'Aktivasi token', subtitle: 'Buka paket dengan kode dari LTE Cruise', href: '/student/redeem', icon: KeyRound, badge: 'Aktivasi' },
  { title: 'Paket ujian', subtitle: 'Test 1 sampai 10', href: '/student/tests', icon: FileCheck2, badge: 'Katalog' },
  { title: 'Sertifikat saya', subtitle: 'Buka dan cetak sertifikat', href: '/student/certificates', icon: Award, badge: 'Sertifikat' },
  { title: 'Riwayat nilai', subtitle: 'Skor dan pembahasan tiap ujian', href: '/student/history', icon: Clock, badge: 'Riwayat' },
  { title: 'Jenjang CEFR', subtitle: 'Arti skor dan level Anda', href: '/student/level', icon: TrendingUp, badge: 'Level' },
  { title: 'Materi belajar', subtitle: 'Frasa layanan tamu, kosakata, dan keselamatan', href: '/student/articles', icon: BookOpen, badge: 'Materi' },
];

const POPULAR_SEARCH_TAGS = [
  'Marlins Test 1',
  'Housekeeping',
  'Galley',
  'Restoran',
  'Muster drill',
  'Sertifikat',
];

const STUDENT_NAV: NavItem[] = [
  { label: 'Beranda', href: '/student/dashboard' },
  { label: 'Paket ujian', href: '/student/tests', also: ['/student/test/', '/student/checkout/'] },
  { label: 'Materi', href: '/student/articles' },
  { label: 'Riwayat', href: '/student/history' },
  { label: 'Sertifikat', href: '/student/certificates' },
  { label: 'Jenjang', href: '/student/level' },
];

const STUDENT_MENU: NavItem[] = [...STUDENT_NAV, { label: 'Profil', href: '/student/profile' }];

/** Navbar portal siswa: selalu di atas, dengan pencarian, notifikasi, dan akun. */
export default function TopHeader() {
  const pathname = usePathname() ?? '';
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => setMenuOpen(false), [pathname]);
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

  const [localQuery, setLocalQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [availableTests, setAvailableTests] = useState(DEFAULT_TESTS_DATA);
  const [availableArticles, setAvailableArticles] = useState(DEFAULT_ARTICLES_DATA);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread' | 'test' | 'cert_token' | 'system'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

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

  const displayName = profile?.full_name || 'Peserta';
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
    const pkg = getPackage(t.test_number);
    const cat = `test ${t.test_number} ${pkg.title} ${pkg.exam} ${pkg.summary}`.toLowerCase();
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
  };

  const handleSelectTag = (tag: string) => {
    setLocalQuery(tag);
    setIsSearchOpen(true);
  };

  const renderNotifIcon = (item: ExtendedNotificationItem) => {
    const category = item.category || 'system';
    const base = 'w-8 h-8 rounded-lg border flex items-center justify-center shrink-0';
    switch (category) {
      case 'test':
        return (
          <div className={`${base} bg-sky-100 text-signal border-sky-200`}>
            <FileCheck2 className="w-4 h-4" />
          </div>
        );
      case 'certificate':
        return (
          <div className={`${base} bg-pass-wash text-pass border-pass/30`}>
            <Award className="w-4 h-4" />
          </div>
        );
      case 'token':
        return (
          <div className={`${base} bg-warn-wash text-warn border-warn/30`}>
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
          <div className={`${base} bg-slate-50 text-signal border-slate-200`}>
            <ShieldCheck className="w-4 h-4" />
          </div>
        );
    }
  };

  const getCategoryBadge = (item: ExtendedNotificationItem) => {
    const category = item.category || 'system';
    switch (category) {
      case 'test':
        return <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-sky-100 text-signal">Ujian</span>;
      case 'certificate':
        return <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-pass-wash text-pass">Sertifikat</span>;
      case 'token':
        return <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-warn-wash text-warn">Akses</span>;
      default:
        return <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-600">Sistem</span>;
    }
  };

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-line bg-white">
      <div className="page-x mx-auto flex h-[var(--nav-h)] max-w-page items-center justify-between gap-3">
        <Logo size="sm" href="/student/dashboard" />
        <NavPills items={STUDENT_NAV} pathname={pathname} label="Menu utama" className="hidden lg:block" />

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="sm:relative" ref={searchRef}>
            <button
              type="button"
              onClick={() => setIsSearchOpen((value) => !value)}
              aria-label="Cari paket atau materi"
              aria-expanded={isSearchOpen}
              className={`grid h-11 w-11 place-items-center rounded-full transition-colors ${isSearchOpen ? 'bg-hull text-white' : 'text-hull hover:bg-sky-100'}`}
            >
              <Search className="h-5 w-5" strokeWidth={1.8} />
            </button>
            {isSearchOpen && (
              <div className="animate-dropdown-enter absolute inset-x-3 top-[calc(var(--nav-h)+0.25rem)] overflow-hidden rounded-3xl sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[480px] border border-line bg-white shadow-[0_30px_70px_-30px_rgba(10,30,56,0.45)] z-50">
                <div className="px-4 pt-4">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <Search className="w-4 h-4 text-ink-3 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                autoFocus
                placeholder="Cari paket atau materi"
                aria-label="Cari di portal"
                value={localQuery}
                onChange={(e) => handleInputChange(e.target.value)}
                className="h-12 w-full rounded-full border border-line bg-white pl-11 pr-10 text-sm text-hull placeholder-ink-3 transition-[border-color,box-shadow] focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20"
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
                </div>
                <div className="px-5 pt-4 pb-1 text-hull flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">
                      {queryTrimmed ? `Hasil untuk "${localQuery}"` : 'Cari di portal'}
                    </span>
                  </div>
                  {queryTrimmed && (
                    <span className="text-xs px-2 py-0.5 rounded-lg bg-sky-100 text-ink-2 tabular-nums">
                      {totalResultsCount} hasil
                    </span>
                  )}
                </div>

                <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 p-2">
                  {!queryTrimmed && (
                    <div className="space-y-4 p-2">
                      <div>
                        <p className="text-xs font-semibold text-ink-3 mb-2">
                          Sering dicari
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {POPULAR_SEARCH_TAGS.map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => handleSelectTag(tag)}
                              className="px-2.5 py-1 rounded-lg text-sm font-medium bg-fog hover:bg-signal text-slate-700 hover:text-white border border-slate-200 transition-colors"
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-ink-3 mb-2">
                          Buka halaman
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {QUICK_SHORTCUTS.slice(0, 4).map((s) => {
                            const IconComponent = s.icon;
                            return (
                              <Link
                                key={s.href}
                                href={s.href}
                                onClick={() => setIsSearchOpen(false)}
                                className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-sky-100/70 border border-transparent hover:border-sky-200 transition-colors group"
                              >
                                <div className="w-7 h-7 rounded-lg bg-sky-100 text-signal group-hover:bg-signal group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                                  <IconComponent className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-hull truncate">{s.title}</p>
                                  <p className="text-xs text-ink-2 truncate">{s.subtitle}</p>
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
                            <span className="text-xs font-semibold text-ink-3">
                              Paket ujian ({matchingTests.length})
                            </span>
                            <Link
                              href={`/student/tests?search=${encodeURIComponent(queryTrimmed)}`}
                              onClick={() => setIsSearchOpen(false)}
                              className="text-xs font-semibold text-signal hover:underline"
                            >
                              Lihat semua
                            </Link>
                          </div>
                          {matchingTests.map((t) => {
                            const isTest1 = t.test_number === 1;
                            const testTitle = `Test ${t.test_number}, ${getPackage(t.test_number).title.toLowerCase()}`;
                            return (
                              <Link
                                key={t.id || t.test_number}
                                href={`/student/test/${t.test_number}`}
                                onClick={() => setIsSearchOpen(false)}
                                className="flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-fog transition-colors group"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <NumberBadge number={t.test_number} className="h-5 w-auto" />
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-hull truncate">{testTitle}</p>
                                    <p className="text-xs text-ink-2 truncate">{getPackage(t.test_number).summary}</p>
                                  </div>
                                </div>
                                <div className="shrink-0 flex items-center gap-2">
                                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                                    {t.is_free || isTest1 ? 'Gratis' : t.price ? formatPriceIDR(t.price) : ''}
                                  </span>
                                  <ArrowRight className="w-3.5 h-3.5 text-ink-3 group-hover:text-signal" />
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      )}

                      {matchingArticles.length > 0 && (
                        <div className="space-y-1 pt-2 border-t border-slate-100">
                          <div className="flex items-center justify-between px-2 py-1">
                            <span className="text-xs font-semibold text-ink-3">
                              Materi ({matchingArticles.length})
                            </span>
                            <Link
                              href={`/student/articles?search=${encodeURIComponent(queryTrimmed)}`}
                              onClick={() => setIsSearchOpen(false)}
                              className="text-xs font-semibold text-signal hover:underline"
                            >
                              Lihat semua
                            </Link>
                          </div>
                          {matchingArticles.map((a) => (
                            <Link
                              key={a.id}
                              href="/student/articles"
                              onClick={() => setIsSearchOpen(false)}
                              className="flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-fog transition-colors group"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-lg bg-sky-100 text-signal flex items-center justify-center shrink-0">
                                  <BookOpen className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-hull truncate">{a.title}</p>
                                  <p className="text-xs text-ink-2 truncate">{a.category}</p>
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-ink-3 group-hover:text-signal shrink-0" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {matchingShortcuts.length > 0 && (
                        <div className="space-y-1 pt-2 border-t border-slate-100">
                          <span className="text-xs font-semibold text-ink-3 px-2 block">
                            Halaman ({matchingShortcuts.length})
                          </span>
                          {matchingShortcuts.map((s) => {
                            const IconComponent = s.icon;
                            return (
                              <Link
                                key={s.href}
                                href={s.href}
                                onClick={() => setIsSearchOpen(false)}
                                className="flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-fog transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                                    <IconComponent className="w-3.5 h-3.5" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-hull truncate">{s.title}</p>
                                    <p className="text-xs text-ink-2 truncate">{s.subtitle}</p>
                                  </div>
                                </div>
                                <span className="text-xs font-medium text-ink-2">{s.badge}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {queryTrimmed && totalResultsCount === 0 && (
                    <div className="py-8 px-4 text-center space-y-3">
                      <p className="text-sm font-semibold text-hull">
                        Tidak ada hasil untuk &quot;{localQuery}&quot;
                      </p>
                      <p className="text-xs text-ink-2">
                        Coba kata kunci seperti &quot;Test 1&quot;, &quot;housekeeping&quot;, &quot;bar&quot;, atau &quot;token&quot;.
                      </p>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleClearSearch}
                          className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                        >
                          Reset
                        </button>
                        <Link
                          href="/student/tests"
                          onClick={() => setIsSearchOpen(false)}
                          className="px-3.5 py-1.5 rounded-lg text-sm font-semibold text-white bg-signal hover:bg-signal-dark transition-colors"
                        >
                          Lihat paket ujian
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {queryTrimmed && (
                  <div className="px-3 py-2 bg-fog border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-ink-2">
                      Tekan <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-data text-xs">Enter</kbd>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSearchSubmit()}
                      className="font-semibold text-signal hover:underline flex items-center gap-1"
                    >
                      <span>Cari di paket ujian</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <Link href="/student/redeem" className="btn btn-sm btn-ghost !hidden xl:!inline-flex">
            Pakai token
          </Link>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              className={`relative grid h-11 w-11 place-items-center rounded-full transition-colors ${
                notifOpen ? 'bg-hull text-white' : 'text-hull hover:bg-sky-100'
              }`}
              title="Pusat Notifikasi"
              aria-label="Buka notifikasi"
              aria-expanded={notifOpen}
            >
              <Bell className="h-5 w-5" strokeWidth={1.65} />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-signal px-1 text-[0.75rem] font-bold text-white ring-2 ring-white tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="animate-dropdown-enter fixed inset-x-3 top-[calc(var(--nav-h)+0.25rem)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 w-auto sm:w-[400px] max-w-[calc(100vw-24px)] overflow-hidden rounded-3xl border border-line bg-white shadow-[0_30px_70px_-30px_rgba(10,30,56,0.45)] z-50">
                <div className="px-5 pb-3 pt-5 text-hull flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold leading-none">
                      Notifikasi
                    </h3>
                    <p className="mt-1.5 text-xs text-ink-2">
                      Hasil ujian, sertifikat, dan akses paket
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="min-h-[36px] text-xs font-semibold bg-sky-100 hover:bg-sky-200 px-3 py-1 rounded-lg text-hull inline-flex items-center gap-1 transition-colors"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Tandai dibaca</span>
                    </button>
                  )}
                </div>

                <div className="px-4 pb-3 border-b border-line flex items-center gap-1 overflow-x-auto text-xs font-medium text-ink-2">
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
                      className={`min-h-[34px] px-3 py-1 rounded-lg whitespace-nowrap transition-colors ${
                        notifFilter === t.id
                          ? 'bg-hull text-white font-semibold'
                          : 'bg-sky-100 hover:text-hull'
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
                          !item.is_read ? 'bg-sky-100/45' : 'bg-white'
                        }`}
                      >
                        {renderNotifIcon(item)}
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              {getCategoryBadge(item)}
                              <h4 className="text-sm font-semibold text-hull truncate">
                                {item.title}
                              </h4>
                            </div>
                            <span className="text-xs text-ink-3 shrink-0 tabular-nums">
                              {getRelativeTime(item.created_at)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{item.body}</p>
                          <div className="pt-1 flex items-center justify-between">
                            {item.action_url ? (
                              <Link
                                href={item.action_url}
                                onClick={() => {
                                  markAsRead(item.id);
                                  setNotifOpen(false);
                                }}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-signal hover:underline"
                              >
                                <span>{item.action_label || 'Buka rincian'}</span>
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
                                  className="p-1 rounded text-ink-3 hover:text-pass"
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
                                className="p-1 rounded text-ink-3 hover:text-fail"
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
                      <div className="w-10 h-10 rounded-lg bg-slate-100 text-ink-3 flex items-center justify-center mx-auto">
                        <Inbox className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-semibold text-hull">Tidak ada notifikasi</p>
                      <p className="text-xs text-ink-2 max-w-[220px] mx-auto">
                        Hasil ujian dan sertifikat baru akan muncul di sini.
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-2.5 bg-fog border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="text-slate-600 hover:text-signal font-medium inline-flex items-center gap-1.5 px-2 py-1 rounded"
                  >
                    <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
                    <span>{refreshing ? 'Memperbarui...' : 'Segarkan'}</span>
                  </button>
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="text-fail hover:text-fail font-medium px-2 py-1 rounded inline-flex items-center gap-1"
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
              aria-expanded={dropdownOpen}
              aria-label={`Akun ${displayName}`}
              className="flex h-11 items-center gap-2 rounded-full bg-sky-100 p-1 text-hull transition-colors hover:bg-sky-200 xl:pr-3.5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-hull text-sm font-semibold text-white">
                {profile?.photo_url ? (
                  <img src={profile.photo_url} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              <div className="hidden text-left xl:block">
                <p className="max-w-[130px] truncate text-sm font-semibold leading-tight text-hull">
                  {displayName}
                </p>
                <p className="mt-0.5 text-xs leading-none text-ink-2">
                  Level {levelCode}
                </p>
              </div>
              <ChevronDown className="hidden h-3.5 w-3.5 text-ink-3 xl:block" />
            </button>

            {dropdownOpen && (
              <div className="animate-dropdown-enter absolute right-0 z-50 mt-2 w-72 rounded-3xl border border-line bg-white p-2 shadow-[0_30px_70px_-30px_rgba(10,30,56,0.45)]">
                <div className="mb-1 rounded-2xl bg-fog px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-hull truncate">{displayName}</p>
                    <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-sky-100 text-signal border border-sky-200">
                      Level {levelCode}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium truncate mt-0.5">
                    {profile?.job_title || 'Peserta LTE Cruise'}, {profile?.total_points ?? 0} poin
                  </p>
                  <p className="text-xs text-ink-3 truncate mt-0.5">
                    {profile?.email}
                  </p>
                </div>

                <div className="py-1 space-y-0.5">
                  <Link
                    href="/student/level"
                    onClick={() => setDropdownOpen(false)}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2 text-sm text-hull transition-colors hover:bg-sky-100"
                  >
                    <span>Level saya</span>
                    <span className="font-semibold text-signal">{levelCode}</span>
                  </Link>

                  <Link
                    href="/student/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-4 py-2 text-sm text-slate-700 hover:bg-sky-100 hover:text-signal transition-colors"
                  >
                    <SeafarerProfileIcon size={15} className="text-ink-3" />
                    <span>Profil</span>
                  </Link>

                  <Link
                    href="/student/certificates"
                    onClick={() => setDropdownOpen(false)}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-4 py-2 text-sm text-slate-700 hover:bg-sky-100 hover:text-signal transition-colors"
                  >
                    <MaritimeCertificateIcon size={15} className="text-ink-3" />
                    <span>Sertifikat saya</span>
                  </Link>

                  <Link
                    href="/student/redeem"
                    onClick={() => setDropdownOpen(false)}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-4 py-2 text-sm text-slate-700 hover:bg-sky-100 hover:text-signal transition-colors"
                  >
                    <AccessTokenIcon size={15} className="text-ink-3" />
                    <span>Aktivasi token</span>
                  </Link>

                  <Link
                    href="/verify"
                    onClick={() => setDropdownOpen(false)}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-4 py-2 text-sm text-slate-700 hover:bg-sky-100 hover:text-signal transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-ink-3" />
                    <span>Cek sertifikat</span>
                  </Link>
                </div>

                <div className="pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      signOut();
                    }}
                    className="w-full flex min-h-[44px] items-center gap-2.5 rounded-xl px-4 py-2 text-sm font-medium text-fail hover:bg-fail-wash transition-colors text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          <MenuToggle open={menuOpen} controls="menu-siswa" buttonRef={toggleRef} onClick={() => setMenuOpen((value) => !value)} />
        </div>
      </div>
      </header>

      <div className="no-print no-scrollbar page-x overflow-x-auto border-b border-line bg-white py-1.5 lg:hidden">
        <NavPills items={STUDENT_NAV} pathname={pathname} label="Pintasan menu" scroll />
      </div>

      <MenuSheet id="menu-siswa" open={menuOpen} onClose={() => setMenuOpen(false)} items={STUDENT_MENU} toggleRef={toggleRef}>
        <Link href="/student/redeem" className="btn" onClick={() => setMenuOpen(false)}>
          Pakai token
        </Link>
        <button type="button" onClick={() => signOut()} className="btn btn-glass">
          Keluar
        </button>
      </MenuSheet>
    </>
  );
}
