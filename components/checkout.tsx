"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { placeOrder } from "@/app/(storefront)/checkout/actions";
import { bagKey, describeLine, maxCheckoutLines, type BagLine } from "@/lib/bag";
import { productImage } from "@/lib/catalog";
import { formatPrice, type Market } from "@/lib/markets";
import { RegionSelect } from "./header";
import { PickedForYou } from "./picked-for-you";
import { completePurchase, useStore } from "./store-context";
import { Button } from "@/components/ui/button";

type Attempt = { id: string; signature: string; created: number; bag: BagLine[] };
const attemptKey = "popdrops-checkout-attempt";
const attemptLifetime = 23 * 60 * 60 * 1000;

function readAttempt(): Attempt | null {
  try {
    return JSON.parse(sessionStorage.getItem(attemptKey) ?? "null") as Attempt | null;
  } catch {
    return null;
  }
}

export function completeStripePurchase(id: string, attempt: string) {
  const saved = readAttempt();
  const purchased = saved?.id === attempt && Array.isArray(saved.bag) ? saved.bag : [];
  completePurchase(id, purchased, `/checkout/success?session_id=${id}`);
  if (saved?.id === attempt) sessionStorage.removeItem(attemptKey);
}

export function Checkout({ mode, cancelled, offerAccount }: { mode: "demo" | "stripe" | "unavailable"; cancelled: boolean; offerAccount: boolean }) {
  const { bag, market, pricing, ready, openBag, lastOrder } = useStore();
  const router = useRouter();
  const running = useRef(false);
  const attemptRef = useRef<Attempt | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const lines = bag.map((line) => describeLine(line, pricing)).filter((line) => line !== null);
  const total = lines.reduce((sum, line) => sum + line.total, 0);
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const overLimit = lines.length > maxCheckoutLines;
  const isDemo = mode === "demo";

  useEffect(() => {
    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return;
      running.current = false;
      setPending(false);
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  function checkoutAttempt(items: BagLine[], country: Market) {
    const signature = JSON.stringify([country, items.map((line) => [bagKey(line), line.qty]).sort()]);
    const previous = attemptRef.current ?? readAttempt();
    if (previous?.signature === signature && Date.now() - previous.created < attemptLifetime) return previous;
    const attempt = { id: crypto.randomUUID(), signature, created: Date.now(), bag: items };
    attemptRef.current = attempt;
    try {
      sessionStorage.setItem(attemptKey, JSON.stringify(attempt));
    } catch { /* Keep the attempt in memory for this checkout. */ }
    return attempt;
  }

  async function submit() {
    if (running.current || !lines.length || overLimit || mode === "unavailable") return;
    running.current = true;
    setPending(true);
    setError("");
    let leaving = false;
    try {
      const attempt = checkoutAttempt(bag, market);
      const result = await placeOrder(attempt.bag, market, attempt.id, mode);
      if (result.demo) {
        completePurchase(attempt.id, attempt.bag, "/checkout/success?demo=1", result.demo);
        try {
          sessionStorage.removeItem(attemptKey);
        } catch { /* The demo receipt is already stored. */ }
        router.replace("/checkout/success?demo=1");
        leaving = true;
      } else if (result.url) {
        window.location.assign(result.url);
        leaving = true;
      } else {
        setError(result.error ?? "We couldn’t place your order. Try again.");
      }
    } catch {
      setError("Checkout was interrupted. Your bag is saved. Try again.");
    } finally {
      if (!leaving) {
        running.current = false;
        setPending(false);
      }
    }
  }

  return (
    <div className="container page-pad purchase-page">
      <Link className="purchase-back" href="/shop">Keep shopping</Link>
      <h1>Checkout</h1>
      {cancelled && <p className="purchase-message" role="status">Checkout cancelled. Your items are still in your bag.</p>}
      {!ready || (pending && !lines.length) ? <p role="status" className="purchase-muted">{pending ? "Opening your order…" : "Loading your bag…"}</p> : !lines.length ? (
        <>
          <div className="purchase-card purchase-empty">
            <h2>Your bag is empty</h2>
            <Link className="button button-primary" href="/shop">Shop all products</Link>
            {lastOrder && <Link className="purchase-back" href={lastOrder}>View your last order</Link>}
          </div>
          <PickedForYou layout="cards" />
        </>
      ) : (
        <div className="checkout-grid">
          <section className="purchase-card checkout-items" aria-labelledby="checkout-bag-title">
            <div className="checkout-card-heading">
              <h2 id="checkout-bag-title">Your items</h2>
              <button className="text-button" type="button" onClick={openBag} disabled={pending}>Edit bag</button>
            </div>
            <ul className="checkout-lines">
              {lines.map((line) => (
                <li key={bagKey(line)}>
                  <Image src={line.colourway?.image ?? productImage(line.slug)} alt="" width={60} height={60} unoptimized={Boolean(line.product.photo)} />
                  <div><strong>{line.product.name}</strong><small>{[line.colourway?.label, line.variant ? `Size ${line.variant}` : "", `Qty ${line.qty}`].filter(Boolean).join(", ")}</small></div>
                  <strong>{formatPrice(line.total, pricing)}</strong>
                </li>
              ))}
            </ul>
          </section>
          <section className="purchase-card checkout-summary" aria-labelledby="checkout-summary-title">
            <h2 id="checkout-summary-title">Order summary</h2>
            <fieldset disabled={pending}><RegionSelect id="checkout-region" /></fieldset>
            {mode === "unavailable"
              ? <p className="purchase-message" role="status">Checkout is currently unavailable. Your bag is saved.</p>
              : <p className="purchase-muted">{isDemo
                ? "Test checkout. No payment is taken and nothing ships; the order is saved in this browser."
                : "Stripe sandbox. Use Stripe test payment details on the next screen."}</p>}
            {/* Every charge on its own line and the total right above the button, so nothing new appears at payment. */}
            <dl className="checkout-totals">
              <div><dt>Items ({count})</dt><dd className="num">{formatPrice(total, pricing)}</dd></div>
              <div><dt>Shipping and tax</dt><dd>Pending for live orders</dd></div>
              <div className="checkout-total"><dt>Total</dt><dd className="num">{formatPrice(total, pricing)} {pricing.currency}</dd></div>
            </dl>
            {overLimit && <p className="purchase-message" role="status">Checkout supports up to {maxCheckoutLines} different items. Edit your bag to continue.</p>}
            {error && <p className="purchase-message" role="alert">{error}</p>}
            <Button type="button" disabled={pending || overLimit || mode === "unavailable"} onClick={submit}>
              {pending ? <><LoaderCircle className="checkout-spinner" size={18} aria-hidden="true" /> {isDemo ? "Placing order…" : "Opening Stripe…"}</>
                : isDemo ? <>Place test order</>
                  : <>Continue to Stripe <CreditCard size={18} aria-hidden="true" /></>}
            </Button>
            {offerAccount && <p className="purchase-muted"><Link className="text-button" href="/account?from=checkout" prefetch={false}>Sign in</Link> to see this order in your account.</p>}
            <span className="sr-only" role="status">{pending ? isDemo ? "Placing order" : "Opening Stripe Checkout" : ""}</span>
          </section>
        </div>
      )}
    </div>
  );
}
