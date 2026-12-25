'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { BadgeCheck, Headphones, Timer, type LucideIcon } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { hasViewCache, useViewCache } from '@/lib/viewCache';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { getUserUnlockedTests } from '@/lib/entitlements';
import { startExam } from '@/lib/exam/client';
import { sectionLabel } from '@/lib/certificate';
import { EXAM_FORMAT, getPackage } from '@/lib/packages';
import { BackLink, EmptyState } from '@/components/student';
import Arrow from '@/components/ui/Arrow';
import Skeleton from '@/components/ui/Skeleton';
import DepartmentArt from '@/components/illustrations/DepartmentArt';

export default function TestOverviewPage() {
  const params = useParams();
  const router = useRouter();
  const { user, profile, isSuperAdmin, isInstructor } = useAuth();
  const testNumber = parseInt(params.testNumber as string, 10);

  const [test, setTest] = useViewCache<MarlintTest | null>(`paket-${testNumber}`, null);
  const [hasEntitlement, setHasEntitlement] = useViewCache<boolean>(`akses-${testNumber}`, false);
  const [loading, setLoading] = useState(() => !hasViewCache(`paket-${testNumber}`));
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

    setStarting(true);
    setErrorMsg(null);
    const started = await startExam(test.test_number);
    if (started.attemptId) {
      router.push(`/student/test/take/${started.attemptId}`);
      return;
    }
    setStarting(false);
    if (started.locked) {
      router.push(`/student/checkout/${test.test_number}`);
      return;
    }
    setErrorMsg(started.error || 'Ujian tidak dapat dimulai.');
  };

  if (!loading && !test) {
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

  // Foto, judul, dan isi paket sudah diketahui, jadi tampil tanpa menunggu data akses.
  const pkg = getPackage(testNumber);
  const open = Boolean(test && (test.is_free || hasEntitlement));
  // Komposisi dari basis data hanya dipakai kalau jumlahnya memang 60 soal, sama dengan ruang ujian.
  const stored = Object.entries(test?.question_composition ?? {}) as Array<[string, number]>;
  const storedTotal = stored.reduce((sum, [, count]) => sum + Number(count || 0), 0);
  const sections: Array<[string, number]> =
    storedTotal === EXAM_FORMAT.questions
      ? stored.map(([key, count]) => [sectionLabel(key), Number(count)])
      : EXAM_FORMAT.sections.map((section) => [section.label, section.count]);
  const largest = Math.max(...sections.map(([, count]) => count));

  return (
    <div className="mx-auto min-w-0 max-w-[84rem]">
      <BackLink href="/student/tests">Semua paket</BackLink>

      <div className="relative">
        <DepartmentArt
          number={testNumber}
          label={pkg.exam}
          priority
          className="h-[19rem] rounded-window sm:h-[24rem] lg:h-[30rem]"
          sizes="(min-width: 1024px) 80vw, 100vw"
        >
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-hull-deep/90 via-hull-deep/20 to-transparent" />
        </DepartmentArt>
        <div className="settle-in absolute inset-x-6 bottom-6 text-white sm:inset-x-9 sm:bottom-9" style={{ '--delay': '140ms' } as React.CSSProperties}>
          <p className="text-sky-100">
            Test {testNumber}, level {pkg.level}
          </p>
          <h1 className="wide mt-2 max-w-[46rem] text-display">{pkg.title}</h1>
        </div>
      </div>

      <div className="mt-10 grid items-start gap-x-16 gap-y-12 lg:grid-cols-[1fr_24rem]">
        <div>
          <p className="max-w-[40rem] text-lead text-hull">{pkg.summary}</p>
          <p className="mt-3 text-ink-2">Cocok untuk: {pkg.roles}</p>

          <h2 className="wide mt-12 text-2xl text-hull">Isi 60 soalnya</h2>
          <dl className="mt-5 border-t border-line">
            {sections.map(([label, count], i) => (
              <div key={label} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-4 border-b border-line py-3.5">
                <dt className="font-medium text-hull">{label}</dt>
                <span aria-hidden="true" className="flex h-7 gap-[4px]">
                  {Array.from({ length: largest }, (_, t) => (
                    <span
                      key={t}
                      className={`h-full w-full max-w-[8px] rounded-full ${t < count ? 'settle-in bg-signal' : ''}`}
                      style={{ '--delay': `${200 + i * 60 + t * 18}ms` } as React.CSSProperties}
                    />
                  ))}
                </span>
                <dd className="font-data text-right text-lg font-semibold text-hull">{count}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="rounded-window border border-line bg-white p-6 sm:p-7 lg:sticky lg:top-24">
          <h2 className="text-xl font-semibold text-hull">Sebelum mulai</h2>
          <ul className="mt-5 space-y-4 text-[0.98rem] leading-snug text-ink-2">
            <Note icon={Timer}>Waktu dicatat dengan stopwatch. Tidak ada batas menit.</Note>
            <Note icon={Headphones}>Audio listening bisa diputar tiga kali per soal. Siapkan earphone.</Note>
            <Note icon={BadgeCheck}>
              Skor {test?.passing_grade || EXAM_FORMAT.passing} ke atas lulus dan langsung mendapat sertifikat.
            </Note>
          </ul>

          {errorMsg && (
            <p role="alert" className="mt-6 rounded-2xl bg-fail-wash px-4 py-3 text-sm font-medium text-fail">
              {errorMsg}
            </p>
          )}

          <div className="mt-8">
            {!test ? (
              <Skeleton className="h-[3.25rem] !rounded-full" label="Memeriksa akses" />
            ) : open ? (
              <button type="button" onClick={handleStartAttempt} disabled={starting} className="btn w-full">
                {starting ? 'Menyiapkan soal…' : 'Mulai ujian'}
                {!starting && <Arrow />}
              </button>
            ) : (
              <>
                <p className="font-data wide text-[2.25rem] leading-none text-hull">{formatPriceIDR(test.price)}</p>
                <Link href={`/student/checkout/${test.test_number}`} className="btn mt-5 w-full">
                  Bayar lewat QRIS
                  <Arrow />
                </Link>
                <Link href="/student/redeem" className="btn btn-ghost mt-2.5 w-full">
                  Saya punya kode token
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Note({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <li className="flex gap-3.5">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-signal" strokeWidth={1.75} />
      <span>{children}</span>
    </li>
  );
}
