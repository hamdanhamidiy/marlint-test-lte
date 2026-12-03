'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Mail,
  Lock,
  User,
  Briefcase,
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

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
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
      const { error } = await signUp(email.trim(), password, fullName.trim(), jobTitle.trim());
      if (error) {
        setErrorMessage(error.message || 'Gagal mendaftarkan akun.');
      } else {
        router.push('/student/dashboard');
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
            REGISTRASI
          </span>
        </div>

        <div className="space-y-8 my-auto py-12">
          <div className="space-y-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400 block">
              02 / CANDIDATE REGISTRATION
            </span>
            <h2 className="font-heading text-3xl xl:text-4xl font-semibold text-white tracking-[-0.03em] leading-[1.12]">
              Mulai Evaluasi Bahasa Inggris Maritim Anda Hari Ini.
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
              Daftarkan identitas sesuai paspor atau KTP untuk penerbitan lembar sertifikat kelulusan resmi yang diakui agensi kapal pesiar.
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t border-white/10">
            {[
              'Gratis Paket Marlins Test #1 (60 Soal Lengkap)',
              'Analisis Skor Per 6 Kategori Kompetensi',
              'Rekam Jejak Riwayat Ujian & E-Sertifikat QR',
            ].map((point) => (
              <div key={point} className="flex items-center gap-2.5 text-xs text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-white/10 font-mono text-[11px] text-zinc-500">
          <span>IMO STCW 2010 · CEFR</span>
          <span>LTE CRUISE BOARD</span>
        </div>
      </aside>

      {/* Right Crisp Form Area */}
      <main className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12">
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

        <div className="w-full max-w-[440px] mx-auto my-auto py-8 animate-page-enter space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
              <ShieldCheck className="w-3.5 h-3.5 text-zinc-900" />
              <span>REGISTRASI PELAUT RESMI</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-[-0.03em]">
              Daftar Akun Baru
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
              Buat akun peserta untuk mengikuti asesmen Marlins dan memperoleh sertifikat CEFR maritim resmi.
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
              <label className="block text-xs font-medium text-zinc-700">
                Nama Lengkap (Sesuai Paspor / KTP)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Contoh: Ahmad Syahputra"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-zinc-200 text-sm text-zinc-950 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700">
                Departemen &amp; Posisi Minat di Kapal Pesiar
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Contoh: F&B Service, Cabin Steward, Culinary, Guest Service"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-zinc-200 text-sm text-zinc-950 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700">Alamat Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  placeholder="nama@student.lte.id"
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
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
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
              data-cursor-label="REGISTER"
              className="w-full py-3 rounded-lg font-medium text-xs sm:text-sm text-white bg-zinc-950 hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              <span>{loading ? 'Mendaftarkan Akun...' : 'Daftar Akun Sekarang'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-5 border-t border-zinc-200/80 text-xs text-zinc-500 flex items-center justify-between">
            <span>Sudah memiliki akun?</span>
            <Link
              href="/login"
              className="editorial-link font-semibold text-zinc-950 hover:text-zinc-700 transition-colors"
            >
              Masuk di sini
            </Link>
          </div>
        </div>

        <div className="text-center lg:text-left font-mono text-[11px] text-zinc-400">
          Dengan mendaftar, Anda menyetujui Ketentuan Ujian Maritim Standar IMO STCW.
        </div>
      </main>
    </div>
  );
}
