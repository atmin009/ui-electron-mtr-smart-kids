import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  loadAuthState,
  saveAuthState,
  clearAuthState,
  validateAccessKey,
} from '../services/authService';
import { getKeyPermissions } from '../services/adminStore';
import { useApi } from '../config/api';
import { initElectronStorage } from '../services/electronStorage';

interface AuthContextValue {
  isAuthenticated: boolean;
  isAdmin: boolean;
  /** รายการ id แอปที่ Key นี้เข้าถึงได้; null = ทุกแอป */
  allowedAppIds: string[] | null;
  isLoading: boolean;
  error: string | null;
  login: (key: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [allowedAppIds, setAllowedAppIds] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      await initElectronStorage();
      if (cancelled) return;
      const state = loadAuthState();
      const ok = !!state?.authenticated && !!state?.accessKey;
      setIsAuthenticated(ok);
      setIsAdmin(!!state?.isAdmin);
      setAllowedAppIds(
        ok ? (state!.allowedAppIds ?? getKeyPermissions(state!.accessKey)) : null
      );
      setIsLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (key: string): Promise<boolean> => {
    setError(null);
    const result = await validateAccessKey(key);
    if (result.valid) {
      const trimmed = key.trim();
      const allowed =
        result.allowedAppIds !== undefined
          ? result.allowedAppIds
          : getKeyPermissions(trimmed);
      saveAuthState(trimmed, result.isAdmin, allowed);
      setIsAuthenticated(true);
      setIsAdmin(!!result.isAdmin);
      setAllowedAppIds(allowed);
      return true;
    }
    setError(result.message ?? 'Access Key ไม่ถูกต้อง');
    return false;
  }, []);

  const logout = useCallback(() => {
    clearAuthState();
    setIsAuthenticated(false);
    setIsAdmin(false);
    setAllowedAppIds(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value: AuthContextValue = {
    isAuthenticated,
    isAdmin,
    allowedAppIds,
    isLoading,
    error,
    login,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
