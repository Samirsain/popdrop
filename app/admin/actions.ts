"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminCookie, createAdminSession, sessionSeconds } from "@/lib/admin-access";
import { createThrottle } from "@/lib/login-throttle";

// Five wrong tokens from one network in 15 minutes lock it out for the rest of that window.
const throttle = createThrottle({ max: 5, windowMs: 15 * 60_000 });

export async function signIn(form: FormData) {
  const jar = await headers();
  const network = jar.get("x-forwarded-for")?.split(",")[0]?.trim() || jar.get("x-real-ip") || "unknown";
  if (throttle.locked(network)) redirect("/admin/login?locked=1");
  const session = createAdminSession(form.get("credential"));
  if (!session) {
    throttle.fail(network);
    // A second's pause on every wrong token slows guessing further.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    redirect(throttle.locked(network) ? "/admin/login?locked=1" : "/admin/login?invalid=1");
  }
  throttle.clear(network);

  (await cookies()).set(adminCookie, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: sessionSeconds,
  });
  redirect("/admin");
}

export async function signOut() {
  (await cookies()).set(adminCookie, "", { path: "/admin", maxAge: 0 });
  redirect("/admin/login");
}
