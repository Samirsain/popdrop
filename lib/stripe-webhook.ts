import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

const eventSchema = z.object({
  type: z.string(),
  livemode: z.literal(false),
  data: z.object({
    object: z.object({
      id: z.string().regex(/^cs_test_[a-zA-Z0-9]{8,160}$/),
      metadata: z.object({ storefront: z.string().optional() }).nullish(),
    }),
  }),
});

export function verifyStripeEvent(body: string, signature: string, secret: string) {
  const fields = signature.split(",").map((field) => field.trim());
  const timestamp = fields.find((field) => /^t=\d+$/.test(field))?.slice(2);
  if (!timestamp || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return null;
  const digest = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest();
  const authenticated = fields.some((field) => /^v1=[a-f\d]{64}$/i.test(field) &&
    timingSafeEqual(digest, Buffer.from(field.slice(3), "hex")));
  if (!authenticated) return null;

  try {
    const event = JSON.parse(body) as unknown;
    const result = eventSchema.safeParse(event);
    return { session: result.success ? result.data : null };
  } catch {
    return null;
  }
}
