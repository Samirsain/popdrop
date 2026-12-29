"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, LoaderCircle, Truck } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type ComponentProps } from "react";
import { placeOrder } from "@/app/(storefront)/checkout/actions";
import { bagKey, describeLine, maxCheckoutLines, type BagLine } from "@/lib/bag";
import { productImage } from "@/lib/catalog";
import { arrivalDate, deliveryDays, shippingAddress, type ShippingAddress } from "@/lib/delivery";
import { formatPrice, type Market } from "@/lib/markets";
import { RegionSelect } from "./header";
import { PickedForYou } from "./picked-for-you";
import { completePurchase, useStore } from "./store-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Attempt = { id: string; signature: string; created: number; bag: BagLine[] };
const attemptKey = "popdrops-checkout-attempt";
const attemptLifetime = 23 * 60 * 60 * 1000;
const emptyAddress: ShippingAddress = { name: "", phone: "", line1: "", line2: "", city: "", region: "", postal: "" };

function Field({ label, wide, ...props }: ComponentProps<"input"> & { label: string; wide?: boolean }) {
  return <label className="checkout-field" data-wide={wide} htmlFor={props.id}><span>{label}</span><Input {...props} /></label>;
}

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
  const [address, setAddress] = useState(emptyAddress);
  const [today] = useState(() => Date.now());
  const lines = bag.map((line) => describeLine(line, pricing)).filter((line) => line !== null);
  const total = lines.reduce((sum, line) => sum + line.total, 0);
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const overLimit = lines.length > maxCheckoutLines;
  const isDemo = mode === "demo";
  // The estimate appears as soon as the postal code is valid, before the rest of the form is done.
  const days = shippingAddress.shape.postal.safeParse(address.postal).success ? deliveryDays(market, address.postal) : null;
  const arrives = days && new Intl.DateTimeFormat(pricing.locale, { weekday: "short", day: "numeric", month: "short" }).format(arrivalDate(today, days));
  const field = (key: keyof ShippingAddress) => ({
    id: `ship-${key}`, name: key, value: address[key],
    onChange: (event: ChangeEvent<HTMLInputElement>) => setAddress((current) => ({ ...current, [key]: event.target.value })),
  });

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
      const result = await placeOrder(attempt.bag, market, attempt.id, mode, pricing.festive, isDemo ? address : undefined);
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
        if ("refresh" in result) router.refresh();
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
        // The inputs' own required and pattern rules run before onSubmit, so an incomplete address never reaches the server.
        <form className="checkout-grid" onSubmit={(event) => { event.preventDefault(); submit(); }}>
          <div className="checkout-main">
          {isDemo && (
            <section className="purchase-card" aria-labelledby="checkout-address-title">
              <div className="checkout-card-heading"><h2 id="checkout-address-title">Delivery address</h2></div>
              <fieldset className="checkout-address" disabled={pending}>
                <div className="checkout-field" data-wide><RegionSelect id="checkout-region" /></div>
                <Field label="Full name" autoComplete="name" required minLength={2} maxLength={80} {...field("name")} />
                <Field label="Phone" type="tel" autoComplete="tel" required pattern="\+?[0-9 \(\)\-]{7,20}" title="7 to 20 digits, with an optional + at the start" {...field("phone")} />
                <Field label="Address" autoComplete="address-line1" required minLength={3} maxLength={120} wide {...field("line1")} />
                <Field label="Apartment, floor or landmark (optional)" autoComplete="address-line2" maxLength={120} wide {...field("line2")} />
                <Field label="City" autoComplete="address-level2" required minLength={2} maxLength={60} {...field("city")} />
                <Field label="State or province (optional)" autoComplete="address-level1" maxLength={60} {...field("region")} />
                <Field label="PIN or postal code" autoComplete="postal-code" required pattern="[A-Za-z0-9 \-]{3,10}" title="3 to 10 letters or numbers" {...field("postal")} />
              </fieldset>
              <p className="checkout-eta" aria-live="polite">
                <Truck size={20} aria-hidden="true" />
                {arrives ? <span>Arrives in <strong>{days} days</strong>, by <strong>{arrives}</strong></span>
                  : <span>Enter your PIN or postal code to see the delivery date.</span>}
              </p>
            </section>
          )}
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
          </div>
          <section className="purchase-card checkout-summary" aria-labelledby="checkout-summary-title">
            <h2 id="checkout-summary-title">Order summary</h2>
            {!isDemo && <fieldset disabled={pending}><RegionSelect id="checkout-region" /></fieldset>}
            {mode === "unavailable"
              ? <p className="purchase-message" role="status">Checkout is currently unavailable. Your bag is saved.</p>
              : <p className="purchase-muted">{isDemo
                ? "Test checkout. No payment is taken and nothing ships; the order is saved in this browser."
                : "Stripe sandbox. Use Stripe test payment details on the next screen."}</p>}
            {/* Every charge on its own line and the total right above the button, so nothing new appears at payment. */}
            <dl className="checkout-totals">
              <div><dt>Items ({count})</dt><dd className="num">{formatPrice(total, pricing)}</dd></div>
              <div><dt>Shipping</dt><dd>Free</dd></div>
              {isDemo && <div><dt>Delivery</dt><dd>{arrives ? `${days} days, by ${arrives}` : "Add your address"}</dd></div>}
              <div className="checkout-total"><dt>Total</dt><dd className="num">{formatPrice(total, pricing)} {pricing.currency}</dd></div>
            </dl>
            {overLimit && <p className="purchase-message" role="status">Checkout supports up to {maxCheckoutLines} different items. Edit your bag to continue.</p>}
            {error && <p className="purchase-message" role="alert">{error}</p>}
            <Button type="submit" disabled={pending || overLimit || mode === "unavailable"}>
              {pending ? <><LoaderCircle className="checkout-spinner" size={18} aria-hidden="true" /> {isDemo ? "Placing order…" : "Opening Stripe…"}</>
                : isDemo ? <>Place test order</>
                  : <>Continue to Stripe <CreditCard size={18} aria-hidden="true" /></>}
            </Button>
            <p className="purchase-muted">By placing an order you accept our <Link href="/terms">terms</Link> and <Link href="/returns">returns policy</Link>. Our <Link href="/privacy">privacy policy</Link> explains how we use your details. Import duty or tax may be due on delivery.</p>
            {offerAccount && <p className="purchase-muted"><Link className="text-button" href="/account?from=checkout" prefetch={false}>Sign in</Link> to see this order in your account.</p>}
            <span className="sr-only" role="status">{pending ? isDemo ? "Placing order" : "Opening Stripe Checkout" : ""}</span>
          </section>
        </form>
      )}
    </div>
  );
}
