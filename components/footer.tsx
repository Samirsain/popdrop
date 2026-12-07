import Image from "next/image";
import Link from "next/link";
import { shopCategories } from "@/lib/catalog";
import { RegionSelect } from "./header";
import { LastOrderLink } from "./order-confirmation";

const groups = [
  { title: "Aisles", pages: shopCategories.map(({ slug, label }) => [label, `/collections/${slug}`]) },
  { title: "Shop", pages: [["All products", "/shop"], ["Men", "/collections/men"], ["Women", "/collections/women"], ["New arrivals", "/collections/new"], ["Biggest savings", "/collections/deals"], ["Under $100", "/collections/under"], ["Saved finds", "/saved"]] },
  { title: "Help", pages: [["Contact", "/contact"], ["Shipping", "/shipping"], ["Returns", "/returns"], ["Questions", "/faq"]] },
  { title: "POPDROPS", pages: [["About", "/about"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
];

export function Footer({ showAccount }: { showAccount: boolean }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-mast">
          <Link href="/" className="footer-wordmark" aria-label="POPDROPS home"><Image src="/brand/popdrops-primary-light.svg" alt="POPDROPS" width={628} height={112} /></Link>
          <p className="footer-line">Find What&apos;s Popping. The Internet&apos;s Best Finds.</p>
        </div>
        <div className="footer-links">
          {groups.map((group) => (
            <nav key={group.title} aria-labelledby={`footer-${group.title}`}>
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
          <p>© {new Date().getFullYear()} POPDROPS. A preview store: checkout runs in test mode and no order ships.</p>
          <RegionSelect id="footer-region" />
        </div>
      </div>
    </footer>
  );
}
