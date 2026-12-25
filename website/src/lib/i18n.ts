/**
 * Translations. The French text written in the code is the key of i18n/en.json and i18n/ar.json,
 * and a text without a translation shows in French.
 *
 *   t("Accueil")
 *   t("Voir {name}", { name })
 *   t("{n} véhicule|{n} véhicules", { n })      one form per PLURALS entry of the language, chosen by `n`
 *
 * In a client component: const t = useT();       (components/language-provider.tsx)
 * In a server component: const t = await getT();  (lib/language.ts)
 */
export type Language = "fr" | "en" | "ar";
export type Translate = (text: string, values?: Record<string, string | number>) => string;

export const LANGUAGES: { id: Language; name: string; short: string; dir: "ltr" | "rtl"; locale: string }[] = [
  { id: "fr", name: "Français", short: "FR", dir: "ltr", locale: "fr-DZ" },
  { id: "en", name: "English", short: "EN", dir: "ltr", locale: "en-GB" },
  { id: "ar", name: "العربية", short: "ع", dir: "rtl", locale: "ar-DZ" },
];

export const languageInfo = (language: Language) => LANGUAGES.find(({ id }) => id === language)!;

/** "fr_DZ", for the shared links. */
export const openGraphLocale = (language: Language) => languageInfo(language).locale.replace("-", "_");

/** Holds the language the person chose. Without it, the browser's language is used. */
export const LANGUAGE_COOKIE = "language";

const isLanguage = (value: string | undefined): value is Language => LANGUAGES.some(({ id }) => id === value);

/** The chosen language, else the first one we have in the Accept-Language header ("ar-DZ,ar;q=0.9,en;q=0.8"), else French. */
export function pickLanguage(chosen: string | undefined, acceptLanguage: string | null): Language {
  if (isLanguage(chosen)) return chosen;
  const wanted = (acceptLanguage ?? "").split(",").map((part) => part.trim().slice(0, 2).toLowerCase());
  return wanted.find(isLanguage) ?? "fr";
}

/** The order of the forms between the "|" of a text. */
const PLURALS: Record<Language, Intl.LDMLPluralRule[]> = {
  fr: ["one", "other"],
  en: ["one", "other"],
  ar: ["zero", "one", "two", "few", "many", "other"],
};

/** `texts` is the dictionary of the language, empty for French. */
export function translator(language: Language, texts: Record<string, string>): Translate {
  const plurals = new Intl.PluralRules(language);

  return (text, values) => {
    const translated = texts[text];
    if (process.env.NODE_ENV === "development" && language !== "fr" && translated === undefined) console.warn(`Not translated (${language}): ${text}`);
    // An untranslated text keeps the French forms
    const forms = (translated ?? text).split("|");
    let result = forms[0];
    if (forms.length > 1 && values) {
      const rules = translated ? plurals : new Intl.PluralRules("fr");
      const order = PLURALS[translated ? language : "fr"];
      result = forms[order.indexOf(rules.select(Number(values.n)))] ?? forms[forms.length - 1];
    }
    return values ? result.replace(/\{(\w+)\}/g, (hole, name) => String(values[name] ?? hole)) : result;
  };
}
