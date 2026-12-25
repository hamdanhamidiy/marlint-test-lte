'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useNotifications } from '@/lib/context/NotificationContext';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import Skeleton from '@/components/ui/Skeleton';
import { StatusMark } from '@/components/brand/Badges';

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
            'Paket ujian Anda telah dibuka dan dapat diakses kapan saja.',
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

  return (
    <div className="mx-auto max-w-[84rem]">
      <div className="grid overflow-hidden rounded-window border border-line bg-white lg:grid-cols-2">
        <DepartmentArt
          department="front-office"
          label="Staf guest services melayani tamu di meja resepsionis kapal"
          priority
          className="h-56 sm:h-72 lg:h-full lg:min-h-[36rem]"
          sizes="(min-width: 1024px) 40vw, 100vw"
        />
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
          <h1 className="wide text-title text-hull">Punya kode token?</h1>
          <p className="mt-4 max-w-[30rem] text-lg text-ink-2">
            Kode dari LTE Cruise langsung membuka paket ujian di akun Anda, tanpa bayar lagi.
          </p>

          <form onSubmit={handleSubmit} className="mt-9">
            <label htmlFor="token-code-input" className="block font-semibold">
              Kode token
            </label>
            <input
              id="token-code-input"
              type="text"
              placeholder="LTE-XXXX-XXXX-XXXX"
              value={tokenCode}
              onChange={(e) => setTokenCode(e.target.value.toUpperCase())}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              required
              aria-describedby="token-bantuan"
              aria-invalid={status.type === 'error' || undefined}
              className="field font-data mt-2 !min-h-[4rem] text-xl font-semibold uppercase tracking-[0.06em]"
            />
            <p id="token-bantuan" className="mt-2.5 text-sm text-ink-2">
              Belum punya? Minta ke admin LTE Cruise, atau bayar paketnya lewat QRIS.
            </p>

            <div aria-live="polite">
              {status.type === 'success' && (
                <div className="settle-in mt-6 flex items-center gap-4 rounded-2xl bg-pass-wash p-5">
                  <StatusMark code="C" className="h-12 w-12 !bg-white" />
                  <div>
                    <p className="font-semibold text-pass">Token diterima</p>
                    <p className="text-[0.98rem]">{status.message}</p>
                  </div>
                </div>
              )}
              {status.type === 'error' && (
                <div role="alert" className="settle-in mt-6 flex items-center gap-4 rounded-2xl bg-fail-wash p-5">
                  <StatusMark code="N" className="h-12 w-12 !bg-white" />
                  <p className="font-medium text-fail">{status.message}</p>
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button type="submit" disabled={loading || !tokenCode.trim()} className="btn">
                {loading ? 'Memeriksa kode…' : 'Aktifkan token'}
              </button>
              <Link href="/student/tests" className="btn btn-ghost">
                Lihat paket ujian
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function RedeemTokenPage() {
  return (
    <Suspense
      fallback={
        <Skeleton className="h-[36rem]" />
      }
    >
      <RedeemContent />
    </Suspense>
  );
}
