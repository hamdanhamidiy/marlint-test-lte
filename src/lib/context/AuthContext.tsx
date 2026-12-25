'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase/client';
import type { UserProfile } from '@/lib/supabase/types';
import { clearViewCache } from '@/lib/viewCache';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isInstructor: boolean;
  isStudent: boolean;
  canManageStudents: boolean;
  canManageInstructors: boolean;
  canManageQuestions: boolean;
  canManageTests: boolean;
  canManageTokens: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null; profile?: UserProfile | null }>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    jobTitle?: string,
  ) => Promise<{ error: Error | null; needsConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<{ error: Error | null }>;
  redeemToken: (tokenCode: string) => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Kolom profil yang boleh diubah sendiri oleh pengguna. Peran, poin, dan level hanya diubah server/admin. */
const EDITABLE_FIELDS = ['full_name', 'phone_number', 'photo_url', 'about', 'job_title', 'date_of_birth', 'nationality'] as const;

function friendlyAuthError(message: string): string {
  const text = message.toLowerCase();
  if (text.includes('invalid login credentials')) return 'Email atau kata sandi salah.';
  if (text.includes('email not confirmed')) return 'Email belum dikonfirmasi. Buka tautan konfirmasi di kotak masuk email Anda.';
  if (text.includes('already registered') || text.includes('already been registered')) return 'Email ini sudah terdaftar. Silakan masuk.';
  if (text.includes('password should be')) return 'Kata sandi terlalu lemah. Gunakan minimal 8 karakter.';
  if (text.includes('rate limit')) return 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
  if (text.includes('fetch')) return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
  return message;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (authUser: User): Promise<UserProfile | null> => {
    const { data, error } = await supabase.from('users').select('*').eq('id', authUser.id).maybeSingle();
    if (error) {
      console.error('Gagal memuat profil:', error.message);
      return null;
    }
    if (data) {
      setProfile(data as UserProfile);
      return data as UserProfile;
    }

    // Akun lama tanpa baris profil: buat sebagai siswa (RLS hanya mengizinkan baris milik sendiri).
    const { data: created, error: insertError } = await supabase
      .from('users')
      .insert({
        id: authUser.id,
        email: authUser.email,
        full_name: (authUser.user_metadata?.full_name as string) || authUser.email?.split('@')[0] || 'Peserta',
        job_title: (authUser.user_metadata?.job_title as string) || null,
        role: 'student',
      })
      .select('*')
      .maybeSingle();
    if (insertError) {
      console.error('Gagal membuat profil:', insertError.message);
      return null;
    }
    setProfile(created as UserProfile);
    return created as UserProfile;
  }, []);

  useEffect(() => {
    let active = true;

    // Bersihkan sisa sistem login lama yang menyimpan profil di browser.
    try {
      ['marlins_demo_user', 'marlins_instructors_list', 'marlins_access_tokens'].forEach((key) => localStorage.removeItem(key));
    } catch {
      /* localStorage tidak tersedia */
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) await fetchProfile(data.session.user);
      if (active) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        // Jangan menunggu query di dalam callback auth (bisa mengunci klien Supabase).
        setTimeout(() => fetchProfile(nextSession.user), 0);
      } else {
        clearViewCache();
        setProfile(null);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error || !data.user) {
        return { error: new Error(friendlyAuthError(error?.message || 'Gagal masuk.')) };
      }
      const loaded = await fetchProfile(data.user);
      if (loaded && (loaded.status === 'banned' || loaded.role === 'deactivated')) {
        await supabase.auth.signOut();
        setProfile(null);
        return { error: new Error('Akun ini dinonaktifkan. Hubungi admin LTE Cruise.') };
      }
      return { error: null, profile: loaded };
    },
    [fetchProfile],
  );

  const signUp = useCallback(async (email: string, password: string, fullName: string, jobTitle?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: { full_name: fullName.trim(), job_title: jobTitle?.trim() || null },
        emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
      },
    });
    if (error) return { error: new Error(friendlyAuthError(error.message)) };
    // Supabase mengembalikan user tanpa identitas bila email sudah terdaftar (perlindungan enumerasi).
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      return { error: new Error('Email ini sudah terdaftar. Silakan masuk.') };
    }
    return { error: null, needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => (user ? fetchProfile(user) : null), [user, fetchProfile]);

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!user) return { error: new Error('Anda belum masuk.') };
      const allowed: Record<string, unknown> = {};
      EDITABLE_FIELDS.forEach((field) => {
        if (field in updates) allowed[field] = updates[field];
      });
      const { data, error } = await supabase
        .from('users')
        .update({ ...allowed, updated_at: new Date().toISOString() })
        .eq('id', user.id)
        .select('*')
        .maybeSingle();
      if (error) return { error: new Error(error.message) };
      if (data) setProfile(data as UserProfile);
      return { error: null };
    },
    [user],
  );

  const redeemToken = useCallback(
    async (tokenCode: string) => {
      if (!user) return { success: false, message: 'Silakan masuk terlebih dahulu.' };
      const code = tokenCode.trim().toUpperCase();
      if (!code) return { success: false, message: 'Masukkan kode token.' };
      const { data, error } = await supabase.rpc('redeem_access_token', { p_token_code: code });
      if (error) return { success: false, message: 'Token tidak dapat diproses. Coba lagi nanti.' };
      const result = (data || {}) as { success?: boolean; message?: string };
      if (result.success) await refreshProfile();
      return { success: Boolean(result.success), message: result.message || (result.success ? 'Token berhasil diaktifkan.' : 'Token tidak valid.') };
    },
    [user, refreshProfile],
  );

  const value = useMemo<AuthContextType>(() => {
    const role = profile?.role;
    const isSuperAdmin = role === 'super_admin';
    const isInstructor = role === 'instructor';
    const isAdmin = isSuperAdmin || isInstructor || role === 'admin';
    return {
      user,
      session,
      profile,
      loading,
      isAdmin,
      isSuperAdmin,
      isInstructor,
      isStudent: role === 'student',
      canManageStudents: isAdmin,
      canManageInstructors: isSuperAdmin,
      canManageQuestions: isAdmin,
      canManageTests: isSuperAdmin || role === 'admin',
      canManageTokens: isSuperAdmin || role === 'admin',
      signIn,
      signUp,
      signOut,
      refreshProfile,
      updateProfile,
      redeemToken,
    };
  }, [user, session, profile, loading, signIn, signUp, signOut, refreshProfile, updateProfile, redeemToken]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
