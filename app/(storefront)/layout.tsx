import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Graphic } from "@/components/graphic";
import { StoreProvider } from "@/components/store-context";
import { customerAccountsEnabled } from "@/lib/supabase/client";
import { pickGraphic } from "@/lib/graphics";
import { countryCookie, defaultMarket, isMarket, marketList } from "@/lib/markets";
import { getRates } from "@/lib/rates";
import { festivalOn, msToEnd } from "@/lib/festival";
import { PageMotion, StorefrontMotionProvider } from "@/components/animation/storefront-motion";
import { ScrollMotion } from "@/components/motion/scroll-motion";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { Cursor } from "@/components/motion/cursor";
import "./editorial.css";

/** Prices render in the visitor's currency on the server, so the storefront is rendered per request. */
export default async function StorefrontLayout({ children }: { children: ReactNode }) {
  const [jar, rates] = await Promise.all([cookies(), getRates()]);
  const saved = jar.get(countryCookie)?.value;
  const country = isMarket(saved) ? saved : defaultMarket;
  const showAccount = customerAccountsEnabled();
  const emptyBag = pickGraphic("art-empty-bag");
  return (
    <StoreProvider country={country} rates={rates} countries={marketList} festive={festivalOn()} endsIn={msToEnd()}>
      <StorefrontMotionProvider>
        <div className="storefront">
          <a href="#main" className="skip-link">Skip to content</a>
          <Header showAccount={showAccount} emptyBagArt={emptyBag && <Graphic id={emptyBag} className="bag-art" sizes="(max-width: 30rem) 70vw, 18rem" />} />
          <main id="main"><PageMotion>{children}</PageMotion></main>
          <Footer showAccount={showAccount} />
          <SmoothScroll />
          <ScrollMotion />
          <Cursor />
        </div>
      </StorefrontMotionProvider>
    </StoreProvider>
  );
}
