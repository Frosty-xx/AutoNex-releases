import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import ar from "@/i18n/ar.json";
import en from "@/i18n/en.json";
import { LANGUAGE_COOKIE, pickLanguage, translator, type Language } from "./i18n";

const dictionaries: Record<Language, Record<string, string>> = { fr: {}, en, ar };

/** The language of the visitor: the one they chose here, else their browser's. */
export const getLanguage = cache(async () => {
  const language = pickLanguage((await cookies()).get(LANGUAGE_COOKIE)?.value, (await headers()).get("accept-language"));
  return { language, texts: dictionaries[language] };
});

export async function getT() {
  const { language, texts } = await getLanguage();
  return translator(language, texts);
}
