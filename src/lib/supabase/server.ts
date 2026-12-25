import 'server-only';

import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isStaffRole } from './config';

/**
 * Klien dengan service role: melewati RLS. Hanya untuk route API setelah
 * pengguna diperiksa. Tanpa SUPABASE_SERVICE_ROLE_KEY server menolak bekerja,
 * tidak diam-diam turun ke anon key.
 */
export function createServerAdminClient(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY belum diatur di environment server.');
  }
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function cookieClient() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Dipanggil dari tempat yang tidak boleh menulis cookie; proxy yang memperbarui sesi.
        }
      },
    },
  });
}

/** Pengguna yang sedang masuk, dari header Bearer atau cookie sesi. Diverifikasi ke Supabase Auth. */
export async function getRequestUser(request: Request): Promise<User | null> {
  try {
    const header = request.headers.get('authorization');
    if (header?.toLowerCase().startsWith('bearer ')) {
      const anon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
      const { data } = await anon.auth.getUser(header.slice(7).trim());
      return data.user ?? null;
    }
    const client = await cookieClient();
    const { data } = await client.auth.getUser();
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function getUserRole(admin: SupabaseClient, userId: string): Promise<string | null> {
  const { data } = await admin.from('users').select('role, status').eq('id', userId).maybeSingle();
  if (!data || data.status === 'banned' || data.role === 'deactivated') return null;
  return data.role ?? 'student';
}

export async function isStaff(admin: SupabaseClient, userId: string) {
  return isStaffRole(await getUserRole(admin, userId));
}
