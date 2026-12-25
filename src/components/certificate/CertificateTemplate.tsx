'use client';

import React from 'react';
import Link from 'next/link';
import { Certificate } from '@/lib/supabase/types';
import CertificateSheet from '@/components/certificate/CertificateSheet';
import { certificateCode, toCertificateSheet } from '@/lib/certificate';

interface CertificateTemplateProps {
  certificate: Certificate;
  allowPrint?: boolean;
}

/** Lembar sertifikat lengkap dengan tombol cetak. Yang tercetak hanya lembarnya. */
export default function CertificateTemplate({ certificate, allowPrint = true }: CertificateTemplateProps) {
  return (
    <div className="space-y-6">
      {allowPrint && (
        <div className="no-print flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <p className="max-w-[34rem] text-ink-2">
            Pilih A4 mendatar saat mencetak. Untuk berkas PDF, pilih “Simpan sebagai PDF” di jendela cetak.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href={`/verify?code=${encodeURIComponent(certificateCode(certificate))}`} className="link">
              Lihat halaman cek
            </Link>
            <button type="button" onClick={() => window.print()} className="btn">
              Cetak atau simpan PDF
            </button>
          </div>
        </div>
      )}
      <CertificateSheet
        {...toCertificateSheet(certificate)}
        className="certificate-print-area overflow-hidden rounded-xl border border-line"
      />
    </div>
  );
}
