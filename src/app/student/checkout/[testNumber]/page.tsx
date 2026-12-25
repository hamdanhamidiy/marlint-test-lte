'use client';

export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { MessageCircle, Upload } from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { useNotifications } from '@/lib/context/NotificationContext';
import { supabase } from '@/lib/supabase/client';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { submitQrisPaymentRequest } from '@/lib/entitlements';
import QrisPaymentDisplay from '@/components/payment/QrisPaymentDisplay';
import { getPackage, PACKAGES } from '@/lib/packages';
import { StatusMark } from '@/components/brand/Badges';
import { PageHeader } from '@/components/student';
import { Field, FormError } from '@/components/auth/AuthShell';
import Arrow from '@/components/ui/Arrow';
import Modal from '@/components/ui/Modal';
import Skeleton from '@/components/ui/Skeleton';
import DepartmentArt from '@/components/illustrations/DepartmentArt';

// Data cadangan kalau tabel marlint_tests tidak bisa dibaca. Nama dan deskripsi ikut PACKAGES.
const FALLBACK_PRICES: Record<number, number> = { 1: 0, 2: 49000, 3: 49000, 4: 59000, 5: 59000, 6: 69000, 7: 69000, 8: 79000, 9: 79000, 10: 99000 };
const DEFAULT_TEST_PRICES: Record<number, { name: string; price: number; desc: string }> = Object.fromEntries(
  PACKAGES.map((item) => [item.number, { name: `Marlins Test ${item.number}`, price: FALLBACK_PRICES[item.number] ?? 49000, desc: item.exam }])
);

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
      <div className="mx-auto max-w-[84rem]" role="status" aria-label="Menyiapkan pembayaran">
        <Skeleton className="h-14 max-w-sm" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <Skeleton className="h-[34rem]" />
          <Skeleton className="h-[34rem]" />
        </div>
      </div>
    );
  }

  // Akses sudah aktif
  if (paymentStatus === 'verified') {
    return (
      <Outcome
        testNumber={testNumber}
        mark="C"
        title="Akses ujian Anda sudah aktif."
        body={`${formattedTestName} bisa dikerjakan kapan saja.`}
        rows={[
          ['Nomor invoice', invoiceId],
          ['Metode', 'QRIS dinamis'],
          ['Total dibayar', formatPriceIDR(price)],
        ]}
      >
        <Link href={`/student/test/${testNumber}`} className="btn">
          Mulai ujian
          <Arrow />
        </Link>
        <Link href="/student/tests" className="btn btn-ghost">
          Paket ujian lain
        </Link>
      </Outcome>
    );
  }

  // Menunggu verifikasi admin
  if (paymentStatus === 'pending') {
    return (
      <Outcome
        testNumber={testNumber}
        mark="K"
        title="Konfirmasi Anda sudah kami terima."
        body="Admin sedang mencocokkan mutasi pembayaran. Halaman ini membuka akses sendiri begitu selesai diperiksa."
        rows={[
          ['Nomor invoice', invoiceId],
          ['Paket', formattedTestName],
          ['Nama pengirim', senderName || profile?.full_name || 'Peserta'],
          ...(submittedAt ? ([['Dikirim', submittedAt]] as Array<[string, string]>) : []),
          ['Tagihan', formatPriceIDR(price)],
        ]}
      >
        <a
          href={`https://wa.me/6281234567890?text=Halo%20Admin%2C%20saya%20sudah%20membayar%20QRIS%20Marlins%20${encodeURIComponent(
            formattedTestName
          )}%20No%20Invoice%3A%20${invoiceId}%20atas%20nama%20${encodeURIComponent(senderName)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-hull"
        >
          <MessageCircle className="h-[18px] w-[18px]" />
          Tanya admin di WhatsApp
        </a>
        <Link href="/student/dashboard" className="btn btn-ghost">
          Kembali ke beranda
        </Link>
      </Outcome>
    );
  }

  // Pembayaran
  return (
    <div className="mx-auto min-w-0 max-w-[84rem]">
      <PageHeader
        title="Pembayaran"
        description={<>Invoice <span className="font-data">{invoiceId}</span></>}
        backHref={`/student/test/${testNumber}`}
        backLabel="Detail paket"
      />

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
        <QrisPaymentDisplay
          amount={price}
          testName={formattedTestName}
          invoiceId={invoiceId}
          onPaymentSuccess={handleOpenConfirmModal}
          processing={submitting}
        />

        <div className="overflow-hidden rounded-window border border-line bg-white lg:sticky lg:top-24">
          <DepartmentArt number={testNumber} morph={`paket-${testNumber}`} label={pkg.exam} className="h-52" />
          <div className="p-6 sm:p-7">
            <p className="text-sm text-ink-3">Test {testNumber}, level {pkg.level}</p>
            <h2 className="wide mt-1 text-2xl text-hull">{pkg.title}</h2>
            <dl className="mt-6 space-y-3 text-[0.98rem]">
              <div className="flex justify-between gap-4 text-ink-2">
                <dt>Paket 60 soal</dt>
                <dd className="font-data font-medium text-hull">{formatPriceIDR(price)}</dd>
              </div>
              <div className="flex justify-between gap-4 text-ink-2">
                <dt>Biaya transaksi</dt>
                <dd className="font-data font-medium text-pass">Rp 0</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
                <dt className="font-semibold text-hull">Total</dt>
                <dd className="font-data wide text-[2rem] leading-none text-hull">{formatPriceIDR(price)}</dd>
              </div>
            </dl>
            <ol className="mt-7 space-y-3.5 border-t border-line pt-6 text-[0.98rem] leading-snug text-ink-2">
              {[
                'Pindai kode QRIS dengan aplikasi bank atau e-wallet.',
                'Periksa nama merchant dan nominal, lalu bayar.',
                'Tekan “Saya sudah bayar”. Akses terbuka setelah admin memeriksa.',
              ].map((step, i) => (
                <li key={step} className="flex gap-3.5">
                  <span className="font-data grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sky-100 text-sm font-semibold text-hull">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-ink-2">
              Punya kode dari LTE Cruise?{' '}
              <Link href="/student/redeem" className="link text-hull">
                Pakai token
              </Link>
            </p>
          </div>
        </div>
      </div>

      {modalConfirmOpen && (
        <Modal title="Konfirmasi pembayaran" description={`${formattedTestName}, ${formatPriceIDR(price)}`} onClose={() => !submitting && setModalConfirmOpen(false)}>
          <form onSubmit={handleSubmitPaymentForm} className="space-y-5">
            <Field
              id="sender-name-input"
              label="Nama pemilik rekening atau e-wallet"
              type="text"
              required
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
            />
            <Field
              id="sender-phone-input"
              label="Nomor WhatsApp (boleh dikosongkan)"
              type="tel"
              value={senderPhone}
              onChange={(e) => setSenderPhone(e.target.value)}
            />
            <div>
              <p className="font-semibold">Bukti transfer (boleh dikosongkan, maks. 3 MB)</p>
              <label className="mt-2 flex min-h-[3.75rem] cursor-pointer items-center justify-center gap-3 rounded-2xl border-[1.5px] border-dashed border-ink-3/50 bg-fog px-4 font-medium text-hull transition-colors focus-within:border-signal hover:border-hull hover:bg-sky-100">
                <Upload className="h-5 w-5 text-signal" strokeWidth={1.75} />
                {proofImage ? 'Ganti gambar' : 'Pilih gambar'}
                <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
              </label>
              {proofImage && <p className="mt-2 text-sm font-medium text-pass">Gambar terlampir.</p>}
            </div>
            {errorMsg && <FormError>{errorMsg}</FormError>}
            <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
              <button type="button" disabled={submitting} onClick={() => setModalConfirmOpen(false)} className="btn btn-ghost">
                Batal
              </button>
              <button type="submit" disabled={submitting} className="btn">
                {submitting ? 'Mengirim…' : 'Kirim konfirmasi'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

/** Keadaan setelah membayar: menunggu diperiksa atau sudah aktif. */
function Outcome({
  testNumber,
  mark,
  title,
  body,
  rows,
  children,
}: {
  testNumber: number;
  mark: string;
  title: string;
  body: string;
  rows: Array<[string, string]>;
  children: React.ReactNode;
}) {
  return (
    <div className="settle-in mx-auto grid max-w-[70rem] overflow-hidden rounded-window border border-line bg-white lg:grid-cols-[1fr_1.15fr]">
      <DepartmentArt number={testNumber} className="h-56 lg:h-full" sizes="(min-width: 1024px) 40vw, 100vw" />
      <div className="p-6 sm:p-10">
        <StatusMark code={mark} className="h-14 w-14" />
        <h1 className="wide mt-6 text-title text-hull">{title}</h1>
        <p className="mt-3 max-w-[30rem] text-lg text-ink-2">{body}</p>
        <dl className="mt-8 border-t border-line">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 border-b border-line py-3.5 text-[0.98rem]">
              <dt className="text-ink-2">{label}</dt>
              <dd className="font-data text-right font-semibold text-hull">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">{children}</div>
      </div>
    </div>
  );
}
