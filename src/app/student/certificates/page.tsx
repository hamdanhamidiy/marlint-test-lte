'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { Certificate } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/student';
import CertificateSheet from '@/components/certificate/CertificateSheet';
import { toCertificateSheet } from '@/lib/certificate';

export default function StudentCertificatesPage() {
  const { user, profile } = useAuth();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCertificates() {
      if (!user) return;
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('certificates')
          .select('*')
          .eq('user_id', user.id)
          .order('issued_at', { ascending: false });

        let certsList: Certificate[] = [];
        if (data && data.length > 0) {
          certsList = [...(data as Certificate[])];
        }

        // Merge with locally stored certificates from recent offline/demo exam completions
        if (typeof window !== 'undefined') {
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('marlins_cert_id_')) {
              try {
                const parsed = JSON.parse(localStorage.getItem(key) || '{}') as Certificate;
                if (parsed.id && !certsList.some((c) => c.id === parsed.id)) {
                  certsList.push(parsed);
                }
              } catch {}
            }
          }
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

  return (
    <div className="mx-auto min-w-0 max-w-[80rem] space-y-8 pb-16">
      <PageHeader
        title="Sertifikat"
        description="Terbit otomatis setiap kali skor Anda mencapai 70."
        actions={
          <Link href="/verify" className="btn btn-sm btn-hull">
            Cek sertifikat lain
          </Link>
        }
      />

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="aspect-[4/3] animate-pulse bg-sky-100" />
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
        <ul className="grid gap-6 md:grid-cols-2">
          {certificates.map((cert) => (
            <li key={cert.id} className="flex flex-col border border-line bg-white">
              <Link
                href={`/student/certificates/${cert.id}`}
                className="group block overflow-hidden bg-sky-200 p-5 sm:p-7"
                aria-label={`Buka sertifikat ${cert.certificate_number}`}
              >
                <CertificateSheet
                  {...toCertificateSheet(cert)}
                  name={cert.student_name || profile?.full_name || 'Tanpa nama'}
                  className="transition-transform duration-700 ease-hoist group-hover:-translate-y-1.5"
                />
              </Link>
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-5">
                <div className="min-w-0">
                  <h2 className="semiwide text-lg font-bold leading-tight">
                    Test {cert.test_number || 1}, skor {cert.score}
                  </h2>
                  <p className="font-data mt-1 text-sm text-ink-2 [overflow-wrap:anywhere]">{cert.certificate_number}</p>
                  <p className="text-sm text-ink-2">Terbit {formatDateIndo(cert.issued_at || cert.completion_date)}</p>
                </div>
                <Link href={`/student/certificates/${cert.id}`} className="btn btn-sm btn-hull">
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
