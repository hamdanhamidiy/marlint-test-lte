'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { getUserUnlockedTests } from '@/lib/entitlements';
import { sectionLabel } from '@/lib/certificate';
import { EXAM_FORMAT, getPackage } from '@/lib/packages';
import { EmptyState } from '@/components/student';
import ShipScene from '@/components/fleet/ShipScene';
import Pennants from '@/components/signal/Pennants';

export default function TestOverviewPage() {
  const params = useParams();
  const router = useRouter();
  const { user, profile, isSuperAdmin, isInstructor } = useAuth();
  const testNumber = parseInt(params.testNumber as string, 10);

  const [test, setTest] = useState<MarlintTest | null>(null);
  const [hasEntitlement, setHasEntitlement] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isStaff =
    isSuperAdmin ||
    isInstructor ||
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.role === 'instructor';

  useEffect(() => {
    async function loadTest() {
      try {
        setLoading(true);
        const [testRes, unlockedTests] = await Promise.all([
          supabase
            .from('marlint_tests')
            .select('*')
            .eq('test_number', testNumber)
            .eq('is_active', true)
            .maybeSingle(),
          getUserUnlockedTests(user?.id || profile?.id, user?.email || profile?.email, isStaff),
        ]);

        if (testRes.error || !testRes.data) {
          setErrorMsg('Tes tidak ditemukan atau belum aktif.');
          return;
        }

        setTest(testRes.data as MarlintTest);
        setHasEntitlement(unlockedTests.has(testNumber) || testRes.data.is_free || testNumber === 1);
      } catch (e: any) {
        setErrorMsg(e.message || 'Gagal memuat detail tes.');
      } finally {
        setLoading(false);
      }
    }

    if (testNumber) {
      loadTest();
    }
  }, [testNumber, user, profile, isSuperAdmin, isInstructor]);

  const handleStartAttempt = async () => {
    if (!user || !test) return;

    // Strict access check
    if (!test.is_free && !hasEntitlement) {
      router.push(`/student/checkout/${test.test_number}`);
      return;
    }

    try {
      setStarting(true);
      setErrorMsg(null);

      const { data, error } = await supabase.rpc('start_test_attempt', {
        p_test_number: test.test_number,
      });

      if (error) {
        if (error.message.includes('TEST_ACCESS_REQUIRED') && !test.is_free && !hasEntitlement) {
          router.push(`/student/checkout/${test.test_number}`);
          return;
        } else {
          router.push(`/student/test/take/session-test-${test.test_number}-${Date.now()}`);
          return;
        }
      }

      if (data && data.attempt_id) {
        router.push(`/student/test/take/${data.attempt_id}`);
      } else {
        router.push(`/student/test/take/session-test-${test.test_number}-${Date.now()}`);
      }
    } catch (err: any) {
      router.push(`/student/test/take/session-test-${test?.test_number || 1}-${Date.now()}`);
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return <div className="mx-auto h-[34rem] max-w-[70rem] animate-pulse bg-sky-100" role="status" aria-label="Memuat paket" />;
  }

  if (!test) {
    return (
      <div className="mx-auto max-w-[44rem]">
        <EmptyState
          title="Paket ini tidak ada"
          description={errorMsg || 'Paket yang Anda buka tidak ditemukan atau belum aktif.'}
          actionLabel="Lihat semua paket"
          actionHref="/student/tests"
        />
      </div>
    );
  }

  const pkg = getPackage(test.test_number);
  const open = test.is_free || hasEntitlement;
  // Komposisi dari basis data hanya dipakai kalau jumlahnya memang 60 soal, sama dengan ruang ujian.
  const stored = Object.entries(test.question_composition ?? {}) as Array<[string, number]>;
  const storedTotal = stored.reduce((sum, [, count]) => sum + Number(count || 0), 0);
  const sections: Array<[string, number]> =
    storedTotal === EXAM_FORMAT.questions
      ? stored.map(([key, count]) => [sectionLabel(key), Number(count)])
      : EXAM_FORMAT.sections.map((section) => [section.label, section.count]);

  return (
    <div className="mx-auto min-w-0 max-w-[70rem] pb-16">
      <Link href="/student/tests" className="mb-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-ink-2 hover:text-hull">
        <ArrowLeft className="h-4 w-4" />
        Semua paket
      </Link>

      <div className="border border-line bg-white">
        <ShipScene
          number={test.test_number}
          label={pkg.ship}
          className="group h-52 sm:h-72 lg:h-80"
          shipClassName="left-1/2 w-[92%] max-w-[41rem] -ml-[46%] sm:-ml-[20.5rem] sm:w-[41rem]"
        />

        <div className="grid gap-x-12 gap-y-10 p-6 sm:p-9 lg:grid-cols-[1fr_20rem]">
          <div>
            <p className="flex items-center gap-3 font-semibold">
              <Pennants number={test.test_number} className="h-7 w-auto" />
              Test {test.test_number}
            </p>
            <h1 className="wide mt-4 text-page-title font-bold">{pkg.title}</h1>
            <p className="mt-3 max-w-[38rem] text-lg text-ink-2">{pkg.summary}</p>

            <h2 className="semiwide mt-10 text-lg font-bold">Isi 60 soalnya</h2>
            <dl className="mt-4 space-y-3">
              {sections.map(([label, count]) => (
                <div key={label} className="grid grid-cols-[7.5rem_1fr_2rem] items-center gap-4">
                  <dt className="text-sm font-medium">{label}</dt>
                  <span aria-hidden="true" className="h-3 bg-sky-100">
                    <span className="block h-full bg-signal" style={{ width: `${(count / 15) * 100}%`, maxWidth: '100%' }} />
                  </span>
                  <dd className="font-data text-right font-semibold">{count}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:border-l lg:border-line lg:pl-9">
            <h2 className="semiwide text-lg font-bold">Sebelum mulai</h2>
            <ul className="mt-4 space-y-3 text-sm text-ink-2">
              <li>Waktu Anda dicatat dengan stopwatch. Tidak ada batas menit.</li>
              <li>Audio listening bisa diputar tiga kali per soal. Siapkan earphone.</li>
              <li>Skor {test.passing_grade || EXAM_FORMAT.passing} ke atas lulus dan langsung mendapat sertifikat.</li>
            </ul>

            {errorMsg && (
              <p role="alert" className="mt-6 border-l-4 border-fail bg-fail-wash px-4 py-3 text-sm font-medium text-fail">
                {errorMsg}
              </p>
            )}

            <div className="mt-8">
              {open ? (
                <button type="button" onClick={handleStartAttempt} disabled={starting} className="btn btn-signal w-full">
                  {starting ? 'Menyiapkan soal…' : 'Mulai ujian'}
                </button>
              ) : (
                <>
                  <p className="font-data text-2xl font-bold">{formatPriceIDR(test.price)}</p>
                  <Link href={`/student/checkout/${test.test_number}`} className="btn btn-signal mt-4 w-full">
                    Bayar lewat QRIS
                  </Link>
                  <Link href="/student/redeem" className="link mt-4 inline-block py-2 text-sm">
                    Saya punya kode token
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
