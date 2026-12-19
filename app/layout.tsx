import type { Metadata } from "next";
import type { ReactNode } from "react";
import { graphicSrc, graphics, shareMetadata } from "@/lib/graphics";
import { isIndexable, siteOrigin } from "@/lib/site";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter-tight/latin-400.css";
import "@fontsource/inter-tight/latin-500.css";
import "@fontsource/inter-tight/latin-600.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-600.css";
import "./globals.css";

export function generateMetadata(): Metadata {
  const appleIcon = graphicSrc("apple-touch-icon");
  const { width, height } = graphics["apple-touch-icon"];
  return {
    metadataBase: new URL(siteOrigin()),
    title: { default: "POPDROPS | Find What's Popping.", template: "%s | POPDROPS" },
    description: "Real fashion, bags, footwear, watches, sunglasses and action figures from Gucci, Burberry, adidas, Nike, Fossil, Ray-Ban, Bandai and more, priced 30% under listed retail.",
    icons: { icon: "/brand/popdrops-favicon.svg", ...(appleIcon && { apple: { url: appleIcon, sizes: `${width}x${height}`, type: "image/png" } }) },
    robots: isIndexable() ? { index: true, follow: true } : { index: false, follow: false },
    ...shareMetadata("og-default"),
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
