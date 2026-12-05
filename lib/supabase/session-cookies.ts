import type { Session } from "@supabase/supabase-js";

export const accessCookie = "popdrops_customer_access";
export const refreshCookie = "popdrops_customer_refresh";
export const expiryCookie = "popdrops_customer_expires";
const week = 7 * 24 * 60 * 60;

export const customerCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: week,
} as const;

export function sessionCookies(session: Session) {
  return [
    [accessCookie, session.access_token],
    [refreshCookie, session.refresh_token],
    [expiryCookie, String(session.expires_at ?? Math.floor(Date.now() / 1000) + session.expires_in)],
  ] as const;
}
