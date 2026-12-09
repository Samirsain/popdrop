"use client";

import Link from "next/link";
import { Check, Clock3 } from "lucide-react";
import { useEffect, useRef } from "react";
import { currencyOf, formatPrice, marketName, pricing } from "@/lib/markets";
import { completeStripePurchase } from "./checkout";
import { DeliveryScene } from "./delivery-scene";
import { useStore } from "./store-context";

export type ReceiptView = {
  reference: string;
  status: "demo" | "confirmed" | "pending";
  date: string;
  total: string;
  country: string | null;
  items: { id: string; label: string; qty: number; total: string }[];
};

export function LastOrderLink() {
  const { lastOrder } = useStore();
  return lastOrder ? <li><Link href={lastOrder} prefetch={false}>View last order</Link></li> : null;
}

export function OrderUnavailable({ retry }: { retry?: string }) {
  return (
    <div className="container page-pad">
      <div className="empty-state">
        <h1>{retry ? "We couldn’t load your order." : "Order details unavailable."}</h1>
        <p>{retry ? "Try refreshing your confirmation." : "Open your confirmation in the browser you used for checkout."}</p>
        <div className="empty-actions">
          {retry && <a className="button button-primary" href={retry}>Refresh order status</a>}
          <Link className={`button ${retry ? "button-quiet" : "button-primary"}`} href="/checkout">Back to checkout</Link>
        </div>
      </div>
    </div>
  );
}

export function DemoOrderConfirmation() {
  const { demoReceipt, ready } = useStore();
  if (!ready) return <div className="container page-pad"><p role="status">Loading your order…</p></div>;
  if (!demoReceipt) return <OrderUnavailable />;
  const { id, created, items, market, total } = demoReceipt;
  // A receipt keeps the currency it was priced in, whatever the visitor's country is now.
  const receiptPricing = pricing(market, { [demoReceipt.currency ?? currencyOf(market)]: 1 });
  const price = (amount: number) => formatPrice(amount, receiptPricing);

  return <OrderConfirmation receipt={{
    reference: id,
    status: "demo",
    date: new Intl.DateTimeFormat(receiptPricing.locale, { dateStyle: "long" }).format(created),
    country: marketName(market),
    total: `${price(total)} ${receiptPricing.currency}`,
    items: items.map((item) => ({ ...item, id: item.label, total: price(item.total) })),
  }} />;
}

export function OrderConfirmation({ receipt, stripe }: { receipt: ReceiptView; stripe?: { id: string; attempt: string } }) {
  const title = useRef<HTMLHeadingElement>(null);
  const id = stripe?.id;
  const attempt = stripe?.attempt;
  const pending = receipt.status === "pending";
  const demo = receipt.status === "demo";
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    if (id && attempt) completeStripePurchase(id, attempt);
  }, [id, attempt]);

  return (
    <div className="confirmation">
      <section className="confirmation-head" data-pending={pending} data-scene={!pending} aria-labelledby="order-title">
        <div className="container confirmation-layout">
          <div className="confirmation-copy">
            <p className="status-chip" role="status">
              {pending ? <Clock3 size={16} aria-hidden="true" /> : <Check size={16} strokeWidth={2.5} aria-hidden="true" />}
              {pending ? "Payment pending" : demo ? "Test order placed" : "Order confirmed"}
            </p>
            <h1 tabIndex={-1} ref={title} id="order-title">{pending ? "Payment processing." : "Good things are on the way."}</h1>
            <p className="lead">{pending ? "Stripe is checking your test payment. Refresh to see the latest status."
              : demo ? "Your test order is saved in this browser. No payment was taken and nothing ships."
                : "Stripe confirmed your test order. Your receipt is below."}</p>
            <dl className="order-number"><dt>Order number</dt><dd className="num">{receipt.reference}</dd></dl>
            <div className="confirmation-actions">
              {pending && id && <a className="button button-primary" href={`/checkout/success?session_id=${id}`}>Refresh order status</a>}
              <Link href="/shop" className={pending ? "text-link" : "button"}>Keep shopping</Link>
              <a href="#order-receipt" className="text-link">View receipt</a>
            </div>
          </div>
          {!pending && <DeliveryScene />}
        </div>
      </section>
      <section className="container receipt" id="order-receipt" aria-labelledby="receipt-title">
        <div className="receipt-head"><h2 id="receipt-title">Receipt</h2><p>{receipt.date}</p></div>
        <ul className="receipt-lines" role="list">
          {receipt.items.map((item) => (
            <li key={item.id}><div><strong>{item.label}</strong><small>Qty {item.qty}</small></div><strong className="num">{item.total}</strong></li>
          ))}
        </ul>
        <dl className="receipt-totals">
          {receipt.country && <div><dt>Region</dt><dd>{receipt.country}</dd></div>}
          <div><dt>{demo ? "Test total" : "Order total"}</dt><dd className="num">{receipt.total}</dd></div>
        </dl>
      </section>
    </div>
  );
}
