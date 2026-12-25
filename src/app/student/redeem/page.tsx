'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useNotifications } from '@/lib/context/NotificationContext';
import { PageHeader } from '@/components/student';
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
    <div className="mx-auto max-w-[44rem] pb-16">
      <PageHeader
        title="Aktivasi token"
        description="Kode dari LTE Cruise Training Center langsung membuka paket ujian di akun Anda."
      />

      <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border border-line bg-white p-6 sm:p-9">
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
          className="field font-data mt-2 text-lg font-semibold uppercase tracking-wider"
        />

        <p className="mt-3 text-sm text-ink-2">Kode berbentuk LTE-XXXX-XXXX-XXXX dan bisa didapat dari admin LTE Cruise.</p>

        <div aria-live="polite">
          {status.type === 'success' && (
            <div className="mt-6 grid grid-cols-[auto_1fr] items-center gap-5 bg-pass-wash p-5">
              <StatusMark code="C" className="h-12 w-auto" />
              <div>
                <p className="font-semibold text-pass">Token diterima</p>
                <p className="mt-1 text-sm">{status.message}</p>
                <Link href="/student/tests" className="link mt-1 inline-block py-1 text-sm">
                  Lihat paket ujian
                </Link>
              </div>
            </div>
          )}
          {status.type === 'error' && (
            <div role="alert" className="mt-6 grid grid-cols-[auto_1fr] items-center gap-5 bg-fail-wash p-5">
              <StatusMark code="N" className="h-12 w-auto" />
              <p className="text-sm font-medium text-fail">{status.message}</p>
            </div>
          )}
        </div>

        <button type="submit" disabled={loading || !tokenCode.trim()} className="btn btn-signal mt-7 w-full sm:w-auto">
          {loading ? 'Memeriksa kode…' : 'Aktifkan token'}
        </button>
      </form>
    </div>
  );
}

export default function RedeemTokenPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse bg-sky-100" />
      }
    >
      <RedeemContent />
    </Suspense>
  );
}
