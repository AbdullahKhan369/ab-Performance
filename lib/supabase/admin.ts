import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSecretKey } from '@/lib/supabase/keys';

/** Secret-key client (the old service_role key also works). Bypasses RLS. Server only: never import this from a client component. */
export function createAdminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = getSecretKey();
  if (!url || !serviceKey) {
    throw new Error('Admin client is not configured. Set SUPABASE_SECRET_KEY on the server.');
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
    },
  });
}
