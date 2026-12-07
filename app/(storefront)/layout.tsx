import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Graphic } from "@/components/graphic";
import { StoreProvider } from "@/components/store-context";
import { customerAccountsEnabled } from "@/lib/supabase/client";
import { PageMotion, StorefrontMotionProvider } from "@/components/animation/storefront-motion";

export default function StorefrontLayout({ children }: { children: ReactNode }) {
  const showAccount = customerAccountsEnabled();
  return (
    <StoreProvider>
      <StorefrontMotionProvider>
        <div className="storefront">
          <a href="#main" className="skip-link">Skip to content</a>
          <Header showAccount={showAccount} emptyBagArt={<Graphic id="empty-bag" className="empty-bag-art" sizes="200px" />} />
          <main id="main"><PageMotion>{children}</PageMotion></main>
          <Footer showAccount={showAccount} />
        </div>
      </StorefrontMotionProvider>
    </StoreProvider>
  );
}
