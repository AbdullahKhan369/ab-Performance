'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { PRICE_MODE_COOKIE } from '@/lib/constants';
import type { FinanceSettings } from '@/lib/site-settings';
import type { PriceMode } from '@/types/database';

interface FinanceContextValue {
  settings: FinanceSettings;
  /** Always 'cash' while in-house monthly pricing is off (see lib/site-settings.ts). */
  mode: PriceMode;
  setMode: (mode: PriceMode) => void;
  /** Whether finance is offered on this car, through the finance partners. Staff switch it per car. */
  isFinanceable: (car: { finance_available: boolean }) => boolean;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({
  settings,
  initialMode,
  children,
}: {
  settings: FinanceSettings;
  initialMode: PriceMode;
  children: ReactNode;
}) {
  const [mode, setModeState] = useState<PriceMode>(initialMode);

  const setMode = useCallback((next: PriceMode) => {
    document.cookie = `${PRICE_MODE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    setModeState(next);
  }, []);

  const value = useMemo<FinanceContextValue>(
    () => ({
      settings,
      mode: settings.enabled ? mode : 'cash',
      setMode,
      isFinanceable: (car) => car.finance_available,
    }),
    [settings, mode, setMode],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used inside <FinanceProvider>.');
  return context;
}
