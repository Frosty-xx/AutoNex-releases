import type { Metadata } from "next";
import { hasSession } from "@/lib/admin-session";
import { getT } from "@/lib/language";
import { AdminShell, Gate } from "../admin-shell";
import styles from "../admin.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Statistiques"), robots: { index: false, follow: false } };
}

export default async function StatisticsPage() {
  if (!(await hasSession())) return <Gate />;
  const t = await getT();
  return (
    <AdminShell current="/admin/statistiques" title={t("Statistiques")}>
      <p className={styles.lead}>{t("Les statistiques des sites des showrooms prendront place ici.")}</p>
    </AdminShell>
  );
}
