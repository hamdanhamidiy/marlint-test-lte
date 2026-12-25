'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Download, ShieldCheck, AlertCircle, X, Filter, Check } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/student';
import Skeleton from '@/components/ui/Skeleton';
import StatRow from '@/components/admin/StatRow';
import FilterPills from '@/components/ui/FilterPills';
import SearchField from '@/components/ui/SearchField';
import { PACKAGES } from '@/lib/packages';
import { supabase } from '@/lib/supabase/client';
import { formatPriceIDR, formatDateIndo } from '@/lib/utils';
import {
  grantTestEntitlement,
  revokeTestEntitlement,
  approveQrisPayment,
  rejectQrisPayment,
  EntitlementItem,
} from '@/lib/entitlements';

const TEST_NAMES: Record<number, string> = Object.fromEntries(PACKAGES.map((item) => [item.number, item.title]));

const TEST_PRICES: Record<number, number> = {
  1: 0,
  2: 49000,
  3: 49000,
  4: 49000,
  5: 69000,
  6: 69000,
  7: 69000,
  8: 89000,
  9: 89000,
  10: 99000,
};

/** Nominal yang dibayar siswa; daftar harga lama hanya cadangan untuk data tanpa catatan nominal. */
const amountOf = (item: EntitlementItem) => item.amount ?? TEST_PRICES[item.test_number] ?? 0;

