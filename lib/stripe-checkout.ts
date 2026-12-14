import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getOrder } from "./admin-orders";
import { describeLine, type BagLine } from "./bag";
import { pricingKey, productPrice, stripeAmount, type Market, type Pricing } from "./markets";

function stripeOrigin(value: string) {
  try {
    const url = new URL(value);
    if (url.href !== `${url.origin}/`) return null;
    if (url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) return url.origin;
  } catch { /* An invalid origin disables Stripe checkout. */ }
  return null;
}

export function checkoutConfiguration() {
  const key = process.env.POPDROPS_STRIPE_CHECKOUT_KEY?.trim() ?? "";
  const origin = stripeOrigin(process.env.POPDROPS_CHECKOUT_ORIGIN?.trim() ?? "");
  if (!key) return { mode: "demo" } as const;
  if (!/^(sk|rk)_test_[a-zA-Z0-9]+$/.test(key) || !origin) return { mode: "unavailable" } as const;
  return { mode: "stripe", key, origin } as const;
}

const sessionPattern = /^cs_test_[a-zA-Z0-9]{8,160}$/;
const receiptCookie = (id: string) => `pd_receipt_${id}`;
const receiptToken = (id: string, key: string) => createHmac("sha256", key).update(`checkout-receipt:${id}`).digest();

export async function startStripeCheckout(key: string, origin: string, bag: BagLine[], local: Pricing, market: Market, attempt: string, customer?: { id: string; email?: string }) {
  const currency = local.currency.toLowerCase();
  const params = new URLSearchParams({
    mode: "payment",
    "adaptive_pricing[enabled]": "false",
    "allow_promotion_codes": "true",
    "shipping_address_collection[allowed_countries][0]": market,
    "client_reference_id": attempt,
    "metadata[storefront]": "popdrops",
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/checkout?cancelled=1`,
  });
  if (customer) {
    params.set("metadata[customer_id]", customer.id);
    if (customer.email) params.set("customer_email", customer.email);
  }

  bag.forEach((line, index) => {
    const item = describeLine(line, local)!;
    const name = `line_items[${index}]`;
    params.set(`${name}[quantity]`, String(item.qty));
    params.set(`${name}[price_data][currency]`, currency);
    params.set(`${name}[price_data][unit_amount]`, String(stripeAmount(productPrice(item.product, local), local.currency)));
    params.set(`${name}[price_data][product_data][name]`, item.label);
  });

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Stripe-Version": "2026-11-18.endive",
      // A retry with new prices (the festival ended, the day's rate moved) needs a new key, or Stripe refuses it.
      "Idempotency-Key": `popdrops-${attempt}-${pricingKey(local)}${customer ? `-${customer.id}` : ""}`,
    },
    body: params,
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`Stripe Checkout returned ${response.status}.`);
  const session = await response.json() as { id: string; url: string | null };
  if (!sessionPattern.test(session.id) || !session.url || !session.url.startsWith("https://checkout.stripe.com/")) {
    throw new Error("Stripe Checkout did not return a hosted test session.");
  }
  (await cookies()).set(receiptCookie(session.id), receiptToken(session.id, key).toString("base64url"), {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    path: "/checkout/success",
    maxAge: 60 * 60 * 24 * 7,
  });
  return session.url;
}

export async function getStripeReceipt(id: string) {
  const config = checkoutConfiguration();
  if (config.mode !== "stripe" || !sessionPattern.test(id)) return null;
  const cookie = (await cookies()).get(receiptCookie(id))?.value;
  if (!cookie || !/^[\w-]{43}$/.test(cookie)) return null;
  if (!timingSafeEqual(Buffer.from(cookie, "base64url"), receiptToken(id, config.key))) return null;
  const receipt = await getOrder(config.key, id);
  return receipt?.checkoutAttempt ? receipt : null;
}
