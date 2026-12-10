"use client";

/** The root layout itself failed, so no stylesheet loads: this page carries its own few styles. */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100svh", display: "grid", placeItems: "center", background: "#FFFFFF", color: "#1C1A17", fontFamily: "system-ui, sans-serif" }}>
        <title>Something went wrong | POPDROPS</title>
        <main style={{ display: "grid", gap: 16, maxWidth: 480, padding: 24 }}>
          <p style={{ margin: 0, fontWeight: 700, letterSpacing: "0.02em" }}>POPDROPS</p>
          <h1 style={{ margin: 0, fontSize: 32, lineHeight: 1.1, fontWeight: 500 }}>Something went wrong on our side.</h1>
          <p style={{ margin: 0, color: "#625D56" }}>Your bag and saved finds are safe. Try loading the store again.</p>
          {error.digest && <p style={{ margin: 0, color: "#625D56", fontSize: 14 }}>Reference {error.digest}</p>}
          <button type="button" onClick={() => retry()} style={{ justifySelf: "start", minHeight: 48, padding: "0 24px", border: 0, borderRadius: 999, background: "#1C1A17", color: "#FFFFFF", font: "600 16px system-ui, sans-serif", cursor: "pointer" }}>Try again</button>
        </main>
      </body>
    </html>
  );
}
