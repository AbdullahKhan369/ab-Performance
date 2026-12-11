'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const KEY = 'abp_shortlist';
export const SHORTLIST_MAX = 12;

interface ShortlistValue {
  ids: string[];
  /** false until the saved list has been read in the browser. */
  ready: boolean;
  has: (id: string) => boolean;
  toggle: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
}

const ShortlistContext = createContext<ShortlistValue | null>(null);

function read(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string').slice(0, SHORTLIST_MAX) : [];
  } catch {
    return [];
  }
}
function write(ids: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Storage can be blocked (private mode). The list then lasts until the page is closed.
  }
}

/** The visitor's saved cars, kept in this browser only. No account needed. */
export function ShortlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setIds(read());
    setReady(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) setIds(read());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const update = useCallback((next: string[]) => {
    setIds(next);
    write(next);
  }, []);

  const value = useMemo<ShortlistValue>(
    () => ({
      ids,
      ready,
      has: (id) => ids.includes(id),
      /** Returns true when the car is now saved, false when it was removed or the list is full. */
      toggle: (id) => {
        if (ids.includes(id)) {
          update(ids.filter((x) => x !== id));
          return false;
        }
        if (ids.length >= SHORTLIST_MAX) return false;
        update([...ids, id]);
        return true;
      },
      remove: (id) => update(ids.filter((x) => x !== id)),
      clear: () => update([]),
    }),
    [ids, ready, update],
  );

  return <ShortlistContext.Provider value={value}>{children}</ShortlistContext.Provider>;
}

export function useShortlist(): ShortlistValue {
  const context = useContext(ShortlistContext);
  if (!context) throw new Error('useShortlist must be used inside <ShortlistProvider>.');
  return context;
}
