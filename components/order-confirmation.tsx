"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, Check, Clock3 } from "lucide-react";
import { useEffect, useRef } from "react";
import { formatPrice, markets } from "@/lib/markets";
import { completeStripePurchase } from "./checkout";
import { useStore } from "./store-context";
import { ParcelPreview } from "./animation/parcel-preview";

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
  return lastOrder ? <Link href={lastOrder} prefetch={false}>View last order</Link> : null;
}

export function OrderUnavailable({ retry }: { retry?: string }) {
  return (
    <div className="shell section purchase-page">
      <div className="purchase-card purchase-empty">
        <h1>{retry ? "We couldn’t load your order" : "Order details unavailable"}</h1>
        <p className="purchase-muted">{retry ? "Try refreshing your confirmation." : "Open your confirmation in the browser you used for checkout."}</p>
        {retry && <a className="button button-primary" href={retry}>Refresh order status</a>}
        <Link className={`button ${retry ? "button-outline" : "button-primary"}`} href="/checkout">Back to checkout</Link>
      </div>
    </div>
  );
}

export function DemoOrderConfirmation() {
  const { demoReceipt, ready } = useStore();
  if (!ready) return <div className="shell section purchase-page"><p role="status">Loading your order…</p></div>;
  if (!demoReceipt) return <OrderUnavailable />;
  const { id, created, items, market, total } = demoReceipt;
  const price = (amount: number) => formatPrice(amount, market);

  return <OrderConfirmation receipt={{
    reference: id,
    status: "demo",
    date: new Intl.DateTimeFormat(markets[market].locale, { dateStyle: "long" }).format(created),
    country: markets[market].name,
    total: `${price(total)} ${markets[market].currency}`,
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
      <div className="shell confirmation-shell">
        <section className="confirmation-grid" data-pending={pending} aria-labelledby="order-title">
          <div className="confirmation-copy">
            <div className="confirmation-status">
              <span className="confirmation-mark" aria-hidden="true">
                {pending ? <Clock3 size={17} strokeWidth={1.8} /> : <Check size={17} strokeWidth={2} />}
              </span>
              <p>{pending ? "Payment pending" : demo ? "Demo order placed" : "Order confirmed"}</p>
            </div>
            <h1 tabIndex={-1} ref={title} id="order-title">{pending ? "Payment processing" : "Good things are on the way."}</h1>
            <p className="confirmation-message">{pending ? "Stripe is checking your test payment. Refresh to see the latest status."
              : demo ? "Your demo order is saved in this browser. No payment was taken."
                : "Stripe confirmed your test order. Your receipt is ready."}</p>
            <dl className="confirmation-reference"><dt>Order number</dt><dd>{receipt.reference}</dd></dl>
            <div className="confirmation-actions">
              {pending && id && <a className="button button-primary" href={`/checkout/success?session_id=${id}`}>Refresh order status</a>}
              <Link href="/shop" className="confirmation-shop">Continue shopping <ArrowRight size={17} aria-hidden="true" /></Link>
              <a href="#order-receipt" className="confirmation-receipt-link">View receipt <ArrowDown size={14} aria-hidden="true" /></a>
            </div>
          </div>
          {!pending && <ParcelPreview key={receipt.reference} orderId={id ?? receipt.reference} items={receipt.items} />}
        </section>
        <section className="confirmation-receipt" id="order-receipt" aria-labelledby="receipt-title">
          <div className="confirmation-receipt-heading"><h2 id="receipt-title">Order details</h2><p>{receipt.date}</p></div>
          <ul className="confirmation-lines">
            {receipt.items.map((item) => (
              <li key={item.id}><div><strong>{item.label}</strong><small>Qty {item.qty}</small></div><strong>{item.total}</strong></li>
            ))}
          </ul>
          <dl className="confirmation-totals">
            {receipt.country && <div><dt>Region</dt><dd>{receipt.country}</dd></div>}
            <div><dt>{demo ? "Demo total" : "Order total"}</dt><dd>{receipt.total}</dd></div>
          </dl>
        </section>
      </div>
    </div>
  );
}
