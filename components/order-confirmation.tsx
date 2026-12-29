"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Clock3, Download } from "lucide-react";
import { useEffect, useRef } from "react";
import { brandOf, productImage, products } from "@/lib/catalog";
import { arrivalDate, type ShippingAddress } from "@/lib/delivery";
import { currencyOf, formatPrice, marketName, pricing } from "@/lib/markets";
import { company, companyAddress } from "@/lib/site";
import { completeStripePurchase } from "./checkout";
import { DeliveryScene } from "./delivery-scene";
import { useStore } from "./store-context";
import { Button } from "@/components/ui/button";

export type ReceiptView = {
  reference: string;
  status: "demo" | "confirmed" | "pending";
  date: string;
  total: string;
  country: string | null;
  items: { id: string; label: string; qty: number; total: string; retail?: string; image?: string; meta?: string }[];
  subtotal?: string;
  saved?: string;
  delivery?: { days: number; date: string; address: ShippingAddress };
};

const receiptStatus = {
  demo: { label: "Test order", payment: "Test checkout, no payment taken" },
  confirmed: { label: "Paid", payment: "Card through Stripe (test mode)" },
  pending: { label: "Payment pending", payment: "Stripe is confirming the payment" },
};

/** Chrome and Edge name the saved PDF after the page title, so the file reads as this order's receipt. */
function downloadReceipt(reference: string) {
  const title = document.title;
  document.title = `POPDROPS receipt ${reference}`;
  window.addEventListener("afterprint", () => { document.title = title; }, { once: true });
  window.print();
}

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
  const { id, created, items, market, total, address, days } = demoReceipt;
  // A receipt keeps the currency it was priced in, whatever the visitor's country is now.
  const receiptPricing = pricing(market, { [demoReceipt.currency ?? currencyOf(market)]: 1 });
  const price = (amount: number) => formatPrice(amount, receiptPricing);
  // Receipts saved before items kept their retail price show no saving rather than a wrong one.
  const retail = items.every((item) => item.retail !== undefined) ? items.reduce((sum, item) => sum + item.retail!, 0) : 0;

  return <OrderConfirmation receipt={{
    reference: id,
    status: "demo",
    date: new Intl.DateTimeFormat(receiptPricing.locale, { dateStyle: "long", timeStyle: "short" }).format(created),
    country: marketName(market),
    total: `${price(total)} ${receiptPricing.currency}`,
    subtotal: price(total),
    saved: retail > total ? price(retail - total) : undefined,
    items: items.map((item) => {
      const product = products.find(({ slug }) => slug === item.slug);
      const colour = product?.colourways?.find(({ id }) => id === item.colour);
      return {
        id: item.label, qty: item.qty, total: price(item.total),
        label: product?.name ?? item.label,
        retail: item.retail && item.retail > item.total ? price(item.retail) : undefined,
        image: product && (colour?.image ?? productImage(product.slug)),
        meta: product && [brandOf(product), colour?.label, item.variant && `Size ${item.variant}`].filter(Boolean).join(" · "),
      };
    }),
    delivery: address && days ? {
      days, address,
      date: new Intl.DateTimeFormat(receiptPricing.locale, { weekday: "long", day: "numeric", month: "long" }).format(arrivalDate(created, days)),
    } : undefined,
  }} />;
}

