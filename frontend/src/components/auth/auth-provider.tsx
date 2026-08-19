"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  ApiError,
  createApiClient,
  type OtpResponse,
  type PrakrutiApiClient,
  type TokenResponse,
  type User,
} from "@/lib/api";
import { clearStoredTokens, getStoredAccessToken, getStoredRefreshToken, storeTokens } from "@/lib/auth-storage";
import { storeLocale } from "@/lib/i18n/locale";

interface AuthContextValue {
  api: PrakrutiApiClient;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  requestOtp: (phone: string) => Promise<OtpResponse>;
  verifyOtp: (phone: string, otp: string) => Promise<TokenResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const api = useMemo(() => createApiClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      api.hydrateAccessTokenFromStorage();
      if (!getStoredAccessToken() && !getStoredRefreshToken()) {
        setUser(null);
        return;
      }
      const currentUser = await api.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 404)) {
        clearStoredTokens();
        api.clearAccessToken();
        setUser(null);
      }
    }
  }, [api]);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const accessToken = getStoredAccessToken();
      const refreshToken = getStoredRefreshToken();

      if (!accessToken && !refreshToken) {
        if (!cancelled) setIsLoading(false);
        return;
      }

      if (accessToken) {
        api.setAccessToken(accessToken);
      }

      try {
        if (accessToken) {
          const currentUser = await api.getCurrentUser();
          if (!cancelled) setUser(currentUser);
          return;
        }

        if (refreshToken) {
          const tokens = await api.refresh({ refresh_token: refreshToken });
          storeTokens(tokens.access_token, tokens.refresh_token);
          if (!cancelled) setUser(tokens.user);
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 401 && refreshToken) {
          try {
            const tokens = await api.refresh({ refresh_token: refreshToken });
            storeTokens(tokens.access_token, tokens.refresh_token);
            if (!cancelled) setUser(tokens.user);
            return;
          } catch {
            clearStoredTokens();
            api.clearAccessToken();
            if (!cancelled) setUser(null);
          }
        } else if (error instanceof ApiError && (error.status === 401 || error.status === 404)) {
          clearStoredTokens();
          api.clearAccessToken();
          if (!cancelled) setUser(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [api]);

  useEffect(() => {
    if (!user?.onboarding_completed) return;
    if (user.preferred_language === "kn" || user.preferred_language === "en") {
      storeLocale(user.preferred_language);
    }
  }, [user?.id, user?.onboarding_completed, user?.preferred_language]);

  const requestOtp = useCallback(
    async (phone: string) => api.requestOtp({ phone }),
    [api],
  );

  const verifyOtp = useCallback(
    async (phone: string, otp: string) => {
      const tokens = await api.verifyOtp({ phone, otp });
      storeTokens(tokens.access_token, tokens.refresh_token);
      setUser(tokens.user);
      return tokens;
    },
    [api],
  );

  const logout = useCallback(async () => {
    const refreshToken = getStoredRefreshToken();
    try {
      await api.logout({ refresh_token: refreshToken });
    } catch {
      api.clearAccessToken();
    } finally {
      clearStoredTokens();
      setUser(null);
    }
  }, [api]);

  const value = useMemo<AuthContextValue>(
    () => ({
      api,
      user,
      isAuthenticated: user !== null,
      isLoading,
      requestOtp,
      verifyOtp,
      logout,
      refreshUser,
    }),
    [api, user, isLoading, requestOtp, verifyOtp, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
