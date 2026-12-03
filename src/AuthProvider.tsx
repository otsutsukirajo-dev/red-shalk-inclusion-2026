import axios from "axios";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, clearAuthToken, getApiErrorMessage, readAuthToken, storeAuthToken } from "./api";
import { AuthContext, type AuthCredentials, type AuthUser, type RegisterCredentials } from "./auth-context";

interface AuthResponse {
  user: AuthUser;
  token: string;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(readAuthToken()));
  const [authError, setAuthError] = useState<string | null>(null);

  const clearSession = useCallback(() => {
    clearAuthToken();
    setUser(null);
    setAuthError(null);
  }, []);

  useEffect(() => {
    let active = true;

    const handleUnauthorized = () => {
      clearSession();
      setIsLoading(false);
    };

    window.addEventListener("aoka:unauthorized", handleUnauthorized);

    const storedToken = readAuthToken();

    if (!storedToken) {
      return () => {
        active = false;
        window.removeEventListener("aoka:unauthorized", handleUnauthorized);
      };
    }

    api.get<{ user: AuthUser }>("/user")
      .then(({ data }) => {
        if (active) {
          setUser(data.user);
          setAuthError(null);
        }
      })
      .catch((error: unknown) => {
        if (!active) {
          return;
        }

        if (axios.isAxiosError(error) && error.response?.status === 401) {
          clearSession();
          return;
        }

        setAuthError(getApiErrorMessage(error));
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      window.removeEventListener("aoka:unauthorized", handleUnauthorized);
    };
  }, [clearSession]);

  const acceptSession = useCallback((response: AuthResponse) => {
    storeAuthToken(response.token);
    setUser(response.user);
    setAuthError(null);
  }, []);

  const login = useCallback(async (credentials: AuthCredentials) => {
    setAuthError(null);
    const { data } = await api.post<AuthResponse>("/login", credentials);
    acceptSession(data);
  }, [acceptSession]);

  const register = useCallback(async (credentials: RegisterCredentials) => {
    setAuthError(null);
    const { data } = await api.post<AuthResponse>("/register", credentials);
    acceptSession(data);
  }, [acceptSession]);

  const logout = useCallback(async () => {
    const storedToken = readAuthToken();

    try {
      if (storedToken) {
        await api.post("/logout");
      }
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, isLoading, authError, login, register, logout }),
    [user, isLoading, authError, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
