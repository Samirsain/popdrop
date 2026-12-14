import { notFound, redirect } from "next/navigation";
import { adminConfiguration } from "@/lib/admin-access";
import { signIn } from "../actions";

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ invalid?: string; locked?: string }> }) {
  const { enabled, credential } = adminConfiguration();
  if (!enabled) notFound();
  if (!credential) redirect("/admin");
  const { invalid, locked } = await searchParams;

  return (
    <section className="desk-login">
      <h1>Open the order desk.</h1>
      <p>Enter your POPDROPS admin access token.</p>
      <form action={signIn}>
        <label htmlFor="access-token">Admin access token</label>
        <input id="access-token" name="credential" type="password" autoComplete="current-password" maxLength={512} required aria-describedby={invalid ? "login-error" : undefined} aria-invalid={Boolean(invalid)} />
        {invalid && <p className="desk-error" id="login-error" role="alert">That access token did not match. Check it and try again.</p>}
        {locked && <p className="desk-error" role="alert">Too many wrong tokens from this network. Wait 15 minutes, then try again.</p>}
        <button type="submit" className="button button-primary">Sign in</button>
      </form>
    </section>
  );
}
