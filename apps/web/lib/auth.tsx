'use client';

/**
 * Contexto de sesión de Canguro.
 * Estado simple en React: persiste el token en localStorage ('canguro_token')
 * vía lib/api y resuelve el usuario actual con GET /auth/me al montar.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { LoginDto, RegisterDto } from '@canguro/shared';
import * as apiClient from './api';
import type { CurrentUser } from './api';

interface AuthContextValue {
  user: CurrentUser | null;
  loading: boolean; // resolviendo la sesión inicial
  login: (dto: LoginDto) => Promise<void>;
  register: (dto: RegisterDto) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Carga el usuario actual si hay token persistido.
  const refresh = useCallback(async () => {
    if (!apiClient.getToken()) {
      setUser(null);
      return;
    }
    try {
      const u = await apiClient.me();
      setUser(u);
    } catch {
      // Token inválido o expirado: limpiar sesión.
      apiClient.setToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refresh();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refresh]);

  const login = useCallback(async (dto: LoginDto) => {
    const res = await apiClient.login(dto);
    apiClient.setToken(res.accessToken);
    const u = await apiClient.me();
    setUser(u);
  }, []);

  const register = useCallback(async (dto: RegisterDto) => {
    const res = await apiClient.register(dto);
    apiClient.setToken(res.accessToken);
    const u = await apiClient.me();
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    apiClient.setToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, register, logout, refresh }),
    [user, loading, login, register, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Hook de acceso a la sesión. Debe usarse dentro de <AuthProvider>. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
