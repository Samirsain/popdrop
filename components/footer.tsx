import Link from "next/link";
import { shopCategories } from "@/lib/catalog";
import { FooterRibbons } from "./footer-ribbons";
import { RegionSelect } from "./header";
import { LastOrderLink } from "./order-confirmation";

const groups = [
  { title: "Shop", pages: [["Shop all", "/shop"], ["Women", "/collections/women"], ["Men", "/collections/men"], ["New in", "/collections/new"], ...shopCategories.map(({ slug, label }) => [label, `/collections/${slug}`])] },
  { title: "Help", pages: [["Contact us", "/contact"], ["Shipping", "/shipping"], ["Returns", "/returns"], ["Questions", "/faq"]] },
  { title: "POPDROPS", pages: [["About", "/about"], ["Saved finds", "/saved"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
];
const facts = ["30% under US brand retail", "Brand retail shown beside our price", "Prices in your currency", "Test-mode checkout, no order ships"];

export function Footer({ showAccount }: { showAccount: boolean }) {
  return (
    <footer className="site-footer">
      <FooterRibbons />
      <div className="container">
        <p className="footer-title">Find what&apos;s<br />popping.</p>
        <div className="footer-links">
          {groups.map((group, index) => (
            <nav key={group.title} aria-labelledby={`footer-${group.title}`}>
              <h2 id={`footer-${group.title}`}><span className="num">0{index + 1}</span> — {group.title}</h2>
              <ul role="list">
                {group.pages.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}
                {group.title === "Help" && <>
                  {showAccount && <li><Link href="/account" prefetch={false}>Your account</Link></li>}
                  <LastOrderLink />
                </>}
              </ul>
            </nav>
          ))}
          <div>
            <h2>The store</h2>
            <ul className="footer-facts" role="list">{facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
          </div>
        </div>
        <Link href="/" className="footer-wordmark" aria-label="POPDROPS home">
          <svg viewBox="0 0 1360 170" aria-hidden="true">
            <text x="0" y="160" textLength="1360" lengthAdjust="spacing">POPDROPS</text>
          </svg>
        </Link>
        <div className="footer-base">
          <p>© {new Date().getFullYear()} POPDROPS. A preview store: checkout runs in test mode and no order ships.</p>
          <p><a href="https://www.exchangerate-api.com" rel="noopener" target="_blank">Exchange rates by ExchangeRate-API</a>, updated daily.</p>
          <RegionSelect id="footer-region" />
        </div>
      </div>
    </footer>
  );
}
