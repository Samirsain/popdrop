import "server-only";

import { products } from "./catalog";
import { fromStripeAmount, pricing, productPrice, stripeAmount, type Market } from "./markets";

export const orderStatuses = { paid: "Paid", pending: "Awaiting payment", noPayment: "No payment required" } as const;
export type OrderStatus = keyof typeof orderStatuses;
export type Order = {
  id: string;
  date: number;
  total: number;
  currency: string;
  status: OrderStatus;
  country: string | null;
};
type Item = { id: string; name: string; quantity: number; total: number; currency: string };
type OrderDetail = Order & { items: Item[] };
type StripeOrder = OrderDetail & { checkoutAttempt?: string | null; customerId?: string | null };
type StripeList<T> = { data: T[]; has_more: boolean };
type StripeAddress = { address?: { country?: string | null } | null } | null;
type StripeSession = {
  id: string;
  created: number;
  status: string;
  mode: string;
  payment_status: "paid" | "unpaid" | "no_payment_required";
  amount_total: number | null;
  currency: string | null;
  collected_information?: { shipping_details?: StripeAddress } | null;
  shipping_details?: StripeAddress;
  client_reference_id?: string | null;
  metadata?: Record<string, string>;
};
type StripeItem = { id: string; description: string; quantity: number | null; amount_total: number; currency: string };

const day = 86_400_000;
// The demo dashboard's fixed sample rates, so its totals never change with the live rates.
const sampleRates = { USD: 1, CAD: 1.38, NZD: 1.68 };
const sampleOrders: [number, Market, OrderStatus, string, number][] = [
  [0, "US", "paid", "air-jordan-4-retro-tour-yellow", 2], [1, "CA", "paid", "casio-g-shock-ga2100-1a1", 1],
  [1, "US", "pending", "fossil-raquel-mini-18mm", 1], [2, "US", "paid", "coach-brooklyn-26-shoulder-bag", 3],
  [3, "NZ", "paid", "adidas-samba-og", 2], [5, "US", "paid", "off-white-logo-detailed-drawstring-hoodie", 1],
  [5, "US", "paid", "air-jordan-4-retro-tour-yellow", 1], [8, "CA", "paid", "fossil-raquel-mini-18mm", 1],
  [11, "NZ", "pending", "casio-g-shock-ga2100-1a1", 1], [12, "US", "paid", "air-jordan-4-retro-tour-yellow", 1],
  [15, "US", "paid", "adidas-samba-og", 2], [15, "CA", "paid", "coach-brooklyn-26-shoulder-bag", 1],
  [19, "US", "paid", "off-white-logo-detailed-drawstring-hoodie", 2], [24, "US", "paid", "fossil-raquel-mini-18mm", 1],
  [32, "CA", "paid", "air-jordan-4-retro-tour-yellow", 1], [54, "NZ", "paid", "adidas-samba-og", 1],
  [71, "US", "paid", "casio-g-shock-ga2100-1a1", 2],
];

export function todayUtc() {
  return Math.floor(Date.now() / day) * day;
}

function demoOrders(): OrderDetail[] {
  return sampleOrders.map(([age, country, status, slug, quantity], index) => {
    const product = products.find((entry) => entry.slug === slug);
    if (!product) throw new Error(`Sample order product missing: ${slug}`);
    const local = pricing(country, sampleRates);
    const total = stripeAmount(productPrice(product, local) * quantity, local.currency);
    const currency = local.currency;
    return {
      id: `PD-${String(1017 - index)}`,
      date: todayUtc() - age * day,
      total, currency, status, country,
      items: [{ id: slug, name: product.name, quantity, total, currency }],
    };
  });
}

function normalizeSession(session: StripeSession): Order {
  const status = session.payment_status === "paid" ? "paid" : session.payment_status === "no_payment_required" ? "noPayment" : "pending";
  const country = session.collected_information?.shipping_details?.address?.country ?? session.shipping_details?.address?.country ?? null;
  return { id: session.id, date: session.created * 1000, total: session.amount_total ?? 0, currency: session.currency?.toUpperCase() ?? "", status, country };
}

