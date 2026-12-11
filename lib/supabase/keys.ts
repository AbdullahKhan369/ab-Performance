/**
 * Supabase API keys. Supabase is retiring the old `anon` and `service_role` keys in early 2027,
 * so the new names come first and the old names still work as a fallback.
 *
 *   publishable key  (sb_publishable_...)  replaces anon          browser and server, low privilege
 *   secret key       (sb_secret_...)       replaces service_role  server only, bypasses RLS
 *
 * The NEXT_PUBLIC_ variables must be written out in full here: Next.js replaces them at build time
 * only when the whole name appears in the code.
 */
export function getPublishableKey(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || undefined;
}

/** Server only. Never import this from a client component. */
export function getSecretKey(): string | undefined {
  return process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || undefined;
}
