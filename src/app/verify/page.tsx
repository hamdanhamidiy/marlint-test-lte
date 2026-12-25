'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PublicNavbar from '@/components/navbar/PublicNavbar';
import SmoothScroll from '@/components/motion/SmoothScroll';
import Hoist from '@/components/scene/Hoist';
import CertificateSheet from '@/components/certificate/CertificateSheet';
import { certificateDate, sectionLabel, toCertificateSheet } from '@/lib/certificate';
import { getPackage } from '@/lib/packages';
import { supabase } from '@/lib/supabase/client';

const UUID = /^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/;

/** Rapikan nomor yang diketik: huruf besar, tanpa spasi dan tanda baca lain. */
const normalize = (value: string) => value.toUpperCase().replace(/[^A-Z0-9-]/g, '');

async function lookup(queryCode: string): Promise<any | null> {
  try {
    const { data } = await supabase.rpc('verify_certificate', { p_verification_code: queryCode });
    if (data && data.is_valid) return data;
  } catch (e) {}

  try {
    // Kolom id bertipe uuid: hanya ikut dicari kalau bentuk kodenya memang uuid,
    // karena kode lain membuat seluruh pencarian ditolak basis data.
    const columns = ['verification_code', 'certificate_number', ...(UUID.test(queryCode) ? ['id'] : [])];
    const { data } = await supabase
      .from('certificates')
      .select('*')
      .or(columns.map((column) => `${column}.eq.${queryCode}`).join(','))
      .eq('is_valid', true)
      .maybeSingle();
    if (data) return data;
  } catch (e) {}

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith('marlins_cert_')) continue;
    try {
      const item = JSON.parse(localStorage.getItem(key) || '');
      const codes = [item?.verification_code, item?.certificate_number, item?.id];
      if (codes.some((value) => typeof value === 'string' && value.toUpperCase() === queryCode)) return item;
    } catch (e) {}
  }
  return null;
}

type Answer = { state: 'idle' } | { state: 'loading' } | { state: 'found'; cert: any } | { state: 'missing'; code: string };

