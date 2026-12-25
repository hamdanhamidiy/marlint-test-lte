import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { createServerAdminClient, getRequestUser, getUserRole } from '@/lib/supabase/server';
import { isStaffRole } from '@/lib/supabase/config';

export function jsonError(status: number, error: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ success: false, error, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** Pengguna yang masuk + klien service role, atau respons error yang siap dikembalikan. */
export async function requireExamUser(request: Request) {
  const user = await getRequestUser(request);
  if (!user) return { error: jsonError(401, 'Sesi login tidak valid. Silakan masuk kembali.') } as const;

  let admin: SupabaseClient;
  try {
    admin = createServerAdminClient();
  } catch (err) {
    console.error(err);
    return { error: jsonError(503, 'Server ujian belum dikonfigurasi. Hubungi admin.') } as const;
  }

  const role = await getUserRole(admin, user.id);
  if (!role) return { error: jsonError(403, 'Akun ini tidak aktif.') } as const;

  return { user, admin, role, staff: isStaffRole(role) } as const;
}

/** Paket 1 dan paket berlabel gratis terbuka untuk semua; lainnya butuh hak akses aktif. */
export async function canTakeTest(admin: SupabaseClient, userId: string, testNumber: number, staff: boolean) {
  if (staff || testNumber === 1) return true;
  const { data: test } = await admin.from('marlint_tests').select('is_free').eq('test_number', testNumber).maybeSingle();
  if (test?.is_free) return true;
  const { data } = await admin
    .from('test_entitlements')
    .select('id')
    .eq('user_id', userId)
    .eq('test_number', testNumber)
    .eq('is_active', true)
    .limit(1);
  return Boolean(data && data.length > 0);
}
