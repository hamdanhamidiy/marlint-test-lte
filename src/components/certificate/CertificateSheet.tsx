'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export interface CertificateSheetProps {
  name: string;
  /** Contoh: "Test 1: Cruise Hospitality & Maritime English". */
  assessment: string;
  score: number;
  level: string;
  issued: string;
  number: string;
  /** Alamat lengkap yang dibuka oleh kode QR. */
  verifyUrl: string;
  sections?: ReadonlyArray<{ label: string; correct: number; total: number }>;
  sample?: boolean;
  className?: string;
}

/**
 * Lembar sertifikat A4 mendatar. Semua ukuran memakai satuan `cqw`, jadi
 * lembar yang sama dipakai untuk pratinjau kecil, halaman penuh, dan cetak.
 *
 * Isinya sengaja hanya yang benar-benar dicatat sistem: penerbitnya LTE Cruise
 * dan yang dinilai adalah simulasi Marlins Test.
 */
export default function CertificateSheet({
  name,
  assessment,
  score,
  level,
  issued,
  number,
  verifyUrl,
  sections = [],
  sample,
  className = '',
}: CertificateSheetProps) {
  const [qr, setQr] = useState('');

  useEffect(() => {
    let alive = true;
    QRCode.toString(verifyUrl, {
      type: 'svg',
      margin: 0,
      errorCorrectionLevel: 'M',
      color: { dark: '#0B1F3F', light: '#0000' },
    })
      .then((svg) => alive && setQr(svg))
      .catch(() => alive && setQr(''));
    return () => {
      alive = false;
    };
  }, [verifyUrl]);


  return (
    <div className={`@container ${className}`} style={{ containerType: 'inline-size' }}>
      <div
        lang="en"
        className="relative flex aspect-[297/210] w-full flex-col overflow-hidden bg-white text-hull [print-color-adjust:exact] [-webkit-print-color-adjust:exact]"
        style={{ padding: '4.6cqw 5cqw 6.4cqw' }}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center" style={{ gap: '1.4cqw' }}>
            <img src="/images/lte-cruise-logo.png" alt="" style={{ height: '8.6cqw', width: 'auto' }} />
            <p style={{ fontSize: '1.55cqw', lineHeight: 1.3 }}>
              <strong className="block font-bold">LTE Cruise</strong>
              Hotel &amp; Marine Training Center
            </p>
          </div>
          {/* Level CEFR dalam lingkaran berbingkai kuningan. */}
          <div
            className="grid place-items-center rounded-full border-brass text-hull"
            style={{ width: '10cqw', height: '10cqw', borderWidth: '0.35cqw' }}
          >
            <span className="font-bold leading-none" style={{ fontSize: '3.6cqw' }}>
              {level}
            </span>
          </div>
        </div>

        <div className="mt-auto">
          <p style={{ fontSize: '1.7cqw' }}>This certifies that</p>
          <p
            className="wide font-bold"
            style={{
              fontSize: name.length > 26 ? '4.3cqw' : '5.6cqw',
              lineHeight: 1.02,
              letterSpacing: '-0.01em',
              marginTop: '0.7cqw',
            }}
          >
            {name}
          </p>
          <p style={{ fontSize: '1.7cqw', lineHeight: 1.45, marginTop: '1.5cqw', maxWidth: '62cqw' }}>
            completed the Marlins Test simulation held by LTE Cruise Training Center and reached CEFR
            level {level}.
          </p>
        </div>

        <div className="flex items-end justify-between" style={{ marginTop: '3cqw', gap: '3cqw' }}>
          <dl
            className="grid flex-1"
            style={{ gridTemplateColumns: 'auto auto 1fr', columnGap: '3.6cqw', rowGap: '1.4cqw' }}
          >
            <Field label="Score" value={`${score} / 100`} large />
            <Field label="Level" value={level} large />
            <Field label="Assessment" value={assessment} />
            <Field label="Issued" value={issued} />
            <Field label="Number" value={number} span />
          </dl>
          <div className="shrink-0 text-center" style={{ width: '12.4cqw' }}>
            <div
              className="[&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
              style={{ minHeight: '12.4cqw' }}
              role="img"
              aria-label="QR code to verify this certificate"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
            <p style={{ fontSize: '1.15cqw', marginTop: '0.7cqw', lineHeight: 1.2 }}>Scan to verify</p>
          </div>
        </div>

        {sections.length > 0 && (
          <dl
            className="flex flex-wrap border-t border-line"
            style={{ marginTop: '2cqw', paddingTop: '1.3cqw', columnGap: '3cqw', fontSize: '1.3cqw' }}
          >
            {sections.map((section) => (
              <div key={section.label} className="flex" style={{ gap: '0.7cqw' }}>
                <dt className="text-ink-2">{section.label}</dt>
                <dd className="font-data font-semibold">
                  {section.correct}/{section.total}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Laut di kaki lembar: gelombang tetap, supaya hasil cetaknya sama. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 44"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 w-full"
          style={{ height: '3.4cqw' }}
        >
          <path fill="#409CFF" d="M0 12c50-10 100-10 150 0s100 10 150 0 100-10 150 0 100 10 150 0 100-10 150 0 100 10 150 0 100-10 150 0 100 10 150 0V44H0z" />
          <path fill="#0B1F3F" d="M0 26c75 10 125 10 200 0s125-10 200 0 125 10 200 0 125-10 200 0 125 10 200 0 125-10 200 0V44H0z" />
        </svg>

        {sample && (
          <span
            className="absolute bg-signal font-semibold text-white"
            lang="id"
            style={{
              right: '5cqw',
              top: '17cqw',
              fontSize: '1.9cqw',
              padding: '0.6cqw 2.2cqw 0.6cqw 1.2cqw',
              clipPath: 'polygon(0 0, 100% 0, calc(100% - 1cqw) 50%, 100% 100%, 0 100%)',
            }}
          >
            Contoh
          </span>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, large, span }: { label: string; value: string; large?: boolean; span?: boolean }) {
  return (
    <div style={span ? { gridColumn: 'span 2' } : undefined}>
      <dt className="text-ink-2" style={{ fontSize: '1.3cqw' }}>
        {label}
      </dt>
      <dd
        className={`font-data ${large ? 'semiwide font-bold' : 'font-semibold'}`}
        style={{ fontSize: large ? '2.9cqw' : '1.55cqw', lineHeight: 1.25, letterSpacing: large ? '-0.02em' : undefined }}
      >
        {value}
      </dd>
    </div>
  );
}
