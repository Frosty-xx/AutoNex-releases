import type { Metadata } from "next";
import { hasSession } from "@/lib/admin-session";
import { formatDay, formatMoment, today } from "@/lib/days";
import { languageInfo } from "@/lib/i18n";
import { getLanguage, getT } from "@/lib/language";
import { listCodes, type WebsiteCode } from "@/lib/showrooms";
import { AdminShell, DatabaseProblem, Gate, readOrNull } from "../admin-shell";
import styles from "../admin.module.css";
import CancelCode from "./cancel-code";
import CodeForm from "./code-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Codes de site"), robots: { index: false, follow: false } };
}

export default async function CodesPage() {
  if (!(await hasSession())) return <Gate />;
  const t = await getT();
  const { language } = await getLanguage();
  const { locale } = languageInfo(language);
  const codes = await readOrNull(listCodes);

  const now = new Date().toISOString();
  const isWaiting = (code: WebsiteCode) => !code.used_at && new Date(code.expires_at).toISOString() > now;
  const state = (code: WebsiteCode) => {
    if (code.used_at) return t("Utilisé le {date}", { date: formatMoment(code.used_at, locale) });
    const date = formatMoment(code.expires_at, locale);
    return isWaiting(code) ? t("À utiliser avant le {date}", { date }) : t("Expiré le {date}", { date });
  };

  return (
    <AdminShell current="/admin/codes" title={t("Codes de site")}>
      {codes ? (
        <>
          <p className={styles.lead}>{t("Le showroom entre le code dans l’onglet « Site web » de l’application : son site s’active et ses véhicules sont envoyés.")}</p>
          <CodeForm today={today()} />
          <h2 className={styles.subtitle}>{t("Codes créés")}</h2>
          {codes.length ? (
            <ul className={styles.rows}>
              {codes.map((code) => (
                <li key={code.hash} className={`${styles.row} ${styles.codeRow}`} data-waiting={isWaiting(code)}>
                  <div className={styles.who}>
                    <h3><bdi dir="ltr">{code.address}</bdi></h3>
                    <p>{code.used_by ?? (isWaiting(code) && code.renews ? t("Remplace la date de fin du site actuel") : null)}</p>
                  </div>
                  <p>{state(code)}</p>
                  <p>{code.ends_on ? t("Site jusqu’au {date}", { date: formatDay(code.ends_on, locale) }) : t("Sans date de fin")}</p>
                  {isWaiting(code) ? <CancelCode hash={code.hash} address={code.address} /> : <span />}
                </li>
              ))}
            </ul>
          ) : <p className={styles.hint}>{t("Aucun code pour le moment.")}</p>}
        </>
      ) : <DatabaseProblem />}
    </AdminShell>
  );
}
