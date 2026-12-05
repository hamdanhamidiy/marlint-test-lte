'use client';

import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Download, Clock, CheckCircle2 } from 'lucide-react';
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
            dark: '#101D42',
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
    <div className="bg-white rounded-lg border border-[#DDE2EC] overflow-hidden font-sans">
      {/* Crisp Midnight Navy QRIS Header */}
      <div className="bg-[#101D42] px-5 py-3.5 text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="bg-white px-2 py-0.5 rounded font-heading font-bold text-[#101D42] text-[11px] tracking-tight shrink-0">
            QRIS
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white leading-tight truncate">
              QRIS Dinamis
            </p>
            <p className="text-[11px] text-blue-200/80 truncate">
              Standar Pembayaran Nasional
            </p>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 border border-white/15 text-white text-xs font-mono font-medium tabular-nums shrink-0"
          title="Batas waktu sesi QR"
        >
          <Clock className="w-3.5 h-3.5 text-[#D8B66B]" />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Main QRIS Content */}
      <div className="p-5 sm:p-6 flex flex-col items-center text-center space-y-5">
        {/* Merchant Details */}
        <div className="space-y-1">
          <h2 className="font-heading text-base sm:text-lg font-semibold text-[#101D42] leading-snug">
            {merchantInfo.merchantName}
          </h2>
          <p className="text-xs text-[#667085]">
            NMID <span className="font-mono text-[#171C29]">{merchantInfo.nmid}</span> ·{' '}
            {merchantInfo.merchantCity}
          </p>
        </div>

        {/* Clean Unobstructed QR Code Container with Quiet Zone */}
        <div
          className="p-3 bg-white border border-[#DDE2EC] rounded-lg inline-flex flex-col items-center"
          data-payload-ready={currentPayload ? 'true' : 'false'}
          aria-label={`Kode QRIS untuk ${testName}`}
        >
          <canvas ref={canvasRef} className="block max-w-full h-auto" />
        </div>

        <p className="text-xs text-[#667085] max-w-sm leading-relaxed">
          Nominal pembayaran terisi otomatis saat dipindai melalui aplikasi m-Banking atau e-Wallet (BCA, Mandiri, BRI, BNI, GoPay, OVO, DANA, ShopeePay).
        </p>

        {/* Actions */}
        <div className="w-full pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadQr}
            className="sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-white hover:bg-[#F6F7F9] border border-[#DDE2EC] hover:border-[#2949B8] text-[#101D42] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#667085]" />
            <span>Unduh QR</span>
          </button>

          <button
            type="button"
            onClick={onPaymentSuccess}
            disabled={processing}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md font-semibold text-xs sm:text-[13px] text-white bg-[#2949B8] hover:bg-[#1E3A9A] transition-colors cursor-pointer disabled:opacity-50"
          >
            {processing ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Memproses konfirmasi...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Saya sudah bayar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
