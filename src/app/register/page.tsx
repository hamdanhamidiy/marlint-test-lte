'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import AuthShell, { Field, FormError, PasswordField } from '@/components/auth/AuthShell';
import { toSignalText } from '@/lib/signals';

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Nama depan peserta langsung dikibarkan begitu diketik.
  const firstName = fullName.trim().split(/\s+/)[0] ?? '';
  const flags = useMemo(() => toSignalText(firstName, 8) || 'NAIK', [firstName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const { error } = await signUp(email.trim(), password, fullName.trim(), jobTitle.trim());
      if (error) {
        setErrorMessage(error.message || 'Akun belum berhasil dibuat. Periksa isian Anda, lalu coba lagi.');
      } else {
        router.push('/student/dashboard');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Server tidak merespons. Coba lagi sebentar lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell flags={flags} title={firstName ? firstName.slice(0, 14) : 'Naik kapal.'}>
      <h1 className="wide text-title font-bold">Buat akun</h1>
      <p className="mt-3 text-ink-2">
        Test 1 langsung terbuka setelah Anda mendaftar. Sudah punya akun?{' '}
        <Link href="/login" className="link text-hull">
          Masuk
        </Link>
      </p>

      <form onSubmit={handleSubmit} className="mt-9 space-y-6">
        {errorMessage && <FormError>{errorMessage}</FormError>}
        <Field
          id="nama"
          label="Nama lengkap"
          hint="Tulis sesuai paspor atau KTP. Nama ini tercetak di sertifikat."
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Field
          id="posisi"
          label="Posisi yang dituju (boleh dikosongkan)"
          type="text"
          autoComplete="organization-title"
          placeholder="Misalnya cabin steward"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
        />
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
          hint="Minimal 6 karakter."
          autoComplete="new-password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={loading} className="btn btn-hull w-full">
          {loading ? 'Membuat akun…' : 'Buat akun'}
        </button>
      </form>
    </AuthShell>
  );
}
