"use client";

import Link from "next/link";
import { useEffect } from "react";

/** A page failed to render: the header, footer and bag stay, and the visitor can retry or keep shopping. */
export default function StorefrontError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container page-pad">
      <div className="empty-state" role="alert">
        <h1>Something went wrong on our side.</h1>
        <p>Your bag and saved finds are safe. Try loading the page again.</p>
        {error.digest && <p className="panel-hint">Reference {error.digest}</p>}
        <div className="empty-actions">
          <button type="button" className="button button-primary" onClick={() => retry()}>Try again</button>
          <Link href="/shop" className="text-link">Shop all products</Link>
        </div>
      </div>
    </div>
  );
}
