"use server";

import { describeLine, validateBag } from "@/lib/bag";
import { deliveryDays, shippingAddress } from "@/lib/delivery";
import { isMarket, pricing } from "@/lib/markets";
import { getRates } from "@/lib/rates";
import { festivalOn, staleFestive } from "@/lib/festival";
import { checkoutConfiguration, startStripeCheckout } from "@/lib/stripe-checkout";
import { getCustomer } from "@/lib/supabase/customer";
import { z } from "zod";

const checkoutAttempt = z.uuidv4();

export async function placeOrder(input: unknown, market: unknown, attempt: unknown, mode: unknown, festive: unknown, address?: unknown) {
  const bag = validateBag(input);
  const attemptId = checkoutAttempt.safeParse(attempt);
  if (!bag || !isMarket(market) || !attemptId.success) {
    return { error: "Check the items in your bag and try again." };
  }

  const config = checkoutConfiguration();
  if (config.mode === "unavailable" || config.mode !== mode) {
    return { error: "Checkout is currently unavailable. Your bag is saved." };
  }

  // The page priced the bag with festival prices that have since ended (or started): show the new total first.
  if (staleFestive(festive)) {
    return { error: "The Christmas prices have ended. Check your updated total, then place your order.", refresh: true };
  }

  // Amounts are recomputed here with today's rate; the shown and charged price come from the same helpers.
  const local = pricing(market, await getRates(), festivalOn());
  if (config.mode === "demo") {
    // Stripe collects the address in its own checkout; the test checkout collects it here.
    const shipTo = shippingAddress.safeParse(address);
    if (!shipTo.success) return { error: "Check your delivery address and try again." };
    const items = bag.map((line) => {
      const { label, total, qty, retail } = describeLine(line, local)!;
      // The product keys let the receipt show the photo, brand, colour and size.
      return { label, total, qty, retail, slug: line.slug, variant: line.variant, colour: line.colour };
    });
    return { demo: {
      id: `PD-${attemptId.data.slice(0, 8).toUpperCase()}`,
      created: Date.now(),
      market,
      currency: local.currency,
      total: items.reduce((sum, item) => sum + item.total, 0),
      items,
      address: shipTo.data,
      days: deliveryDays(market, shipTo.data.postal),
    } };
  }

  try {
    const customer = await getCustomer();
    return { url: await startStripeCheckout(config.key, config.origin, bag, local, market, attemptId.data, customer?.user) };
  } catch (error) {
    console.error("Unable to start Stripe Checkout", error);
    return { error: "We couldn’t open Stripe Checkout. Your bag is saved. Try again in a moment." };
  }
}
