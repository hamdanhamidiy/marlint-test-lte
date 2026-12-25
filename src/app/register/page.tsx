'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import AuthShell, { Field, FormError, PasswordField } from '@/components/auth/AuthShell';

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);

  const firstName = fullName.trim().split(/\s+/)[0] ?? '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const { error, needsConfirmation } = await signUp(email.trim(), password, fullName.trim(), jobTitle.trim());
      if (error) {
        setErrorMessage(error.message || 'Akun belum berhasil dibuat. Periksa isian Anda, lalu coba lagi.');
      } else if (needsConfirmation) {
        // Supabase meminta konfirmasi email: belum ada sesi, jadi jangan ke dasbor.
        setConfirmEmail(email.trim());
      } else {
        router.replace('/student/dashboard');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Server tidak merespons. Coba lagi sebentar lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={firstName ? `Selamat bergabung, ${firstName.slice(0, 14)}.` : 'Mulai perjalanan Anda.'}
      crew="concierge"
      guest="Hello, is this your first contract?"
      reply="Yes, it is. Happy to help!"
    >
      {confirmEmail ? (
        <div role="status">
          <h1 className="wide text-title text-hull">Cek email Anda</h1>
          <p className="mt-4 text-ink-2">
            Kami mengirim tautan konfirmasi ke <strong className="text-hull">{confirmEmail}</strong>. Buka tautan itu,
            lalu masuk dengan email dan kata sandi yang baru Anda buat.
          </p>
          <p className="mt-3 text-sm text-ink-3">Tidak ada di kotak masuk? Periksa folder spam atau promosi.</p>
          <Link href="/login" className="btn mt-8 w-full">
            Ke halaman masuk
          </Link>
        </div>
      ) : (
        <>
          <h1 className="wide text-title text-hull">Buat akun</h1>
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
              hint="Minimal 8 karakter."
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" disabled={loading} className="btn w-full">
              {loading ? 'Membuat akun…' : 'Buat akun'}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
