import React, { ViewTransition } from 'react';

/**
 * Perpindahan antar bagian situs (beranda, masuk, daftar, portal): halaman
 * berikutnya terbuka dari bentuk jendela kabin.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="window-in" exit="window-out" default="none">
      {children}
    </ViewTransition>
  );
}
