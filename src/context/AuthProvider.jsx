
import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import AuthContext from "./AuthContext";

import { supabase } from "../lib/supabaseClient";

import {
  getUserProfile,
  mapAuthUser,
  registerAccount,
  loginAccount,
  logoutAccount,
  updateAccountProfile,
  cacheCurrentUser,
} from "../utils/authService";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    let requestId = 0;
    let timer;

    async function synchronizeUser(
      session,
      currentRequest
    ) {
      try {
        let nextUser = null;

        if (session?.user) {
          const profile = await getUserProfile(
            session.user.id
          );

          nextUser = mapAuthUser(
            session.user,
            profile
          );
        }

        if (
          active &&
          currentRequest === requestId
        ) {
          cacheCurrentUser(nextUser);
          setUser(nextUser);
          setAuthError("");
          setLoading(false);
        }
      } catch (error) {
        if (
          active &&
          currentRequest === requestId
        ) {
          cacheCurrentUser(null);
          setUser(null);
          setAuthError(error.message);
          setLoading(false);
        }
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, session) => {
        requestId += 1;

        const currentRequest = requestId;

        clearTimeout(timer);

        if (!session) {
          cacheCurrentUser(null);
          setUser(null);
          setLoading(false);
          setAuthError("");
          return;
        }

        if (
          event === "INITIAL_SESSION" ||
          event === "SIGNED_IN"
        ) {
          setLoading(true);
        }

        // Run database requests outside
        // the authentication event callback.

        timer = setTimeout(() => {
          synchronizeUser(
            session,
            currentRequest
          );
        }, 0);
      }
    );

    return () => {
      active = false;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, []);

  const register = useCallback(
    async (account) => {
      return registerAccount(account);
    },
    []
  );

  const login = useCallback(
    async (credentials) => {
      return loginAccount(credentials);
    },
    []
  );

  const logout = useCallback(async () => {
    await logoutAccount();

    cacheCurrentUser(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) {
        throw new Error(
          "You must be logged in."
        );
      }

      const profile =
        await updateAccountProfile(
          user.id,
          updates
        );

      const updatedUser = {
        ...user,
        name: profile.full_name,
        avatar: profile.avatar_url || "",
        role: profile.role,
      };

      cacheCurrentUser(updatedUser);
      setUser(updatedUser);

      return updatedUser;
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,

      isAuthenticated: Boolean(user),

      isAdmin: user?.role === "admin",

      register,
      login,
      logout,
      updateProfile,
    }),
    [
      user,
      loading,
      authError,
      register,
      login,
      logout,
      updateProfile,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
