'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  Search,
  Lock,
  Unlock,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { getUserUnlockedTests } from '@/lib/entitlements';
import { SpotlightCard } from '@/components/ui/MotionPrimitives';

function TestsCatalogContent() {
  const searchParams = useSearchParams();
  const { user, profile, isSuperAdmin, isInstructor } = useAuth();
  const [tests, setTests] = useState<MarlintTest[]>([]);
  const [entitlements, setEntitlements] = useState<Set<number>>(new Set([1]));
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || searchParams.get('q') || '');
  const [activeFilter, setActiveFilter] = useState<'all' | 'free' | 'unlocked' | 'fb' | 'housekeeping' | 'culinary'>('all');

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

  const loadTestsAndEntitlements = async () => {
    try {
      setLoading(true);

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
          { event: '*', schema: 'public', table: 'test_entitlements', filter: `user_id=eq.${activeId}` },
          () => {
            loadTestsAndEntitlements();
          }
        )
        .subscribe();

      let broadcast: BroadcastChannel | null = null;
      try {
        broadcast = new BroadcastChannel('marlins_entitlements_sync');
        broadcast.onmessage = (e) => {
          if (e.data?.type === 'ENTITLEMENT_GRANTED') {
            loadTestsAndEntitlements();
          }
        };
      } catch {}

      return () => {
        supabase.removeChannel(channel);
        if (broadcast) broadcast.close();
      };
    }
  }, [user, profile, isSuperAdmin, isInstructor]);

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

  return (
    <div className="space-y-6 min-w-0 max-w-7xl mx-auto font-sans pb-16">
      {/* Header */}
      <div className="space-y-2 pb-5 border-b border-zinc-200/90">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
          <ShieldCheck className="w-3.5 h-3.5 text-zinc-900" />
          <span>LTE CRUISE · KATALOG ASESMEN RESMI</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-[-0.03em]">
          Katalog Paket Ujian Marlins (Test 1–10)
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed">
          Daftar 10 paket simulasi asesmen Bahasa Inggris standar perhotelan internasional &amp; kru kapal pesiar LTE Cruise.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
        <div className="relative w-full lg:w-80 shrink-0">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nomor atau judul paket ujian..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-zinc-200 text-xs sm:text-[13px] text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {filterOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setActiveFilter(opt.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                activeFilter === opt.id
                  ? 'bg-zinc-950 text-white'
                  : 'bg-white text-zinc-600 hover:text-zinc-950 border border-zinc-200 hover:border-zinc-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tests Grid */}
      {loading ? (
        <div className="p-12 text-center bg-white border border-zinc-200 rounded-xl text-zinc-500 text-xs space-y-2.5">
          <div className="w-5 h-5 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-mono uppercase tracking-wider text-[11px]">
            Memuat katalog ujian resmi...
          </p>
        </div>
      ) : filteredTests.length === 0 ? (
        <div className="p-12 text-center bg-white border border-zinc-200 rounded-xl text-zinc-500 text-xs space-y-3">
          <p className="font-medium text-zinc-700">
            Tidak ada paket ujian yang sesuai dengan kriteria pencarian.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveFilter('all');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white font-medium text-xs transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Pencarian</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredTests.map((test) => {
            const hasAccess = test.is_free || entitlements.has(test.test_number);
            const isTest1 = test.test_number === 1;
            const formattedTestName = test.test_name
              ? test.test_name.replace(/Marlint/gi, 'Marlins')
              : `Marlins Test ${test.test_number}`;

            return (
              <SpotlightCard
                key={test.id}
                tone="light"
                className={`bg-white rounded-xl p-6 border transition-all duration-300 flex flex-col justify-between h-full group ${
                  isTest1
                    ? 'border-zinc-900'
                    : 'border-zinc-200/90 hover:border-zinc-400'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-zinc-100">
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-xs font-semibold text-zinc-950">
                        {String(test.test_number).padStart(2, '0')}
                      </span>
                      <span className="text-zinc-300">/</span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                        IMO STCW
                      </span>
                    </div>

                    {hasAccess ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[10px] font-semibold border border-emerald-200 shrink-0">
                        <Unlock className="w-3 h-3" />
                        <span>{test.is_free ? 'GRATIS' : 'TERBUKA'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-100 text-zinc-800 font-mono text-[10px] font-semibold border border-zinc-200 shrink-0">
                        <Lock className="w-3 h-3 text-zinc-500" />
                        <span>{formatPriceIDR(test.price)}</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-heading text-[16px] font-semibold text-zinc-950 leading-snug line-clamp-2 min-h-[42px]">
                      {formattedTestName}
                    </h3>
                    <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed min-h-[2.25rem]">
                      {test.description ||
                        'Evaluasi standar kompetensi Bahasa Inggris Maritim IMO STCW untuk perwira dan rating kapal.'}
                    </p>
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-zinc-100 space-y-3.5">
                  <div className="grid grid-cols-3 border border-zinc-200/80 rounded-lg divide-x divide-zinc-200/80 bg-[#FAFAF8] text-center">
                    <div className="py-2 px-1">
                      <span className="font-mono text-[9px] text-zinc-400 uppercase block">
                        Waktu
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-zinc-900">
                        60m CBT
                      </span>
                    </div>
                    <div className="py-2 px-1">
                      <span className="font-mono text-[9px] text-zinc-400 uppercase block">
                        Soal
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-zinc-900">
                        {test.total_questions >= 60 ? test.total_questions : 60}
                      </span>
                    </div>
                    <div className="py-2 px-1">
                      <span className="font-mono text-[9px] text-zinc-400 uppercase block">
                        Passing
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-emerald-700">
                        {test.passing_grade}%
                      </span>
                    </div>
                  </div>

                  <Link
                    href={
                      hasAccess
                        ? `/student/test/${test.test_number}`
                        : `/student/checkout/${test.test_number}`
                    }
                    data-cursor-label={hasAccess ? 'START' : 'UNLOCK'}
                    className={`w-full flex items-center justify-between py-2.5 px-4 rounded-lg text-xs font-medium transition-colors ${
                      hasAccess
                        ? 'bg-zinc-950 hover:bg-zinc-800 text-white'
                        : 'bg-white hover:bg-zinc-950 text-zinc-900 hover:text-white border border-zinc-300 hover:border-zinc-950'
                    }`}
                  >
                    <span>
                      {hasAccess
                        ? 'Mulai Ujian Sekarang'
                        : `Beli Akses (${formatPriceIDR(test.price)})`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function StudentTestsCatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center bg-white border border-zinc-200 rounded-xl text-zinc-500 text-xs space-y-2.5">
          <div className="w-5 h-5 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-mono uppercase tracking-wider text-[11px]">Memuat katalog ujian...</p>
        </div>
      }
    >
      <TestsCatalogContent />
    </Suspense>
  );
}
