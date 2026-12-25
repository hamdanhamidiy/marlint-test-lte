'use client';

import { useCallback, useState } from 'react';

/**
 * Data halaman portal yang terakhir dimuat, disimpan di memori tab ini saja.
 * Halaman yang dibuka lagi langsung tampil terisi, lalu diperbarui diam-diam,
 * jadi tidak berkedip lewat kerangka kosong setiap pindah menu.
 */
const store = new Map<string, unknown>();

/** Dipanggil saat pengguna keluar supaya data tidak terbawa ke akun lain. */
export const clearViewCache = () => store.clear();

export const hasViewCache = (key: string) => store.has(key);

export function useViewCache<T>(key: string, initial: T): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => (store.has(key) ? (store.get(key) as T) : initial));
  const update = useCallback(
    (next: T) => {
      store.set(key, next);
      setValue(next);
    },
    [key]
  );
  return [value, update];
}
