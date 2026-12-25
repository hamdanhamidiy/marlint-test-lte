'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { getUserUnlockedTests } from '@/lib/entitlements';
import { AssessmentCard, EmptyState, PageHeader } from '@/components/student';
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
  const [tests, setTests] = useState<MarlintTest[]>([]);
  const [entitlements, setEntitlements] = useState<Set<number>>(new Set([1]));
  const [loading, setLoading] = useState(true);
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
    <div className="mx-auto min-w-0 max-w-[80rem] pb-16">
      <PageHeader
        title="Paket ujian"
        description={
          loading
            ? 'Setiap paket berisi 60 soal. Lulus mulai skor 70.'
            : `${tests.filter(isOpen).length} dari ${tests.length} paket terbuka. Setiap paket berisi 60 soal, lulus mulai skor 70.`
        }
        actions={
          <Link href="/student/redeem" className="btn btn-sm btn-hull">
            Pakai kode token
          </Link>
        }
      />

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Saring paket">
          {FILTERS.map((filter) => {
            const on = activeFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                aria-pressed={on}
                onClick={() => setActiveFilter(filter.key)}
                className={`h-11 shrink-0 px-4 text-sm font-semibold transition-colors ${
                  on ? 'bg-hull text-white' : 'bg-white text-ink-2 hover:text-hull'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
        <div className="relative lg:w-72">
          <label htmlFor="cari-paket" className="sr-only">
            Cari paket
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <input
            id="cari-paket"
            type="search"
            placeholder="Cari topik, misalnya housekeeping"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-11 w-full rounded-2xl border border-line bg-white pl-10 pr-3 text-sm focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/25"
          />
        </div>
      </div>

      <div className="mt-6" aria-live="polite">
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 animate-pulse bg-sky-100" />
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
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredTests.map((t) => (
              <AssessmentCard key={t.id} test={t} isUnlocked={isOpen(t)} />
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
        <div className="h-96 animate-pulse bg-sky-100" />
      }
    >
      <TestsCatalogContent />
    </Suspense>
  );
}
