import React from 'react';

/** Tempat isi yang sedang dimuat, seukuran isi aslinya. */
export default function Skeleton({ className = '', label }: { className?: string; label?: string }) {
  return (
    <div
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`skeleton rounded-3xl ${className}`}
    />
  );
}
