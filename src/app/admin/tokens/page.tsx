'use client';

import React, { useEffect, useState } from 'react';
import { KeyRound, Plus, Copy, Check, X, Sparkles, Search, Trash2, AlertTriangle } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/student';
import Skeleton from '@/components/ui/Skeleton';
import StatRow from '@/components/admin/StatRow';
import FilterPills from '@/components/ui/FilterPills';
import SearchField from '@/components/ui/SearchField';
import { supabase } from '@/lib/supabase/client';
import { formatDateIndo } from '@/lib/utils';

export default function AdminTokensPage() {
  const [tokens, setTokens] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Filter & Search states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'exhausted'>('all');

  // Form states
  const [planType, setPlanType] = useState('full_access');
  const [maxTestNumber, setMaxTestNumber] = useState(10);
  const [maxUsage, setMaxUsage] = useState(1);
  const [organization, setOrganization] = useState('');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadTokens = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('access_tokens')
        .select('*')
        .order('created_at', { ascending: false });

      if (data) {
        setTokens(data);
      }
    } catch (err) {
      console.error('Error loading tokens:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTokens();

    const channel = supabase
      .channel('admin_tokens_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'access_tokens' },
        () => {
          loadTokens();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleApplyPreset = (preset: 'single' | 'class' | 'institution') => {
    if (preset === 'single') {
      setMaxUsage(1);
      setDescription('Voucher Mandiri Siswa');
    } else if (preset === 'class') {
      setMaxUsage(30);
      setDescription('Batch Ujian Kelas Siswa LTE Cruise (30 Siswa)');
    } else if (preset === 'institution') {
      setMaxUsage(100);
      setDescription('Lisensi Lembaga Sekolah Perhotelan & Kapal Pesiar (100 Siswa)');
    }
  };

  const handleIssueToken = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIssuing(true);
      setErrorMsg(null);

      const { data, error } = await supabase.rpc('issue_access_token', {
        p_plan_type: planType,
        p_max_test_number: Number(maxTestNumber),
        p_max_usage: Number(maxUsage),
        p_organization: organization.trim() || null,
        p_description: description.trim() || null,
      });

      if (error) {
        setErrorMsg(error.message || 'Gagal menerbitkan token.');
        return;
      }

      if (data && data.token_code) {
        setGeneratedCode(data.token_code);
        await loadTokens();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setIssuing(false);
    }
  };

  const handleDeleteToken = async (id: string) => {
    try {
      setDeleting(true);
      const { error } = await supabase.from('access_tokens').delete().eq('id', id);
      if (error) throw error;
      setDeleteConfirmId(null);
      await loadTokens();
    } catch (err: any) {
      alert('Gagal menghapus token: ' + err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredTokens = tokens.filter((tok) => {
    const isExhausted = tok.used_count >= tok.max_usage;
    if (statusFilter === 'active' && isExhausted) return false;
    if (statusFilter === 'exhausted' && !isExhausted) return false;

    if (!search) return true;
    const s = search.toLowerCase();
    return (
      (tok.token_prefix && tok.token_prefix.toLowerCase().includes(s)) ||
      (tok.organization && tok.organization.toLowerCase().includes(s)) ||
      (tok.description && tok.description.toLowerCase().includes(s)) ||
      (tok.plan_type && tok.plan_type.toLowerCase().includes(s))
    );
  });

  const totalIssued = tokens.length;
  const totalActiveTokens = tokens.filter((t) => t.used_count < t.max_usage).length;
  const totalUsedSessions = tokens.reduce((acc, curr) => acc + (curr.used_count || 0), 0);

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title="Token akses"
        description="Kode voucher untuk kelas, sekolah, atau siswa tertentu. Satu kode bisa dipakai beberapa orang."
        actions={
          <button
            type="button"
            onClick={() => {
              setGeneratedCode(null);
              setModalOpen(true);
            }}
            className="btn"
          >
            <Plus className="h-[18px] w-[18px]" />
            Terbitkan token
          </button>
        }
      />

      <StatRow
        items={[
          { label: 'Voucher diterbitkan', value: totalIssued },
          { label: 'Masih aktif', value: totalActiveTokens },
          { label: 'Sudah dipakai', value: totalUsedSessions, note: 'kali, dari semua voucher' },
        ]}
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterPills
          label="Saring token"
          items={[
            { key: 'all', label: `Semua (${tokens.length})` },
            { key: 'active', label: `Aktif (${totalActiveTokens})` },
            { key: 'exhausted', label: `Habis (${tokens.length - totalActiveTokens})` },
          ]}
          value={statusFilter}
          onChange={setStatusFilter}
        />
        <SearchField id="cari-token" label="Cari token" placeholder="Cari instansi atau keterangan" value={search} onChange={setSearch} />
      </div>

      {/* Tokens List Cards */}
      {loading ? (
        <Skeleton className="h-96" label="Memuat token" />
      ) : filteredTokens.length === 0 ? (
        <EmptyState title="Belum ada token" description="Terbitkan token pertama untuk kelas atau siswa Anda." />
      ) : (
        <ul className="overflow-hidden rounded-3xl border border-line bg-white">
          {filteredTokens.map((tok, i) => {
            const isExhausted = tok.used_count >= tok.max_usage;
            const usagePercent = Math.min(100, Math.round(((tok.used_count || 0) / (tok.max_usage || 1)) * 100));
            return (
              <li
                key={tok.id}
                className="settle-in grid items-center gap-x-8 gap-y-4 border-b border-line p-5 last:border-b-0 sm:p-6 lg:grid-cols-[1.2fr_1fr_auto]"
                style={{ '--delay': `${Math.min(i, 8) * 45}ms` } as React.CSSProperties}
              >
                <div className="min-w-0">
                  <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-semibold tracking-[-0.018em] text-hull">
                    {tok.organization || tok.description || 'Token mandiri'}
                    <span className={`tag tracking-normal ${isExhausted ? 'bg-sky-100 text-ink-2' : 'bg-pass-wash text-pass'}`}>
                      {isExhausted ? 'Habis' : 'Aktif'}
                    </span>
                  </h3>
                  <p className="mt-1 text-[0.95rem] text-ink-2">
                    <span className="font-data">{tok.token_prefix || 'MLT-****'}</span>, membuka Test 1 sampai {tok.max_test_number}
                  </p>
                  <p className="text-sm text-ink-3">Diterbitkan {formatDateIndo(tok.created_at)}</p>
                </div>
                <div>
                  <p className="font-data flex items-baseline justify-between gap-4 text-[0.95rem] text-ink-2">
                    <span>
                      Dipakai <strong className="font-semibold text-hull">{tok.used_count}</strong> dari {tok.max_usage}
                    </span>
                    <span>{usagePercent}%</span>
                  </p>
                  <span aria-hidden="true" className="mt-2 block h-2.5 overflow-hidden rounded-full bg-sky-100">
                    <span
                      className={`fill-bar block h-full rounded-full ${isExhausted ? 'bg-sky-400' : 'bg-signal'}`}
                      style={{ width: `${usagePercent}%` }}
                    />
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(tok.id)}
                  className="icon-btn icon-btn-danger"
                  aria-label="Hapus token ini"
                  title="Hapus token"
                >
                  <Trash2 className="h-[18px] w-[18px]" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-sm w-full p-6 sm:p-7 rounded-window modal-panel border border-line space-y-4 text-center">
            <div className="w-14 h-14 rounded-xl bg-fail-wash text-fail flex items-center justify-center mx-auto border border-transparent">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="wide text-2xl text-hull">
                Hapus / Cabut Token Ini?
              </h3>
              <p className="text-sm text-ink-2 leading-relaxed">
                Token ini akan dinonaktifkan permanen dan tidak dapat lagi digunakan oleh siswa untuk membuka paket ujian.
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="btn btn-sm btn-ghost flex-1"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => handleDeleteToken(deleteConfirmId)}
                className="btn btn-sm btn-danger flex-1"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Issue Token */}
      {modalOpen && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hull-deep/60 animate-page-enter duration-150">
          <div className="bg-white max-w-lg w-full p-6 sm:p-8 rounded-window modal-panel border border-line space-y-5">
            <div className="flex items-center justify-between pb-3.5 border-b border-line">
              <div className="flex items-center gap-2 text-warn font-semibold text-base">
                <KeyRound className="w-5 h-5 text-warn" />
                <span className="wide text-2xl text-hull">Terbitkan Token Akses Baru</span>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {generatedCode ? (
              <div className="space-y-4 text-center py-2">
                <div className="w-14 h-14 rounded-xl bg-pass-wash text-pass flex items-center justify-center mx-auto border border-transparent">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="wide text-2xl text-hull">Token Berhasil Dibuat!</h3>
                  <p className="text-sm text-ink-2 leading-relaxed">
                    Salin dan simpan kode token ini sekarang. Demi keamanan, kode lengkap hanya ditampilkan satu kali.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-warn-wash border border-transparent flex items-center justify-between gap-3">
                  <span className="font-data text-base sm:text-lg font-semibold text-warn">
                    {generatedCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(generatedCode, 'new')}
                    className="btn btn-sm btn-hull"
                  >
                    {copiedId === 'new' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedId === 'new' ? 'Tersalin' : 'Salin Token'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-sm btn-ghost w-full"
                >
                  Tutup Jendela
                </button>
              </div>
            ) : (
              <form onSubmit={handleIssueToken} className="space-y-4">
                {/* Presets Row */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-hull">Pilih Preset Cepat:</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleApplyPreset('single')}
                      className="btn btn-sm btn-ghost"
                    >
                      1 Siswa (1x)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset('class')}
                      className="btn btn-sm btn-ghost"
                    >
                      Kelas (30x)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset('institution')}
                      className="btn btn-sm btn-ghost"
                    >
                      Institusi (100x)
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Tipe Paket:</label>
                  <select
                    value={planType}
                    onChange={(e) => setPlanType(e.target.value)}
                    className="field field-sm"
                  >
                    <option value="full_access">Full Access (Semua Paket Tes)</option>
                    <option value="basic">Basic Plan (Tes 1-3)</option>
                    <option value="premium">Premium Enterprise</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-sm font-semibold text-hull">Maksimum Nomor Tes:</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={maxTestNumber}
                      onChange={(e) => setMaxTestNumber(Number(e.target.value))}
                      required
                      className="field field-sm font-data"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-semibold text-hull">Batas Kuota Pemakaian:</label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={maxUsage}
                      onChange={(e) => setMaxUsage(Number(e.target.value))}
                      required
                      className="field field-sm font-data"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Nama Instansi / Akademi (Opsional):</label>
                  <input
                    type="text"
                    placeholder="Contoh: SMK Perhotelan Kediri"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="field field-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Catatan / Deskripsi:</label>
                  <textarea
                    rows={2}
                    placeholder="Catatan batch penerbitan token..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="field field-sm"
                  />
                </div>

                {errorMsg && (
                  <p className="text-sm text-fail bg-fail-wash p-2.5 rounded-xl border border-transparent font-medium">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={issuing}
                  className="btn btn-sm btn-hull w-full"
                >
                  {issuing ? 'Menerbitkan...' : 'Terbitkan token'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
