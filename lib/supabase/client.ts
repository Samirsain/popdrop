import "server-only";

import { createClient } from "@supabase/supabase-js";

function configuration() {
  const url = process.env.POPDROPS_SUPABASE_URL?.trim();
  const publishableKey = process.env.POPDROPS_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !publishableKey) return null;

  try {
    const parsed = new URL(url);
    if (parsed.pathname !== "/" || parsed.search || parsed.hash || parsed.username || parsed.password) return null;
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
    return parsed.protocol === "https:" || (local && parsed.protocol === "http:") ? { url: parsed.origin, publishableKey } : null;
  } catch {
    return null;
  }
}

/**
 * Customer accounts are opt-in: the same Supabase keys also serve product reviews, and a store that uses Supabase only for
 * reviews must not start offering sign-in. Set POPDROPS_CUSTOMER_ACCOUNTS=on to turn them on.
 */
export function customerAccountsEnabled() {
  return Boolean(configuration()) && process.env.POPDROPS_CUSTOMER_ACCOUNTS?.trim() === "on";
}

/** The project's origin, for public storage URLs; null when Supabase isn't configured. */
export const supabaseOrigin = () => configuration()?.url ?? null;

const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };

export function customerClient(accessToken?: string) {
  const config = configuration();
  if (!config) return null;
  return createClient(config.url, config.publishableKey, {
    auth,
    ...(accessToken ? { accessToken: async () => accessToken } : {}),
  });
}

export function orderWriter() {
  const config = configuration();
  const key = process.env.POPDROPS_SUPABASE_SECRET_KEY?.trim();
  return config && key ? createClient(config.url, key, { auth }) : null;
}
