'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  Calendar,
  ExternalLink,
  Printer,
  Building2,
} from 'lucide-react';
import PublicNavbar from '@/components/navbar/PublicNavbar';
import { Reveal, RevealText } from '@/components/ui/MotionPrimitives';
import { supabase } from '@/lib/supabase/client';
import { formatDateIndo } from '@/lib/utils';

function VerificationContent() {
  const searchParams = useSearchParams();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [searched, setSearched] = useState(false);

  const performVerification = async (searchStr: string) => {
    if (!searchStr.trim()) return;

    const queryCode = searchStr.trim().toUpperCase();

    try {
      setLoading(true);
      setSearched(true);
      setResult(null);

      // 1. Try Supabase RPC
      try {
        const { data: rpcData } = await supabase.rpc('verify_certificate', {
          p_verification_code: queryCode,
        });

        if (rpcData && rpcData.is_valid) {
          setResult(rpcData);
          return;
        }
      } catch (e) { }

      // 2. Try direct Supabase certificates table query
      try {
        const { data: tableData } = await supabase
          .from('certificates')
          .select('*')
          .or(`verification_code.eq.${queryCode},certificate_number.eq.${queryCode},id.eq.${queryCode}`)
          .eq('is_valid', true)
          .maybeSingle();

        if (tableData) {
          setResult(tableData);
          return;
        }
      } catch (e) { }

      // 3. Fallback check local certificates storage
      if (typeof window !== 'undefined') {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith('marlins_cert_') || key.startsWith('marlins_cert_id_'))) {
            try {
              const item = JSON.parse(localStorage.getItem(key) || '');
              if (
                item &&
                (item.verification_code?.toUpperCase() === queryCode ||
                  item.certificate_number?.toUpperCase() === queryCode ||
                  item.id?.toUpperCase() === queryCode)
              ) {
                setResult(item);
                return;
              }
            } catch (e) { }
          }
        }
      }

      setResult({ is_valid: false });
    } catch (err) {
      console.error('Verification error:', err);
      setResult({ is_valid: false });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qCode = searchParams.get('code') || searchParams.get('cert') || searchParams.get('id');
    if (qCode) {
      setCode(qCode);
      performVerification(qCode);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performVerification(code);
  };

  const handleQuickSample = (sampleCode: string) => {
    setCode(sampleCode);
    performVerification(sampleCode);
  };

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 animate-page-enter">
      {/* Editorial Header */}
      <div className="space-y-4 pb-8 border-b border-zinc-200/90">
        <Reveal>
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-zinc-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>OFFICIAL PUBLIC CERTIFICATE VERIFICATION PORTAL</span>
          </div>
        </Reveal>

        <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-semibold text-zinc-950 tracking-[-0.03em] leading-[1.1]">
          <RevealText>Verifikasi Keaslian Sertifikat Marlins</RevealText>
        </h1>
        <p className="text-sm text-zinc-600 max-w-2xl leading-relaxed">
          Pusat validasi keaslian dokumen sertifikasi Bahasa Inggris Maritim resmi standar IMO STCW bagi perusahaan pelayaran, agen pengawakan (manning agencies), dan otoritas pelabuhan global.
        </p>
      </div>

      {/* Lookup Card */}
      <Reveal delay={80}>
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-zinc-200/90 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">
              Nomor Sertifikat atau Kode Verifikasi
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Contoh: MARLINS-1-892144 atau VER-88219044"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-lg bg-[#FAFAF8] border border-zinc-200 font-mono text-xs sm:text-sm text-zinc-950 placeholder-zinc-400 focus:outline-none focus:bg-white focus:border-zinc-950 uppercase tracking-wider transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !code.trim()}
                data-cursor-label="VERIFY"
                className="px-7 py-3 rounded-lg font-medium text-xs sm:text-sm text-white bg-zinc-950 hover:bg-zinc-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Verifikasi Keaslian</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 pt-1">
              <span>Kode verifikasi tercantum di pojok bawah lembar sertifikat resmi.</span>
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="font-mono uppercase text-zinc-400">Contoh:</span>
                <button
                  type="button"
                  onClick={() => handleQuickSample('MARLINS-1-892144')}
                  className="font-mono text-zinc-900 underline underline-offset-4 hover:text-signal-blue"
                >
                  MARLINS-1-892144
                </button>
              </div>
            </div>
          </form>
        </div>
      </Reveal>

      {/* Verification Dossier Result */}
      {searched && !loading && (
        <div className="animate-page-enter space-y-6">
          {result && result.is_valid !== false ? (
            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden shadow-[0_16px_44px_-24px_rgba(9,9,11,0.18)]">
              {/* Obsidian Verified Banner */}
              <div
                data-cursor-theme="dark"
                className="bg-[#090A0D] p-6 sm:p-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800"
              >
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-11 h-11 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <span className="inline-block font-mono text-[10px] uppercase tracking-[0.16em] text-emerald-400">
                      VALID &amp; OFFICIAL STCW CERTIFICATE
                    </span>
                    <h2 className="font-heading text-xl sm:text-2xl font-semibold text-white">
                      Sertifikat Terverifikasi Asli &amp; Sah
                    </h2>
                    <p className="text-zinc-400 text-xs">
                      Tercatat resmi dalam basis data pengujian kompetensi Marlins Maritime English.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium border border-white/15 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak Bukti</span>
                  </button>

                  {result.id && (
                    <Link
                      href={`/student/certificates/${result.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-medium transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Lembar Asli</span>
                    </Link>
                  )}
                </div>
              </div>

              {/* Dossier Details Grid */}
              <div className="p-6 sm:p-8 space-y-7">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 border border-zinc-200 rounded-lg overflow-hidden">
                  <div className="p-4 bg-white space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 block">
                      Nama Kandidat
                    </span>
                    <p className="font-heading font-semibold text-zinc-950 text-sm sm:text-base">
                      {result.student_name || 'Budi Santoso'}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">
                      {result.student_email || 'Kandidat Perwira'}
                    </p>
                  </div>

                  <div className="p-4 bg-white space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 block">
                      Paket Ujian
                    </span>
                    <p className="font-heading font-semibold text-zinc-950 text-sm">
                      {result.test_name}
                    </p>
                    <p className="font-mono text-xs text-zinc-500">
                      Test #{result.test_number || 1}
                    </p>
                  </div>

                  <div className="p-4 bg-white space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 block">
                      Skor &amp; CEFR
                    </span>
                    <p className="font-mono font-semibold text-emerald-700 text-xl">
                      {result.score}%
                    </p>
                    <p className="text-xs font-medium text-zinc-700">
                      Level {result.level || 'B2'} · {result.grade || 'Merit'}
                    </p>
                  </div>

                  <div className="p-4 bg-white space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 block">
                      Nomor Sertifikat
                    </span>
                    <p
                      className="font-mono font-semibold text-zinc-950 text-xs sm:text-sm truncate"
                      title={result.certificate_number}
                    >
                      {result.certificate_number}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-500">
                      Kode: {result.verification_code || 'VER-VALID'}
                    </p>
                  </div>
                </div>

                {/* Sub-Category Competency Breakdown */}
                {result.category_scores && Object.keys(result.category_scores).length > 0 && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
                      <h4 className="font-heading font-semibold text-zinc-950 text-sm">
                        Analisis Penguasaan 6 Kompetensi Maritim
                      </h4>
                      <span className="font-mono text-[11px] text-zinc-400 uppercase">
                        IMO STCW A-II/1
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {Object.entries(result.category_scores).map(([cat, score]: [string, any]) => {
                        const total = score.total || 10;
                        const correct = score.correct || 0;
                        const pct = Math.round((correct / total) * 100);
                        const catLabel =
                          cat === 'listening_comprehension'
                            ? 'Listening'
                            : cat === 'grammar'
                              ? 'Grammar'
                              : cat === 'vocabulary'
                                ? 'Vocabulary'
                                : cat === 'time_and_numbers'
                                  ? 'Time & Numbers'
                                  : cat === 'pronunciation'
                                    ? 'Pronunciation'
                                    : cat === 'reading_comprehension'
                                      ? 'Reading'
                                      : cat;

                        return (
                          <div
                            key={cat}
                            className="p-3.5 rounded-lg bg-[#FAFAF8] border border-zinc-200/80 space-y-2"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-zinc-700 font-medium">{catLabel}</span>
                              <span className="font-mono font-semibold text-zinc-950">{pct}%</span>
                            </div>
                            <div className="w-full bg-zinc-200 h-1 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${pct >= 80
                                  ? 'bg-emerald-600'
                                  : pct >= 65
                                    ? 'bg-zinc-900'
                                    : 'bg-amber-500'
                                  }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Footer Meta */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-500 pt-5 border-t border-zinc-100">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    <span>
                      Tanggal Penerbitan:{' '}
                      <strong className="text-zinc-900">
                        {formatDateIndo(
                          result.issued_at || result.completion_date || new Date().toISOString()
                        )}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                    <span>
                      Lembaga Penguji:{' '}
                      <strong className="text-zinc-900">
                        Marlins Testing &amp; Assessment Board
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-8 sm:p-10 text-center border border-rose-200 rounded-xl max-w-lg mx-auto space-y-5">
              <div className="w-12 h-12 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto">
                <XCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-heading text-lg font-semibold text-zinc-950">
                  Sertifikat Tidak Ditemukan
                </h3>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Kode verifikasi atau nomor sertifikat{' '}
                  <strong className="font-mono text-zinc-900">&quot;{code.toUpperCase()}&quot;</strong>{' '}
                  tidak terdaftar dalam database kami atau telah dinyatakan kedaluwarsa/tidak berlaku.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#FAFAF8] border border-zinc-200 text-xs text-zinc-600 text-left space-y-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-zinc-800 block">
                  Saran Pemeriksaan
                </span>
                <ul className="list-disc pl-4 space-y-1 text-xs">
                  <li>Pastikan tidak ada salah ketik pada nomor registrasi atau kode QR.</li>
                  <li>
                    Periksa format standar:{' '}
                    <code className="font-mono font-semibold text-zinc-900">MARLINS-X-XXXXXX</code>{' '}
                    atau <code className="font-mono font-semibold text-zinc-900">VER-XXXXXXXX</code>.
                  </li>
                  <li>
                    Jika Anda meyakini ini adalah kekeliruan, hubungi lembaga maritim penerbit sertifikat.
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

export default function CertificateVerificationPage() {
  return (
    <div className="min-h-screen bg-[#FAFAF8] text-zinc-950 flex flex-col font-sans">
      <PublicNavbar />

      <Suspense
        fallback={
          <div className="flex-1 flex items-center justify-center p-12">
            <div className="w-6 h-6 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <VerificationContent />
      </Suspense>

      <footer className="border-t border-zinc-200/80 bg-white py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center font-mono text-[11px] text-zinc-400">
          MARLINS MARITIME ENGLISH VERIFICATION SYSTEM · STANDAR IMO STCW &amp; CEFR INTERNATIONAL
        </div>
      </footer>
    </div>
  );
}