async function stripeGet<T>(key: string, path: string, signal: AbortSignal): Promise<T | null> {
  const response = await fetch(`https://api.stripe.com/v1/checkout/sessions${path}`, {
    headers: { Authorization: `Bearer ${key}`, "Stripe-Version": "2026-11-18.endive" },
    cache: "no-store",
    signal,
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Stripe returned an error.");
  return response.json() as Promise<T>;
}

async function listStripePages<T extends { id: string }>(key: string, path: string, params: URLSearchParams, signal: AbortSignal) {
  const results: T[] = [];
  for (let page = 0; page < 20; page++) {
    const batch = await stripeGet<StripeList<T>>(key, `${path}?${params}`, signal);
    if (!batch) throw new Error("Stripe listing is unavailable.");
    results.push(...batch.data);
    if (!batch.has_more) return { results, incomplete: false };
    const cursor = batch.data.at(-1)?.id;
    if (!cursor || cursor === params.get("starting_after")) throw new Error("Stripe listing did not advance.");
    params.set("starting_after", cursor);
  }
  return { results, incomplete: true };
}

export async function getOrders(key: string, start: number) {
  if (!key) return { orders: demoOrders().filter((order) => order.date >= start), incomplete: false };
  const params = new URLSearchParams({ status: "complete", limit: "100", "created[gte]": String(Math.floor(start / 1000)) });
  const { results, incomplete } = await listStripePages<StripeSession>(key, "", params, AbortSignal.timeout(9000));
  return { orders: results.filter((session) => session.mode === "payment").map(normalizeSession), incomplete };
}

export async function getOrder(key: string, id: string): Promise<StripeOrder | null> {
  if (!key) return demoOrders().find((order) => order.id === id) ?? null;
  if (!/^cs_[A-Za-z0-9_]{8,200}$/.test(id)) return null;
  const signal = AbortSignal.timeout(9000);
  const session = await stripeGet<StripeSession>(key, `/${id}`, signal);
  if (!session || session.status !== "complete" || session.mode !== "payment") return null;
  const { results, incomplete } = await listStripePages<StripeItem>(key, `/${id}/line_items`, new URLSearchParams({ limit: "100" }), signal);
  if (incomplete) throw new Error("The complete item list could not be loaded.");
  const storefront = session.metadata?.storefront === "popdrops";
  return {
    ...normalizeSession(session),
    checkoutAttempt: storefront ? session.client_reference_id : null,
    customerId: storefront ? session.metadata?.customer_id : null,
    items: results.map((item) => ({
      id: item.id, name: item.description, quantity: item.quantity ?? 0, total: item.amount_total, currency: item.currency.toUpperCase(),
    })),
  };
}

export function getOrderMetrics(orders: Order[], start: number, days: number) {
  const paid = orders.filter((order) => order.status === "paid");
  const totals = new Map<string, number>();
  for (const { currency, total } of paid) {
    if (currency) totals.set(currency, (totals.get(currency) ?? 0) + total);
  }

  const bucketDays = Math.ceil(days / 7);
  const activity = Array.from({ length: Math.ceil(days / bucketDays) }, (_, index) => {
    const from = start + index * bucketDays * day;
    const end = Math.min(from + bucketDays * day, start + days * day);
    return { from, end, count: 0 };
  });

  for (const order of orders) {
    const bucket = activity[Math.floor((order.date - start) / (day * bucketDays))];
    if (bucket) bucket.count++;
  }

  return { paid: paid.length, pending: orders.filter((order) => order.status === "pending").length, totals, activity };
}

export function adminMoney(total: number, currency: string) {
  if (!currency) return "—";
  const format = new Intl.NumberFormat("en-US", { style: "currency", currency });
  return format.format(fromStripeAmount(total, currency) / 100);
}

export const adminDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
export const reportStart = (days: number) => todayUtc() - (days - 1) * day;
