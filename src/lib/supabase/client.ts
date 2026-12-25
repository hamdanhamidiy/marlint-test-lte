import { createBrowserClient } from '@supabase/ssr';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config';

/**
 * Klien Supabase untuk browser. Sesi disimpan di cookie, sehingga proxy dan
 * route API di server bisa memeriksa siapa yang sedang masuk.
 */
export const supabase = createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/** Header Authorization untuk memanggil route API milik aplikasi ini. */
export async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
