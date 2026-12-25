'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import AuthShell, { Field, FormError, PasswordField } from '@/components/auth/AuthShell';

/** Hanya terima tujuan di situs ini sendiri: "/..." tapi bukan "//host" atau "/\\host". */
function safeNext(): string | null {
  if (typeof window === 'undefined') return null;
  const next = new URLSearchParams(window.location.search).get('next');
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return null;
  return next;
}

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await signIn(email.trim(), password);
      if (res?.error) {
        setErrorMessage(res.error.message || 'Email atau kata sandi tidak cocok. Periksa lagi, lalu coba masuk.');
      } else {
        const role = res?.profile?.role;
        const staff = role === 'admin' || role === 'super_admin' || role === 'instructor';
        const next = safeNext();
        if (next && (staff || !next.startsWith('/admin'))) {
          router.replace(next);
        } else {
          router.replace(staff ? '/admin/dashboard' : '/student/dashboard');
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Server tidak merespons. Coba lagi sebentar lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Selamat datang kembali." crew="waiter" guest="Good evening. A table for two, please." reply="Good evening! Right this way.">
      <h1 className="wide text-title text-hull">Masuk</h1>
      <p className="mt-3 text-ink-2">
        Belum punya akun?{' '}
        <Link href="/register" className="link text-hull">
          Daftar gratis
        </Link>
      </p>

      <form onSubmit={handleSubmit} className="mt-9 space-y-6">
        {errorMessage && <FormError>{errorMessage}</FormError>}
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <PasswordField
          id="kata-sandi"
          label="Kata sandi"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={loading} className="btn w-full">
          {loading ? 'Memeriksa akun…' : 'Masuk'}
        </button>
      </form>
    </AuthShell>
  );
}
