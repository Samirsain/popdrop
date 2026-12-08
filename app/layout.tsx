import type { Metadata } from "next";
import type { ReactNode } from "react";
import { graphicSrc, graphics, shareMetadata } from "@/lib/graphics";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-600.css";
import "./globals.css";

export function generateMetadata(): Metadata {
  const deployment = process.env.VERCEL_URL;
  const origin = process.env.POPDROPS_SITE_URL || (deployment ? `https://${deployment}` : `http://localhost:${process.env.PORT || 3000}`);
  const appleIcon = graphicSrc("apple-touch-icon");
  const { width, height } = graphics["apple-touch-icon"];
  return {
    metadataBase: new URL(origin),
    title: { default: "POPDROPS | Find What's Popping.", template: "%s | POPDROPS" },
    description: "Real fashion, footwear and watches from Carhartt WIP, adidas, Nike, Fossil, Casio and more, priced 30% under the brand's US retail.",
    icons: { icon: "/brand/popdrops-favicon.svg", ...(appleIcon && { apple: { url: appleIcon, sizes: `${width}x${height}`, type: "image/png" } }) },
    robots: { index: false, follow: false },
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
