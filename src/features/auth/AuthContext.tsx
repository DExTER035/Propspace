import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { UserProfile } from '../../types/auth';
import { fetchOrSyncProfile, signOutUser } from './authService';

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  isAuthChecking: boolean;
  isPasswordRecovery: boolean;
  profileError: string | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  clearPasswordRecovery: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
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

  const signOut = useCallback(async () => {
    await signOutUser();
    setSession(null);
    setUser(null);
    setProfile(null);
    setIsPasswordRecovery(false);
  }, []);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        isAuthChecking,
        isPasswordRecovery,
        profileError,
        refreshProfile,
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
