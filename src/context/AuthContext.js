import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

const AuthContext = createContext(null);

const PROFILE_COLUMNS = "id, full_name, email, phone, role, is_admin";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileFetchedFor, setProfileFetchedFor] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  // Track the signed-in session.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user?.id;

  const refreshProfile = useCallback(async () => {
    if (!userId) return;
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(PROFILE_COLUMNS)
        .eq("id", userId)
        .maybeSingle();
      if (!error && data) setProfile(data);
    } finally {
      setProfileFetchedFor(userId);
    }
  }, [userId]);

  // Load the profile row whenever the signed-in user changes.
  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setProfileFetchedFor(null);
      return;
    }
    refreshProfile();
  }, [userId, refreshProfile]);

  const value = {
    user: session?.user ?? null,
    profile,
    loading,
    profileLoading: Boolean(userId) && profileFetchedFor !== userId,
    isAdmin: Boolean(profile?.is_admin),
    refreshProfile,
    signUp: ({ email, password, fullName, phone, role }) =>
      supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, phone, role } },
      }),
    signIn: ({ email, password }) =>
      supabase.auth.signInWithPassword({ email, password }),
    signOut: () => supabase.auth.signOut(),
    sendPasswordReset: (email) =>
      supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      }),
    updatePassword: (password) => supabase.auth.updateUser({ password }),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}