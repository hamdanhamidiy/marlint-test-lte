'use client';

import React, { useEffect, useLayoutEffect, useRef, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import gsap from 'gsap';
import { Search, RotateCcw } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { getUserUnlockedTests } from '@/lib/entitlements';
import {
  AssessmentCard,
  FeaturedAssessment,
  EmptyState,
} from '@/components/student';
import { AccessTokenIcon } from '@/components/icons/maritime';
import { AssessmentClipboard } from '@/components/art/MaritimeArt';

const FILTER_IDS = ['all', 'free', 'unlocked', 'fb', 'housekeeping', 'culinary'] as const;
type FilterId = (typeof FILTER_IDS)[number];

function TestsCatalogContent() {
  const searchParams = useSearchParams();
  const { user, profile, isSuperAdmin, isInstructor } = useAuth();
  const [tests, setTests] = useState<MarlintTest[]>([]);
  const [entitlements, setEntitlements] = useState<Set<number>>(new Set([1]));
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get('search') || searchParams.get('q') || ''
  );
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');

  const gridRef = useRef<HTMLDivElement>(null);
  const hasAnimatedCatalog = useRef(false);
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  useEffect(() => {
    const q = searchParams.get('search') || searchParams.get('q');
    if (q !== null && q !== undefined) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  // Smooth animated sliding tab underline
  useLayoutEffect(() => {
    const updateIndicator = () => {
      const btn = tabButtonRefs.current[activeFilter];
      const list = tabListRef.current;
      if (btn && list) {
        setIndicator({
          left: btn.offsetLeft,
          width: btn.offsetWidth,
        });
      }
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeFilter, tests.length]);

  const isStaff =
    isSuperAdmin ||
    isInstructor ||
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.role === 'instructor';

  const loadTestsAndEntitlements = async (silent: boolean = false) => {
    try {
      if (!silent) setLoading(true);

      const [testRes, unlockedTests] = await Promise.all([
        supabase
          .from('marlint_tests')
          .select('*')
          .eq('is_active', true)
          .order('test_number', { ascending: true }),
        getUserUnlockedTests(user?.id || profile?.id, user?.email || profile?.email, isStaff),
      ]);

      if (testRes.data && testRes.data.length > 0) {
        setTests(testRes.data as MarlintTest[]);
      }

      setEntitlements(unlockedTests);
    } catch (err) {
      console.error('Error loading tests catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestsAndEntitlements();

    const activeId = user?.id || profile?.id;
    if (activeId) {
      const channel = supabase
        .channel(`tests_catalog_realtime_${activeId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'test_entitlements',
            filter: `user_id=eq.${activeId}`,
          },
          () => {
            loadTestsAndEntitlements(true);
          }
        )
        .subscribe();

      let broadcast: BroadcastChannel | null = null;
      try {
        broadcast = new BroadcastChannel('marlins_entitlements_sync');
        broadcast.onmessage = (e) => {
          if (e.data?.type === 'ENTITLEMENT_GRANTED') {
            loadTestsAndEntitlements(true);
          }
        };
      } catch {}

      return () => {
        supabase.removeChannel(channel);
        if (broadcast) broadcast.close();
      };
    }
  }, [user, profile, isSuperAdmin, isInstructor]);

  // Motion 03: Coordinated one-time modular catalog entrance (never delays search/filter)
  useEffect(() => {
    if (loading || tests.length === 0 || hasAnimatedCatalog.current || !gridRef.current) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasAnimatedCatalog.current = true;
      return;
    }

    hasAnimatedCatalog.current = true;
    const ctx = gsap.context(() => {
      gsap.from('.catalog-v6-item', {
        y: 14,
        opacity: 0,
        duration: 0.48,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, gridRef);

    return () => ctx.revert();
  }, [loading, tests.length]);

  const filteredTests = tests.filter((t) => {
    const isFree = t.is_free;
    const isUnlocked = isFree || entitlements.has(t.test_number);
    const formattedName = t.test_name ? t.test_name.replace(/Marlint/gi, 'Marlins') : '';

    let matchesFilter = true;
    if (activeFilter === 'free') matchesFilter = isFree;
    else if (activeFilter === 'unlocked') matchesFilter = isUnlocked;
    else if (activeFilter === 'fb') matchesFilter = [1, 2, 3, 7].includes(t.test_number);
    else if (activeFilter === 'housekeeping') matchesFilter = [4, 5, 9].includes(t.test_number);
    else if (activeFilter === 'culinary') matchesFilter = [6, 8, 10].includes(t.test_number);

    const matchesSearch =
      formattedName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      String(t.test_number).includes(searchQuery);

    return matchesFilter && matchesSearch;
  });

  const filterOptions = [
    { id: 'all', label: `Semua (${tests.length})` },
    { id: 'free', label: 'Gratis' },
    { id: 'unlocked', label: 'Terbuka' },
    { id: 'fb', label: 'F&B Service & Bar' },
    { id: 'housekeeping', label: 'Housekeeping' },
    { id: 'culinary', label: 'Culinary & Galley' },
  ] as const;

  const unlockedCount = tests.filter((t) => t.is_free || entitlements.has(t.test_number)).length;
  const showFeatured = activeFilter === 'all' && !searchQuery.trim() && filteredTests.length > 0;
  const featuredTest = showFeatured ? filteredTests[0] : null;
  const gridTests = showFeatured ? filteredTests.slice(1) : filteredTests;

  return (
    <div className="space-y-6 min-w-0 max-w-7xl mx-auto font-sans pb-16">
      {/* Compact Editorial Catalog Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex w-12 h-12 rounded-lg bg-white border border-[#DDE2EC] items-center justify-center shrink-0">
            <AssessmentClipboard className="w-9 h-9" />
          </div>
          <div className="space-y-0.5">
            <h1 className="font-heading text-page-title font-semibold text-[#101D42] tracking-[-0.028em]">
              Paket Ujian
            </h1>
            <p className="text-xs sm:text-sm text-[#667085]">
              Pilih paket evaluasi Bahasa Inggris maritim sesuai departemen dan tingkat kompetensi Anda.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-xs text-[#667085] tabular-nums">
            <strong className="text-[#101D42]">{String(unlockedCount).padStart(2, '0')}</strong> /{' '}
            {String(tests.length || 10).padStart(2, '0')} terbuka
          </span>
          <Link
            href="/student/redeem"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white hover:bg-[#E8EDFC] border border-[#DDE2EC] text-xs font-semibold text-[#2949B8] transition-colors"
          >
            <AccessTokenIcon size={14} />
            <span>Klaim token</span>
          </Link>
        </div>
      </header>

      {/* Animated Sliding Filter Tabs & Integrated Search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5 border-b border-[#DDE2EC]">
        <div
          ref={tabListRef}
          className="relative flex items-center gap-5 overflow-x-auto scrollbar-none -mb-px"
          role="tablist"
          aria-label="Filter kategori paket ujian"
        >
          {filterOptions.map((opt) => {
            const isActive = activeFilter === opt.id;
            return (
              <button
                key={opt.id}
                ref={(el) => {
                  tabButtonRefs.current[opt.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(opt.id)}
                className={`relative pb-3 text-xs sm:text-[13px] whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-[#2949B8] font-semibold'
                    : 'text-[#667085] font-medium hover:text-[#101D42]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}

          {/* Sliding Active Indicator */}
          {indicator.width > 0 && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 h-[2px] bg-[#2949B8] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                width: `${indicator.width}px`,
              }}
            />
          )}
        </div>

        <div className="relative w-full lg:w-68 shrink-0 pb-3 lg:pb-2.5">
          <Search className="w-4 h-4 text-[#8490A4] absolute left-3 top-[11px] pointer-events-none" />
          <input
            type="text"
            placeholder="Cari paket ujian..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-md bg-white border border-[#DDE2EC] text-xs sm:text-[13px] text-[#171C29] placeholder-[#8490A4] focus:outline-none focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
          />
        </div>
      </div>

      {/* Catalog Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-[#DDE2EC] rounded-lg overflow-hidden animate-pulse"
            >
              <div className="aspect-[16/10] bg-slate-200/70" />
              <div className="p-5 space-y-2.5">
                <div className="h-3 w-24 bg-slate-200 rounded" />
                <div className="h-4 w-3/4 bg-slate-200 rounded" />
                <div className="h-3 w-full bg-slate-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredTests.length === 0 ? (
        <EmptyState
          illustration={<AssessmentClipboard className="w-24 h-20" />}
          title="Paket ujian tidak ditemukan"
          description={
            searchQuery
              ? `Tidak ada paket yang cocok dengan kata kunci "${searchQuery}".`
              : 'Tidak ada paket ujian pada kategori yang dipilih saat ini.'
          }
          actionLabel="Reset filter"
          onAction={() => {
            setSearchQuery('');
            setActiveFilter('all');
          }}
        />
      ) : (
        <div ref={gridRef} className="space-y-5">
          {featuredTest && (
            <div className="catalog-v6-item">
              <FeaturedAssessment
                test={featuredTest}
                isUnlocked={featuredTest.is_free || entitlements.has(featuredTest.test_number)}
                eyebrow="Asesmen Utama"
              />
            </div>
          )}

          {gridTests.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {gridTests.map((t) => (
                <div key={t.id} className="catalog-v6-item flex">
                  <AssessmentCard
                    test={t}
                    isUnlocked={t.is_free || entitlements.has(t.test_number)}
                    className="w-full"
                  />
                </div>
              ))}
            </div>
          )}

          {(searchQuery || activeFilter !== 'all') && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-white border border-[#DDE2EC] hover:border-[#2949B8] text-xs font-medium text-[#667085] hover:text-[#2949B8] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Tampilkan semua paket</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function StudentTestsCatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto p-12 text-center text-xs text-[#667085]">
          Memuat paket ujian...
        </div>
      }
    >
      <TestsCatalogContent />
    </Suspense>
  );
}
