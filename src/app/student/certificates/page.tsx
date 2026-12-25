'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { hasViewCache, useViewCache } from '@/lib/viewCache';
import { Certificate } from '@/lib/supabase/types';
import { getPackage } from '@/lib/packages';
import { formatDateIndo } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/student';
import CertificateSheet from '@/components/certificate/CertificateSheet';
import Skeleton from '@/components/ui/Skeleton';
import Tilt from '@/components/motion/Tilt';
import { toCertificateSheet } from '@/lib/certificate';

export default function StudentCertificatesPage() {
  const { user, profile } = useAuth();
  const [certificates, setCertificates] = useViewCache<Certificate[]>('sertifikat', []);
  const [loading, setLoading] = useState(() => !hasViewCache('sertifikat'));

  useEffect(() => {
    async function loadCertificates() {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from('certificates')
          .select('*')
          .eq('user_id', user.id)
          .order('issued_at', { ascending: false });

        let certsList: Certificate[] = [];
        if (data && data.length > 0) {
          certsList = [...(data as Certificate[])];
        }

        certsList.sort(
          (a, b) =>
            new Date(b.issued_at || b.completion_date || '').getTime() -
            new Date(a.issued_at || a.completion_date || '').getTime()
        );

        setCertificates(certsList);
      } catch (err) {
        console.error('Error loading certificates:', err);
      } finally {
        setLoading(false);
      }
    }

    loadCertificates();
  }, [user]);

  // Sertifikat pertama tampil lebar, bersebelahan dengan keterangannya.
  const single = certificates.length === 1;

  return (
    <div className="min-w-0 space-y-8">
      <PageHeader
        title="Sertifikat"
        description="Terbit otomatis setiap kali skor Anda mencapai 70."
        actions={
          <Link href="/verify" className="btn btn-ghost">
            Cek sertifikat lain
          </Link>
        }
      />

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="aspect-[4/3]" />
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <EmptyState
          title="Belum ada sertifikat"
          description="Capai skor 70 di salah satu paket, lalu sertifikatnya muncul di sini dengan nomor dan kode QR."
          actionLabel="Pilih paket ujian"
          actionHref="/student/tests"
          secondaryLabel="Lihat riwayat nilai"
          secondaryHref="/student/history"
        />
      ) : (
        <ul className={single ? '' : 'grid gap-x-6 gap-y-12 md:grid-cols-2'}>
          {certificates.map((cert) => (
            <li key={cert.id} className={`settle-in ${single ? 'grid items-center gap-x-14 gap-y-8 lg:grid-cols-[1.5fr_1fr]' : 'flex flex-col'}`}>
              <Link
                href={`/student/certificates/${cert.id}`}
                data-cursor="Buka sertifikat"
                className="relative isolate block overflow-hidden rounded-[clamp(1.5rem,2.6vw,2.5rem)] bg-sky-100 p-6 sm:p-12"
                aria-label={`Buka sertifikat ${cert.certificate_number}`}
              >
                <Tilt max={9} className="shadow-[0_34px_60px_-38px_rgb(11_31_63/0.6)]">
                  <CertificateSheet {...toCertificateSheet(cert)} name={cert.student_name || profile?.full_name || 'Tanpa nama'} />
                </Tilt>
              </Link>
              <div className={single ? 'space-y-8' : 'flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-1 pt-5'}>
                <div className="min-w-0">
                  <h2 className={single ? 'wide text-title text-hull' : 'text-xl font-semibold leading-tight tracking-[-0.022em]'}>
                    {getPackage(cert.test_number || 1).title}, skor {cert.score}
                  </h2>
                  <p className="font-data mt-2 text-ink-2 [overflow-wrap:anywhere]">{cert.certificate_number}</p>
                  <p className="text-sm text-ink-2">Terbit {formatDateIndo(cert.issued_at || cert.completion_date)}</p>
                </div>
                <Link href={`/student/certificates/${cert.id}`} className={single ? 'btn' : 'btn btn-sm'}>
                  Buka dan cetak
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
