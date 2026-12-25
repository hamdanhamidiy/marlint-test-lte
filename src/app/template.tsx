'use client';

import React, { useEffect, useState } from 'react';

/** Baru benar setelah halaman pertama tampil, jadi kunjungan pertama tidak ditunda efek apa pun. */
let visited = false;

/** Perpindahan antar bagian situs: halaman baru muncul lembut, hanya dengan opasitas. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [animate] = useState(visited);
  useEffect(() => {
    visited = true;
  }, []);
  return <div className={animate ? 'animate-page-enter' : undefined}>{children}</div>;
}
