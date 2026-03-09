import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { getEffectiveChildApps } from '../services/adminStore';
import type { ChildAppDefinition } from '../config/shellConfig';

interface AppsContextValue {
  apps: ChildAppDefinition[];
  isLoading: boolean;
  refresh: () => Promise<void>;
}

const AppsContext = createContext<AppsContextValue | null>(null);

export function AppsProvider({ children }: { children: ReactNode }) {
  const [apps, setApps] = useState<ChildAppDefinition[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const list = await getEffectiveChildApps();
    setApps(list);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getEffectiveChildApps()
      .then((list) => {
        if (!cancelled) setApps(list);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value: AppsContextValue = {
    apps,
    isLoading,
    refresh,
  };

  return <AppsContext.Provider value={value}>{children}</AppsContext.Provider>;
}

export function useApps(): AppsContextValue {
  const ctx = useContext(AppsContext);
  if (!ctx) throw new Error('useApps must be used within AppsProvider');
  return ctx;
}
