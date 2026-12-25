'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { CEFR_SCALE, EXAM_FORMAT } from '@/lib/packages';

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
 * Garis pengaman seperti di sertifikat bank: berkas gelombang yang dihitung,
 * jadi hasilnya selalu sama di layar dan di kertas.
 */
const WAVES = Array.from({ length: 30 }, (_, n) => {
  const points: string[] = [];
  for (let i = 0; i <= 60; i += 1) {
    const t = i / 60;
    const x = 400 * t;
    const y =
      560 + n * 9 + Math.sin(t * Math.PI * 2 + n * 0.13) * (46 - n * 0.7) + Math.sin(t * Math.PI * 5 - n * 0.09) * 13;
    points.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join('');
});

/** Roset: lingkaran bergelombang yang saling menganyam, dipakai sebagai segel di balik level. */
const ROSETTE = Array.from({ length: 14 }, (_, n) => {
  const points: string[] = [];
  for (let i = 0; i <= 300; i += 1) {
    const a = (i / 300) * Math.PI * 2;
    const r = 152 + Math.sin(a * 10 + (n / 14) * Math.PI * 2) * 24 + Math.sin(a * 20) * 3;
    points.push(`${i ? 'L' : 'M'}${(200 + Math.cos(a) * r).toFixed(1)} ${(200 + Math.sin(a) * r).toFixed(1)}`);
  }
  return `${points.join('')}Z`;
});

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
  const levelName = CEFR_SCALE.find((item) => item.code === level)?.name;

  return (
    <div className={`@container ${className}`} style={{ containerType: 'inline-size' }}>
      <div
        lang="en"
        className="relative flex aspect-[297/210] w-full overflow-hidden bg-white text-hull [print-color-adjust:exact] [-webkit-print-color-adjust:exact]"
      >
        {/* Panel penerbit dan level */}
        <div
          className="relative flex shrink-0 flex-col justify-between overflow-hidden bg-hull text-white"
          style={{ width: '29.5cqw', padding: '4.4cqw 3.4cqw 4cqw' }}
        >
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(162deg,#0B1F3F_12%,#103A86_58%,#1554D1)]" />
          <svg aria-hidden="true" viewBox="0 0 400 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
            <g fill="none" stroke="#8FC5FF" strokeWidth="0.9" opacity="0.34">
              {WAVES.map((d) => (
                <path key={d.slice(0, 24)} d={d} />
              ))}
            </g>
          </svg>

          <div className="relative">
            <span className="grid place-items-center rounded-full bg-white" style={{ width: '9cqw', height: '9cqw' }}>
              <img src="/images/lte-cruise-logo.png" alt="" style={{ width: '6.5cqw', height: 'auto' }} />
            </span>
            <p style={{ fontSize: '1.62cqw', lineHeight: 1.35, marginTop: '1.7cqw' }}>
              <strong className="block font-semibold" style={{ fontSize: '2.1cqw' }}>
                LTE Cruise
              </strong>
              Hotel &amp; Marine Training Center
            </p>
          </div>

          <div className="relative grid place-items-center self-center" style={{ width: '22cqw', height: '22cqw' }}>
            <svg aria-hidden="true" viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
              <g fill="none" stroke="#CFE4FF" strokeWidth="0.8" opacity="0.72">
                {ROSETTE.map((d) => (
                  <path key={d.slice(0, 24)} d={d} />
                ))}
              </g>
            </svg>
            <span className="relative font-semibold" style={{ fontSize: level.length > 2 ? '6cqw' : '7.4cqw', lineHeight: 0.9, letterSpacing: '-0.05em' }}>
              {level}
            </span>
          </div>

          <p className="relative" style={{ fontSize: '1.5cqw', lineHeight: 1.35 }}>
            CEFR level
            <strong className="block font-semibold" style={{ fontSize: '2.1cqw' }}>
              {levelName ?? level}
            </strong>
          </p>
        </div>

        {/* Isi */}
        <div className="flex min-w-0 flex-1 flex-col" style={{ padding: '4.8cqw 4.8cqw 4cqw 5cqw' }}>
          <div className="flex items-start justify-between" style={{ gap: '2cqw' }}>
            <p className="font-semibold text-signal" style={{ fontSize: '2.5cqw', lineHeight: 1.1, letterSpacing: '-0.025em' }}>
              Certificate of Achievement
            </p>
            {sample && (
              <span
                lang="id"
                className="shrink-0 rounded-full bg-sky-100 font-semibold text-signal"
                style={{ fontSize: '1.4cqw', lineHeight: 1, padding: '0.75cqw 1.5cqw' }}
              >
                Contoh
              </span>
            )}
          </div>

          <div style={{ marginTop: '5.6cqw' }}>
            <p className="text-ink-2" style={{ fontSize: '1.62cqw' }}>
              This certifies that
            </p>
            <p
              className="font-semibold [overflow-wrap:anywhere]"
              style={{
                fontSize: name.length > 34 ? '3.4cqw' : name.length > 22 ? '4.5cqw' : '6cqw',
                lineHeight: 1.04,
                letterSpacing: '-0.045em',
                marginTop: '0.9cqw',
              }}
            >
              {name}
            </p>
            <span aria-hidden="true" className="block bg-signal" style={{ width: '6cqw', height: '0.42cqw', marginTop: '2.1cqw' }} />
            <p className="text-ink-2" style={{ fontSize: '1.62cqw', lineHeight: 1.5, marginTop: '2.1cqw', maxWidth: '50cqw' }}>
              completed the Marlins Test simulation held by LTE Cruise Training Center with a score of{' '}
              <strong className="font-semibold text-hull">{score} out of 100</strong>, reaching CEFR level{' '}
              <strong className="font-semibold text-hull">{level}</strong>.
            </p>
          </div>

          <div className="mt-auto flex items-end" style={{ gap: '4cqw', paddingTop: '2.4cqw' }}>
            <div className="min-w-0 flex-1">
              {sections.length > 0 ? (
                <dl className="grid" style={{ gridTemplateColumns: `repeat(${sections.length}, minmax(0, 1fr))`, gap: '1.5cqw' }}>
                  {sections.map((section) => (
                    <div key={section.label}>
                      <dt className="whitespace-nowrap text-ink-2" style={{ fontSize: '1.12cqw' }}>
                        {section.label}
                      </dt>
                      <dd className="font-data font-semibold" style={{ fontSize: '1.6cqw', marginTop: '0.25cqw' }}>
                        {section.correct}/{section.total}
                      </dd>
                      <span aria-hidden="true" className="block overflow-hidden rounded-full bg-sky-200" style={{ height: '0.42cqw', marginTop: '0.55cqw' }}>
                        <span className="block h-full rounded-full bg-signal" style={{ width: `${(section.correct / section.total) * 100}%` }} />
                      </span>
                    </div>
                  ))}
                </dl>
              ) : (
                <div>
                  <p className="text-ink-2" style={{ fontSize: '1.12cqw' }}>
                    Score, pass mark {EXAM_FORMAT.passing}
                  </p>
                  <span aria-hidden="true" className="relative block rounded-full bg-sky-200" style={{ height: '0.6cqw', marginTop: '0.9cqw' }}>
                    <span className="block h-full rounded-full bg-signal" style={{ width: `${score}%` }} />
                    <span className="absolute bg-hull" style={{ left: `${EXAM_FORMAT.passing}%`, top: '-0.45cqw', bottom: '-0.45cqw', width: '0.16cqw' }} />
                  </span>
                </div>
              )}

              <dl
                className="grid border-t border-line"
                style={{ gridTemplateColumns: 'auto 1fr', columnGap: '3.4cqw', rowGap: '1.1cqw', marginTop: '2.2cqw', paddingTop: '1.7cqw' }}
              >
                <Field label="Issued" value={issued} />
                <Field label="Certificate number" value={number} />
                <Field label="Assessment" value={assessment} span />
              </dl>
            </div>

            <div className="shrink-0" style={{ width: '11.4cqw' }}>
              <div
                className="[&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
                style={{ minHeight: '11.4cqw' }}
                role="img"
                aria-label="QR code to verify this certificate"
                dangerouslySetInnerHTML={{ __html: qr }}
              />
              <p className="text-ink-2" style={{ fontSize: '1.12cqw', marginTop: '0.8cqw', lineHeight: 1.3 }}>
                Scan to verify this certificate
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, span }: { label: string; value: string; span?: boolean }) {
  return (
    <div style={span ? { gridColumn: 'span 2' } : undefined}>
      <dt className="text-ink-2" style={{ fontSize: '1.12cqw' }}>
        {label}
      </dt>
      <dd className="font-data font-semibold" style={{ fontSize: '1.5cqw', lineHeight: 1.3 }}>
        {value}
      </dd>
    </div>
  );
}
