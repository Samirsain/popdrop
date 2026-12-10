/**
 * The pd_seen cookie: slugs of the products this browser opened, newest first, joined by dots.
 * An empty bag uses it to suggest similar products. It holds no personal details.
 */
export const seenCookie = "pd_seen";
export const seenLimit = 12;
const slugPattern = /^[a-z0-9-]{1,80}$/;

/** Slugs from a Cookie header or document.cookie, newest first; anything malformed is dropped. */
export function readSeen(cookies: string): string[] {
  const value = cookies.split(/;\s*/).find((part) => part.startsWith(`${seenCookie}=`))?.slice(seenCookie.length + 1) ?? "";
  return [...new Set(value.split(".").filter((slug) => slugPattern.test(slug)))].slice(0, seenLimit);
}

/** The cookie string that puts `slug` at the front of the list, kept for 180 days. */
export function rememberSeen(cookies: string, slug: string, secure = false) {
  const seen = [...new Set([slug, ...readSeen(cookies)])].filter((entry) => slugPattern.test(entry)).slice(0, seenLimit);
  return `${seenCookie}=${seen.join(".")}; path=/; max-age=15552000; samesite=lax${secure ? "; secure" : ""}`;
}
