import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "POPDROPS | Find What's Popping.", template: "%s | POPDROPS" },
  description: "Discover trending gadgets, sneakers, watches, collectibles and everyday finds at POPDROPS.",
  icons: { icon: "/brand/popdrops-favicon.svg" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
