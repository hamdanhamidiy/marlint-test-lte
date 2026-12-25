/**
 * Alamat proyek dan anon key Supabase. Keduanya memang publik (ikut terkirim ke
 * browser); data tetap dilindungi oleh RLS di database. Kunci service role
 * TIDAK boleh ada di sini: ia hanya dibaca di server dari environment.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xekfarqemnyfguxtpeoj.supabase.co';
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhla2ZhcnFlbW55Zmd1eHRwZW9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwMjc1NTMsImV4cCI6MjA4MjYwMzU1M30.tK8VZmwISXM4yMHq6is0CgfUhE7JkM3DqUKmwF7h7sQ';

export const STAFF_ROLES = ['super_admin', 'admin', 'instructor'] as const;
export const isStaffRole = (role: unknown) => STAFF_ROLES.includes(role as (typeof STAFF_ROLES)[number]);
