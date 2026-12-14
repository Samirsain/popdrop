import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

export const adminCookie = "popdrops_admin";
export const sessionSeconds = 8 * 60 * 60;

function sameValue(left: string, right: string) {
  return timingSafeEqual(
    createHash("sha256").update(left).digest(),
    createHash("sha256").update(right).digest(),
  );
}

export function adminConfiguration() {
  const credential = process.env.POPDROPS_ADMIN_TOKEN || "";
  const stripeKey = process.env.POPDROPS_STRIPE_READ_KEY || "";
  const isDemo = !credential && !stripeKey;
  // The owner chose a short token (14 Dec 2026); app/admin/actions.ts locks a network out after 5 wrong tries in 15 minutes.
  const hasValidAccess = credential.length >= 10 && (!stripeKey || /^rk_(test|live)_/.test(stripeKey));
  const enabled = isDemo || hasValidAccess;
  return { credential, stripeKey, enabled };
}

function signature(expires: string, credential: string) {
  return createHmac("sha256", credential).update(`popdrops-admin-v1:${expires}`).digest("base64url");
}

export function createAdminSession(input: FormDataEntryValue | null) {
  const { credential, enabled } = adminConfiguration();
  if (!enabled || !credential || typeof input !== "string" || input.length > 512 || !sameValue(input, credential)) return null;
  const expires = String(Math.floor(Date.now() / 1000) + sessionSeconds);
  return `${expires}.${signature(expires, credential)}`;
}

export async function requireAdmin() {
  const configuration = adminConfiguration();
  if (!configuration.enabled) notFound();
  if (!configuration.credential) return configuration;

  const session = (await cookies()).get(adminCookie)?.value;
  const [expires, digest] = session?.split(".") ?? [];
  if (!expires || !digest || !/^\d{10}$/.test(expires) || Number(expires) <= Date.now() / 1000
    || !sameValue(digest, signature(expires, configuration.credential))) redirect("/admin/login");
  return configuration;
}
