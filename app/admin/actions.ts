"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminCookie, createAdminSession, sessionSeconds } from "@/lib/admin-access";

export async function signIn(form: FormData) {
  const session = createAdminSession(form.get("credential"));
  if (!session) redirect("/admin/login?invalid=1");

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
