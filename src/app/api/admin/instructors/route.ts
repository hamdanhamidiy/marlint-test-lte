import { NextResponse } from 'next/server';
import { jsonError, requireExamUser } from '@/lib/exam/access';

export const dynamic = 'force-dynamic';

/**
 * Membuat akun instruktur sungguhan di Supabase Auth (bisa login dengan kata
 * sandinya sendiri). Hanya super admin.
 */
export async function POST(request: Request) {
  const auth = await requireExamUser(request);
  if ('error' in auth) return auth.error;
  if (auth.role !== 'super_admin') return jsonError(403, 'Hanya super admin yang dapat menambah instruktur.');

  let body: any;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, 'Permintaan tidak valid.');
  }

  const email = String(body?.email || '').trim().toLowerCase();
  const fullName = String(body?.full_name || '').trim();
  const password = String(body?.password || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonError(400, 'Alamat email tidak valid.');
  if (!fullName) return jsonError(400, 'Nama lengkap wajib diisi.');
  if (password.length < 10) return jsonError(400, 'Kata sandi minimal 10 karakter.');

  const { data: created, error } = await auth.admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (error || !created.user) {
    return jsonError(400, error?.message?.includes('already') ? 'Email ini sudah terdaftar.' : error?.message || 'Gagal membuat akun.');
  }

  const now = new Date().toISOString();
  const { error: profileError } = await auth.admin.from('users').upsert({
    id: created.user.id,
    email,
    full_name: fullName,
    phone_number: body?.phone_number ? String(body.phone_number).slice(0, 30) : null,
    job_title: body?.job_title ? String(body.job_title).slice(0, 120) : null,
    about: body?.about ? String(body.about).slice(0, 1000) : null,
    role: 'instructor',
    status: body?.status === 'inactive' ? 'inactive' : 'active',
    created_at: now,
    updated_at: now,
  });
  if (profileError) return jsonError(500, 'Akun dibuat, tetapi profil gagal disimpan: ' + profileError.message);

  return NextResponse.json({ success: true, id: created.user.id });
}
