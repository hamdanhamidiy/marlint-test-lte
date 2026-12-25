import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isStaffRole } from '@/lib/supabase/config';

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

function withHeaders(response: NextResponse) {
  Object.entries(SECURITY_HEADERS).forEach(([key, value]) => response.headers.set(key, value));
  return response;
}

/**
 * Halaman siswa dan admin hanya untuk pengguna yang benar-benar masuk
 * (sesi diverifikasi ke Supabase Auth, bukan sekadar ada cookie).
 * Halaman admin juga memeriksa peran di tabel `users`.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname.startsWith('/admin');
  const isStudentRoute = pathname.startsWith('/student');

  if (!isAdminRoute && !isStudentRoute) {
    return withHeaders(NextResponse.next());
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  let userId: string | null = null;
  try {
    const { data } = await supabase.auth.getUser();
    userId = data.user?.id ?? null;
  } catch {
    userId = null;
  }

  if (!userId) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', pathname);
    return withHeaders(NextResponse.redirect(login));
  }

  if (isAdminRoute) {
    const { data: profile } = await supabase.from('users').select('role').eq('id', userId).maybeSingle();
    if (!isStaffRole(profile?.role)) {
      return withHeaders(NextResponse.redirect(new URL('/student/dashboard', request.url)));
    }
  }

  return withHeaders(response);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp3|glb|txt|xml|webmanifest)$).*)'],
};