function Verification() {
  const searchParams = useSearchParams();
  const [code, setCode] = useState('');
  const [answer, setAnswer] = useState<Answer>({ state: 'idle' });

  const verify = async (value: string) => {
    const queryCode = normalize(value);
    if (!queryCode) return;
    setAnswer({ state: 'loading' });
    const cert = await lookup(queryCode);
    setAnswer(cert && cert.is_valid !== false ? { state: 'found', cert } : { state: 'missing', code: queryCode });
  };

  useEffect(() => {
    const fromUrl = searchParams.get('code') || searchParams.get('cert') || searchParams.get('id');
    if (!fromUrl) return;
    setCode(fromUrl);
    verify(fromUrl);
  }, [searchParams]);

  const answered = answer.state === 'found' || answer.state === 'missing';

  return (
    <main id="isi" className="page-x mx-auto w-full max-w-page flex-1 pb-24 pt-32 lg:pb-32 lg:pt-44">
      <div className="grid items-start gap-x-8 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="wide text-display font-bold">Cek sertifikat</h1>
          <p className="mt-6 max-w-[27rem] text-lead text-ink-2">
            Untuk agensi dan perusahaan pelayaran. Ketik nomor yang tertera di lembar sertifikat.
          </p>

          <form
            className="mt-10 max-w-[30rem]"
            onSubmit={(event) => {
              event.preventDefault();
              verify(code);
            }}
          >
            <label htmlFor="nomor" className="block font-semibold">
              Nomor sertifikat
            </label>
            <input
              id="nomor"
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              required
              placeholder="LTE-MAR-01-2026-…"
              className="field font-data mt-2 uppercase placeholder:normal-case"
            />
            <button type="submit" disabled={answer.state === 'loading'} className="btn btn-hull mt-4 w-full sm:w-auto">
              {answer.state === 'loading' ? 'Mencari…' : 'Cek sertifikat'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div aria-live="polite">
            {answered && (
              <div className="settle-in mb-10 grid grid-cols-[7.5rem_1fr] items-center sm:grid-cols-[12rem_1fr]">
                <Hoist
                  text={answer.state === 'found' ? 'C' : 'N'}
                  cols={1}
                  labels={false}
                  className="h-32 sm:h-44"
                  label={answer.state === 'found' ? 'Bendera Charlie, artinya ya' : 'Bendera November, artinya tidak'}
                />
                {answer.state === 'found' ? (
                  <div>
                    <h2 className="wide text-title font-bold">Terdaftar.</h2>
                    <p className="mt-3 max-w-[26rem] text-ink-2">
                      Sertifikat ini diterbitkan LTE Cruise Training Center. Cocokkan nama dan nomornya dengan lembar
                      yang Anda terima.
                    </p>
                  </div>
                ) : (
                  <div>
                    <h2 className="wide text-title font-bold">Tidak terdaftar.</h2>
                    <p className="mt-3 max-w-[26rem] text-ink-2">
                      Nomor <strong className="font-data text-hull [overflow-wrap:anywhere]">{answer.code}</strong> tidak ada di data
                      kami, atau sertifikatnya sudah dicabut.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {answer.state === 'found' && <FoundDetails cert={answer.cert} />}

          {answer.state === 'missing' && (
            <ul className="space-y-3 border-t border-hull/25 pt-7 text-ink-2">
              <li>Periksa lagi huruf dan angkanya. Angka 0 dan huruf O sering tertukar.</li>
              <li>Pindai kode QR di lembar sertifikat supaya nomornya terisi sendiri.</li>
              <li>Kalau hasilnya tetap sama, tanyakan ke LTE Cruise Training Center.</li>
            </ul>
          )}

          {(answer.state === 'idle' || answer.state === 'loading') && (
            <figure>
              <div className="relative">
                <CertificateSheet
                  sample
                  name="Nama Peserta"
                  assessment="Test 1: Cruise Hospitality & Maritime English"
                  score={78}
                  level="B2"
                  issued="25 December 2026"
                  number="LTE-MAR-01-2026-CONTOH"
                  verifyUrl="https://marlint-test-lte-eight.vercel.app/verify"
                  className="border border-line"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-[7.6%] left-[20.6%] h-[9%] w-[27%] border-2 border-signal"
                />
              </div>
              <figcaption className="mt-4 text-ink-2">
                Nomornya ada di dalam kotak biru, di sebelah tanggal terbit.
              </figcaption>
            </figure>
          )}
        </div>
      </div>
    </main>
  );
}

function FoundDetails({ cert }: { cert: any }) {
  const pkg = getPackage(Number(cert.test_number) || 1);
  const rows: Array<[string, React.ReactNode]> = [
    ['Nama', cert.student_name || 'Tanpa nama'],
    ['Nomor', <span key="no" className="font-data [overflow-wrap:anywhere]">{cert.certificate_number}</span>],
    ['Ujian', `Test ${pkg.number}, ${pkg.title}`],
    ['Skor', <span key="skor" className="font-data">{Math.round(Number(cert.score) || 0)} dari 100</span>],
    ['Level', `CEFR ${cert.level || '-'}`],
    ['Terbit', <span key="terbit" lang="en">{certificateDate(cert)}</span>],
  ];
  const sections = Object.entries(cert.category_scores ?? {}) as Array<[string, { correct: number; total: number }]>;

  return (
    <>
      <dl className="border-t border-hull/25">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[6rem_1fr] gap-4 border-b border-hull/15 py-3.5 sm:grid-cols-[9rem_1fr]">
            <dt className="text-ink-2">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      {sections.length > 0 && (
        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-5">
          {sections.map(([key, value]) => {
            const share = value.total > 0 ? value.correct / value.total : 0;
            return (
              <div key={key}>
                <dt className="text-sm text-ink-2">{sectionLabel(key)}</dt>
                <dd className="font-data mt-1 text-lg font-semibold">
                  {value.correct}/{value.total}
                </dd>
                <span aria-hidden="true" className="mt-2 block h-1.5 bg-sky-200">
                  <span className="block h-full bg-signal" style={{ width: `${share * 100}%` }} />
                </span>
              </div>
            );
          })}
        </dl>
      )}

      <div className="mt-12">
        <CertificateSheet {...toCertificateSheet(cert)} className="certificate-print-area border border-line" />
      </div>
      <button type="button" onClick={() => window.print()} className="btn btn-white btn-sm no-print mt-5">
        Cetak lembar ini
      </button>
    </>
  );
}

export default function CertificateVerificationPage() {
  return (
    <SmoothScroll>
      <div className="flex min-h-[100svh] flex-col bg-fog">
        <PublicNavbar />
        <Suspense fallback={<div className="flex-1" />}>
          <Verification />
        </Suspense>
        <footer className="border-t border-hull/15">
          <p className="page-x mx-auto max-w-page py-7 text-sm text-ink-2">
            © {new Date().getFullYear()} LTE Cruise Training Center
          </p>
        </footer>
      </div>
    </SmoothScroll>
  );
}
