import type { Metadata } from "next";
import { DemoOrderConfirmation, OrderConfirmation, OrderUnavailable } from "@/components/order-confirmation";
import { adminMoney } from "@/lib/admin-orders";
import { graphicSrc } from "@/lib/graphics";
import { formatPrice, isMarket, markets, type Market } from "@/lib/markets";
import { getStripeReceipt } from "@/lib/stripe-checkout";
import "../checkout.css";

export const metadata: Metadata = { title: "Order status", referrer: "no-referrer" };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ demo?: string; session_id?: string }> }) {
  const query = await searchParams;
  const packing = graphicSrc("confirmation-packing", { versioned: true });
  if (query.demo === "1" && !query.session_id) return <DemoOrderConfirmation packing={packing} />;
  if (typeof query.session_id !== "string") return <OrderUnavailable />;

  const id = query.session_id;
  const result = await getStripeReceipt(id).then((order) => ({ order })).catch(() => ({ unavailable: true }));
  if ("unavailable" in result) return <OrderUnavailable retry={`/checkout/success?session_id=${encodeURIComponent(id)}`} />;
  const { order } = result;
  if (!order?.checkoutAttempt) return <OrderUnavailable />;
  const market = (Object.keys(markets) as Market[]).find((key) => markets[key].currency === order.currency);
  const price = (amount: number, currency: string) => market && currency === order.currency
    ? formatPrice(amount, market)
    : adminMoney(amount, currency);

  return <OrderConfirmation packing={packing} stripe={{ id, attempt: order.checkoutAttempt }} receipt={{
    reference: id.slice(-9),
    status: order.status === "pending" ? "pending" : "confirmed",
    total: `${price(order.total, order.currency)} ${order.currency}`,
    country: isMarket(order.country) ? markets[order.country].name : order.country,
    date: new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(order.date),
    items: order.items.map((item) => ({ id: item.id, label: item.name, qty: item.quantity, total: price(item.total, item.currency) })),
  }} />;
}
