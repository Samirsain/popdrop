"use server";

import { describeLine, validateBag } from "@/lib/bag";
import { isMarket } from "@/lib/markets";
import { checkoutConfiguration, startStripeCheckout } from "@/lib/stripe-checkout";
import { getCustomer } from "@/lib/supabase/customer";
import { z } from "zod";

const checkoutAttempt = z.uuidv4();

export async function placeOrder(input: unknown, market: unknown, attempt: unknown, mode: unknown) {
  const bag = validateBag(input);
  const attemptId = checkoutAttempt.safeParse(attempt);
  if (!bag || !isMarket(market) || !attemptId.success) {
    return { error: "Check the items in your bag and try again." };
  }

  const config = checkoutConfiguration();
  if (config.mode === "unavailable" || config.mode !== mode) {
    return { error: "Checkout is currently unavailable. Your bag is saved." };
  }

  if (config.mode === "demo") {
    const items = bag.map((line) => {
      const { label, total, qty } = describeLine(line, market)!;
      return { label, total, qty };
    });
    return { demo: {
      id: `PD-${attemptId.data.slice(0, 8).toUpperCase()}`,
      created: Date.now(),
      market,
      total: items.reduce((sum, item) => sum + item.total, 0),
      items,
    } };
  }

  try {
    const customer = await getCustomer();
    return { url: await startStripeCheckout(config.key, config.origin, bag, market, attemptId.data, customer?.user) };
  } catch (error) {
    console.error("Unable to start Stripe Checkout", error);
    return { error: "We couldn’t open Stripe Checkout. Your bag is saved. Try again in a moment." };
  }
}
