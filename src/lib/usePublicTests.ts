'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { MarlintTest } from '@/lib/supabase/types';

export type TestOffer = Pick<MarlintTest, 'test_number' | 'is_free' | 'price'>;

/**
 * Harga dan status gratis tiap paket dari Supabase, dikunci dengan nomor paket.
 * `null` berarti belum termuat atau gagal: antarmuka tidak menampilkan harga
 * daripada menampilkan harga yang salah.
 */
export function usePublicTests(): Map<number, TestOffer> | null {
  const [offers, setOffers] = useState<Map<number, TestOffer> | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('marlint_tests')
          .select('test_number, is_free, price')
          .eq('is_active', true)
          .order('test_number', { ascending: true });
        if (alive && !error && data && data.length > 0) {
          setOffers(new Map((data as TestOffer[]).map((row) => [row.test_number, row])));
        }
      } catch {
        // Tanpa jaringan, katalog tetap tampil tanpa harga.
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return offers;
}
