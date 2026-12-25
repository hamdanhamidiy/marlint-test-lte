'use client';

export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ArrowRight,
  Clock,
  Upload,
  X,
  Phone,
  User,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { useNotifications } from '@/lib/context/NotificationContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { submitQrisPaymentRequest } from '@/lib/entitlements';
import QrisPaymentDisplay from '@/components/payment/QrisPaymentDisplay';
import ShipScene from '@/components/fleet/ShipScene';
import Pennants from '@/components/signal/Pennants';
import SignalFlag from '@/components/signal/SignalFlag';
import { getPackage } from '@/lib/packages';

// Standard fallback tests metadata (preserved verbatim)
const DEFAULT_TEST_PRICES: Record<number, { name: string; price: number; desc: string }> = {
  1: { name: 'Marlins Test 1', price: 0, desc: 'Placement & Diagnostic Maritime English Standard Assessment' },
  2: { name: 'Marlins Test 2', price: 49000, desc: 'Elementary Maritime Communication & Safety SMCP' },
  3: { name: 'Marlins Test 3', price: 49000, desc: 'Intermediate Bridge & Engine Room VHF Radio Protocol' },
  4: { name: 'Marlins Test 4', price: 59000, desc: 'Advanced Navigation & Engineering Technical English' },
  5: { name: 'Marlins Test 5', price: 59000, desc: 'Offshore Operations & Dynamic Positioning Systems' },
  6: { name: 'Marlins Test 6', price: 69000, desc: 'Container & Bulk Carrier Operations (IMSBC & Cyber Risk)' },
  7: { name: 'Marlins Test 7', price: 69000, desc: 'Ro-Ro Passenger Safety, Polar Code & Green Shipping (CII)' },
  8: { name: 'Marlins Test 8', price: 79000, desc: 'Heavy Lift, Dry Docking, Ocean Towage & Bio-Fouling' },
  9: { name: 'Marlins Test 9', price: 79000, desc: 'Autonomous Ships (MASS), Modern GMDSS & BRM Forensics' },
  10: { name: 'Marlins Test 10', price: 99000, desc: 'Master & Chief Engineer Executive Capstone' },
};

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const { user, profile } = useAuth();
  const { addNotification } = useNotifications();
  const testNumber = parseInt(params.testNumber as string, 10) || 2;

  const [test, setTest] = useState<MarlintTest | null>(null);
  const [loading, setLoading] = useState(true);

  // Payment states
  const [modalConfirmOpen, setModalConfirmOpen] = useState(false);
  const [senderName, setSenderName] = useState(profile?.full_name || '');
  const [senderPhone, setSenderPhone] = useState(profile?.phone_number || '');
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Status: 'checkout' | 'pending' | 'verified'
  const [paymentStatus, setPaymentStatus] = useState<'checkout' | 'pending' | 'verified'>('checkout');
  const [invoiceId, setInvoiceId] = useState('');
  const [submittedAt, setSubmittedAt] = useState('');
  const [pendingEntitlementId, setPendingEntitlementId] = useState<string | null>(null);

  useEffect(() => {
    async function loadTestInfo() {
      try {
        setLoading(true);
        const { data } = await supabase
          .from('marlint_tests')
          .select('*')
          .eq('test_number', testNumber)
          .maybeSingle();

        if (data) {
          setTest(data as MarlintTest);
        } else {
          const fallback = DEFAULT_TEST_PRICES[testNumber] || DEFAULT_TEST_PRICES[2];
          setTest({
            id: `test-pkg-${testNumber}`,
            test_number: testNumber,
            test_name: fallback.name,
            description: fallback.desc,
            duration: 60,
            total_questions: 60,
            passing_grade: 70,
            is_active: true,
            is_free: testNumber === 1,
            price: fallback.price,
            created_at: new Date().toISOString(),
          } as MarlintTest);
        }

        if (user?.id) {
          const { data: entData } = await supabase
            .from('test_entitlements')
            .select('*')
            .eq('user_id', user.id)
            .eq('test_number', testNumber)
            .order('granted_at', { ascending: false })
            .limit(1);

          if (entData && entData.length > 0) {
            const ent = entData[0];
            let parsedMeta: any = {};
            if (ent.revoke_reason && ent.revoke_reason.startsWith('{')) {
              try {
                parsedMeta = JSON.parse(ent.revoke_reason);
              } catch {}
            }
            const realInvoice =
              parsedMeta.invoice_id || ent.source_id || `INV-${ent.id.substring(0, 8)}`;
            if (parsedMeta.sender_name) setSenderName(parsedMeta.sender_name);
            if (parsedMeta.sender_phone) setSenderPhone(parsedMeta.sender_phone);

            if (ent.is_active) {
              setPaymentStatus('verified');
              setInvoiceId(realInvoice);
            } else if (ent.source === 'qris_pending') {
              setPaymentStatus('pending');
              setInvoiceId(realInvoice);
              setPendingEntitlementId(ent.id);
            }
          }
        }
      } catch (err) {
        console.error('Error loading test info:', err);
      } finally {
        setLoading(false);
      }
    }

    loadTestInfo();
  }, [testNumber, user]);

  // Generate unique Invoice number
  useEffect(() => {
    if (!invoiceId) {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      setInvoiceId(`INV-QRIS-${dateStr}-${testNumber}${randomSuffix}`);
    }
  }, [testNumber, invoiceId]);

  // Close confirmation modal on Escape key
  useEffect(() => {
    if (!modalConfirmOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) setModalConfirmOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalConfirmOpen, submitting]);

  // Realtime listener for Admin Approval + Cross-tab BroadcastChannel
  useEffect(() => {
    if (user?.id && paymentStatus === 'pending') {
      const channel = supabase
        .channel(`checkout_approval_${user.id}_${testNumber}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'test_entitlements',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            if (payload.new && payload.new.test_number === testNumber && payload.new.is_active === true) {
              setPaymentStatus('verified');
              addNotification({
                user_id: user.id,
                type: 'payment_success',
                category: 'token',
                title: `Pembayaran Paket #${testNumber} Terverifikasi`,
                body: `Admin telah memverifikasi pembayaran Anda. Paket ujian kini aktif dan siap dikerjakan.`,
                action_url: `/student/test/${testNumber}`,
                action_label: 'Mulai Ujian',
              });
            }
          }
        )
        .subscribe();

      let broadcast: BroadcastChannel | null = null;
      try {
        broadcast = new BroadcastChannel('marlins_entitlements_sync');
        broadcast.onmessage = (e) => {
          if (e.data?.type === 'ENTITLEMENT_GRANTED' && e.data?.testNumber === testNumber) {
            setPaymentStatus('verified');
          }
        };
      } catch {}

      return () => {
        supabase.removeChannel(channel);
        if (broadcast) broadcast.close();
      };
    }
  }, [user, testNumber, paymentStatus]);

  const handleOpenConfirmModal = () => {
    if (!senderName && profile?.full_name) {
      setSenderName(profile.full_name);
    }
    setErrorMsg(null);
    setModalConfirmOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setErrorMsg('Ukuran gambar maksimal 3MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPaymentForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!senderName.trim()) {
      setErrorMsg('Masukkan nama pengirim / pemilik rekening / e-wallet.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg(null);

      const activeUserId = user?.id || profile?.id;
      if (!activeUserId) {
        throw new Error('Sesi Anda telah berakhir. Silakan login kembali.');
      }

      const res = await submitQrisPaymentRequest(activeUserId, testNumber, invoiceId, {
        sender_name: senderName.trim(),
        sender_phone: senderPhone.trim() || profile?.phone_number || '',
        proof_url: proofImage,
        amount: price,
        note: `Pembayaran QRIS Paket #${testNumber} via Checkout Web`,
      });

      if (!res.success) {
        throw new Error(res.error || 'Gagal mengirim konfirmasi pembayaran.');
      }

      setPendingEntitlementId(res.entitlementId || null);
      setSubmittedAt(
        new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
      );
      setPaymentStatus('pending');
      setModalConfirmOpen(false);

      addNotification({
        user_id: activeUserId,
        type: 'payment_pending',
        category: 'token',
        title: `Konfirmasi Pembayaran Paket #${testNumber} Terkirim`,
        body: `Pembayaran ${formatPriceIDR(price)} sedang diverifikasi oleh admin. Halaman akan otomatis membuka akses setelah diverifikasi.`,
        action_url: `/student/checkout/${testNumber}`,
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setSubmitting(false);
    }
  };

  const price = test?.price || DEFAULT_TEST_PRICES[testNumber]?.price || 49000;
  const pkg = getPackage(testNumber);
  const formattedTestName = `Test ${testNumber}, ${pkg.title}`;

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-14 text-center space-y-3 font-sans">
        <SignalFlag code="K" className="flag-sway mx-auto h-12 w-auto" />
        <p className="font-medium">Menyiapkan pembayaran…</p>
      </div>
    );
  }

  // --- STATE 1: VERIFIED / ACCESS ACTIVE ---
  if (paymentStatus === 'verified') {
    return (
      <div className="max-w-xl mx-auto py-4 sm:py-8 font-sans">
        <div className="bg-white rounded-lg border border-line overflow-hidden">
          <div className="h-1 bg-pass" />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-3.5">
              <SignalFlag code="C" className="flag-sway mt-1 h-14 w-auto shrink-0" />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-pass">Pembayaran terverifikasi</p>
                <h1 className="font-heading text-xl sm:text-2xl font-semibold text-hull">
                  Akses ujian Anda sudah aktif.
                </h1>
                <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
                  Paket <strong className="text-hull font-medium">{formattedTestName}</strong> kini dapat dikerjakan kapan saja.
                </p>
              </div>
            </div>

            <div className="border-y border-line divide-y divide-line/70 text-xs">
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-ink-2">Nomor invoice</span>
                <span className="font-data font-medium text-hull">{invoiceId}</span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-ink-2">Paket ujian</span>
                <span className="font-medium text-hull text-right">{formattedTestName}</span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-ink-2">Metode</span>
                <span className="font-medium text-hull">QRIS Dinamis</span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4 text-sm">
                <span className="font-medium text-hull">Total dibayar</span>
                <span className="font-heading font-semibold text-pass tabular-nums">
                  {formatPriceIDR(price)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <Link
                href={`/student/test/${testNumber}`}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md text-xs sm:text-xs font-semibold text-white bg-signal hover:bg-signal-dark transition-colors"
              >
                <span>Mulai ujian sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/student/tests"
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-md text-xs font-semibold text-hull bg-white hover:bg-fog border border-line transition-colors"
              >
                Kembali ke paket ujian
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- STATE 2: PENDING ADMIN VERIFICATION ---
  if (paymentStatus === 'pending') {
    return (
      <div className="max-w-xl mx-auto py-4 sm:py-8 font-sans">
        <div className="bg-white rounded-lg border border-line overflow-hidden">
          <div className="h-1 bg-warn" />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-3.5">
              <SignalFlag code="K" className="flag-sway mt-1 h-14 w-auto shrink-0" />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-warn">Menunggu verifikasi admin</p>
                <h1 className="font-heading text-xl sm:text-2xl font-semibold text-hull">
                  Konfirmasi pembayaran diterima.
                </h1>
                <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
                  Admin sedang mencocokkan mutasi pembayaran Anda. Akses ujian akan terbuka otomatis pada halaman ini setelah diverifikasi.
                </p>
              </div>
            </div>

            <div className="border-y border-line divide-y divide-line/70 text-xs">
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-ink-2">Nomor invoice</span>
                <span className="font-data font-medium text-hull">{invoiceId}</span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-ink-2">Paket ujian</span>
                <span className="font-medium text-hull text-right">{formattedTestName}</span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-ink-2">Nama pengirim</span>
                <span className="font-medium text-hull">
                  {senderName || profile?.full_name || 'Peserta'}
                </span>
              </div>
              {submittedAt && (
                <div className="py-3 flex items-center justify-between gap-4">
                  <span className="text-ink-2">Waktu konfirmasi</span>
                  <span className="font-medium text-hull">{submittedAt}</span>
                </div>
              )}
              <div className="py-3 flex items-center justify-between gap-4 text-sm">
                <span className="font-medium text-hull">Nominal tagihan</span>
                <span className="font-heading font-semibold text-hull tabular-nums">
                  {formatPriceIDR(price)}
                </span>
              </div>
            </div>

            <p className="text-xs text-ink-2 bg-fog border border-line rounded-md px-3.5 py-2.5">
              Status sinkronisasi otomatis aktif. Anda dapat menunggu di halaman ini atau menghubungi admin jika memerlukan percepatan.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <Link
                href="/student/dashboard"
                className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-md text-xs font-semibold text-hull bg-white hover:bg-fog border border-line transition-colors"
              >
                Kembali ke dashboard
              </Link>

              <a
                href={`https://wa.me/6281234567890?text=Halo%20Admin%2C%20saya%20sudah%20membayar%20QRIS%20Marlins%20${encodeURIComponent(
                  formattedTestName
                )}%20No%20Invoice%3A%20${invoiceId}%20atas%20nama%20${encodeURIComponent(senderName)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md text-xs font-semibold text-white bg-signal hover:bg-signal-dark transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Tanya admin lewat WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- STATE 3: ACTIVE CHECKOUT ---
  return (
    <div className="max-w-5xl mx-auto space-y-6 font-sans pb-16 min-w-0">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-line">
        <div className="space-y-1.5">
          <Link
            href={`/student/test/${testNumber}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-2 hover:text-signal transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke detail ujian</span>
          </Link>
          <h1 className="wide text-page-title font-bold">
            Pembayaran
          </h1>
        </div>

        <div className="text-left sm:text-right">
          <span className="text-2xs text-ink-3 block">Nomor invoice</span>
          <span className="font-data text-xs font-medium text-hull">{invoiceId}</span>
        </div>
      </div>

      {/* Main 2-Column Payment Grid (60:40 -> 7:5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: QRIS Payment Display (7 cols) */}
        <div className="lg:col-span-7">
          <QrisPaymentDisplay
            amount={price}
            testName={formattedTestName}
            invoiceId={invoiceId}
            onPaymentSuccess={handleOpenConfirmModal}
            processing={submitting}
          />
        </div>

        {/* Right Column: Clean Order Summary & Payment Steps (5 cols) */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <div className="bg-white rounded-lg border border-line overflow-hidden">
            <ShipScene number={testNumber} label={pkg.ship} className="h-44" />
            <div className="border-b border-line p-5 sm:px-6">
              <p className="flex items-center gap-2.5 text-sm font-semibold">
                <Pennants number={testNumber} className="h-5 w-auto" />
                Test {testNumber}
              </p>
              <h2 className="semiwide mt-2 text-xl font-bold leading-tight">{pkg.title}</h2>
              <p className="mt-1.5 text-sm text-ink-2">60 soal, sertifikat mulai skor 70.</p>
            </div>

            {/* Clean Price & Instructions Body (Zero Nested Cards) */}
            <div className="p-5 sm:p-6 space-y-5">
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-ink-2">
                  <span>Lisensi paket ujian</span>
                  <span className="font-medium text-hull tabular-nums">
                    {formatPriceIDR(price)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-ink-2">
                  <span>Biaya transaksi QRIS</span>
                  <span className="font-medium text-pass">Rp 0</span>
                </div>
                <div className="flex items-center justify-between text-ink-2">
                  <span>Aktivasi akses</span>
                  <span className="font-medium text-hull">Verifikasi admin</span>
                </div>

                <div className="pt-3.5 mt-1 border-t border-line flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-hull">Total pembayaran</span>
                  <span className="font-heading text-2xl font-semibold text-hull tabular-nums">
                    {formatPriceIDR(price)}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-line space-y-2.5">
                <h3 className="text-xs font-semibold text-hull">Langkah pembayaran</h3>
                <ol className="space-y-2 text-xs text-ink-2 leading-relaxed list-decimal list-inside">
                  <li>Pindai kode QRIS dengan aplikasi m-Banking atau e-Wallet Anda.</li>
                  <li>Pastikan nama merchant dan nominal sudah sesuai, lalu selesaikan transfer.</li>
                  <li>
                    Klik tombol <strong className="text-hull font-semibold">Saya sudah bayar</strong> untuk mengirim konfirmasi verifikasi.
                  </li>
                </ol>
              </div>

              <div className="pt-4 border-t border-line text-xs flex items-center justify-between">
                <span className="text-ink-2">Punya token akademi?</span>
                <Link
                  href="/student/redeem"
                  className="font-semibold text-signal hover:text-signal-dark hover:underline"
                >
                  Aktivasi token
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PAYMENT CONFIRMATION MODAL — Clean Unified V5 Modal */}
      {modalConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-hull-deep/60 backdrop-blur-[2px] animate-page-enter"
          onClick={() => !submitting && setModalConfirmOpen(false)}
        >
          <div
            className="bg-white max-w-md w-full rounded-lg border border-line shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-line flex items-center justify-between gap-3">
              <div>
                <h2
                  id="checkout-confirm-title"
                  className="font-heading text-base font-semibold text-hull"
                >
                  Konfirmasi Pembayaran
                </h2>
                <p className="text-xs text-ink-2 mt-0.5 tabular-nums">
                  {formattedTestName} · {formatPriceIDR(price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !submitting && setModalConfirmOpen(false)}
                className="p-1.5 rounded-md text-ink-2 hover:text-hull hover:bg-fog transition-colors cursor-pointer"
                aria-label="Tutup dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitPaymentForm}
              className="p-6 space-y-4 overflow-y-auto text-xs"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="sender-name-input"
                  className="block font-semibold text-hull"
                >
                  Nama Pemilik Rekening / E-Wallet <span className="text-fail">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-ink-3 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="sender-name-input"
                    type="text"
                    required
                    placeholder="Contoh: Ahmad Hamdan / DANA - Budi"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-md bg-fog border border-line text-xs sm:text-xs text-hull placeholder-ink-3 focus:outline-none focus:bg-white focus:border-signal focus:ring-2 focus:ring-signal/15 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="sender-phone-input"
                  className="block font-semibold text-hull"
                >
                  Nomor WhatsApp Aktif <span className="text-ink-3 font-normal">(Opsional)</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-ink-3 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="sender-phone-input"
                    type="tel"
                    placeholder="Contoh: 081234567890"
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-md bg-fog border border-line text-xs sm:text-xs text-hull placeholder-ink-3 focus:outline-none focus:bg-white focus:border-signal focus:ring-2 focus:ring-signal/15 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-semibold text-hull">
                  Bukti Struk Transfer <span className="text-ink-3 font-normal">(Opsional, maks. 3MB)</span>
                </label>
                <label className="border border-dashed border-line hover:border-signal rounded-md p-3.5 flex items-center justify-center gap-2.5 cursor-pointer bg-fog hover:bg-sky-100/40 transition-colors">
                  <Upload className="w-4 h-4 text-ink-2 shrink-0" />
                  <span className="text-xs font-medium text-hull">
                    {proofImage ? 'Ganti gambar bukti transfer' : 'Pilih gambar bukti pembayaran'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                {proofImage && (
                  <p className="text-2xs text-pass font-medium">
                    Bukti transfer berhasil dilampirkan.
                  </p>
                )}
              </div>

              {errorMsg && (
                <div className="p-3 rounded-md bg-fail-wash border border-fail/30 text-fail text-xs flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-line">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setModalConfirmOpen(false)}
                  className="px-4 py-2 rounded-md bg-white hover:bg-fog border border-line text-hull font-semibold text-xs transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-md bg-signal hover:bg-signal-dark text-white font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Mengirim...' : 'Kirim konfirmasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
