'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { useNotifications } from '@/lib/context/NotificationContext';
import { PageHeader } from '@/components/student';
import { AccessTokenIcon } from '@/components/icons/maritime';

function RedeemContent() {
  const searchParams = useSearchParams();
  const { redeemToken, user } = useAuth();
  const { addNotification } = useNotifications();

  const [tokenCode, setTokenCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message?: string;
  }>({ type: 'idle' });

  const executeRedeem = async (codeToRedeem: string) => {
    if (!codeToRedeem.trim()) return;

    try {
      setLoading(true);
      setStatus({ type: 'idle' });

      const res = await redeemToken(codeToRedeem.trim());
      if (res.success) {
        setStatus({
          type: 'success',
          message:
            res.message ||
            'Token akses berhasil diaktivasi. Paket ujian Anda kini telah terbuka.',
        });

        addNotification({
          user_id: user?.id || 'current_user',
          type: 'token_redeemed',
          category: 'token',
          title: `Token Lisensi ${codeToRedeem.trim().toUpperCase()} Berhasil Diaktivasi`,
          body:
            res.message ||
            'Paket ujian resmi Anda telah dibuka dan dapat diakses kapan saja.',
          action_url: '/student/tests',
          action_label: 'Buka Paket Ujian',
        });

        setTokenCode('');
      } else {
        setStatus({
          type: 'error',
          message:
            res.message || 'Kode token tidak valid, kedaluwarsa, atau sudah digunakan.',
        });
      }
    } catch (err: any) {
      setStatus({
        type: 'error',
        message: err.message || 'Terjadi kesalahan sistem saat memproses token.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qToken = searchParams.get('token') || searchParams.get('code');
    if (qToken) {
      setTokenCode(qToken);
      executeRedeem(qToken);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeRedeem(tokenCode);
  };

  const sampleTokens = [
    { code: 'MLT-SAMPLE-FULL-ACCESS', label: '10 Paket Ujian Penuh' },
    { code: 'MLT-MARITIME-2026', label: 'Lisensi Siswa 2026' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-7 font-sans pb-16">
      <PageHeader
        eyebrow="Lisensi & Voucher"
        title="Aktivasi Token"
        description="Masukkan kode token atau voucher resmi dari LTE Cruise untuk membuka akses paket ujian Marlins."
      />

      <div className="bg-white p-6 sm:p-8 rounded-xl border border-[#E2E8F0] space-y-6">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
          <div className="w-10 h-10 rounded-lg bg-[#EBF5FF] text-[#0284C7] flex items-center justify-center shrink-0">
            <AccessTokenIcon size={20} />
          </div>
          <div>
            <h2 className="font-heading text-base font-bold text-[#081B32]">
              Kode Token Lisensi
            </h2>
            <p className="text-xs text-[#64748B]">
              Token akan otomatis membuka hak akses paket terkait pada akun Anda.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="token-code-input"
              className="block text-xs font-semibold text-[#081B32]"
            >
              Masukkan Kode Token
            </label>
            <input
              id="token-code-input"
              type="text"
              placeholder="CONTOH: MLT-XXXX-XXXX"
              value={tokenCode}
              onChange={(e) => setTokenCode(e.target.value.toUpperCase())}
              required
              className="w-full px-4 py-3 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0] font-mono font-semibold text-sm sm:text-base text-[#081B32] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 uppercase tracking-widest transition-all"
            />
          </div>

          {/* Preset Sample Voucher Chips */}
          <div className="space-y-2">
            <span className="text-[11px] font-medium text-[#64748B] block">
              Voucher uji coba tersedia:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {sampleTokens.map((st) => (
                <button
                  key={st.code}
                  type="button"
                  onClick={() => setTokenCode(st.code)}
                  className="px-3 py-1.5 rounded-lg bg-[#F5F7FA] hover:bg-[#EBF5FF] border border-[#E2E8F0] hover:border-[#0284C7]/40 text-xs font-mono font-semibold text-[#081B32] hover:text-[#0284C7] transition-colors cursor-pointer"
                  title={`Isi kode ${st.label}`}
                >
                  {st.code}
                </button>
              ))}
            </div>
          </div>

          {status.type === 'success' && (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2">
              <div className="flex items-center gap-2 font-semibold text-[#15803D]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Aktivasi berhasil</span>
              </div>
              <p className="text-emerald-800 leading-relaxed">{status.message}</p>
              <Link
                href="/student/tests"
                className="inline-flex items-center gap-1 font-semibold text-[#15803D] hover:underline pt-1"
              >
                <span>Buka Paket Ujian</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {status.type === 'error' && (
            <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-[#B91C1C] text-xs flex items-center gap-2.5 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{status.message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !tokenCode.trim()}
            className="w-full py-2.5 px-4 rounded-lg font-semibold text-xs sm:text-[13px] text-white bg-[#0284C7] hover:bg-[#0369A1] transition-colors disabled:opacity-45 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Memverifikasi Token...</span>
              </>
            ) : (
              <>
                <span>Klaim &amp; Aktifkan Paket</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-[#64748B]">
          <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>Akses paket ujian aktif langsung pada akun Anda setelah token terverifikasi.</span>
        </div>
      </div>
    </div>
  );
}

export default function RedeemTokenPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-12 text-xs text-slate-500">
          Memuat halaman aktivasi token...
        </div>
      }
    >
      <RedeemContent />
    </Suspense>
  );
}
