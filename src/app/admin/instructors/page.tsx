'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, Check } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { EmptyState, PageHeader } from '@/components/student';
import Skeleton from '@/components/ui/Skeleton';
import StatRow from '@/components/admin/StatRow';
import FilterPills from '@/components/ui/FilterPills';
import SearchField from '@/components/ui/SearchField';
import Toggle from '@/components/admin/Toggle';
import { supabase, authHeaders } from '@/lib/supabase/client';
import { UserProfile } from '@/lib/supabase/types';
import { formatDateIndo } from '@/lib/utils';

interface InstructorItem {
  id: string;
  full_name: string;
  email: string;
  phone_number: string | null;
  role: 'instructor' | 'admin';
  status: 'active' | 'inactive';
  job_title: string | null;
  specialization: 'fb' | 'housekeeping' | 'culinary' | 'frontoffice' | 'general';
  certificate_number: string | null;
  about: string | null;
  created_at: string;
}

export default function AdminInstructorsPage() {
  const { isSuperAdmin, profile } = useAuth();
  const [instructors, setInstructors] = useState<InstructorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formSpecialization, setFormSpecialization] = useState<'fb' | 'housekeeping' | 'culinary' | 'frontoffice' | 'general'>('general');
  const [formCertNumber, setFormCertNumber] = useState('');
  const [formJobTitle, setFormJobTitle] = useState('');
  const [formStatus, setFormStatus] = useState<'active' | 'inactive'>('active');
  const [formAbout, setFormAbout] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const loadInstructors = async () => {
    try {
      setLoading(true);

      // 1. Load from Supabase users where role is instructor
      const { data: dbData } = await supabase
        .from('users')
        .select('*')
        .in('role', ['instructor', 'admin'])
        .order('created_at', { ascending: false });

      const map = new Map<string, InstructorItem>();

      if (dbData && dbData.length > 0) {
        dbData.forEach((u: any) => {
          if (u.email) {
            map.set(u.email.toLowerCase(), {
              id: u.id,
              full_name: u.full_name || 'Instruktur Marlins',
              email: u.email || '',
              phone_number: u.phone_number,
              role: u.role || 'instructor',
              status: u.status || 'active',
              job_title: u.job_title || 'Instruktur Bahasa Inggris Perhotelan & Kapal Pesiar',
              specialization: 'general',
              certificate_number: 'IMO-6.09-ID',
              about: u.about,
              created_at: u.created_at || new Date().toISOString(),
            });
          }
        });
      }

      setInstructors(Array.from(map.values()));
    } catch (err) {
      console.error('Error loading instructors:', err);
      setInstructors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInstructors();

    const channel = supabase
      .channel('admin_instructors_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        () => {
          loadInstructors();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Daftar instruktur selalu dibaca ulang dari database; tidak ada salinan di browser.
  const saveToStorage = (_updatedList: InstructorItem[]) => {};

  const handleOpenAddModal = () => {
    setModalMode('add');
    setEditingId(null);
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormSpecialization('general');
    setFormCertNumber('IMO-6.09-ID-2026-');
    setFormJobTitle('Instruktur Bahasa Inggris Perhotelan & Kapal Pesiar');
    setFormStatus('active');
    setFormAbout('');
    setFormPassword('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (inst: InstructorItem) => {
    setModalMode('edit');
    setEditingId(inst.id);
    setFormName(inst.full_name);
    setFormEmail(inst.email);
    setFormPhone(inst.phone_number || '');
    setFormSpecialization(inst.specialization || 'general');
    setFormCertNumber(inst.certificate_number || '');
    setFormJobTitle(inst.job_title || '');
    setFormStatus(inst.status);
    setFormAbout(inst.about || '');
    setFormPassword('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSaveInstructor = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formName.trim()) {
      setFormError('Nama lengkap pengajar wajib diisi.');
      return;
    }
    if (!formEmail.trim() || !formEmail.includes('@')) {
      setFormError('Alamat email valid wajib diisi.');
      return;
    }

    if (modalMode === 'add') {
      // Check duplicate email
      if (instructors.some((i) => i.email.toLowerCase() === formEmail.trim().toLowerCase())) {
        setFormError('Alamat email sudah terdaftar untuk instruktur lain.');
        return;
      }

      if (formPassword.length < 10) {
        setFormError('Kata sandi awal minimal 10 karakter. Berikan kepada instruktur secara pribadi.');
        return;
      }
      const response = await fetch('/api/admin/instructors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({
          full_name: formName.trim(),
          email: formEmail.trim().toLowerCase(),
          password: formPassword,
          phone_number: formPhone.trim() || null,
          job_title: formJobTitle.trim() || null,
          about: formAbout.trim() || null,
          status: formStatus,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFormError(payload.error || 'Gagal membuat akun instruktur.');
        return;
      }
      await loadInstructors();
    } else if (modalMode === 'edit' && editingId) {
      // 1. Sync to Supabase
      try {
        await supabase
          .from('users')
          .update({
            full_name: formName.trim(),
            phone_number: formPhone.trim() || null,
            status: formStatus,
            job_title: formJobTitle.trim(),
            about: formAbout.trim() || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingId);
      } catch (dbErr) {
        console.warn('Supabase update instructor note:', dbErr);
      }

      const updated = instructors.map((inst) => {
        if (inst.id === editingId) {
          return {
            ...inst,
            full_name: formName.trim(),
            email: formEmail.trim().toLowerCase(),
            phone_number: formPhone.trim() || null,
            status: formStatus,
            job_title: formJobTitle.trim() || inst.job_title,
            specialization: formSpecialization,
            certificate_number: formCertNumber.trim() || null,
            about: formAbout.trim() || null,
          };
        }
        return inst;
      });

      setInstructors(updated);
      saveToStorage(updated);
    }

    setIsModalOpen(false);
  };

  const handleToggleStatus = async (instId: string) => {
    const inst = instructors.find((i) => i.id === instId);
    if (!inst) return;
    const nextStatus: 'active' | 'inactive' = inst.status === 'active' ? 'inactive' : 'active';

    try {
      await supabase
        .from('users')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', inst.id);
    } catch (dbErr) {
      console.warn('Supabase toggle instructor status note:', dbErr);
    }

    const updated = instructors.map((i) => (i.id === instId ? { ...i, status: nextStatus } : i));
    setInstructors(updated);
    saveToStorage(updated);
  };

  const handleDeleteInstructor = async (inst: InstructorItem) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus akun pengajar "${inst.full_name}" (${inst.email})?\nData akan dihapus dari direktori dan database Supabase.`)) {
      return;
    }

    try {
      // 1. Delete from Supabase users table
      try {
        await supabase.from('users').delete().eq('id', inst.id);
      } catch (dbErr) {
        console.warn('Supabase delete instructor note:', dbErr);
      }

      // 2. Remove from state
      const updated = instructors.filter((i) => i.id !== inst.id && i.email.toLowerCase() !== inst.email.toLowerCase());
      setInstructors(updated);
      saveToStorage(updated);

      alert(`Instruktur ${inst.full_name} berhasil dihapus dari database.`);
    } catch (err: any) {
      alert('Gagal menghapus instruktur: ' + err.message);
    }
  };

  const filteredInstructors = instructors.filter((inst) => {
    if (search.trim()) {
      const query = search.toLowerCase();
      const matchName = inst.full_name.toLowerCase().includes(query);
      const matchEmail = inst.email.toLowerCase().includes(query);
      const matchCert = inst.certificate_number?.toLowerCase().includes(query);
      if (!matchName && !matchEmail && !matchCert) return false;
    }

    if (statusFilter !== 'all' && inst.status !== statusFilter) return false;

    return true;
  });

  const totalCount = instructors.length;
  const activeCount = instructors.filter((i) => i.status === 'active').length;

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title="Instruktur"
        description="Pengajar LTE Cruise yang boleh mengelola soal, paket, dan token."
        actions={
          <button type="button" onClick={handleOpenAddModal} className="btn">
            <Plus className="h-[18px] w-[18px]" />
            Tambah instruktur
          </button>
        }
      />

      <StatRow
        items={[
          { label: 'Pengajar', value: totalCount },
          { label: 'Aktif', value: activeCount, note: 'bisa mengelola soal' },
          {
            label: 'Restoran, bar, front office',
            value: instructors.filter((i) => i.specialization === 'fb' || i.specialization === 'frontoffice' || i.specialization === 'general').length,
          },
          {
            label: 'Galley dan housekeeping',
            value: instructors.filter((i) => i.specialization === 'culinary' || i.specialization === 'housekeeping').length,
          },
        ]}
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterPills
          label="Saring instruktur"
          items={[
            { key: 'all', label: `Semua (${totalCount})` },
            { key: 'active', label: `Aktif (${activeCount})` },
            { key: 'inactive', label: `Nonaktif (${totalCount - activeCount})` },
          ]}
          value={statusFilter}
          onChange={setStatusFilter}
        />
        <SearchField id="cari-instruktur" label="Cari instruktur" placeholder="Cari nama atau email" value={search} onChange={setSearch} />
      </div>

      {/* Instructors List Grid */}
      {loading ? (
        <Skeleton className="h-96" label="Memuat instruktur" />
      ) : filteredInstructors.length === 0 ? (
        <EmptyState title="Tidak ada instruktur yang cocok" description="Ubah status atau kata pencarian Anda." />
      ) : (
        <ul className="overflow-hidden rounded-3xl border border-line bg-white">
          {filteredInstructors.map((inst, i) => (
            <li
              key={inst.id || inst.email}
              className="settle-in grid grid-cols-[3.25rem_1fr] items-center gap-x-4 gap-y-3 border-b border-line p-4 last:border-b-0 sm:px-6 lg:grid-cols-[3.25rem_1fr_auto]"
              style={{ '--delay': `${Math.min(i, 8) * 45}ms` } as React.CSSProperties}
            >
              <span
                aria-hidden="true"
                className={`grid h-[3.25rem] w-[3.25rem] place-items-center rounded-full text-lg font-semibold ${
                  inst.status === 'active' ? 'bg-hull text-white' : 'bg-sky-100 text-ink-2'
                }`}
              >
                {inst.full_name.charAt(0)}
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold leading-snug tracking-[-0.018em] text-hull">{inst.full_name}</h3>
                <p className="truncate text-[0.95rem] text-ink-2">
                  {[inst.job_title, inst.email, inst.phone_number].filter(Boolean).join(', ')}
                </p>
                {inst.certificate_number && <p className="font-data text-sm text-ink-3">Sertifikat {inst.certificate_number}</p>}
              </div>
              <div className="col-span-2 flex items-center gap-1 lg:col-span-1">
                <Toggle on={inst.status === 'active'} onChange={() => handleToggleStatus(inst.id)} label={`Status ${inst.full_name}`} />
                <button type="button" onClick={() => handleOpenEditModal(inst)} className="icon-btn" aria-label={`Ubah ${inst.full_name}`} title="Ubah data">
                  <Edit3 className="h-[18px] w-[18px]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteInstructor(inst)}
                  className="icon-btn icon-btn-danger"
                  aria-label={`Keluarkan ${inst.full_name}`}
                  title="Hapus instruktur"
                >
                  <Trash2 className="h-[18px] w-[18px]" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Add / Edit Instructor Modal - Oceanic Clean Style */}
      {isModalOpen && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-lg w-full p-6 sm:p-7 rounded-window modal-panel border border-line space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div>
                <span className="text-xs font-semibold text-signal block">
                  {modalMode === 'add' ? 'Registrasi Pengajar Baru' : 'Perbarui Data Pengajar'}
                </span>
                <h3 className="wide text-2xl text-hull">
                  {modalMode === 'add' ? 'Tambah instruktur' : 'Edit Data Instruktur'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-fail-wash border border-transparent text-fail text-sm font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveInstructor} className="space-y-4 text-sm">
              <div className="space-y-1">
                <label className="font-semibold text-hull">Nama Lengkap & Gelar *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Hendra Wijaya, S.Pd."
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="field field-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-hull">Email Login *</label>
                  <input
                    type="email"
                    required
                    disabled={modalMode === 'edit'}
                    placeholder="pengajar@marlins.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="field field-sm"
                  />
                </div>

                {modalMode === 'add' && (
                  <div className="space-y-1">
                    <label htmlFor="instructor-password" className="font-semibold text-hull">Kata sandi awal</label>
                    <input
                      id="instructor-password"
                      type="password"
                      required
                      minLength={10}
                      autoComplete="new-password"
                      placeholder="Minimal 10 karakter"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      className="field field-sm"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="font-semibold text-hull">Nomor Telepon / WA</label>
                  <input
                    type="tel"
                    placeholder="08123456789"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="field field-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-hull">Jabatan Penguji</label>
                  <input
                    type="text"
                    placeholder="Lead Instructor & Assessor"
                    value={formJobTitle}
                    onChange={(e) => setFormJobTitle(e.target.value)}
                    className="field field-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-hull">No. Sertifikat Penguji</label>
                  <input
                    type="text"
                    placeholder="IMO-6.09-ID-2026-001"
                    value={formCertNumber}
                    onChange={(e) => setFormCertNumber(e.target.value)}
                    className="field field-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-hull">Status Keaktifan</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="field field-sm"
                >
                  <option value="active">Aktif (Memiliki Hak Kelola Soal)</option>
                  <option value="inactive">Nonaktif (Akses Ditangguhkan)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-hull">Profil Singkat / Pengalaman Mengajar</label>
                <textarea
                  rows={2}
                  placeholder="Pengalaman mengajar bahasa Inggris perhotelan kapal pesiar..."
                  value={formAbout}
                  onChange={(e) => setFormAbout(e.target.value)}
                  className="field field-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-full text-sm font-semibold text-ink-2 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-sm btn-hull"
                >
                  {modalMode === 'add' ? 'Simpan Pengajar' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
