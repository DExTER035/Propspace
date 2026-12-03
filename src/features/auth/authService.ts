import { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { UserProfile } from '../../types/auth';

export interface AuthActionResult<T = void> {
  data?: T;
  error: string | null;
  requiresEmailVerification?: boolean;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return null;
}

export async function signUpWithEmail(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthActionResult<{ user: User | null }>> {
  if (!isSupabaseConfigured) {
    return { error: 'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
  }

  const fullName = params.fullName.trim();
  const email = params.email.trim().toLowerCase();

  if (fullName.length < 2) {
    return { error: 'Full name must be at least 2 characters.' };
  }

  const emailErr = validateEmail(email);
  if (emailErr) return { error: emailErr };

  const passErr = validatePassword(params.password);
  if (passErr) return { error: passErr };

  const { data, error } = await supabase.auth.signUp({
    email,
    password: params.password,
    options: {
      data: {
        full_name: fullName,
      },
      emailRedirectTo: `${window.location.origin}/#/login`,
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes('already registered')) {
      return { error: 'An account with this email already exists. Please sign in instead.' };
    }
    return { error: error.message };
  }

  // Supabase returns an empty identities array when email confirmation is on and the email already exists
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return { error: 'An account with this email already exists. Please sign in or reset your password.' };
  }

  // If session is active immediately (e.g., email confirmation disabled), sync profile safely
  if (data.user && data.session) {
    await fetchOrSyncProfile(data.user);
    return { data: { user: data.user }, error: null, requiresEmailVerification: false };
  }

  return {
    data: { user: data.user },
    error: null,
    requiresEmailVerification: true,
  };
}

export async function signInWithEmail(params: {
  email: string;
  password: string;
}): Promise<AuthActionResult<{ user: User }>> {
  if (!isSupabaseConfigured) {
    return { error: 'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
  }

  const email = params.email.trim().toLowerCase();
  const emailErr = validateEmail(email);
  if (emailErr) return { error: emailErr };
  if (!params.password) return { error: 'Password is required.' };

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: params.password,
  });

  if (error) {
    if (error.message.toLowerCase().includes('email not confirmed')) {
      return {
        error: 'Your email is not verified yet. Please check your inbox and click the verification link.',
      };
    }
    if (error.message.toLowerCase().includes('invalid login credentials')) {
      return { error: 'Invalid email or password.' };
    }
    return { error: error.message };
  }

  if (!data.user) {
    return { error: 'Sign in succeeded without user data. Please try again.' };
  }

  return { data: { user: data.user }, error: null };
}

export async function signInWithGoogle(): Promise<AuthActionResult> {
  if (!isSupabaseConfigured) {
    return { error: 'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/`,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes('provider is not enabled')) {
      return {
        error:
          'Google OAuth is not enabled in Supabase yet. Enable Google under Authentication -> Providers in your Supabase Dashboard.',
      };
    }
    return { error: error.message };
  }

  return { error: null };
}

export async function sendPasswordResetEmail(email: string): Promise<AuthActionResult> {
  if (!isSupabaseConfigured) {
    return { error: 'Supabase is not configured.' };
  }

  const cleanEmail = email.trim().toLowerCase();
  const emailErr = validateEmail(cleanEmail);
  if (emailErr) return { error: emailErr };

  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo: `${window.location.origin}/#/reset-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export async function updateUserPassword(newPassword: string): Promise<AuthActionResult> {
  if (!isSupabaseConfigured) {
    return { error: 'Supabase is not configured.' };
  }

  const passErr = validatePassword(newPassword);
  if (passErr) return { error: passErr };

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export async function signOutUser(): Promise<AuthActionResult> {
  const { error } = await supabase.auth.signOut();
  if (error) return { error: error.message };
  return { error: null };
}

export async function fetchOrSyncProfile(user: User): Promise<{
  profile: UserProfile | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured) {
    return { profile: null, error: 'Supabase not configured' };
  }

  // 1. Try reading existing profile by authenticated UUID
  const { data: existing, error: fetchErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (fetchErr) {
    return { profile: null, error: fetchErr.message };
  }

  if (existing) {
    return { profile: existing as UserProfile, error: null };
  }

  // 2. Fallback: insert SEEKER profile if DB trigger hasn't created it yet
  const fallbackName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split('@')[0] ||
    'PropSpace User';

  const { data: inserted, error: insertErr } = await supabase
    .from('profiles')
    .upsert(
      {
        id: user.id,
        full_name: fallbackName,
        email: user.email || '',
        account_type: 'SEEKER',
        verification_status: 'UNVERIFIED',
        active_mode: 'seeker',
      },
      { onConflict: 'id', ignoreDuplicates: true }
    )
    .select('*')
    .maybeSingle();

  if (insertErr) {
    return { profile: null, error: insertErr.message };
  }

  if (inserted) {
    return { profile: inserted as UserProfile, error: null };
  }

  // Re-fetch if ignoreDuplicates skipped return
  const { data: refetched, error: refetchErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  return {
    profile: (refetched as UserProfile | null) ?? null,
    error: refetchErr ? refetchErr.message : null,
  };
}

export async function updateProfileDetails(
  userId: string,
  updates: { full_name: string; phone: string | null }
): Promise<{ profile: UserProfile | null; error: string | null }> {
  const trimmedName = updates.full_name.trim();
  if (trimmedName.length < 2) {
    return { profile: null, error: 'Full name must be at least 2 characters.' };
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: trimmedName,
      phone: updates.phone?.trim() || null,
    })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    return { profile: null, error: error.message };
  }

  return { profile: data as UserProfile, error: null };
}

export async function updateActiveModePreference(
  userId: string,
  mode: 'seeker' | 'owner'
): Promise<void> {
  await supabase.from('profiles').update({ active_mode: mode }).eq('id', userId);
}
