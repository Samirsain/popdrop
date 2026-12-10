import { z } from "zod";

/** The ship-to address a test order collects. The country is the store's chosen region. */
export const shippingAddress = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^\+?[\d ()-]{7,20}$/),
  line1: z.string().trim().min(3).max(120),
  line2: z.string().trim().max(120),
  city: z.string().trim().min(2).max(60),
  region: z.string().trim().max(60),
  // ponytail: required everywhere; make it optional for countries without postal codes once live shipping countries are set.
  postal: z.string().trim().regex(/^[A-Za-z0-9 -]{3,10}$/),
});
export type ShippingAddress = z.infer<typeof shippingAddress>;

/**
 * Days to deliver, 7 to 10, picked from the country and postal code so one address always gets the same answer.
 * ponytail: a stand-in until a carrier quotes real transit times.
 */
export function deliveryDays(country: string, postal: string) {
  let hash = 0;
  for (const char of `${country}:${postal.replace(/[\s-]/g, "").toUpperCase()}`) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return 7 + (hash % 4);
}

/** Midday of the arrival day, so a time-zone shift never moves the date. */
export function arrivalDate(from: number, days: number) {
  const date = new Date(from);
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}
