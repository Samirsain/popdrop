import "server-only";

import { customerClient, orderWriter } from "./client";
import type { getOrder } from "../admin-orders";

type VerifiedOrder = NonNullable<Awaited<ReturnType<typeof getOrder>>>;
type StoredStatus = VerifiedOrder["status"] | "failed";

export type CustomerOrder = {
  stripe_session_id: string;
  placed_at: string;
  currency: string;
  total: number;
  payment_status: StoredStatus;
  items: VerifiedOrder["items"];
};

export async function recordStripeOrder(order: VerifiedOrder, status: StoredStatus) {
  const client = orderWriter();
  if (!client) throw new Error("Order storage is unavailable.");
  const { error } = await client.rpc("record_popdrops_order", {
    p_session_id: order.id,
    p_customer_id: order.customerId ?? null,
    p_placed_at: new Date(order.date).toISOString(),
    p_currency: order.currency,
    p_total: order.total,
    p_payment_status: status,
    p_items: order.items,
  });
  if (error) throw new Error(`Order storage returned ${error.code}.`);
}

export async function getCustomerOrders(customerId: string, token: string) {
  const client = customerClient(token);
  if (!client) throw new Error("Order storage is unavailable.");
  const { data, error } = await client
    .from("popdrops_orders")
    .select("stripe_session_id,placed_at,currency,total,payment_status,items")
    .eq("customer_id", customerId)
    .order("placed_at", { ascending: false })
    .limit(30);
  if (error) throw new Error(`Order history returned ${error.code}.`);
  return data as CustomerOrder[];
}
