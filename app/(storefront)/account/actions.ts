"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { customerAccountsEnabled, customerClient } from "@/lib/supabase/client";
import { clearCustomerSession, saveCustomerSession } from "@/lib/supabase/customer";
import { accessCookie } from "@/lib/supabase/session-cookies";
import { customerCode, customerEmail } from "@/lib/validation/customer";

export async function requestAccountCode(value: unknown) {
  const email = customerEmail.safeParse(value);
  if (!email.success) return { error: "Enter a valid email address." };
  const client = customerAccountsEnabled() ? customerClient() : null;
  if (!client) return { error: "Account sign-in is currently unavailable." };
  const { error } = await client.auth.signInWithOtp({ email: email.data });
  if (error) return { error: "We couldn’t send a code. Try again in a moment." };
  return { email: email.data };
}

export async function verifyAccountCode(emailValue: unknown, codeValue: unknown) {
  const email = customerEmail.safeParse(emailValue);
  const code = customerCode.safeParse(codeValue);
  if (!email.success || !code.success) return { error: "Enter a valid email and six-digit code." };
  const client = customerAccountsEnabled() ? customerClient() : null;
  if (!client) return { error: "Account sign-in is currently unavailable." };
  const { data, error } = await client.auth.verifyOtp({ email: email.data, token: code.data, type: "email" });
  if (error || !data.session) return { error: "This code is invalid or has expired. Request a new code and try again." };
  await saveCustomerSession(data.session);
  return { signedIn: true };
}

export async function signOutCustomer() {
  const token = (await cookies()).get(accessCookie)?.value;
  try {
    if (token) await customerClient()?.auth.admin.signOut(token, "local");
  } catch {
    // The browser can still end its session when Auth is unavailable.
  } finally {
    await clearCustomerSession();
  }
  redirect("/account");
}
