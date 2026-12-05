import { NextResponse, type NextRequest } from "next/server";
import { customerClient } from "@/lib/supabase/client";
import { accessCookie, customerCookieOptions, expiryCookie, refreshCookie, sessionCookies } from "@/lib/supabase/session-cookies";

export async function proxy(request: NextRequest) {
  const refreshToken = request.cookies.get(refreshCookie)?.value;
  const expires = Number(request.cookies.get(expiryCookie)?.value);
  if (!refreshToken || (request.cookies.has(accessCookie) && expires > Date.now() / 1000 + 45)) return NextResponse.next();

  const client = customerClient();
  if (!client) return NextResponse.next();

  const { data, error } = await client.auth.refreshSession({ refresh_token: refreshToken });
  if (error && (!error.status || error.status >= 500)) return NextResponse.next();
  const refreshed = Boolean(data.session);
  const updates = data.session ? sessionCookies(data.session) : [[accessCookie, ""], [refreshCookie, ""], [expiryCookie, ""]] as const;
  for (const [name, value] of updates) request.cookies.set(name, value);
  const response = NextResponse.next({ request });
  for (const [name, value] of updates) response.cookies.set(name, value, {
    ...customerCookieOptions, maxAge: refreshed ? customerCookieOptions.maxAge : 0,
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/account/:path*", "/checkout/:path*"] };
