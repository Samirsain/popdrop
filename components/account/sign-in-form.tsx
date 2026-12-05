"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { requestAccountCode, verifyAccountCode } from "@/app/(storefront)/account/actions";
import { customerCode, customerEmail } from "@/lib/validation/customer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SignInForm({ returnToCheckout }: { returnToCheckout: boolean }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const router = useRouter();
  const emailForm = useForm<{ email: string }>({ defaultValues: { email: "" } });
  const codeForm = useForm<{ code: string }>({ defaultValues: { code: "" } });

  async function send(value: string) {
    setMessage("");
    setError("");
    setSending(true);
    try {
      const result = await requestAccountCode(value);
      if (result.email) {
        setEmail(result.email);
        codeForm.reset();
        setMessage("A six-digit code is on its way.");
      } else {
        setError(result.error ?? "We couldn’t send a code.");
      }
    } catch {
      setError("We couldn’t send a code. Try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  async function verify({ code }: { code: string }) {
    setError("");
    try {
      const result = await verifyAccountCode(email, code);
      if (!result.signedIn) {
        setError(result.error ?? "We couldn’t sign you in.");
        return;
      }
      if (returnToCheckout) router.replace("/checkout");
      else router.refresh();
    } catch {
      setError("We couldn’t sign you in. Try again in a moment.");
    }
  }

  if (!email) {
    const fieldError = emailForm.formState.errors.email?.message;
    return (
      <form className="account-form" noValidate onSubmit={emailForm.handleSubmit(({ email }) => send(email))}>
        <label htmlFor="account-email">Email address</label>
        <Input id="account-email" type="email" autoComplete="email" required aria-invalid={Boolean(fieldError)} aria-describedby={fieldError ? "account-email-error" : undefined}
          {...emailForm.register("email", { validate: (value) => customerEmail.safeParse(value).success || "Enter a valid email address." })} />
        {fieldError && <p id="account-email-error" className="account-error" role="alert">{fieldError}</p>}
        {error && <p className="account-error" role="alert">{error}</p>}
        <Button type="submit" disabled={sending}>{sending ? <><LoaderCircle size={18} className="account-spinner" aria-hidden="true" /> Sending…</> : <>Email me a code <Mail size={18} aria-hidden="true" /></>}</Button>
      </form>
    );
  }

  const fieldError = codeForm.formState.errors.code?.message;
  const checking = codeForm.formState.isSubmitting;
  return (
    <form className="account-form" noValidate onSubmit={codeForm.handleSubmit(verify)}>
      {message && <p role="status">{message}</p>}
      <p className="account-email">Sent to <strong>{email}</strong></p>
      <label htmlFor="account-code">Sign-in code</label>
      <Input id="account-code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required aria-invalid={Boolean(fieldError)} aria-describedby={fieldError ? "account-code-error" : undefined}
        {...codeForm.register("code", { validate: (value) => customerCode.safeParse(value).success || "Enter the six-digit code." })} />
      {fieldError && <p id="account-code-error" className="account-error" role="alert">{fieldError}</p>}
      {error && <p className="account-error" role="alert">{error}</p>}
      <Button type="submit" disabled={checking || sending}>{checking ? "Signing in…" : <>Sign in <ArrowRight size={18} aria-hidden="true" /></>}</Button>
      <div className="account-form-options">
        <button type="button" className="text-button" disabled={checking || sending} onClick={() => send(email)}>Send a new code</button>
        <button type="button" className="text-button" disabled={checking || sending} onClick={() => { setEmail(""); setMessage(""); setError(""); }}>Change email</button>
      </div>
    </form>
  );
}
