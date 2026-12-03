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
  Clock,
  BookOpen,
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
      <div className="space-y-1.5 pb-5 border-b border-slate-200">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B56B3]">
          <ShieldCheck className="w-4 h-4" />
          <span>LTE Cruise · Katalog Asesmen Resmi</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#0A1A36] tracking-[-0.025em]">
          Katalog Paket Ujian Marlins (Test 1–10)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
          Daftar 10 paket simulasi asesmen Bahasa Inggris standar perhotelan internasional &amp; kru kapal pesiar LTE Cruise.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
        <div className="relative w-full lg:w-80 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nomor atau judul paket ujian..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-[13px] text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#0B56B3] focus:ring-2 focus:ring-[#0B56B3]/15 transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {filterOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setActiveFilter(opt.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
                activeFilter === opt.id
                  ? 'bg-[#0B56B3] text-white'
                  : 'bg-white text-slate-600 hover:text-[#0B56B3] border border-slate-200 hover:border-[#BFDBFE]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tests Grid */}
      {loading ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-xl text-slate-500 text-xs space-y-2.5">
          <div className="w-5 h-5 border-2 border-[#0B56B3] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-medium">Memuat katalog ujian resmi...</p>
        </div>
      ) : filteredTests.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-xl text-slate-500 text-xs space-y-3">
          <p className="font-medium text-slate-700">
            Tidak ada paket ujian yang sesuai dengan kriteria pencarian.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveFilter('all');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B56B3] hover:bg-[#08428C] text-white font-semibold text-xs transition-colors"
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
                    ? 'border-[#0B56B3]/50 shadow-[0_6px_24px_-16px_rgba(11,86,179,0.2)]'
                    : 'border-slate-200 hover:border-[#0B56B3]/40'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
                    <span className="text-xs font-semibold text-[#0B56B3] bg-[#EFF6FF] px-2.5 py-1 rounded-md">
                      Paket #{test.test_number}
                    </span>

                    {hasAccess ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 shrink-0">
                        <Unlock className="w-3 h-3" />
                        <span>{test.is_free ? 'Gratis' : 'Terbuka'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-50 text-[#0A1A36] text-xs font-semibold border border-slate-200 shrink-0 tabular-nums">
                        <Lock className="w-3 h-3 text-slate-400" />
                        <span>{formatPriceIDR(test.price)}</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-heading text-base font-semibold text-[#0A1A36] leading-snug line-clamp-2 min-h-[44px] group-hover:text-[#0B56B3] transition-colors">
                      {formattedTestName}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed min-h-[36px]">
                      {test.description ||
                        'Evaluasi standar kompetensi Bahasa Inggris Maritim IMO STCW untuk perwira dan rating kapal.'}
                    </p>
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-100 space-y-3.5">
                  <div className="grid grid-cols-3 border border-slate-200/80 rounded-lg divide-x divide-slate-200/80 bg-[#F8FAFC] text-center">
                    <div className="py-2 px-1">
                      <span className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                        <Clock className="w-3 h-3" /> Durasi
                      </span>
                      <span className="text-xs font-semibold text-[#0A1A36] tabular-nums">60 Mnt</span>
                    </div>
                    <div className="py-2 px-1">
                      <span className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                        <BookOpen className="w-3 h-3" /> Soal
                      </span>
                      <span className="text-xs font-semibold text-[#0A1A36] tabular-nums">
                        {test.total_questions >= 60 ? test.total_questions : 60}
                      </span>
                    </div>
                    <div className="py-2 px-1">
                      <span className="text-[11px] text-slate-500 block">Passing</span>
                      <span className="text-xs font-semibold text-emerald-700 tabular-nums">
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
                    className={`w-full flex items-center justify-between py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                      hasAccess
                        ? 'bg-[#0B56B3] hover:bg-[#08428C] text-white'
                        : 'bg-white hover:bg-[#0A1A36] text-[#0A1A36] hover:text-white border border-slate-300 hover:border-[#0A1A36]'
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
        <div className="p-12 text-center bg-white border border-slate-200 rounded-xl text-slate-500 text-xs space-y-2.5">
          <div className="w-5 h-5 border-2 border-[#0B56B3] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-medium">Memuat katalog ujian...</p>
        </div>
      }
    >
      <TestsCatalogContent />
    </Suspense>
  );
}
