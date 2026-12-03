'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import Logo from '@/components/brand/Logo';

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await signIn(email.trim(), password);
      if (res?.error) {
        setErrorMessage(res.error.message || 'Email atau kata sandi tidak valid.');
      } else {
        const role = res?.profile?.role;
        if (role === 'admin' || role === 'super_admin' || role === 'instructor') {
          router.push('/admin/dashboard');
        } else {
          router.push('/student/dashboard');
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAFAF8] text-zinc-950 font-sans">
      {/* Left Institutional Dark Editorial Panel */}
      <aside
        data-cursor-theme="dark"
        className="hidden lg:flex lg:col-span-5 bg-[#08090C] bg-editorial-grid-dark text-white p-10 xl:p-14 flex-col justify-between border-r border-zinc-800/80"
      >
        <div className="flex items-center justify-between">
          <Logo size="md" showSubtitle={true} subtitleText="LTE Cruise" variant="light" href="/" />
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
            PORTAL v2.0
          </span>
        </div>

        <div className="space-y-8 my-auto py-12">
          <div className="space-y-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400 block">
              01 / MARITIME ENGLISH ASSESSMENT
            </span>
            <h2 className="font-heading text-3xl xl:text-4xl font-semibold text-white tracking-[-0.03em] leading-[1.12]">
              Sistem Evaluasi Resmi Bahasa Inggris Perhotelan &amp; Kapal Pesiar.
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
              Akses ruang ujian CBT terstandarisasi, modul referensi IMO SMCP, pemetaan level CEFR, serta sertifikat terverifikasi QR Code.
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t border-white/10">
            {[
              '10 Paket Simulasi Marlins Test (60 Butir / 60 Menit)',
              'Pemetaan Skor Otomatis Skala CEFR A1 – C1',
              'Otentikasi Sertifikat Digital 24/7 untuk Agensi',
            ].map((point) => (
              <div key={point} className="flex items-center gap-2.5 text-xs text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-white/10 font-mono text-[11px] text-zinc-500">
          <span>IMO STCW 2010 · SMCP</span>
          <span>LTE CRUISE BOARD</span>
        </div>
      </aside>

      {/* Right Crisp Form Area */}
      <main className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12">
        {/* Top Bar */}
        <div className="flex items-center justify-between w-full max-w-md mx-auto lg:max-w-none">
          <div className="lg:hidden">
            <Logo size="sm" showSubtitle={true} subtitleText="LTE Cruise" href="/" />
          </div>
          <Link
            href="/"
            className="editorial-link inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-[400px] mx-auto my-auto py-10 animate-page-enter space-y-7">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
              <ShieldCheck className="w-3.5 h-3.5 text-zinc-900" />
              <span>PORTAL MASUK</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-[-0.03em]">
              Masuk ke Akun Anda
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
              Masukkan kredensial peserta atau staf untuk mengakses sistem asesmen Marlins.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700">Alamat Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-zinc-200 text-sm text-zinc-950 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700">Kata Sandi</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-white border border-zinc-200 text-sm text-zinc-950 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              data-cursor-label="LOGIN"
              className="w-full py-3 rounded-lg font-medium text-xs sm:text-sm text-white bg-zinc-950 hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              <span>{loading ? 'Memverifikasi...' : 'Masuk ke Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-5 border-t border-zinc-200/80 text-xs text-zinc-500 flex items-center justify-between">
            <span>Belum memiliki akun pelaut?</span>
            <Link
              href="/register"
              className="editorial-link font-semibold text-zinc-950 hover:text-zinc-700 transition-colors"
            >
              Daftar Akun Baru
            </Link>
          </div>
        </div>

        {/* Footer Meta */}
        <div className="text-center lg:text-left font-mono text-[11px] text-zinc-400">
          Platform Asesmen Resmi Standar Internasional IMO STCW &amp; SMCP
        </div>
      </main>
    </div>
  );
}
