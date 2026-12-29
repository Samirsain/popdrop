import Image from "next/image";
import Link from "next/link";
import { shopCategories } from "@/lib/catalog";
import { company, companyAddress } from "@/lib/site";
import { RegionSelect } from "./header";
import { LastOrderLink } from "./order-confirmation";

const groups = [
  { title: "Shop", pages: [["Shop all", "/shop"], ["Women", "/collections/women"], ["Men", "/collections/men"], ["New in", "/collections/new"], ...shopCategories.map(({ slug, label }) => [label, `/collections/${slug}`])] },
  { title: "Help", pages: [["Contact us", "/contact"], ["Shipping", "/shipping"], ["Returns", "/returns"], ["Questions", "/faq"]] },
  { title: "POPDROPS", pages: [["About", "/about"], ["Saved finds", "/saved"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
];

/** The dark footer of the owner's prototype (19 Dec 2026): links, the currency picker, the small print and a giant wordmark. */
export function Footer({ showAccount }: { showAccount: boolean }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="/" className="footer-logo" aria-label="POPDROPS home"><Image src="/brand/popdrops-primary-dark.svg" alt="" width={628} height={112} /></Link>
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
        <div className="footer-base">
          <RegionSelect id="footer-region" />
          <div className="footer-legal">
            <p>© {new Date().getFullYear()} {company.name}, {companyAddress}</p>
            <p><a href={`mailto:${company.email}`}>{company.email}</a></p>
            <p>A preview store: checkout runs in test mode and no order ships.</p>
            <p><a href="https://www.exchangerate-api.com" rel="noopener" target="_blank">Exchange rates by ExchangeRate-API</a>, updated daily.</p>
          </div>
        </div>
        {/* ScrollMotion raises the letters once. */}
        <p className="footer-mark" aria-hidden="true">{[..."POPDROPS"].map((letter, index) => <span key={index}>{letter}</span>)}</p>
      </div>
    </footer>
  );
}
