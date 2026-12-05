import { getOrder } from "@/lib/admin-orders";
import { checkoutConfiguration } from "@/lib/stripe-checkout";
import { verifyStripeEvent } from "@/lib/stripe-webhook";
import { recordStripeOrder } from "@/lib/supabase/orders";

export const runtime = "nodejs";

const orderEvents = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded", "checkout.session.async_payment_failed"]);
const maxBytes = 256 * 1024;

export async function POST(request: Request) {
  const secret = process.env.POPDROPS_STRIPE_WEBHOOK_SECRET?.trim();
  const config = checkoutConfiguration();
  if (!secret || config.mode !== "stripe") return Response.json({ error: "Order sync unavailable" }, { status: 503 });

  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing signature" }, { status: 400 });
  if (Number(request.headers.get("content-length")) > maxBytes) return Response.json({ error: "Event too large" }, { status: 413 });
  const body = await request.text();
  if (Buffer.byteLength(body) > maxBytes) return Response.json({ error: "Event too large" }, { status: 413 });
  const verified = verifyStripeEvent(body, signature, secret);
  if (!verified) return Response.json({ error: "Invalid event" }, { status: 400 });

  const event = verified.session;
  if (!event || !orderEvents.has(event.type) || event.data.object.metadata?.storefront !== "popdrops") {
    return Response.json({ received: true });
  }

  try {
    const order = await getOrder(config.key, event.data.object.id);
    if (!order?.checkoutAttempt) return Response.json({ error: "Order unavailable" }, { status: 503 });
    const failed = event.type === "checkout.session.async_payment_failed" && order.status === "pending";
    await recordStripeOrder(order, failed ? "failed" : order.status);
    return Response.json({ received: true });
  } catch (error) {
    console.error("Stripe order sync failed", error);
    return Response.json({ error: "Order sync failed" }, { status: 503 });
  }
}
