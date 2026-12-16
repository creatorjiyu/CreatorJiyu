'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { ROLES, type RoleId } from '@/lib/types';

interface AppSettings {
  role: RoleId;
  setRole: (r: RoleId) => void;
  subscribed: string[];
  toggleSubscribe: (channel: string) => void;
  showTerms: boolean;
  acceptTerms: (dontShowAgain: boolean) => void;
  resetTerms: () => void;
  hydrated: boolean;
}

const AppSettingsContext = createContext<AppSettings | null>(null);

const TERMS_KEY = 'creatorjiyu.termsAccepted';
const TERMS_HIDE_KEY = 'creatorjiyu.termsDontShow';
const ROLE_KEY = 'creatorjiyu.role';
const SUBS_KEY = 'creatorjiyu.subscriptions';

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<RoleId>('usuario');
  const [subscribed, setSubscribed] = useState<string[]>([]);
  const [showTerms, setShowTerms] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedRole = localStorage.getItem(ROLE_KEY);
      if (savedRole && ROLES.some((r) => r.id === savedRole)) {
        setRoleState(savedRole as RoleId);
      }
      const subs = localStorage.getItem(SUBS_KEY);
      if (subs) setSubscribed(JSON.parse(subs));

      const hide = localStorage.getItem(TERMS_HIDE_KEY) === '1';
      const accepted = localStorage.getItem(TERMS_KEY) === '1';
      if (!hide && !accepted) {
        setShowTerms(true);
      }
    } catch {
      setShowTerms(true);
    }
    setHydrated(true);
  }, []);

  const setRole = useCallback((r: RoleId) => {
    setRoleState(r);
    try {
      localStorage.setItem(ROLE_KEY, r);
    } catch {}
  }, []);

  const toggleSubscribe = useCallback((channel: string) => {
    setSubscribed((prev) => {
      const next = prev.includes(channel)
        ? prev.filter((c) => c !== channel)
        : [...prev, channel];
      try {
        localStorage.setItem(SUBS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const acceptTerms = useCallback((dontShowAgain: boolean) => {
    try {
      localStorage.setItem(TERMS_KEY, '1');
      if (dontShowAgain) {
        localStorage.setItem(TERMS_HIDE_KEY, '1');
      } else {
        localStorage.removeItem(TERMS_HIDE_KEY);
      }
    } catch {}
    setShowTerms(false);
  }, []);

  const resetTerms = useCallback(() => {
    try {
      localStorage.removeItem(TERMS_HIDE_KEY);
      localStorage.removeItem(TERMS_KEY);
    } catch {}
    setShowTerms(true);
  }, []);

  return (
    <AppSettingsContext.Provider
      value={{
        role,
        setRole,
        subscribed,
        toggleSubscribe,
        showTerms,
        acceptTerms,
        resetTerms,
        hydrated,
      }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettings() {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) throw new Error('useAppSettings must be used within AppSettingsProvider');
  return ctx;
}
