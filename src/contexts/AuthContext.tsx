import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

// Sessions older than 24 hours are considered expired.
// This is enforced client-side since JWT expiry configuration
// requires a Supabase Pro plan. This check runs on mount and
// every 5 minutes while the app is open.
const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

function isSessionExpired(session: Session): boolean {
  const lastSignIn = session.user.last_sign_in_at
    ? new Date(session.user.last_sign_in_at).getTime()
    : null;

  if (!lastSignIn) return false;
  return Date.now() - lastSignIn > SESSION_MAX_AGE_MS;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session && isSessionExpired(session)) {
          // Session is older than 24 hours — sign out silently
          console.log("[AuthContext] Session expired. Signing out.");
          await supabase.auth.signOut();
          setSession(null);
          setLoading(false);
          return;
        }
        setSession(session);
        setLoading(false);
      }
    );

    // Also check immediately on mount in case the stored session is stale
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session && isSessionExpired(session)) {
        console.log("[AuthContext] Stale session detected on mount. Signing out.");
        await supabase.auth.signOut();
        setSession(null);
        setLoading(false);
        return;
      }
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Periodic check every 5 minutes — catches users who leave the app
  // open overnight and return to it without a page reload
  useEffect(() => {
    const interval = setInterval(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      if (isSessionExpired(session)) {
        console.log("[AuthContext] Periodic check: session expired. Signing out.");
        await supabase.auth.signOut();
        setSession(null);
      }
    }, 5 * 60 * 1000); // every 5 minutes

    return () => clearInterval(interval);
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}