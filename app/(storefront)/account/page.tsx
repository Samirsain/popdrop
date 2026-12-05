import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Package, UserRound } from "lucide-react";
import { SignInForm } from "@/components/account/sign-in-form";
import { Button } from "@/components/ui/button";
import { adminMoney, orderStatuses } from "@/lib/admin-orders";
import { customerAccountsEnabled } from "@/lib/supabase/client";
import { getCustomer } from "@/lib/supabase/customer";
import { getCustomerOrders } from "@/lib/supabase/orders";
import { signOutCustomer } from "./actions";
import "./account.css";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const returnToCheckout = (await searchParams).from === "checkout";
  const enabled = customerAccountsEnabled();
  const customer = enabled ? await getCustomer() : null;
  const orders = customer ? await getCustomerOrders(customer.user.id, customer.accessToken).catch(() => null) : null;

  return (
    <div className="shell section account-page">
      <div className="account-layout">
        <div className="account-intro">
          <h1>{customer ? "Your account" : "Sign in"}</h1>
          <p>{customer ? "See the orders you placed while signed in." : "Sign in by email to find your orders in one place."}</p>
          <Link href={returnToCheckout ? "/checkout" : "/shop"} className="inline-link">
            {returnToCheckout ? "Back to checkout" : "Browse drops"} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        {!enabled ? (
          <section className="account-card">
            <UserRound size={24} aria-hidden="true" />
            <h2>Account sign-in is unavailable</h2>
            <p>Guest checkout is available from your bag.</p>
          </section>
        ) : !customer ? (
          <section className="account-card" aria-label="Email sign-in"><SignInForm returnToCheckout={returnToCheckout} /></section>
        ) : (
          <section className="account-card" aria-labelledby="account-orders-title">
            <div className="account-card-heading">
              <div><h2 id="account-orders-title">Recent orders</h2><p className="account-email">{customer.user.email}</p></div>
              <form action={signOutCustomer}><Button type="submit" variant="outline">Sign out</Button></form>
            </div>
            {orders === null ? <p role="status">Order history couldn’t load. Refresh this page to try again.</p>
              : orders.length === 0 ? (
                <div className="account-empty"><Package size={27} aria-hidden="true" /><p>Your orders will appear here once you check out while signed in.</p></div>
              ) : (
                <ul className="account-orders">
                  {orders.map((order) => (
                    <li key={order.stripe_session_id}>
                      <details>
                        <summary>
                          <div><strong>Order {order.stripe_session_id.slice(-9)}</strong><small>{date.format(new Date(order.placed_at))}</small></div>
                          <div><strong>{adminMoney(order.total, order.currency)} {order.currency}</strong><small>{order.payment_status === "failed" ? "Payment failed" : orderStatuses[order.payment_status]}</small></div>
                        </summary>
                        <ul>
                          {order.items.map((item) => <li key={item.id}><span>{item.name}</span><small>Qty {item.quantity}</small></li>)}
                        </ul>
                      </details>
                    </li>
                  ))}
                </ul>
              )}
          </section>
        )}
      </div>
    </div>
  );
}
