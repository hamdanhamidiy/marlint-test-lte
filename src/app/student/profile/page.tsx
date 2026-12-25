'use client';

import React, { useState, useRef } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { supabase } from '@/lib/supabase/client';
import CrewBadge from '@/components/three/CrewBadge';
import DotSea from '@/components/motion/DotSea';
import { LEVEL_NAMES } from '@/lib/packages';
import { PageHeader } from '@/components/student';
import { Field, FormError } from '@/components/auth/AuthShell';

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
  const levelCode = (profile?.level_code || 'A1').toUpperCase();

  return (
    <div className="min-w-0 space-y-10">
      <PageHeader title="Profil" description="Nama di halaman ini tercetak di kartu kru dan sertifikat Anda." />

      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.25fr]">
        <section aria-label="Kartu kru" className="relative isolate overflow-hidden rounded-[clamp(1.5rem,2.6vw,2.5rem)] bg-sky-100 pb-6">
          <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 text-sky-300">
            <DotSea />
          </div>
          <CrewBadge
            hint={false}
            className="h-[31rem] sm:h-[36rem]"
            name={fullName.trim() || displayName}
            role={jobTitle.trim() || 'Peserta LTE Cruise'}
            level={levelCode}
            levelName={LEVEL_NAMES[levelCode]}
            photoUrl={profile?.photo_url}
            seed={user?.id || 'peserta'}
          />
          <div className="relative flex flex-wrap items-center justify-center gap-3 px-6">
            <button type="button" onClick={handleSelectPhoto} disabled={uploadingPhoto} className="btn btn-sm btn-white">
              {uploadingPhoto ? 'Mengunggah…' : profile?.photo_url ? 'Ganti foto' : 'Unggah foto'}
            </button>
            {profile?.photo_url && (
              <button type="button" onClick={handleRemovePhoto} disabled={uploadingPhoto} className="btn btn-sm btn-ghost-danger">
                Hapus foto
              </button>
            )}
          </div>
          <div className="relative space-y-3 px-6 pt-4 empty:hidden">
            {photoSuccess && (
              <p role="status" className="rounded-2xl bg-pass-wash px-4 py-3 font-medium text-pass">
                {photoSuccess}
              </p>
            )}
            {photoError && <FormError>{photoError}</FormError>}
          </div>
        </section>

        <div className="space-y-8">
          <form onSubmit={handleSave} className="lg:py-4">
            <h2 className="wide text-title text-hull">Data diri</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field
                  id="nama"
                  label="Nama lengkap"
                  hint="Tulis sesuai paspor atau KTP."
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <Field
                id="posisi"
                label="Posisi atau departemen"
                type="text"
                placeholder="Misalnya housekeeping"
                autoComplete="organization-title"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
              />
              <Field
                id="telepon"
                label="Nomor WhatsApp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0812…"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
              <Field
                id="lahir"
                label="Tanggal lahir (boleh dikosongkan)"
                type="date"
                autoComplete="bday"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
              <Field id="email" label="Email masuk" type="email" value={profile?.email || ''} readOnly disabled className="opacity-70" />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button type="submit" disabled={saving} className="btn">
                {saving ? 'Menyimpan…' : 'Simpan perubahan'}
              </button>
              {saveSuccess && (
                <p role="status" className="font-medium text-pass">
                  Perubahan tersimpan.
                </p>
              )}
            </div>
          </form>

          <button
            type="button"
            onClick={() => signOut()}
            className="min-h-[44px] text-sm font-semibold text-fail underline underline-offset-4"
          >
            Keluar dari akun
          </button>
        </div>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/jpg, image/webp"
        onChange={handlePhotoChange}
        className="hidden"
      />
    </div>
  );
}
