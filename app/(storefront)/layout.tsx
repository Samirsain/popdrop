import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { StoreProvider } from "@/components/store-context";

export default function StorefrontLayout({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </StoreProvider>
  );
}
