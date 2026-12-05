'use client';

import React, { useState, useRef } from 'react';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  Save,
  CheckCircle2,
  LogOut,
  Camera,
  Trash2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { PageHeader } from '@/components/student';
import { SeafarerIdentification } from '@/components/art/MaritimeArt';

export default function StudentProfilePage() {
  const { profile, user, updateProfile, signOut } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phoneNumber, setPhoneNumber] = useState(profile?.phone_number || '');
  const [jobTitle, setJobTitle] = useState(profile?.job_title || '');
  const [dateOfBirth, setDateOfBirth] = useState(profile?.date_of_birth || '');

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoSuccess, setPhotoSuccess] = useState<string | null>(null);

  const handleSelectPhoto = () => {
    setPhotoError(null);
    setPhotoSuccess(null);
    fileInputRef.current?.click();
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 400;
          const MAX_HEIGHT = 400;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.88));
        };
        img.onerror = () => resolve(reader.result as string);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const processUploadedFile = async (file: File) => {
    if (!user) return;

    if (file.size > 8 * 1024 * 1024) {
      setPhotoError('Ukuran foto maksimal 8 MB.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setPhotoError('Format file harus berupa gambar (JPG, PNG, WEBP, JPEG).');
      return;
    }

    try {
      setUploadingPhoto(true);
      setPhotoError(null);
      setPhotoSuccess(null);

      const base64Data = await fileToBase64(file);
      let finalPhotoUrl: string = base64Data;

      try {
        const response = await fetch(base64Data);
        const imageBlob = await response.blob();
        const fileName = `${user.id}-${Date.now()}.jpg`;
        const filePath = `profile_photos/${fileName}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, imageBlob, {
            upsert: true,
            contentType: 'image/jpeg',
          });

        if (!uploadError && uploadData) {
          const { data: publicUrlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(filePath);

          if (publicUrlData?.publicUrl) {
            finalPhotoUrl = publicUrlData.publicUrl;
          }
        }
      } catch (storageErr) {
        console.warn('Storage fallback:', storageErr);
      }

      const { error: updateErr } = await updateProfile({
        photo_url: finalPhotoUrl,
      });

      if (updateErr) {
        throw new Error(updateErr.message || 'Gagal menyimpan foto profil.');
      }

      setPhotoSuccess('Foto profil berhasil diperbarui.');
      setTimeout(() => setPhotoSuccess(null), 3000);
    } catch (err: any) {
      console.error('Error uploading photo:', err);
      setPhotoError(err.message || 'Gagal mengunggah foto profil.');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processUploadedFile(file);
    }
  };

  const handleRemovePhoto = async () => {
    if (!user) return;
    try {
      setUploadingPhoto(true);
      setPhotoError(null);
      setPhotoSuccess(null);

      await updateProfile({
        photo_url: null,
      });

      setPhotoSuccess('Foto profil berhasil dihapus.');
      setTimeout(() => setPhotoSuccess(null), 3000);
    } catch (err: any) {
      setPhotoError(err.message || 'Gagal menghapus foto profil.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setSaving(true);
      setSaveSuccess(false);

      const { error } = await updateProfile({
        full_name: fullName,
        phone_number: phoneNumber,
        job_title: jobTitle,
        date_of_birth: dateOfBirth || null,
      });

      if (!error) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const displayName = profile?.full_name || 'Peserta LTE Cruise';
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'LT';

  return (
    <div className="max-w-3xl mx-auto space-y-7 font-sans pb-16">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/jpg, image/webp"
        onChange={handlePhotoChange}
        className="hidden"
      />

      <PageHeader
        eyebrow="Akun Peserta"
        title="Profil Pelaut"
        description="Data identitas ini digunakan pada penerbitan sertifikat digital hasil asesmen Marlins Test Anda."
        actions={
          <button
            type="button"
            onClick={() => signOut()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#C43C46] bg-white hover:bg-rose-50 border border-[#DDE2EC] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Akun</span>
          </button>
        }
      />

      {/* Profile Identity Strip */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-[#DDE2EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative group shrink-0 w-16 h-16">
            <div className="w-16 h-16 rounded-xl bg-[#101D42] text-white flex items-center justify-center font-heading text-lg font-bold overflow-hidden relative border border-[#DDE2EC]">
              {uploadingPhoto ? (
                <div className="absolute inset-0 bg-[#101D42]/70 flex items-center justify-center z-10">
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                </div>
              ) : profile?.photo_url ? (
                <img
                  src={profile.photo_url}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}

              <button
                type="button"
                onClick={handleSelectPhoto}
                disabled={uploadingPhoto}
                className="absolute inset-0 bg-[#101D42]/65 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                title="Ganti Foto Profil"
                aria-label="Ganti Foto Profil"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-heading text-base font-bold text-[#101D42] truncate">
                {displayName}
              </h2>
              <span className="px-2 py-0.5 rounded bg-[#E8EDFC] text-[#2949B8] text-[10px] font-semibold">
                {profile?.role === 'super_admin'
                  ? 'Super Admin'
                  : profile?.role === 'instructor'
                  ? 'Instruktur'
                  : 'Peserta'}
              </span>
            </div>
            <p className="text-xs text-[#64748B] truncate">{profile?.email}</p>
            <p className="text-[11px] font-medium text-[#101D42]">
              Jenjang CEFR {profile?.level_code || 'A1'} · {profile?.total_points ?? 0} XP
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <SeafarerIdentification className="hidden md:block w-24 h-16 shrink-0" />
          <button
            type="button"
            onClick={handleSelectPhoto}
            disabled={uploadingPhoto}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F6F7F9] hover:bg-[#E8EDFC] border border-[#DDE2EC] text-xs font-semibold text-[#101D42] hover:text-[#2949B8] transition-colors cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Ubah Foto</span>
          </button>

          {profile?.photo_url && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              disabled={uploadingPhoto}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white hover:bg-rose-50 border border-[#DDE2EC] text-xs font-medium text-[#C43C46] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus</span>
            </button>
          )}
        </div>
      </div>

      {photoSuccess && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[#16835B] text-xs flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{photoSuccess}</span>
        </div>
      )}

      {photoError && (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-[#C43C46] text-xs flex items-center gap-2 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{photoError}</span>
        </div>
      )}

      {/* Profile Form */}
      <div className="bg-white p-6 rounded-xl border border-[#DDE2EC] space-y-5">
        <div className="border-b border-slate-100 pb-3.5">
          <h2 className="font-heading text-base font-bold text-[#101D42]">
            Informasi Data Diri
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Pastikan penulisan nama sesuai dokumen identitas (KTP atau Paspor).
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#101D42]">
                Nama Lengkap (Sesuai KTP/Paspor)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Nama Lengkap"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F6F7F9] border border-[#DDE2EC] text-xs sm:text-[13px] text-[#171C29] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#101D42]">
                Alamat Email Login
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={profile?.email || ''}
                  disabled
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-slate-100 border border-[#DDE2EC] text-xs sm:text-[13px] text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#101D42]">
                Departemen &amp; Posisi Kerja
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Contoh: F&B Service, Housekeeping, Culinary"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F6F7F9] border border-[#DDE2EC] text-xs sm:text-[13px] text-[#171C29] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#101D42]">
                Nomor WhatsApp / HP
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F6F7F9] border border-[#DDE2EC] text-xs sm:text-[13px] text-[#171C29] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-semibold text-[#101D42]">
                Tanggal Lahir (Opsional)
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F6F7F9] border border-[#DDE2EC] text-xs sm:text-[13px] text-[#171C29] focus:outline-none focus:bg-white focus:border-[#2949B8] focus:ring-2 focus:ring-[#2949B8]/15 transition-all"
                />
              </div>
            </div>
          </div>

          {saveSuccess && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-[#16835B] text-xs flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Data profil berhasil disimpan.</span>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-xs sm:text-[13px] text-white bg-[#2949B8] hover:bg-[#1E3A9A] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
