import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SITE } from "@/lib/site";
import "./globals.css";

const sora = localFont({
  variable: "--font-sora",
  src: [
    { path: "../fonts/Sora-SemiBold.woff2", weight: "600" },
    { path: "../fonts/Sora-Bold.woff2", weight: "700" },
  ],
});
const inter = localFont({
  variable: "--font-inter",
  src: [
    { path: "../fonts/Inter-Regular.woff2", weight: "400" },
    { path: "../fonts/Inter-Medium.woff2", weight: "500" },
    { path: "../fonts/Inter-SemiBold.woff2", weight: "600" },
  ],
});

// Vercel gives the production address. Elsewhere, links in previews point at this computer.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { type: "website", locale: "fr_DZ", siteName: SITE.name, title: SITE.title, description: SITE.description },
};

export const viewport: Viewport = { themeColor: "#121316" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${sora.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
