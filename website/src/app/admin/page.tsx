import type { Metadata } from "next";
import { hasSession } from "@/lib/admin-session";
import { daysBetween, formatDay, formatMoment, today } from "@/lib/days";
import { languageInfo } from "@/lib/i18n";
import { getLanguage, getT } from "@/lib/language";
import { listShowrooms, type Showroom } from "@/lib/showrooms";
import { AdminShell, DatabaseProblem, Gate, readOrNull } from "./admin-shell";
import ShowroomRow from "./showroom-row";
import styles from "./admin.module.css";

/** An end date this close stands out. */
const SOON_DAYS = 30;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Administration"), robots: { index: false, follow: false } };
}

export default async function ShowroomsPage() {
  if (!(await hasSession())) return <Gate />;
  const t = await getT();
  const { language } = await getLanguage();
  const { locale } = languageInfo(language);
  const now = today();
  const showrooms = await readOrNull(listShowrooms);

  const daysLeft = ({ ends_on }: Showroom) => (ends_on ? daysBetween(now, ends_on) : null);
  const isSoon = (showroom: Showroom) => {
    const left = daysLeft(showroom);
    return left !== null && left >= 0 && left <= SOON_DAYS && showroom.status !== "off";
  };
  const remaining = (showroom: Showroom) => {
    const left = daysLeft(showroom);
    if (left === null) return null;
    if (left < 0) return t("Terminé depuis {n} jour|Terminé depuis {n} jours", { n: -left });
    return left === 0 ? t("Dernier jour aujourd’hui") : t("Encore {n} jour|Encore {n} jours", { n: left });
  };

  const online = showrooms?.filter(({ status }) => status === "online").length ?? 0;
  const soon = showrooms?.filter(isSoon).length ?? 0;

  return (
    <AdminShell current="/admin" title={t("Showrooms")}>
      {showrooms ? (
        <>
          <p className={styles.lead}>
            {t("{n} site en ligne|{n} sites en ligne", { n: online })}
            {soon ? <strong>{t("{n} abonnement se termine dans les 30 jours|{n} abonnements se terminent dans les 30 jours", { n: soon })}</strong> : null}
          </p>
          <ul className={styles.rows}>
            {showrooms.map((showroom) => (
              <ShowroomRow
                key={showroom.id}
                showroom={showroom}
                today={now}
                soon={isSoon(showroom)}
                end={showroom.ends_on ? formatDay(showroom.ends_on, locale) : null}
                remaining={remaining(showroom)}
                synced={formatMoment(showroom.synced_at, locale)}
              />
            ))}
          </ul>
          <p className={styles.hint}>{t("Un showroom apparaît ici dès qu’il active son site avec un code. Les autres travaillent hors ligne, sur leur PC.")}</p>
        </>
      ) : <DatabaseProblem />}
    </AdminShell>
  );
}
