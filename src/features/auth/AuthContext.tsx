import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { UserProfile } from '../../types/auth';
import { fetchOrSyncProfile, signOutUser } from './authService';

const DEMO_GUEST_STORAGE_KEY = 'propspace_demo_guest';

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  isDemoGuest: boolean;
  isAuthChecking: boolean;
  isPasswordRecovery: boolean;
  profileError: string | null;
  refreshProfile: () => Promise<void>;
  enterDemoGuest: () => void;
  signOut: () => Promise<void>;
  clearPasswordRecovery: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isDemoGuest, setIsDemoGuest] = useState<boolean>(() => {
    return localStorage.getItem(DEMO_GUEST_STORAGE_KEY) === 'true';
  });
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const syncUserProfile = useCallback(async (authUser: User | null) => {
    if (!authUser) {
      setProfile(null);
      setProfileError(null);
      return;
    }

    const { profile: loadedProfile, error } = await fetchOrSyncProfile(authUser);
    setProfile(loadedProfile);
    setProfileError(error);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await syncUserProfile(user);
  }, [user, syncUserProfile]);

  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured) {
      setIsAuthChecking(false);
      return;
    }

    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!mounted) return;

        if (error) {
          console.error('[PropSpace Auth] Failed to restore session:', error.message);
        }

        const currentSession = data.session ?? null;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (currentSession?.user) {
          setIsDemoGuest(false);
          localStorage.removeItem(DEMO_GUEST_STORAGE_KEY);
          await syncUserProfile(currentSession.user);
        }
      } finally {
        if (mounted) {
          setIsAuthChecking(false);
        }
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }

      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        setIsDemoGuest(false);
        localStorage.removeItem(DEMO_GUEST_STORAGE_KEY);
        await syncUserProfile(nextSession.user);
      } else {
        setProfile(null);
        setProfileError(null);
      }

      setIsAuthChecking(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [syncUserProfile]);

  const enterDemoGuest = useCallback(() => {
    setIsDemoGuest(true);
    localStorage.setItem(DEMO_GUEST_STORAGE_KEY, 'true');
  }, []);

  const signOut = useCallback(async () => {
    if (isDemoGuest) {
      setIsDemoGuest(false);
      localStorage.removeItem(DEMO_GUEST_STORAGE_KEY);
    }
    if (session || user) {
      await signOutUser();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setIsPasswordRecovery(false);
  }, [isDemoGuest, session, user]);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        isDemoGuest,
        isAuthChecking,
        isPasswordRecovery,
        profileError,
        refreshProfile,
        enterDemoGuest,
        signOut,
        clearPasswordRecovery,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
