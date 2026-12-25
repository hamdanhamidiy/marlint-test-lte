'use client';

import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Download, Clock } from 'lucide-react';
import {
  DEFAULT_STATIC_QRIS,
  convertStaticToDynamicQris,
  parseQrisMerchantInfo,
} from '@/lib/qrisHelper';

interface QrisPaymentDisplayProps {
  amount: number;
  testName: string;
  invoiceId: string;
  onPaymentSuccess: () => void;
  processing?: boolean;
}

export default function QrisPaymentDisplay({
  amount,
  testName,
  invoiceId,
  onPaymentSuccess,
  processing = false,
}: QrisPaymentDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Dynamic payload string with automatic amount (preserved verbatim)
  const [currentPayload, setCurrentPayload] = useState<string>('');

  // Countdown timer (15 minutes — preserved verbatim)
  const [timeLeft, setTimeLeft] = useState(900);

  // Compute QRIS payload and render high-contrast unobstructed QR canvas
  useEffect(() => {
    const payload = convertStaticToDynamicQris(DEFAULT_STATIC_QRIS, amount);
    setCurrentPayload(payload);

    if (canvasRef.current) {
      QRCode.toCanvas(
        canvasRef.current,
        payload,
        {
          width: 248,
          margin: 2,
          color: {
            dark: '#0A1E38',
            light: '#FFFFFF',
          },
          errorCorrectionLevel: 'M',
        },
        (error) => {
          if (error) console.error('Error generating QRIS canvas:', error);
        }
      );
    }
  }, [amount]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const merchantInfo = parseQrisMerchantInfo(DEFAULT_STATIC_QRIS);

  const handleDownloadQr = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.download = `QRIS-Marlins-${merchantInfo.merchantName.replace(/[^a-zA-Z0-9]/g, '_')}-${invoiceId}.png`;
      link.href = canvasRef.current.toDataURL('image/png');
      link.click();
    }
  };

  return (
    <div className="rounded-window border border-line bg-white p-6 sm:p-9">
      <div className="flex items-center justify-between gap-4">
        <p className="text-lg font-semibold tracking-[-0.02em] text-hull">Pindai QRIS</p>
        <p
          className={`font-data inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
            timeLeft < 120 ? 'bg-warn-wash text-warn' : 'bg-sky-100 text-hull'
          }`}
          title="Batas waktu sesi QR"
        >
          <Clock className="h-4 w-4" />
          {formatTime(timeLeft)}
        </p>
      </div>

      <div className="mt-6 flex flex-col items-center rounded-3xl bg-hull px-5 py-8 text-center text-white" data-tone="dark">
        <div
          className="window-open rounded-3xl bg-white p-4"
          style={{ '--open-to': '1.75rem' } as React.CSSProperties}
          data-payload-ready={currentPayload ? 'true' : 'false'}
          role="img"
          aria-label={`Kode QRIS untuk ${testName}`}
        >
          <canvas ref={canvasRef} className="block h-auto max-w-full" />
        </div>
        <h2 className="mt-6 text-xl font-semibold tracking-[-0.022em]">{merchantInfo.merchantName}</h2>
        <p className="font-data mt-1 text-sm text-sky-200">
          NMID {merchantInfo.nmid}, {merchantInfo.merchantCity}
        </p>
      </div>

      <p className="mx-auto mt-6 max-w-[30rem] text-center text-[0.98rem] text-ink-2">
        Nominal terisi otomatis saat dipindai. Berlaku untuk semua aplikasi bank dan e-wallet yang mendukung QRIS.
      </p>

      <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row">
        <button type="button" onClick={handleDownloadQr} className="btn btn-ghost">
          <Download className="h-[18px] w-[18px]" />
          Unduh QR
        </button>
        <button type="button" onClick={onPaymentSuccess} disabled={processing} className="btn flex-1">
          {processing ? 'Mengirim konfirmasi…' : 'Saya sudah bayar'}
        </button>
      </div>
    </div>
  );
}
