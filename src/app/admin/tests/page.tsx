'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { CheckCircle2, Plus, Trash2, Copy, X, Search, Filter, AlertTriangle } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/student';
import Skeleton from '@/components/ui/Skeleton';
import StatRow from '@/components/admin/StatRow';
import FilterPills from '@/components/ui/FilterPills';
import SearchField from '@/components/ui/SearchField';
import Toggle from '@/components/admin/Toggle';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { EXAM_FORMAT, PACKAGES, type PackageInfo } from '@/lib/packages';

// Data cadangan 10 paket kalau tabel marlint_tests kosong. Nama ikut PACKAGES.
const SEED_DIFFICULTY: Record<PackageInfo['level'], string> = { A2: 'Elementary', B1: 'Intermediate', B2: 'Upper-Intermediate' };
const DEFAULT_TESTS_SEED: MarlintTest[] = PACKAGES.map((item) => ({
  id: `test-${item.number}`,
  test_number: item.number,
  test_name: `Marlins Test ${item.number} - ${item.exam}`,
  description: item.summary,
  duration: EXAM_FORMAT.minutes,
  total_questions: EXAM_FORMAT.questions,
  passing_grade: EXAM_FORMAT.passing,
  difficulty_level: SEED_DIFFICULTY[item.level],
  is_free: item.number === 1,
  price: item.number === 1 ? 0 : 49000,
  currency: 'IDR',
  question_composition: { grammar: 15, vocabulary: 15, time_and_numbers: 10, reading: 10, listening: 10 },
  icon_url: null,
  color: '#0B5EA8',
  is_active: true,
  display_order: item.number,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}));

