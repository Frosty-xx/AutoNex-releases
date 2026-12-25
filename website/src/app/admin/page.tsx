import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { hasSession, isConfigured } from "@/lib/admin-session";
import { getT } from "@/lib/language";
import LanguageSelector from "@/components/language-selector";
import { signOut } from "./actions";
import TokenForm from "./token-form";
import styles from "./admin.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Administration"), robots: { index: false, follow: false } };
}

export default async function AdminPage() {
  const t = await getT();
  if (!(await hasSession())) {
    return (
      <main className={styles.gate}>
        <div className={styles.panel}>
          <Image src="/brand/Autevo_Symbol_OnLight.svg" alt="" width={48} height={48} unoptimized />
          <h1>{t("Administration")}</h1>
          {isConfigured() ? <TokenForm /> : (
            <p className={styles.note}>
              {t("L’accès est fermé : ajoutez la variable ADMIN_TOKEN (32 caractères minimum), puis redémarrez le site.")}
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <div className={styles.admin}>
      <header className={styles.bar}>
        <Link href="/" aria-label={t("Autevo, retour au site")}>
          <Image src="/brand/Autevo_Horizontal_OnLight.svg" alt="" width={159} height={42} unoptimized />
        </Link>
        <div className={styles.tools}><LanguageSelector /><form action={signOut}><button type="submit" className={styles.quiet}>{t("Se déconnecter")}</button></form></div>
      </header>
      <main className={styles.content}>
        <h1>{t("Administration")}</h1>
        <p>{t("Rien à gérer pour le moment. Les sites des showrooms et les statistiques prendront place ici.")}</p>
      </main>
    </div>
  );
}
