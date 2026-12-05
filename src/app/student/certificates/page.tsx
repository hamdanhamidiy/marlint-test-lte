'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ExternalLink, QrCode } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { Certificate } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/student';
import {
  MaritimeCertificateIcon,
} from '@/components/icons/maritime';
import { CertificateSeal } from '@/components/art/MaritimeArt';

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
    <div className="space-y-7 max-w-6xl mx-auto font-sans pb-16 min-w-0">
      <PageHeader
        eyebrow="Dokumen Kompetensi"
        title="Sertifikat"
        description="Arsip sertifikat digital hasil asesmen Marlins Test yang diterbitkan otomatis bagi peserta dengan skor minimal 70%."
        actions={
          <Link
            href="/verify"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-[#DDE2EC] text-xs font-semibold text-[#101D42] transition-colors"
          >
            <QrCode className="w-3.5 h-3.5 text-[#2949B8]" />
            <span>Verifikasi Sertifikat</span>
          </Link>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white border border-[#DDE2EC] rounded-xl p-6 space-y-4 animate-pulse"
            >
              <div className="h-4 w-32 bg-slate-200 rounded" />
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="h-12 w-full bg-slate-100 rounded-lg" />
            </div>
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <div className="max-w-2xl">
          <EmptyState
            illustration={<CertificateSeal showGrid className="w-36 h-26" />}
            title="Belum ada sertifikat diterbitkan"
            description="Selesaikan salah satu paket asesmen Marlins Test dengan skor minimal 70% untuk menerbitkan sertifikat digital Anda."
            actionLabel="Buka Paket Ujian"
            actionHref="/student/tests"
            secondaryLabel="Lihat Riwayat Nilai"
            secondaryHref="/student/history"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {certificates.map((cert) => {
            const cleanTestName = (cert.test_name || `Marlins Test ${cert.test_number}`).replace(
              /Marlint/gi,
              'Marlins'
            );

            return (
              <article
                key={cert.id}
                className="bg-white rounded-lg border border-[#DDE2EC] hover:border-[#2949B8]/50 transition-all duration-200 flex flex-col justify-between overflow-hidden hover:shadow-[0_14px_30px_-20px_rgba(9,19,46,0.22)] relative"
              >
                <div aria-hidden="true" className="h-[3px] w-full bg-[#D8B66B]" />
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#E8EDFC] text-[#2949B8] flex items-center justify-center shrink-0">
                        <MaritimeCertificateIcon size={19} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] font-semibold text-[#64748B] truncate">
                          {cert.certificate_number}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Terbit {formatDateIndo(cert.issued_at || cert.completion_date)}
                        </p>
                      </div>
                    </div>

                    <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-[#16835B] border border-emerald-200 text-[11px] font-semibold shrink-0">
                      Valid
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="font-heading text-base font-bold text-[#101D42] leading-snug">
                      {cleanTestName}
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      Penerima:{' '}
                      <strong className="font-semibold text-[#101D42]">
                        {cert.student_name || profile?.full_name || 'Peserta LTE Cruise'}
                      </strong>
                    </p>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-[#DDE2EC] rounded-lg bg-[#F6F7F9] border border-[#DDE2EC] py-3 text-center">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block">
                        Skor
                      </span>
                      <span className="font-heading text-base font-bold text-[#101D42] tabular-nums">
                        {cert.score}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block">
                        CEFR
                      </span>
                      <span className="font-heading text-base font-bold text-[#2949B8]">
                        {cert.level}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block">
                        Predikat
                      </span>
                      <span className="text-xs font-semibold text-[#101D42] block mt-0.5">
                        {cert.grade || (cert.score >= 85 ? 'Distinction' : 'Pass')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-[#F6F7F9]/60 border-t border-[#DDE2EC] flex items-center justify-between gap-2.5">
                  <Link
                    href={`/verify?code=${cert.verification_code || cert.certificate_number}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#2949B8] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Verifikasi QR</span>
                  </Link>

                  <Link
                    href={`/student/certificates/${cert.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#101D42] hover:bg-[#2949B8] text-white text-xs font-semibold transition-colors"
                  >
                    <span>Lihat &amp; Cetak</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
