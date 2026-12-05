import type { Metadata } from "next";
import { Checkout } from "@/components/checkout";
import { checkoutConfiguration } from "@/lib/stripe-checkout";
import { customerAccountsEnabled } from "@/lib/supabase/client";
import { getCustomer } from "@/lib/supabase/customer";
import "./checkout.css";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const { cancelled } = await searchParams;
  const { mode } = checkoutConfiguration();
  const offerAccount = mode === "stripe" && customerAccountsEnabled() && !(await getCustomer());
  return <Checkout mode={mode} cancelled={cancelled === "1"} offerAccount={offerAccount} />;
}
