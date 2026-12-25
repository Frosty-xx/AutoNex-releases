"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LANGUAGE_COOKIE, languageInfo, translator, type Language, type Translate } from "@/lib/i18n";

const YEAR = 365 * 24 * 60 * 60;

type LanguageContextValue = {
  language: Language;
  /** The dictionary of the language. Only this one is sent to the browser. */
  texts: Record<string, string>;
};

const LanguageContext = createContext<LanguageContextValue>({ language: "fr", texts: {} });

export function LanguageProvider({ language, texts, children }: LanguageContextValue & { children: ReactNode }) {
  return <LanguageContext.Provider value={{ language, texts }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const { language } = useContext(LanguageContext);
  const router = useRouter();

  /** Remembered on this device. */
  function setLanguage(next: Language) {
    document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=${YEAR}; samesite=lax`;
    router.refresh();
  }

  /** In Arabic, the page and its 3D scenes go from right to left. */
  return { language, setLanguage, mirrored: languageInfo(language).dir === "rtl" };
}

export function useT(): Translate {
  const { language, texts } = useContext(LanguageContext);
  return translator(language, texts);
}
