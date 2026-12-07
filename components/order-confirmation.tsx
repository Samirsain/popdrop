"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Clock3 } from "lucide-react";
import { useEffect, useRef } from "react";
import { productImage, products } from "@/lib/catalog";
import { formatPrice, markets } from "@/lib/markets";
import { completeStripePurchase } from "./checkout";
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

export function DemoOrderConfirmation({ packing }: { packing: string | null }) {
  const { demoReceipt, ready } = useStore();
  if (!ready) return <div className="container page-pad"><p role="status">Loading your order…</p></div>;
  if (!demoReceipt) return <OrderUnavailable />;
  const { id, created, items, market, total } = demoReceipt;
  const price = (amount: number) => formatPrice(amount, market);

  return <OrderConfirmation packing={packing} receipt={{
    reference: id,
    status: "demo",
    date: new Intl.DateTimeFormat(markets[market].locale, { dateStyle: "long" }).format(created),
    country: markets[market].name,
    total: `${price(total)} ${markets[market].currency}`,
    items: items.map((item) => ({ ...item, id: item.label, total: price(item.total) })),
  }} />;
}

/** The order laid out on the packing bench: the delivered artwork, or the ordered products' own photos. */
function PackedOrder({ items, packing }: { items: ReceiptView["items"]; packing: string | null }) {
  if (packing) return <Image className="packed-art" src={packing} alt="Your POPDROPS order packed in a kraft box with white tissue" width={1600} height={1200} unoptimized />;
  const photos = items.flatMap(({ label }) => {
    const product = products.find(({ name }) => name === label.split(" · ")[0]);
    return product ? [{ src: productImage(product.slug), name: product.name }] : [];
  }).slice(0, 4);
  return (
    <ul className="packed-items" role="list" data-count={photos.length}>
      {photos.map(({ src, name }) => <li key={name}><Image src={src} alt={name} width={400} height={500} sizes="(max-width: 60rem) 45vw, 18vw" /></li>)}
    </ul>
  );
}

export function OrderConfirmation({ receipt, stripe, packing }: { receipt: ReceiptView; stripe?: { id: string; attempt: string }; packing: string | null }) {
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
      <section className="confirmation-head" data-pending={pending} data-packed={Boolean(packing && !pending)} aria-labelledby="order-title">
        {!pending && packing && <div className="packed-cover" data-graphic="confirmation-packing"><PackedOrder items={receipt.items} packing={packing} /></div>}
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
          {!pending && !packing && <div className="confirmation-art" data-graphic="confirmation-packing"><PackedOrder items={receipt.items} packing={null} /></div>}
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
