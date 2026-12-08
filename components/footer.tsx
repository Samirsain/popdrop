import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { shopCategories } from "@/lib/catalog";
import { graphicSrc } from "@/lib/graphics";
import { RegionSelect } from "./header";
import { LastOrderLink } from "./order-confirmation";

const groups = [
  { title: "Aisles", pages: shopCategories.map(({ slug, label }) => [label, `/collections/${slug}`]) },
  { title: "Shop", pages: [["All products", "/shop"], ["Men", "/collections/men"], ["Women", "/collections/women"], ["New arrivals", "/collections/new"], ["Biggest savings", "/collections/deals"], ["Under $100", "/collections/under"], ["Saved finds", "/saved"]] },
  { title: "Help", pages: [["Contact", "/contact"], ["Shipping", "/shipping"], ["Returns", "/returns"], ["Questions", "/faq"]] },
  { title: "POPDROPS", pages: [["About", "/about"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
];

export function Footer({ showAccount }: { showAccount: boolean }) {
  const asterisk = graphicSrc("art-asterisk", { versioned: true });
  const grain = graphicSrc("art-grain");
  return (
    <footer className="site-footer on-dark with-grain" style={grain ? { "--grain": `url("${grain}")` } as CSSProperties : undefined}>
      <div className="container">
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
        <div className="footer-mast">
          <p className="footer-line">Find what&apos;s popping. The internet&apos;s best finds, from brands you already know.</p>
          <Link href="/" className="footer-wordmark" aria-label="POPDROPS home">
            <Image src="/brand/popdrops-primary-dark.svg" alt="" width={628} height={112} />
            {asterisk && <span className="footer-asterisk mask-art" style={{ "--art": `url("${asterisk}")` } as CSSProperties} />}
          </Link>
        </div>
        <div className="footer-base">
          <p>© {new Date().getFullYear()} POPDROPS. A preview store: checkout runs in test mode and no order ships.</p>
          <RegionSelect id="footer-region" />
        </div>
      </div>
    </footer>
  );
}