export default function AdminTestsPage() {
  const [tests, setTests] = useState<MarlintTest[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'free' | 'paid'>('all');
  const [sortBy, setSortBy] = useState<'number-asc' | 'number-desc' | 'price-asc' | 'price-desc'>('number-asc');

  // Modals State
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [selectedTest, setSelectedTest] = useState<MarlintTest | null>(null);
  const [deleteConfirmTest, setDeleteConfirmTest] = useState<MarlintTest | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    test_number: 1,
    test_name: '',
    description: '',
    duration: 60,
    total_questions: 60,
    passing_grade: 70,
    difficulty_level: 'Intermediate',
    is_free: false,
    price: 49000,
    is_active: true,
  });

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
    }, 3500);
  };

  const loadTests = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('marlint_tests')
        .select('*')
        .order('test_number', { ascending: true });

      if (data && data.length > 0) {
        const adjusted = data.map((t) => {
          if (t.test_number <= 10 && (!t.total_questions || t.total_questions < 60)) {
            return { ...t, total_questions: 60 };
          }
          return t;
        });
        setTests(adjusted as MarlintTest[]);
      } else {
        // Use initial standard seeds
        setTests(DEFAULT_TESTS_SEED);
      }
    } catch (err) {
      console.error('Error loading tests for admin:', err);
      setTests(DEFAULT_TESTS_SEED);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTests();

    const channel = supabase
      .channel('admin_tests_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'marlint_tests' },
        () => {
          loadTests();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Filter & Search Logic
  const filteredTests = useMemo(() => {
    return tests
      .filter((t) => {
        const matchesSearch =
          t.test_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
          t.test_number.toString().includes(searchTerm);

        if (!matchesSearch) return false;

        if (statusFilter === 'active') return t.is_active;
        if (statusFilter === 'inactive') return !t.is_active;
        if (statusFilter === 'free') return t.is_free;
        if (statusFilter === 'paid') return !t.is_free;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'number-asc') return a.test_number - b.test_number;
        if (sortBy === 'number-desc') return b.test_number - a.test_number;
        if (sortBy === 'price-asc') return (a.price || 0) - (b.price || 0);
        if (sortBy === 'price-desc') return (b.price || 0) - (a.price || 0);
        return 0;
      });
  }, [tests, searchTerm, statusFilter, sortBy]);

  // Statistics Summary
  const stats = useMemo(() => {
    const total = tests.length;
    const active = tests.filter((t) => t.is_active).length;
    const free = tests.filter((t) => t.is_free).length;
    const totalQuestions = tests.reduce((acc, curr) => acc + (curr.total_questions || 60), 0);
    return { total, active, free, totalQuestions };
  }, [tests]);

  // Open Create Modal
  const handleOpenCreate = () => {
    const maxTestNum = tests.reduce((max, t) => Math.max(max, t.test_number || 0), 0);
    const nextNum = maxTestNum + 1;

    setFormData({
      test_number: nextNum,
      test_name: `Marlins Test ${nextNum} - Hotel Department Package`,
      description: 'Simulasi Marlins Test LTE Cruise.',
      duration: 60,
      total_questions: 60,
      passing_grade: 70,
      difficulty_level: 'Intermediate',
      is_free: false,
      price: 49000,
      is_active: true,
    });
    setFormError(null);
    setSelectedTest(null);
    setModalMode('create');
  };

  // Open Edit Modal
  const handleOpenEdit = (test: MarlintTest) => {
    setSelectedTest(test);
    setFormData({
      test_number: test.test_number,
      test_name: test.test_name,
      description: test.description || '',
      duration: test.duration || 60,
      total_questions: test.total_questions || 60,
      passing_grade: test.passing_grade || 70,
      difficulty_level: test.difficulty_level || 'Intermediate',
      is_free: Boolean(test.is_free),
      price: test.price || 0,
      is_active: Boolean(test.is_active),
    });
    setFormError(null);
    setModalMode('edit');
  };

  // Handle Save (Create or Update)
  const handleSaveTest = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.test_name.trim()) {
      setFormError('Nama paket ujian tidak boleh kosong.');
      return;
    }

    try {
      setSaving(true);
      setFormError(null);

      if (modalMode === 'create') {
        const newPackage: Partial<MarlintTest> = {
          test_number: Number(formData.test_number),
          test_name: formData.test_name.trim(),
          description: formData.description.trim(),
          duration: Number(formData.duration),
          total_questions: Number(formData.total_questions),
          passing_grade: Number(formData.passing_grade),
          difficulty_level: formData.difficulty_level,
          is_free: formData.is_free,
          price: formData.is_free ? 0 : Number(formData.price),
          currency: 'IDR',
          question_composition: { grammar: 15, vocabulary: 15, time_and_numbers: 10, reading: 10, listening: 10 },
          color: '#0B5EA8',
          is_active: formData.is_active,
          display_order: Number(formData.test_number),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { data, error } = await supabase
          .from('marlint_tests')
          .insert(newPackage)
          .select();

        if (error) {
          console.warn('Supabase insert warning, updating local state:', error);
          const localItem: MarlintTest = {
            ...newPackage,
            id: `local-test-${Date.now()}`,
          } as MarlintTest;
          setTests((prev) => [...prev, localItem].sort((a, b) => a.test_number - b.test_number));
        } else if (data && data[0]) {
          setTests((prev) => [...prev, data[0] as MarlintTest].sort((a, b) => a.test_number - b.test_number));
        }

        showToast(`Paket Ujian #${formData.test_number} berhasil dibuat.`);
      } else if (modalMode === 'edit' && selectedTest) {
        const updatedFields = {
          test_number: Number(formData.test_number),
          test_name: formData.test_name.trim(),
          description: formData.description.trim(),
          duration: Number(formData.duration),
          total_questions: Number(formData.total_questions),
          passing_grade: Number(formData.passing_grade),
          difficulty_level: formData.difficulty_level,
          is_free: formData.is_free,
          price: formData.is_free ? 0 : Number(formData.price),
          is_active: formData.is_active,
          updated_at: new Date().toISOString(),
        };

        const { error } = await supabase
          .from('marlint_tests')
          .update(updatedFields)
          .eq('id', selectedTest.id);

        if (error) {
          console.warn('Supabase update warning, updating local state:', error);
        }

        setTests((prev) =>
          prev.map((t) => (t.id === selectedTest.id ? ({ ...t, ...updatedFields } as MarlintTest) : t))
        );

        showToast(`Konfigurasi Paket #${formData.test_number} berhasil diperbarui.`);
      }

      setModalMode(null);
      setSelectedTest(null);
    } catch (err: any) {
      console.error('Error saving test package:', err);
      setFormError(err.message || 'Gagal menyimpan konfigurasi ujian.');
    } finally {
      setSaving(false);
    }
  };

  // Toggle Active Status Instantly
  const handleToggleActive = async (test: MarlintTest) => {
    const newStatus = !test.is_active;

    setTests((prev) =>
      prev.map((t) => (t.id === test.id ? { ...t, is_active: newStatus } : t))
    );

    try {
      await supabase
        .from('marlint_tests')
        .update({ is_active: newStatus, updated_at: new Date().toISOString() })
        .eq('id', test.id);

      showToast(`Paket #${test.test_number} sekarang ${newStatus ? 'AKTIF' : 'NONAKTIF'}.`);
    } catch (err) {
      console.error('Error toggling test status:', err);
    }
  };

  // Duplicate Package
  const handleDuplicateTest = async (test: MarlintTest) => {
    const maxTestNum = tests.reduce((max, t) => Math.max(max, t.test_number || 0), 0);
    const nextNum = maxTestNum + 1;

    const duplicatedItem: Partial<MarlintTest> = {
      test_number: nextNum,
      test_name: `${test.test_name.replace(/Marlins Test \d+ - /i, '')} (Salinan #${nextNum})`,
      description: test.description,
      duration: test.duration,
      total_questions: test.total_questions,
      passing_grade: test.passing_grade,
      difficulty_level: test.difficulty_level,
      is_free: test.is_free,
      price: test.price,
      currency: test.currency,
      question_composition: test.question_composition,
      color: test.color,
      is_active: false, // Default duplicated is draft/inactive
      display_order: nextNum,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      const { data, error } = await supabase
        .from('marlint_tests')
        .insert(duplicatedItem)
        .select();

      if (data && data[0]) {
        setTests((prev) => [...prev, data[0] as MarlintTest].sort((a, b) => a.test_number - b.test_number));
      } else {
        const localCopy: MarlintTest = {
          ...duplicatedItem,
          id: `local-copy-${Date.now()}`,
        } as MarlintTest;
        setTests((prev) => [...prev, localCopy].sort((a, b) => a.test_number - b.test_number));
      }

      showToast(`Berhasil menduplikasi Paket #${test.test_number} menjadi Paket #${nextNum}.`);
    } catch (err) {
      console.error('Error duplicating test:', err);
    }
  };

  // Delete Test Package
  const handleDeleteTest = async () => {
    if (!deleteConfirmTest) return;

    try {
      setSaving(true);
      await supabase.from('marlint_tests').delete().eq('id', deleteConfirmTest.id);

      setTests((prev) => prev.filter((t) => t.id !== deleteConfirmTest.id));
      showToast(`Paket #${deleteConfirmTest.test_number} telah berhasil dihapus.`);
      setDeleteConfirmTest(null);
    } catch (err: any) {
      console.error('Error deleting test:', err);
      setTests((prev) => prev.filter((t) => t.id !== deleteConfirmTest.id));
      setDeleteConfirmTest(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-full bg-hull text-white text-sm font-semibold shadow-2xl slide-in-from-top-3 border border-slate-800">
          <CheckCircle2 className="w-4 h-4 text-pass shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <PageHeader
        title="Kelola ujian"
        description="Nama, harga, batas lulus, dan status tiap paket yang dilihat siswa."
        actions={
          <>
            <Link href="/admin/questions" className="btn btn-ghost">
              Bank soal
            </Link>
            <button type="button" onClick={handleOpenCreate} className="btn">
              <Plus className="h-[18px] w-[18px]" />
              Tambah paket
            </button>
          </>
        }
      />

      <StatRow
        items={[
          { label: 'Paket ujian', value: stats.total },
          { label: 'Aktif', value: stats.active },
          { label: 'Soal terhubung', value: stats.totalQuestions },
          { label: 'Paket gratis', value: stats.free },
        ]}
      />

      <div className="flex flex-col gap-3">
        <FilterPills
          label="Saring paket"
          items={[
            { key: 'all', label: 'Semua' },
            { key: 'active', label: 'Aktif' },
            { key: 'inactive', label: 'Nonaktif' },
            { key: 'free', label: 'Gratis' },
            { key: 'paid', label: 'Berbayar' },
          ]}
          value={statusFilter}
          onChange={setStatusFilter}
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <SearchField
            id="cari-paket-admin"
            label="Cari paket"
            placeholder="Cari nama atau nomor paket"
            value={searchTerm}
            onChange={setSearchTerm}
            className="sm:w-80"
          />
          <select
            aria-label="Urutkan paket"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="field field-sm sm:w-60"
          >
            <option value="number-asc">Nomor paket, 1 ke 10</option>
            <option value="number-desc">Nomor paket, 10 ke 1</option>
            <option value="price-desc">Harga tertinggi</option>
            <option value="price-asc">Harga terendah</option>
          </select>
        </div>
      </div>

      {/* Tests Listing Cards */}
      {loading ? (
        <Skeleton className="h-96" label="Memuat paket" />
      ) : filteredTests.length === 0 ? (
        <EmptyState title="Tidak ada paket yang cocok" description="Ubah saringan atau kata pencarian Anda." />
      ) : (
        <ul className="overflow-hidden rounded-3xl border border-line bg-white">
          {filteredTests.map((test) => (
            <li
              key={test.id}
              className="grid items-center gap-x-5 gap-y-4 border-b border-line p-4 last:border-b-0 sm:grid-cols-[7.5rem_1fr] xl:grid-cols-[7.5rem_1fr_auto]"
            >
              <DepartmentArt
                number={test.test_number}
                className={`hidden aspect-[4/3] rounded-2xl sm:block ${test.is_active ? '' : 'opacity-50 grayscale'}`}
                sizes="120px"
              />
              <div className="min-w-0">
                <p className="text-sm text-ink-3">
                  Paket {test.test_number}, {test.total_questions >= 60 ? test.total_questions : 60} soal, lulus mulai {test.passing_grade}
                </p>
                <h3 className="mt-0.5 text-lg font-semibold leading-snug tracking-[-0.018em] text-hull">
                  {test.test_name.replace('Marlint', 'Marlins')}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className={`tag font-data ${test.is_free ? 'bg-pass-wash text-pass' : 'bg-sky-100 text-hull'}`}>
                    {test.is_free ? 'Gratis' : formatPriceIDR(test.price)}
                  </span>
                  <Toggle on={test.is_active} onChange={() => handleToggleActive(test)} label={`Status paket ${test.test_number}`} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:col-span-2 xl:col-span-1 xl:pr-2">
                <button type="button" onClick={() => handleOpenEdit(test)} className="btn btn-sm btn-hull">
                  Atur paket
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicateTest(test)}
                  className="icon-btn"
                  aria-label={`Duplikat paket ${test.test_number}`}
                  title="Duplikat paket"
                >
                  <Copy className="h-[18px] w-[18px]" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmTest(test)}
                  className="icon-btn icon-btn-danger"
                  aria-label={`Hapus paket ${test.test_number}`}
                  title="Hapus paket"
                >
                  <Trash2 className="h-[18px] w-[18px]" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* CREATE & EDIT MODAL */}
      {modalMode && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-lg w-full p-6 sm:p-8 rounded-window modal-panel border border-line space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-line">
              <div className="space-y-0.5">
                <h3 className="wide text-2xl text-hull">
                  {modalMode === 'create' ? 'Tambah Paket Ujian Baru' : `Konfigurasi Paket #${formData.test_number}`}
                </h3>
                <p className="text-sm text-ink-2 font-medium">
                  {modalMode === 'create'
                    ? 'Buat paket ujian baru untuk siswa LTE Cruise.'
                    : 'Perbarui parameter soal, kelulusan, dan tarif paket.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTest} className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="space-y-1 col-span-1">
                  <label className="block text-sm font-semibold text-hull">Nomor Paket:</label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    required
                    value={formData.test_number}
                    onChange={(e) => setFormData({ ...formData, test_number: Number(e.target.value) })}
                    className="field field-sm font-data"
                  />
                </div>

                <div className="space-y-1 col-span-3">
                  <label className="block text-sm font-semibold text-hull">Nama Paket Ujian:</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Marlins Test 11: Spa & Wellness"
                    value={formData.test_name}
                    onChange={(e) => setFormData({ ...formData, test_name: e.target.value })}
                    className="field field-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-semibold text-hull">Deskripsi Singkat:</label>
                <textarea
                  rows={2}
                  placeholder="Ringkasan cakupan materi dan kompetensi yang diuji..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="field field-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Total Soal:</label>
                  <input
                    type="number"
                    min={10}
                    max={120}
                    required
                    value={formData.total_questions}
                    onChange={(e) => setFormData({ ...formData, total_questions: Number(e.target.value) })}
                    className="field field-sm font-data"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Passing Grade (%):</label>
                  <input
                    type="number"
                    min={40}
                    max={100}
                    required
                    value={formData.passing_grade}
                    onChange={(e) => setFormData({ ...formData, passing_grade: Number(e.target.value) })}
                    className="field field-sm font-data"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Tingkat Kesulitan:</label>
                  <select
                    value={formData.difficulty_level}
                    onChange={(e) => setFormData({ ...formData, difficulty_level: e.target.value })}
                    className="field field-sm"
                  >
                    <option value="Foundation">Foundation</option>
                    <option value="Elementary">Elementary</option>
                    <option value="Pre-Intermediate">Pre-Intermediate</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Capstone">Capstone</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Tipe Akses Paket:</label>
                  <div className="flex items-center gap-4 pt-1.5">
                    <label className="flex items-center gap-1.5 text-sm text-hull font-semibold cursor-pointer">
                      <input
                        type="radio"
                        name="is_free"
                        checked={formData.is_free}
                        onChange={() => setFormData({ ...formData, is_free: true, price: 0 })}
                      />
                      <span>Gratis</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-sm text-hull font-semibold cursor-pointer">
                      <input
                        type="radio"
                        name="is_free"
                        checked={!formData.is_free}
                        onChange={() => setFormData({ ...formData, is_free: false, price: 49000 })}
                      />
                      <span>Berbayar</span>
                    </label>
                  </div>
                </div>

                {!formData.is_free && (
                  <div className="space-y-1">
                    <label className="block text-sm font-semibold text-hull">Tarif Harga (IDR):</label>
                    <input
                      type="number"
                      min={1000}
                      step={1000}
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                      className="field field-sm font-data"
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-line flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm font-semibold text-hull cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-4 h-4 rounded text-signal"
                  />
                  <span>Aktifkan Paket (Tersedia dan dapat dikerjakan siswa)</span>
                </label>
              </div>

              {formError && (
                <p className="text-sm text-fail bg-fail-wash p-3 rounded-xl border border-transparent font-medium">
                  {formError}
                </p>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="btn btn-sm btn-ghost flex-1"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-sm btn-hull flex-1"
                >
                  {saving ? 'Menyimpan...' : modalMode === 'create' ? 'Buat Paket Ujian' : 'Simpan Konfigurasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmTest && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-sm w-full p-6 rounded-window modal-panel border border-line space-y-4 text-center">
            <div className="w-12 h-12 rounded-xl bg-fail-wash text-fail border border-transparent flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="wide text-2xl text-hull">
                Hapus Paket Ujian #{deleteConfirmTest.test_number}?
              </h3>
              <p className="text-sm text-ink-2 font-medium leading-relaxed">
                Tindakan ini akan menghapus paket <strong>{deleteConfirmTest.test_name}</strong> dari daftar ujian siswa.
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmTest(null)}
                className="btn btn-sm btn-ghost flex-1"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteTest}
                disabled={saving}
                className="btn btn-sm btn-danger flex-1"
              >
                {saving ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
