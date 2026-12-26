"use server";

import { revalidatePath } from "next/cache";
import { hasSession } from "@/lib/admin-session";
import { formatDay, isDay, today } from "@/lib/days";
import { languageInfo, type Translate } from "@/lib/i18n";
import { getLanguage, getT } from "@/lib/language";
import { cancelCode, createCode, setWebsiteEnd, turnWebsite } from "@/lib/showrooms";

export type Result = { error?: string; done?: string; code?: { value: string; address: string; end: string } } | null;

const ADDRESS = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;
const read = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

/** Checks the session, then runs the change and shows its result everywhere in /admin. */
async function change(run: (t: Translate) => Promise<Result>): Promise<Result> {
  const t = await getT();
  if (!(await hasSession())) return { error: t("Votre session est terminée. Rechargez la page pour vous reconnecter.") };
  try {
    const result = await run(t);
    revalidatePath("/admin", "layout");
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message === "END_IN_THE_PAST") return { error: t("La date de fin est passée. Choisissez-en une nouvelle d’abord.") };
    if (message === "NO_WEBSITE") return { error: t("Ce showroom n’a plus de site. Rechargez la page.") };
    console.error("Admin change failed:", message);
    return { error: t("La base de données n’a pas répondu. Rien n’est confirmé : rechargez la page, puis réessayez.") };
  }
}

/** The day typed in the form, null when it is empty, or undefined when it cannot be used. */
function readEnd(form: FormData): string | null | undefined {
  const day = read(form, "endsOn");
  if (!day) return null;
  return isDay(day) && day >= today() ? day : undefined;
}

export async function saveEnd(_: Result, form: FormData): Promise<Result> {
  return change(async (t) => {
    const endsOn = readEnd(form);
    if (endsOn === undefined) return { error: t("Choisissez une date à partir d’aujourd’hui.") };
    await setWebsiteEnd(read(form, "showroomId"), endsOn);
    return { done: t("Date enregistrée.") };
  });
}

export async function turn(_: Result, form: FormData): Promise<Result> {
  return change(async (t) => {
    const on = read(form, "on") === "yes";
    await turnWebsite(read(form, "showroomId"), on);
    return { done: on ? t("Le site est réactivé.") : t("Le site est désactivé.") };
  });
}

export async function newCode(_: Result, form: FormData): Promise<Result> {
  return change(async (t) => {
    const address = read(form, "address").toLowerCase().replace(/^https?:\/\/|\/.*$/g, "");
    const endsOn = readEnd(form);
    if (!ADDRESS.test(address)) return { error: t("Cette adresse n’est pas valide. Écrivez-la comme nour-auto.vercel.app.") };
    if (endsOn === undefined) return { error: t("Choisissez une date à partir d’aujourd’hui.") };
    const value = await createCode(address, endsOn);
    const { language } = await getLanguage();
    return { code: { value, address, end: endsOn ? t("Site en ligne jusqu’au {date}.", { date: formatDay(endsOn, languageInfo(language).locale) }) : t("Site sans date de fin.") } };
  });
}

export async function cancel(_: Result, form: FormData): Promise<Result> {
  return change(async () => {
    await cancelCode(read(form, "hash"));
    return null;
  });
}
