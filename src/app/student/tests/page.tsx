'use client';

import React, { useEffect, useRef, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import gsap from 'gsap';
import { Search, RotateCcw } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { getUserUnlockedTests } from '@/lib/entitlements';
import {
  PageHeader,
  AssessmentCard,
  FeaturedAssessment,
  EmptyState,
} from '@/components/student';
import { AccessTokenIcon, AssessmentIcon } from '@/components/icons/maritime';

function TestsCatalogContent() {
  const searchParams = useSearchParams();
  const { user, profile, isSuperAdmin, isInstructor } = useAuth();
  const [tests, setTests] = useState<MarlintTest[]>([]);
  const [entitlements, setEntitlements] = useState<Set<number>>(new Set([1]));
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get('search') || searchParams.get('q') || ''
  );
  const [activeFilter, setActiveFilter] = useState<
    'all' | 'free' | 'unlocked' | 'fb' | 'housekeeping' | 'culinary'
  >('all');

  const gridRef = useRef<HTMLDivElement>(null);
  const hasAnimatedCatalog = useRef(false);

  useEffect(() => {
    const q = searchParams.get('search') || searchParams.get('q');
    if (q !== null && q !== undefined) {
      setSearchQuery(q);
    }
  }, [searchParams]);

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

  // Subtle one-time GSAP reveal after initial catalog fetch (never re-runs on realtime or filter updates)
  useEffect(() => {
    if (loading || tests.length === 0 || hasAnimatedCatalog.current || !gridRef.current) return;
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      hasAnimatedCatalog.current = true;
      return;
    }

    hasAnimatedCatalog.current = true;
    const ctx = gsap.context(() => {
      gsap.from('.catalog-reveal-item', {
        y: 14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.04,
        ease: 'power2.out',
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
  const featuredTest = filteredTests[0] || null;
  const remainingTests = filteredTests.length > 1 ? filteredTests.slice(1) : [];

  return (
    <div className="space-y-7 min-w-0 max-w-7xl mx-auto font-sans pb-16">
      <PageHeader
        eyebrow="LTE Cruise · Asesmen Bahasa Inggris Maritim"
        title="Paket Ujian"
        description="Pilih 10 paket evaluasi Marlins Test terstruktur untuk departemen F&B Service, Housekeeping, Culinary, dan operasional kapal pesiar."
        actions={
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs font-semibold text-[#081B32] tabular-nums">
              {unlockedCount} / {tests.length || 10} Terbuka
            </span>
            <Link
              href="/student/redeem"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-[#E2E8F0] text-xs font-semibold text-[#0284C7] transition-colors"
            >
              <AccessTokenIcon size={14} />
              <span>Klaim Token</span>
            </Link>
          </div>
        }
      />

      {/* Refined Filter Toolbar & Search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
        <div
          className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0 scrollbar-none"
          role="tablist"
          aria-label="Filter kategori paket ujian"
        >
          {filterOptions.map((opt) => {
            const isActive = activeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(opt.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#081B32] text-white'
                    : 'bg-white text-[#475569] border border-[#E2E8F0] hover:border-[#0284C7]/50 hover:text-[#081B32]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nomor atau judul paket..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs sm:text-[13px] text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 transition-all"
          />
        </div>
      </div>

      {/* Catalog Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[16/10] bg-slate-200/70" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 bg-slate-200 rounded" />
                <div className="h-4 w-3/4 bg-slate-200 rounded" />
                <div className="h-3 w-full bg-slate-100 rounded" />
                <div className="h-9 w-full bg-slate-100 rounded-lg mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredTests.length === 0 ? (
        <EmptyState
          illustration={
            <div className="w-12 h-12 rounded-lg bg-[#EBF5FF] text-[#0284C7] flex items-center justify-center">
              <AssessmentIcon size={24} />
            </div>
          }
          title="Paket ujian tidak ditemukan"
          description={
            searchQuery
              ? `Tidak ada paket yang cocok dengan kata kunci "${searchQuery}".`
              : 'Tidak ada paket ujian pada kategori yang dipilih saat ini.'
          }
          actionLabel="Reset Filter"
          onAction={() => {
            setSearchQuery('');
            setActiveFilter('all');
          }}
        />
      ) : (
        <div ref={gridRef} className="space-y-6">
          {/* Featured Lead Package (Respects active filter & search without duplicating in grid below) */}
          {featuredTest && (
            <div className="catalog-reveal-item">
              <FeaturedAssessment
                test={featuredTest}
                isUnlocked={featuredTest.is_free || entitlements.has(featuredTest.test_number)}
                eyebrow={
                  activeFilter === 'all' && !searchQuery
                    ? 'Paket Diagnostik Utama'
                    : 'Paket Teratas Sesuai Filter'
                }
              />
            </div>
          )}

          {/* Balanced 3-col Desktop / 2-col Tablet / 1-col Mobile Editorial Grid */}
          {remainingTests.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {remainingTests.map((t) => (
                <div key={t.id} className="catalog-reveal-item flex">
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
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0284C7] text-xs font-medium text-[#475569] hover:text-[#0284C7] transition-colors cursor-pointer"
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
        <div className="max-w-7xl mx-auto p-12 text-center text-xs text-slate-500">
          Memuat katalog paket ujian...
        </div>
      }
    >
      <TestsCatalogContent />
    </Suspense>
  );
}
