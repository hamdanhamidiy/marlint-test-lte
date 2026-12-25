'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Certificate } from '@/lib/supabase/types';
import { EmptyState, PageHeader } from '@/components/student';
import Skeleton from '@/components/ui/Skeleton';
import CertificateTemplate from '@/components/certificate/CertificateTemplate';

export default function SingleCertificatePage() {
  const params = useParams();
  const router = useRouter();
  const certId = params.id as string;

  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadCert() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('certificates')
          .select('*')
          .eq('id', certId)
          .maybeSingle();

        if (data) {
          setCertificate(data as Certificate);
          return;
        }

        setErrorMsg('Sertifikat tidak ditemukan atau tidak valid.');
      } catch (err: any) {
        setErrorMsg(err.message || 'Gagal memuat sertifikat.');
      } finally {
        setLoading(false);
      }
    }

    if (certId) {
      loadCert();
    }
  }, [certId]);

  if (loading) {
    return <Skeleton className="mx-auto aspect-[297/230] max-w-[64rem]" label="Memuat sertifikat" />;
  }

  if (!certificate) {
    return (
      <div className="mx-auto max-w-[44rem]">
        <EmptyState
          title="Sertifikat tidak ditemukan"
          description={errorMsg || 'Data sertifikat ini tidak ada di akun Anda.'}
          actionLabel="Semua sertifikat"
          actionHref="/student/certificates"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[64rem]">
      <div className="no-print">
        <PageHeader title="Sertifikat Anda" backHref="/student/certificates" backLabel="Semua sertifikat" className="mb-3" />
      </div>
      <CertificateTemplate certificate={certificate} allowPrint={true} />
    </div>
  );
}