export function OrderConfirmation({ receipt, stripe }: { receipt: ReceiptView; stripe?: { id: string; attempt: string } }) {
  const title = useRef<HTMLHeadingElement>(null);
  const id = stripe?.id;
  const attempt = stripe?.attempt;
  const pending = receipt.status === "pending";
  const demo = receipt.status === "demo";
  const status = receiptStatus[receipt.status];
  const delivery = receipt.delivery;
  const count = receipt.items.reduce((sum, item) => sum + item.qty, 0);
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
            <div className="order-facts">
              <dl className="order-number"><dt>Order number</dt><dd className="num">{receipt.reference}</dd></dl>
              {receipt.delivery && <dl className="order-number"><dt>Arrives in {receipt.delivery.days} days</dt><dd>{receipt.delivery.date}</dd></dl>}
            </div>
            <div className="confirmation-actions">
              {pending && id && <a className="button button-primary" href={`/checkout/success?session_id=${id}`}>Refresh order status</a>}
              <Link href="/shop" className={pending ? "text-link" : "button"}>Keep shopping</Link>
              <a href="#order-receipt" className="text-link">View receipt</a>
            </div>
          </div>
          {!pending && <DeliveryScene />}
        </div>
      </section>
      <section className="receipt" id="order-receipt" aria-labelledby="receipt-title">
        <div className="container">
        <div className="receipt-toolbar">
          <h2 id="receipt-title">Receipt</h2>
          <div className="receipt-download">
            <Button type="button" variant="outline" onClick={() => downloadReceipt(receipt.reference)}><Download size={18} aria-hidden="true" /> Download PDF</Button>
            <small>Opens the print window. Choose Save as PDF.</small>
          </div>
        </div>
        <article className="receipt-sheet" aria-label={`Receipt for order ${receipt.reference}`}>
          <header className="receipt-band">
            <Image src="/brand/popdrops-primary-dark.svg" alt="POPDROPS" width={628} height={112} loading="eager" />
            <div><p>Order receipt</p><p className="receipt-ref num">{receipt.reference}</p></div>
          </header>
          <dl className="receipt-meta">
            <div><dt>Ordered</dt><dd>{receipt.date}</dd></div>
            <div><dt>Payment</dt><dd>{status.payment}</dd></div>
            <div><dt>Status</dt><dd><span className="receipt-status" data-status={receipt.status}>{status.label}</span></dd></div>
          </dl>
          {delivery && (
            <div className="receipt-ship">
              <div>
                <h3>Deliver to</h3>
                <address>
                  <strong>{delivery.address.name}</strong><br />
                  {delivery.address.line1}<br />
                  {delivery.address.line2 && <>{delivery.address.line2}<br /></>}
                  {[delivery.address.city, delivery.address.region].filter(Boolean).join(", ")} {delivery.address.postal}<br />
                  {receipt.country && <>{receipt.country}<br /></>}
                  Phone {delivery.address.phone}
                </address>
              </div>
              <div>
                <h3>Estimated arrival</h3>
                <p className="receipt-arrival">{delivery.date}</p>
                <p className="receipt-note">{delivery.days} days from the order date</p>
              </div>
            </div>
          )}
          <table className="receipt-items">
            <thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Amount</th></tr></thead>
            <tbody>
              {receipt.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="receipt-item">
                      {item.image && <Image src={item.image} alt="" width={56} height={70} unoptimized loading="eager" />}
                      <div><strong>{item.label}</strong>{item.meta && <small>{item.meta}</small>}</div>
                    </div>
                  </td>
                  <td className="num">{item.qty}</td>
                  <td className="num"><strong>{item.total}</strong>{item.retail && <s><span className="sr-only">Brand retail </span>{item.retail}</s>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="receipt-sum">
            {receipt.subtotal && <div><dt>Items ({count})</dt><dd className="num">{receipt.subtotal}</dd></div>}
            {receipt.saved && <div className="receipt-saved"><dt>You saved against brand retail</dt><dd className="num">{receipt.saved}</dd></div>}
            {demo && <div><dt>Shipping and tax</dt><dd>Not charged</dd></div>}
            {!demo && receipt.country && <div><dt>Region</dt><dd>{receipt.country}</dd></div>}
            <div className="receipt-grand"><dt>{pending ? "Order total" : demo ? "Test total" : "Total paid"}</dt><dd className="num">{receipt.total}</dd></div>
          </dl>
          <footer className="receipt-foot">
            <p className="receipt-thanks">Thank you for shopping POPDROPS.</p>
            <p>Every price is 30% under listed retail. {demo ? "This is a test order: no payment was taken and nothing ships." : "Paid through Stripe in test mode."}</p>
            <p>{company.name}, {companyAddress}. {company.email}</p>
          </footer>
        </article>
        </div>
      </section>
    </div>
  );
}
