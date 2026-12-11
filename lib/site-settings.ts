import 'server-only';
import { DEFAULT_DEPOSIT_PERCENT } from '@/lib/constants';

/**
 * In-house monthly pricing is switched off for AB Performance: finance is arranged by Zuto and
 * CarMoney, so no per-car monthly price is shown. `enabled` stays in the type because the
 * price-mode components read it. It is always false here.
 */
export interface FinanceSettings {
  enabled: boolean;
  defaultDepositPercent: number;
  minPrice: number;
}

export const FINANCE_SETTINGS: FinanceSettings = {
  enabled: false,
  defaultDepositPercent: DEFAULT_DEPOSIT_PERCENT,
  minPrice: 0,
};

export async function getFinanceSettings(): Promise<FinanceSettings> {
  return FINANCE_SETTINGS;
}
