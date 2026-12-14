import "server-only";

import { cookies } from "next/headers";
import { customerAccountsEnabled, customerClient } from "./client";
import { accessCookie, customerCookieOptions, expiryCookie, refreshCookie, sessionCookies } from "./session-cookies";

export async function getCustomer() {
  if (!customerAccountsEnabled()) return null;
  const accessToken = (await cookies()).get(accessCookie)?.value;
  if (!accessToken) return null;
  const client = customerClient();
  if (!client) return null;
  const { data, error } = await client.auth.getUser(accessToken);
  return !error && data.user ? { user: data.user, accessToken } : null;
}

export async function saveCustomerSession(session: Parameters<typeof sessionCookies>[0]) {
  const jar = await cookies();
  for (const [name, value] of sessionCookies(session)) jar.set(name, value, customerCookieOptions);
}

export async function clearCustomerSession() {
  const jar = await cookies();
  for (const name of [accessCookie, refreshCookie, expiryCookie]) jar.set(name, "", { ...customerCookieOptions, maxAge: 0 });
}