export default function AdminPaymentsPage() {
  const [entitlements, setEntitlements] = useState<EntitlementItem[]>([]);
  const [usersList, setUsersList] = useState<{ id: string; full_name: string; email: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'qris' | 'token' | 'manual'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'active' | 'revoked'>('all');

  // Modal Buka Akses Manual
  const [modalOpen, setModalOpen] = useState(false);
  const [granting, setGranting] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedTestNum, setSelectedTestNum] = useState(2);
  const [grantReason, setGrantReason] = useState('Pembayaran Kasir / Transfer Bank Manual');
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState(false);

  // Modal Revoke
  const [revokeConfirmId, setRevokeConfirmId] = useState<string | null>(null);
  const [revoking, setRevoking] = useState(false);

  // Modal Proof Preview
  const [previewProofUrl, setPreviewProofUrl] = useState<string | null>(null);

  // Action states for Approval/Reject
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);

      // 1. Fetch all users for student dropdown & enrichment
      const { data: usersData } = await supabase
        .from('users')
        .select('id, full_name, email')
        .order('full_name', { ascending: true });

      const userMap = new Map<string, { full_name: string; email: string }>();
      if (usersData) {
        setUsersList(usersData);
        usersData.forEach((u) => {
          userMap.set(u.id, { full_name: u.full_name || 'Siswa', email: u.email || '' });
        });
      }

      // 2. Fetch all test entitlements from Supabase
      const { data: entData, error: entErr } = await supabase
        .from('test_entitlements')
        .select('*')
        .order('granted_at', { ascending: false });

      let combined: EntitlementItem[] = [];

      if (entData && entData.length > 0) {
        combined = entData.map((e: any) => {
          const userMeta = userMap.get(e.user_id);
          let parsedMeta: any = {};
          if (e.revoke_reason && e.revoke_reason.startsWith('{')) {
            try {
              parsedMeta = JSON.parse(e.revoke_reason);
            } catch {}
          }

          return {
            id: e.id,
            user_id: e.user_id,
            marlint_test_id: e.marlint_test_id,
            test_number: e.test_number,
            source: e.source || 'qris_checkout',
            source_id: parsedMeta.invoice_id || e.source_id || `INV-${e.id.substring(0, 8)}`,
            is_active: e.is_active === true,
            granted_at: e.granted_at || e.created_at || new Date().toISOString(),
            revoked_at: e.revoked_at,
            revoke_reason: e.revoke_reason,
            student_name: userMeta?.full_name || parsedMeta.sender_name || 'Siswa Marlins',
            student_email: userMeta?.email || '',
            sender_name: parsedMeta.sender_name || '',
            sender_phone: parsedMeta.sender_phone || '',
            proof_url: parsedMeta.proof_url || null,
            amount: parsedMeta.amount || TEST_PRICES[e.test_number] || 49000,
          };
        });
      }

      // Sort descending by date
      combined.sort((a, b) => new Date(b.granted_at).getTime() - new Date(a.granted_at).getTime());
      setEntitlements(combined);
    } catch (err) {
      console.error('Error loading payments data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const channel = supabase
      .channel('admin_payments_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'test_entitlements' },
        () => {
          loadData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleApprovePayment = async (item: EntitlementItem) => {
    try {
      setActionLoadingId(item.id);
      const res = await approveQrisPayment(item.id, item.user_id, item.test_number);
      if (!res.success) throw new Error(res.error);
      await loadData();
    } catch (err: any) {
      alert('Gagal menyetujui pembayaran: ' + err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRejectPayment = async (item: EntitlementItem) => {
    const confirmReject = confirm(`Tolak pembayaran dari ${item.student_name} (${formatPriceIDR(amountOf(item))})?`);
    if (!confirmReject) return;

    try {
      setActionLoadingId(item.id);
      const res = await rejectQrisPayment(item.id, 'Pembayaran tidak valid / tidak masuk mutasi rekening');
      if (!res.success) throw new Error(res.error);
      await loadData();
    } catch (err: any) {
      alert('Gagal menolak transaksi: ' + err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleGrantManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) {
      setModalError('Pilih siswa penerima akses.');
      return;
    }

    try {
      setGranting(true);
      setModalError(null);

      const invoiceId = `MANUAL-${Date.now()}-${selectedTestNum}`;
      const res = await grantTestEntitlement(
        selectedStudentId,
        selectedTestNum,
        'manual_admin',
        invoiceId
      );

      if (!res.success) {
        throw new Error(res.error || 'Gagal menambahkan akses ujian.');
      }

      setModalSuccess(true);
      await loadData();
      setTimeout(() => {
        setModalOpen(false);
        setModalSuccess(false);
        setSelectedStudentId('');
      }, 1200);
    } catch (err: any) {
      setModalError(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setGranting(false);
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      setRevoking(true);
      const res = await revokeTestEntitlement(id, 'Dicabut oleh Administrator pada panel keuangan');
      if (!res.success) throw new Error(res.error);
      setRevokeConfirmId(null);
      await loadData();
    } catch (err: any) {
      alert('Gagal mencabut akses: ' + err.message);
    } finally {
      setRevoking(false);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'No',
      'ID Entitlement',
      'Invoice / Ref ID',
      'Nama Siswa',
      'Email Siswa',
      'Pengirim / No HP',
      'Nomor Ujian',
      'Nama Paket',
      'Nominal (IDR)',
      'Metode',
      'Status',
      'Tanggal Transaksi',
    ];

    const rows = filteredList.map((item, index) => {
      const price = amountOf(item);
      const statusLabel = item.source === 'qris_pending' && !item.is_active ? 'PENDING' : item.is_active ? 'LUNAS / AKTIF' : 'DICABUT';
      return [
        index + 1,
        `"${item.id}"`,
        `"${item.source_id || '-'}"`,
        `"${item.student_name || 'Siswa'}"`,
        `"${item.student_email || '-'}"`,
        `"${item.sender_name || '-'} (${item.sender_phone || '-'})"`,
        item.test_number,
        `"${TEST_NAMES[item.test_number] || `Paket #${item.test_number}`}"`,
        price,
        item.source.includes('qris') ? 'QRIS Dinamis' : item.source === 'voucher_token' ? 'Voucher Token' : 'Buka Akses Manual',
        statusLabel,
        `"${formatDateIndo(item.granted_at)}"`,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Keuangan_Marlins_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Pending queue
  const pendingRequests = entitlements.filter((e) => e.source === 'qris_pending' && !e.is_active);

  // Filter list for table
  const filteredList = entitlements.filter((item) => {
    if (statusFilter === 'pending' && (item.is_active || item.source !== 'qris_pending')) return false;
    if (statusFilter === 'active' && !item.is_active) return false;
    if (statusFilter === 'revoked' && (item.is_active || item.source === 'qris_pending')) return false;

    if (sourceFilter === 'qris' && !item.source.includes('qris')) return false;
    if (sourceFilter === 'token' && item.source !== 'voucher_token') return false;
    if (sourceFilter === 'manual' && item.source !== 'manual_admin' && item.source !== 'super_admin_grant') return false;

    if (!search) return true;
    const q = search.toLowerCase();
    return (
      item.student_name?.toLowerCase().includes(q) ||
      item.student_email?.toLowerCase().includes(q) ||
      item.sender_name?.toLowerCase().includes(q) ||
      item.source_id?.toLowerCase().includes(q) ||
      String(item.test_number).includes(q) ||
      (TEST_NAMES[item.test_number] || '').toLowerCase().includes(q)
    );
  });

  // KPI Calculations
  const activeTransactions = entitlements.filter((e) => e.is_active);
  const totalRevenue = activeTransactions.reduce((acc, curr) => {
    return acc + amountOf(curr);
  }, 0);
  const qrisRevenue = activeTransactions
    .filter((e) => e.source.includes('qris'))
    .reduce((acc, curr) => acc + amountOf(curr), 0);
  const totalSuccessful = activeTransactions.length;

  return (
    <div className="min-w-0 space-y-6">
      
      <PageHeader
        title="Pembayaran"
        description="Periksa transfer QRIS yang masuk, lalu buka akses paketnya."
        actions={
          <>
            <button type="button" onClick={handleExportCSV} className="btn btn-ghost">
              <Download className="h-[18px] w-[18px]" />
              Ekspor CSV
            </button>
            <button
              type="button"
              onClick={() => {
                setModalError(null);
                setModalSuccess(false);
                setModalOpen(true);
              }}
              className="btn"
            >
              <Plus className="h-[18px] w-[18px]" />
              Buka akses manual
            </button>
          </>
        }
      />

      {pendingRequests.length > 0 && (
        <section aria-labelledby="judul-antrean" className="rounded-window bg-hull p-5 text-white sm:p-7" data-tone="dark">
          <h2 id="judul-antrean" className="wide text-2xl">
            {pendingRequests.length} pembayaran menunggu diperiksa
          </h2>
          <p className="mt-2 max-w-[42rem] text-sky-200">
            Cocokkan nominal dan nama pengirim dengan mutasi rekening sebelum membuka akses.
          </p>
          <ul className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {pendingRequests.map((item) => {
              const busy = actionLoadingId === item.id;
              return (
                <li key={item.id} data-tone="light" className="settle-in flex flex-col rounded-3xl bg-white p-5 text-hull">
                  <p className="font-data wide text-[2rem] leading-none">{formatPriceIDR(amountOf(item))}</p>
                  <p className="mt-3 font-semibold">{item.student_name}</p>
                  <p className="truncate text-sm text-ink-2">{item.student_email}</p>
                  <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
                    {(
                      [
                        ['Paket', `${item.test_number}, ${TEST_NAMES[item.test_number] ?? ''}`],
                        ['Pengirim', item.sender_name || 'Tidak dicantumkan'],
                        ...(item.sender_phone ? [['WhatsApp', item.sender_phone]] : []),
                        ['Invoice', item.source_id || '-'],
                      ] as Array<[string, string]>
                    ).map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4">
                        <dt className="text-ink-3">{label}</dt>
                        <dd className="font-data min-w-0 truncate text-right font-medium">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  {item.proof_url && (
                    <button
                      type="button"
                      onClick={() => setPreviewProofUrl(item.proof_url || null)}
                      className="link mt-4 self-start py-1 text-sm"
                    >
                      Lihat bukti transfer
                    </button>
                  )}
                  <div className="mt-auto flex gap-2 pt-5">
                    <button type="button" disabled={busy} onClick={() => handleApprovePayment(item)} className="btn btn-sm flex-1">
                      {busy ? 'Memproses…' : 'Buka akses'}
                    </button>
                    <button type="button" disabled={busy} onClick={() => handleRejectPayment(item)} className="btn btn-sm btn-ghost btn-ghost-danger">
                      Tolak
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <StatRow
        items={[
          { label: 'Nilai semua akses aktif', value: formatPriceIDR(totalRevenue) },
          { label: 'Lewat QRIS', value: formatPriceIDR(qrisRevenue), note: 'sudah diperiksa' },
          { label: 'Paket terbuka', value: totalSuccessful, note: 'akses aktif' },
          {
            label: 'Rata-rata per paket',
            value: totalSuccessful > 0 ? formatPriceIDR(Math.round(totalRevenue / totalSuccessful)) : 'Rp 0',
          },
        ]}
      />

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-3">
          <FilterPills
            label="Saring status"
            items={[
              { key: 'all', label: 'Semua status' },
              { key: 'pending', label: `Menunggu (${pendingRequests.length})` },
              { key: 'active', label: 'Aktif' },
              { key: 'revoked', label: 'Dicabut' },
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
          />
          <FilterPills
            label="Saring cara bayar"
            items={[
              { key: 'all', label: 'Semua cara' },
              { key: 'qris', label: 'QRIS' },
              { key: 'manual', label: 'Manual' },
            ]}
            value={sourceFilter}
            onChange={setSourceFilter}
          />
        </div>
        <SearchField
          id="cari-bayar"
          label="Cari pembayaran"
          placeholder="Cari invoice, siswa, atau pengirim"
          value={search}
          onChange={setSearch}
          className="sm:w-96"
        />
      </div>

      {loading ? (
        <Skeleton className="h-72" label="Memuat pembayaran" />
      ) : filteredList.length === 0 ? (
        <EmptyState
          title="Tidak ada pembayaran di sini"
          description="Pembayaran QRIS dan akses yang dibuka manual tercatat di halaman ini."
        />
      ) : (
        <ul className="overflow-hidden rounded-3xl border border-line bg-white">
          {filteredList.map((item, i) => {
            const isQris = item.source.includes('qris');
            const isManual = item.source === 'manual_admin' || item.source === 'super_admin_grant';
            const isPending = item.source === 'qris_pending' && !item.is_active;
            const status = isPending
              ? { text: 'Menunggu', tone: 'bg-warn-wash text-warn' }
              : item.is_active
                ? { text: 'Aktif', tone: 'bg-pass-wash text-pass' }
                : { text: 'Dicabut', tone: 'bg-fail-wash text-fail' };
            return (
              <li
                key={item.id}
                className="settle-in grid items-center gap-x-6 gap-y-3 border-b border-line p-5 last:border-b-0 sm:grid-cols-2 sm:px-6 xl:grid-cols-[1.2fr_1.2fr_1fr_auto]"
                style={{ '--delay': `${Math.min(i, 8) * 40}ms` } as React.CSSProperties}
              >
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold leading-snug tracking-[-0.018em] text-hull">{item.student_name}</p>
                  <p className="truncate text-sm text-ink-2">{item.student_email || item.user_id.substring(0, 12)}</p>
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-hull">
                    Paket {item.test_number}, {(TEST_NAMES[item.test_number] || 'ujian').toLowerCase()}
                  </p>
                  <p className="font-data truncate text-sm text-ink-3">
                    {item.source_id || `ENT-${item.id.substring(0, 8)}`}, {formatDateIndo(item.granted_at)}
                  </p>
                </div>
                <div>
                  <p className="font-data text-lg font-semibold tracking-[-0.018em] text-hull">{formatPriceIDR(amountOf(item))}</p>
                  <p className="truncate text-sm text-ink-2">
                    {isQris ? 'QRIS' : isManual ? 'Manual' : 'Token'}
                    {item.sender_name ? `, ${item.sender_name}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 xl:w-52 xl:justify-end">
                  <span className={`tag ${status.tone}`}>{status.text}</span>
                  {isPending ? (
                    <button
                      type="button"
                      disabled={actionLoadingId === item.id}
                      onClick={() => handleApprovePayment(item)}
                      className="btn btn-sm shrink-0 whitespace-nowrap"
                    >
                      Buka akses
                    </button>
                  ) : (
                    item.is_active && (
                      <button type="button" onClick={() => setRevokeConfirmId(item.id)} className="btn btn-sm btn-ghost btn-ghost-danger">
                        Cabut
                      </button>
                    )
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* MODAL PREVIEW BUKTI TRANSFER */}
      {previewProofUrl && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-white max-w-lg w-full p-6 rounded-window modal-panel border border-line space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="wide text-2xl text-hull">Bukti Struk Transfer Siswa</h3>
              <button
                type="button"
                onClick={() => setPreviewProofUrl(null)}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-line max-h-[70vh] flex items-center justify-center bg-fog">
              <img src={previewProofUrl} alt="Bukti Transfer" className="max-w-full h-auto object-contain" />
            </div>
            <button
              type="button"
              onClick={() => setPreviewProofUrl(null)}
              className="w-full py-2.5 rounded-xl bg-hull text-white font-semibold text-sm"
            >
              Tutup Pratinjau
            </button>
          </div>
        </div>
      )}

      {/* Modal Buka Akses Manual */}
      {modalOpen && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-lg w-full p-6 sm:p-7 rounded-window modal-panel border border-line space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-2 text-signal">
                <ShieldCheck className="w-5 h-5" />
                <span className="wide text-2xl text-hull">Buka Akses Ujian Siswa Manual</span>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalSuccess ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-14 h-14 rounded-xl bg-pass-wash text-pass flex items-center justify-center mx-auto border border-transparent">
                  <Check className="w-7 h-7" />
                </div>
                <h3 className="wide text-2xl text-hull">Akses Ujian Berhasil Diaktifkan!</h3>
                <p className="text-sm text-ink-2">Siswa kini dapat langsung membuka dan memulai paket ujian yang dipilih.</p>
              </div>
            ) : (
              <form onSubmit={handleGrantManual} className="space-y-4">
                
                {/* Select Student */}
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Pilih Siswa / Akun Peserta:</label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    required
                    className="field field-sm"
                  >
                    <option value="">-- Pilih Siswa Terdaftar --</option>
                    {usersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.full_name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Select Test Package */}
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Pilih Paket Ujian:</label>
                  <select
                    value={selectedTestNum}
                    onChange={(e) => setSelectedTestNum(Number(e.target.value))}
                    className="field field-sm"
                  >
                    {Object.entries(TEST_NAMES).map(([num, name]) => (
                      <option key={num} value={num}>
                        Paket {num}, {name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Reason Note */}
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Alasan / Catatan Admin:</label>
                  <input
                    type="text"
                    value={grantReason}
                    onChange={(e) => setGrantReason(e.target.value)}
                    placeholder="Contoh: Pembayaran Tunai Kampus, Beasiswa Instansi..."
                    className="field field-sm"
                  />
                </div>

                {modalError && (
                  <p className="text-sm text-fail bg-fail-wash p-2.5 rounded-xl border border-transparent font-medium">
                    {modalError}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn btn-sm btn-ghost flex-1"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={granting}
                    className="btn btn-sm flex-1"
                  >
                    {granting ? 'Memproses...' : 'Aktifkan Akses Sekarang'}
                  </button>
                </div>

              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal Revoke Confirmation */}
      {revokeConfirmId && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-sm w-full p-6 rounded-window modal-panel border border-line space-y-4 text-center">
            <div className="w-12 h-12 rounded-xl bg-fail-wash text-fail flex items-center justify-center mx-auto border border-transparent">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="wide text-2xl text-hull">Cabut Akses Ujian Ini?</h3>
              <p className="text-sm text-ink-2 leading-relaxed">
                Akses ujian siswa akan segera dikunci kembali di halaman dasbor dan katalog ujian.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRevokeConfirmId(null)}
                className="btn btn-sm btn-ghost flex-1"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={revoking}
                onClick={() => handleRevoke(revokeConfirmId)}
                className="btn btn-sm btn-danger flex-1"
              >
                {revoking ? 'Mencabut...' : 'Ya, Cabut Akses'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
