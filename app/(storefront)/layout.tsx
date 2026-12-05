import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { StoreProvider } from "@/components/store-context";
import { customerAccountsEnabled } from "@/lib/supabase/client";
import { PageMotion, StorefrontMotionProvider } from "@/components/animation/storefront-motion";

export default function StorefrontLayout({ children }: { children: ReactNode }) {
  const showAccount = customerAccountsEnabled();
  return (
    <StoreProvider>
      <StorefrontMotionProvider>
        <a href="#main" className="skip-link">Skip to content</a>
        <Header showAccount={showAccount} />
        <main id="main"><PageMotion>{children}</PageMotion></main>
        <Footer showAccount={showAccount} />
      </StorefrontMotionProvider>
    </StoreProvider>
  );
}
