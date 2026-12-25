import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/components/language-provider";
import { languageInfo, openGraphLocale } from "@/lib/i18n";
import { getLanguage, getT } from "@/lib/language";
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

/** Arabic letters only: Sora and Inter have none, and keep the Latin letters and the digits. */
const alexandria = localFont({
  variable: "--font-alexandria",
  src: "../fonts/Alexandria-Arabic.woff2",
  weight: "400 700",
  preload: false,
  adjustFontFallback: false,
});

// Vercel gives the production address. Elsewhere, links in previews point at this computer.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const title = `${SITE.name}, ${t("le logiciel de gestion de showroom auto et moto")}`;
  const description = t("Stock, ventes, locations, échéances et factures dans une seule application Windows, qui fonctionne même sans Internet.");
  return {
    metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
    title: { default: title, template: `%s | ${SITE.name}` },
    description,
    openGraph: { type: "website", locale: openGraphLocale((await getLanguage()).language), siteName: SITE.name, title, description },
  };
}

export const viewport: Viewport = { themeColor: "#000000" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { language, texts } = await getLanguage();
  return (
    <html lang={language} dir={languageInfo(language).dir} className={`${sora.variable} ${inter.variable} ${alexandria.variable}`}>
      <body><LanguageProvider language={language} texts={texts}>{children}</LanguageProvider></body>
    </html>
  );
}
