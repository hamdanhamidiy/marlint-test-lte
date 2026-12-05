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
import { CruiseShipWireframeSVG } from '@/components/art/MaritimeArt';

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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F7F9] text-[#171C29] font-sans">
      {/* Left Swiss Royal Blue & Midnight Navy Panel */}
      <aside
        data-cursor-theme="dark"
        className="hidden lg:flex lg:col-span-5 relative bg-[#2949B8] text-white p-10 xl:p-14 flex-col justify-between overflow-hidden bg-swiss-grid-dark"
      >
        <div aria-hidden="true" className="absolute inset-0">
          <img
            src="/images/assessments/v4/test-03.jpg"
            alt=""
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#09132E]/85 via-[#2949B8]/80 to-[#09132E]/95" />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <Logo size="md" showSubtitle={true} subtitleText="LTE Cruise" variant="light" href="/" />
          <span className="text-[11px] font-medium text-blue-200/70">Registrasi Peserta</span>
        </div>

        <div className="relative z-10 space-y-7 my-auto py-12">
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8EDFC] block">
              Candidate Registration
            </span>
            <h2 className="font-heading text-3xl xl:text-4xl font-bold text-white tracking-[-0.025em] leading-[1.14]">
              Mulai Evaluasi Bahasa Inggris Maritim Anda Hari Ini.
            </h2>
            <p className="text-sm text-blue-100/80 leading-relaxed max-w-md">
              Daftarkan identitas sesuai paspor atau KTP untuk penerbitan lembar sertifikat kelulusan resmi yang diakui agensi kapal pesiar.
            </p>
          </div>

          <div className="pt-4 border-t border-white/15">
            <CruiseShipWireframeSVG className="w-full max-w-xs h-auto text-blue-200/80" />
          </div>

          <div className="space-y-3 pt-4 border-t border-white/15">
            {[
              'Gratis Paket Marlins Test #1 (60 Soal Lengkap)',
              'Analisis Skor Per 6 Kategori Kompetensi',
              'Rekam Jejak Riwayat Ujian & E-Sertifikat QR',
            ].map((point) => (
              <div key={point} className="flex items-center gap-2.5 text-xs text-blue-50/90">
                <CheckCircle2 className="w-4 h-4 text-[#D8B66B] shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-6 border-t border-white/15 text-xs text-blue-200/70">
          <span>LTE Cruise Training Center</span>
          <span>IMO STCW 2010</span>
        </div>
      </aside>

      {/* Right Crisp Form Area */}
      <main className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12 bg-white">
        <div className="flex items-center justify-between w-full max-w-md mx-auto lg:max-w-none">
          <div className="lg:hidden">
            <Logo size="sm" showSubtitle={true} subtitleText="LTE Cruise" href="/" />
          </div>
          <Link
            href="/"
            className="editorial-link inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#2949B8] transition-colors ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <div className="w-full max-w-[440px] mx-auto my-auto py-8 animate-page-enter space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2949B8]">
              <ShieldCheck className="w-4 h-4" />
              <span>Registrasi Pelaut Resmi</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#101D42] tracking-[-0.025em]">
              Daftar Akun Baru
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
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
              <label className="block text-xs font-semibold text-slate-700">
                Nama Lengkap (Sesuai Paspor / KTP)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Contoh: Ahmad Syahputra"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm text-[#171C29] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Departemen &amp; Posisi Minat di Kapal Pesiar
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Contoh: F&B Service, Cabin Steward, Culinary, Guest Service"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm text-[#171C29] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Alamat Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  placeholder="nama@student.lte.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm text-[#171C29] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Kata Sandi</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm text-[#171C29] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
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
              className="w-full py-3 rounded-lg font-semibold text-sm text-white bg-[#2949B8] hover:bg-[#1E3A9A] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              <span>{loading ? 'Mendaftarkan Akun...' : 'Daftar Akun Sekarang'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-5 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
            <span>Sudah memiliki akun?</span>
            <Link
              href="/login"
              className="editorial-link font-semibold text-[#2949B8] hover:text-[#1E3A9A] transition-colors"
            >
              Masuk di sini
            </Link>
          </div>
        </div>

        <div className="text-center lg:text-left text-xs text-slate-400">
          Dengan mendaftar, Anda menyetujui Ketentuan Ujian Maritim Standar IMO STCW.
        </div>
      </main>
    </div>
  );
}
