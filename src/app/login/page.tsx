'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import AuthShell, { Field, FormError, PasswordField } from '@/components/auth/AuthShell';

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
        if (role === 'admin' || role === 'super_admin' || role === 'instructor') {
          router.push('/admin/dashboard');
        } else {
          router.push('/student/dashboard');
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Server tidak merespons. Coba lagi sebentar lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell flags="AHOY" title="Ahoy.">
      <h1 className="wide text-title font-bold">Masuk</h1>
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
        <button type="submit" disabled={loading} className="btn btn-hull w-full">
          {loading ? 'Memeriksa akun…' : 'Masuk'}
        </button>
      </form>
    </AuthShell>
  );
}
