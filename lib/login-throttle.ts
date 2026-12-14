/**
 * Counts wrong sign-in attempts per network and locks a network out after `max` of them within `windowMs`.
 * ponytail: kept in the server's memory, so each server instance counts on its own and a restart forgets. Move the
 * counts to a shared store (a database row or Redis) if the admin desk ever runs on many instances at once.
 */
export function createThrottle({ max, windowMs }: { max: number; windowMs: number }) {
  const failures = new Map<string, number[]>();
  const recent = (key: string, now: number) => (failures.get(key) ?? []).filter((time) => now - time < windowMs);
  return {
    locked: (key: string, now = Date.now()) => recent(key, now).length >= max,
    fail(key: string, now = Date.now()) {
      failures.set(key, [...recent(key, now), now]);
    },
    clear: (key: string) => void failures.delete(key),
  };
}
