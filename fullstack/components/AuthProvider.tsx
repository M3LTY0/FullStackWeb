/*
 * Author:      jerry
 * Date:        2026-12-07
 * Description: Keeps track of who is logged in and shares it with every
 *              component through AuthContext. Its input is the page content
 *              (children). Processing listens to Supabase for log in / log
 *              out changes and stores the current session. The output is the
 *              context value: the session (null for a guest) and isAdmin,
 *              which is true when the user's app_metadata role is "admin".
 */
"use client";

import { createContext, useEffect, useState } from "react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

interface AuthContextValue {
  session: Session | null;
  isAdmin: boolean;
}

export const AuthContext = createContext<AuthContextValue>({
  session: null,
  isAdmin: false,
});

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  // Only used to show or hide buttons; the API routes do the real check
  const isAdmin = session?.user.app_metadata?.role === "admin";

  return <AuthContext value={{ session, isAdmin }}>{children}</AuthContext>;
};

export default AuthProvider;
