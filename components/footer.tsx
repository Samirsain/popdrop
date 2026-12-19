import Image from "next/image";
import Link from "next/link";
import { RefreshCw, ShieldCheck, Tag, Truck } from "lucide-react";
import { shopCategories } from "@/lib/catalog";
import { RegionSelect } from "./header";
import { LastOrderLink } from "./order-confirmation";

const groups = [
  { title: "Shop", pages: [["Shop all", "/shop"], ["Women", "/collections/women"], ["Men", "/collections/men"], ["New in", "/collections/new"], ...shopCategories.map(({ slug, label }) => [label, `/collections/${slug}`])] },
  { title: "Help", pages: [["Contact us", "/contact"], ["Shipping", "/shipping"], ["Returns", "/returns"], ["Questions", "/faq"]] },
  { title: "POPDROPS", pages: [["About", "/about"], ["Saved finds", "/saved"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
];
const benefits = [[Tag, "30% under listed retail"], [Truck, "Worldwide shipping"], [ShieldCheck, "Authentic brands"], [RefreshCw, "Easy returns"]] as const;

/**
 * The footer, after the owner's reference (public/graphics/image copy 4.png, 15 Dec 2026): warm ivory, the logo and one line
 * about the store, three link groups, a strip of four promises, then the country and currency picker and the small print.
 */
export function Footer({ showAccount }: { showAccount: boolean }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="/" className="footer-logo" aria-label="POPDROPS home"><Image src="/brand/popdrops-primary-light.svg" alt="" width={628} height={112} /></Link>
            <p>Curated fashion, bags, sneakers, watches, glasses and more at 30% under listed retail.</p>
          </div>
          {groups.map((group) => (
            <nav key={group.title} className="footer-group" data-group={group.title.toLowerCase()} aria-labelledby={`footer-${group.title}`}>
              <h2 id={`footer-${group.title}`}>{group.title}</h2>
              <ul role="list">
                {group.pages.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}
                {group.title === "Help" && <>
                  {showAccount && <li><Link href="/account" prefetch={false}>Your account</Link></li>}
                  <LastOrderLink />
                </>}
              </ul>
            </nav>
          ))}
        </div>
        <ul className="footer-benefits" role="list">
          {benefits.map(([Icon, label]) => <li key={label}><Icon size={30} strokeWidth={1.5} aria-hidden="true" />{label}</li>)}
        </ul>
        <div className="footer-base">
          <RegionSelect id="footer-region" />
          <div className="footer-legal">
            <p>© {new Date().getFullYear()} POPDROPS. A preview store: checkout runs in test mode and no order ships.</p>
            <p><a href="https://www.exchangerate-api.com" rel="noopener" target="_blank">Exchange rates by ExchangeRate-API</a>, updated daily.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
