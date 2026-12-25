'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { hasViewCache, useViewCache } from '@/lib/viewCache';
import { MarlintTest } from '@/lib/supabase/types';
import { getUserUnlockedTests } from '@/lib/entitlements';
import { AssessmentCard, EmptyState, PageHeader } from '@/components/student';
import FilterPills from '@/components/ui/FilterPills';
import SearchField from '@/components/ui/SearchField';
import Skeleton from '@/components/ui/Skeleton';
import { getPackage, PACKAGE_GROUPS } from '@/lib/packages';

type FilterId = 'semua' | 'terbuka' | (typeof PACKAGE_GROUPS)[number]['key'];

const FILTERS: ReadonlyArray<{ key: FilterId; label: string }> = [
  PACKAGE_GROUPS[0],
  { key: 'terbuka', label: 'Sudah terbuka' },
  ...PACKAGE_GROUPS.slice(1),
];

function TestsCatalogContent() {
  const searchParams = useSearchParams();
  const { user, profile, isSuperAdmin, isInstructor } = useAuth();
  const [tests, setTests] = useViewCache<MarlintTest[]>('paket', []);
  const [entitlements, setEntitlements] = useViewCache<Set<number>>('akses', new Set([1]));
  const [loading, setLoading] = useState(() => !hasViewCache('paket'));
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get('search') || searchParams.get('q') || ''
  );
  const [activeFilter, setActiveFilter] = useState<FilterId>('semua');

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

  const query = searchQuery.trim().toLowerCase();
  const isOpen = (t: MarlintTest) => t.is_free || entitlements.has(t.test_number);

  const filteredTests = tests.filter((t) => {
    const pkg = getPackage(t.test_number);
    const matchesFilter =
      activeFilter === 'semua' || (activeFilter === 'terbuka' ? isOpen(t) : pkg.group === activeFilter);
    const haystack = [t.test_name?.replace(/Marlint/gi, 'Marlins'), `test ${t.test_number}`, pkg.title, pkg.exam, pkg.summary]
      .join(' ')
      .toLowerCase();
    return matchesFilter && haystack.includes(query);
  });

  const reset = () => {
    setSearchQuery('');
    setActiveFilter('semua');
  };

  return (
    <div className="mx-auto min-w-0 max-w-[84rem]">
      <PageHeader
        title="Paket ujian"
        description={
          loading
            ? 'Setiap paket berisi 60 soal. Lulus mulai skor 70.'
            : `${tests.filter(isOpen).length} dari ${tests.length} paket terbuka. Setiap paket berisi 60 soal, lulus mulai skor 70.`
        }
        actions={
          <SearchField
            id="cari-paket"
            label="Cari paket"
            placeholder="Cari topik, misalnya bar"
            value={searchQuery}
            onChange={setSearchQuery}
            className="w-full sm:w-80"
          />
        }
      />

      <FilterPills label="Saring paket" items={FILTERS} value={activeFilter} onChange={setActiveFilter} className="mt-7" />

      <div className="mt-6" aria-live="polite">
        {loading ? (
          <div className="grid gap-x-5 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="aspect-[4/3.8]" />
            ))}
          </div>
        ) : filteredTests.length === 0 ? (
          <EmptyState
            title="Tidak ada paket yang cocok"
            description={
              query
                ? `Kata “${searchQuery}” tidak ada di topik paket mana pun. Coba “housekeeping”, “bar”, atau “kabin”.`
                : 'Belum ada paket di kelompok ini.'
            }
            actionLabel="Tampilkan semua paket"
            onAction={reset}
          />
        ) : (
          <div key={activeFilter} className="grid gap-x-5 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
            {filteredTests.map((t, i) => (
              <AssessmentCard
                key={t.id}
                test={t}
                isUnlocked={isOpen(t)}
                feature={filteredTests.length % 3 === 1 && filteredTests.length > 1 && i === filteredTests.length - 1}
                className="settle-in"
                style={{ '--delay': `${Math.min(i, 8) * 45}ms` } as React.CSSProperties}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function StudentTestsCatalogPage() {
  return (
    <Suspense
      fallback={
        <Skeleton className="h-96" />
      }
    >
      <TestsCatalogContent />
    </Suspense>
  );
}
