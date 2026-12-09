import { NextResponse, type NextRequest } from "next/server";
import { countryCookie, defaultMarket, isMarket } from "@/lib/markets";
import { customerClient } from "@/lib/supabase/client";
import { accessCookie, customerCookieOptions, expiryCookie, refreshCookie, sessionCookies } from "@/lib/supabase/session-cookies";

/** The visitor's country from the host's geolocation header: Vercel, then Cloudflare. */
function visitorCountry(request: NextRequest) {
  const code = (request.headers.get("x-vercel-ip-country") ?? request.headers.get("cf-ipcountry") ?? "").toUpperCase();
  return isMarket(code) ? code : defaultMarket;
}

export async function proxy(request: NextRequest) {
  // First visit: remember the country, and hand it to this request's render so prices are local straight away.
  const country = request.cookies.has(countryCookie) ? null : visitorCountry(request);
  if (country) request.cookies.set(countryCookie, country);

  const { pathname } = request.nextUrl;
  const response = pathname.startsWith("/account") || pathname.startsWith("/checkout")
    ? await refreshCustomerSession(request)
    : NextResponse.next({ request });
  if (country) response.cookies.set(countryCookie, country, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return response;
}

async function refreshCustomerSession(request: NextRequest) {
  const refreshToken = request.cookies.get(refreshCookie)?.value;
  const expires = Number(request.cookies.get(expiryCookie)?.value);
  if (!refreshToken || (request.cookies.has(accessCookie) && expires > Date.now() / 1000 + 45)) return NextResponse.next({ request });

  const client = customerClient();
  if (!client) return NextResponse.next({ request });

  const { data, error } = await client.auth.refreshSession({ refresh_token: refreshToken });
  if (error && (!error.status || error.status >= 500)) return NextResponse.next({ request });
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

// Every page, so the first visit anywhere sets the country; not API routes, the admin, Next.js assets or files.
export const config = { matcher: ["/((?!api|admin|_next|.*\\..*).*)"] };
