import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { supabase } from './supabase';

// Email one-time code auth: no password to remember, works one-handed.
// Supabase emails a 6-digit code (signInWithOtp); verifyOtp exchanges it
// for a session persisted in AsyncStorage by the client in lib/supabase.ts.
type AuthContextValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  configured: boolean;
  sendCode: (email: string) => Promise<{ error: string | null }>;
  verifyCode: (
    email: string,
    code: string
  ) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  loading: true,
  configured: false,
  sendCode: async () => ({ error: 'Auth non configurée.' }),
  verifyCode: async () => ({ error: 'Auth non configurée.' }),
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setLoading(false);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setLoading(false);
      }
    );
    // Magic-link fallback: the email link opens voisines://connexion?code=…
    // (PKCE) or with tokens in the hash. Exchange it for a session here so
    // both the 6-digit code and the link land the user in the app.
    const handleUrl = async (url: string | null) => {
      if (!url || !supabase) return;
      const parsed = Linking.parse(url);
      const code = parsed.queryParams?.code;
      if (typeof code === 'string') {
        await supabase.auth.exchangeCodeForSession(code);
        return;
      }
      const hash = url.split('#')[1];
      if (hash) {
        const params = new URLSearchParams(hash);
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');
        if (accessToken && refreshToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        }
      }
    };
    Linking.getInitialURL().then(handleUrl);
    const linkListener = Linking.addEventListener('url', ({ url }) => {
      handleUrl(url);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
      linkListener.remove();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      configured: supabase !== null,
      sendCode: async (email) => {
        if (!supabase) return { error: 'Auth non configurée.' };
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim().toLowerCase(),
          options: {
            shouldCreateUser: true,
            emailRedirectTo: Linking.createURL('connexion'),
          },
        });
        return { error: error ? error.message : null };
      },
      verifyCode: async (email, code) => {
        if (!supabase) return { error: 'Auth non configurée.' };
        const { error } = await supabase.auth.verifyOtp({
          email: email.trim().toLowerCase(),
          token: code.trim(),
          type: 'email',
        });
        return { error: error ? error.message : null };
      },
      signOut: async () => {
        if (supabase) await supabase.auth.signOut();
      },
    }),
    [session, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
