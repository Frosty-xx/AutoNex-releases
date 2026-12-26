import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import LanguageSelector from "@/components/language-selector";
import { isConfigured } from "@/lib/admin-session";
import { getT } from "@/lib/language";
import { isDatabaseConfigured } from "@/lib/showrooms";
import { signOut } from "./actions";
import TokenForm from "./token-form";
import styles from "./admin.module.css";

const PAGES = [
  { href: "/admin", label: "Showrooms" },
  { href: "/admin/codes", label: "Codes de site" },
  { href: "/admin/statistiques", label: "Statistiques" },
];

/** What a visitor without a session gets instead of any admin page. */
export async function Gate() {
  const t = await getT();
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

export async function AdminShell({ current, title, children }: { current: string; title: string; children: ReactNode }) {
  const t = await getT();
  return (
    <div className={styles.admin}>
      <header className={styles.bar}>
        <Link href="/" aria-label={t("Autevo, retour au site")}>
          <Image src="/brand/Autevo_Horizontal_OnLight.svg" alt="" width={159} height={42} unoptimized />
        </Link>
        <nav aria-label={t("Administration")} className={styles.pages}>
          {PAGES.map(({ href, label }) => <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>{t(label)}</Link>)}
        </nav>
        <div className={styles.tools}><LanguageSelector /><form action={signOut}><button type="submit" className={styles.quiet}>{t("Se déconnecter")}</button></form></div>
      </header>
      <main className={styles.content}>
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}

/** Shown in place of a list that could not be read. */
export async function DatabaseProblem() {
  const t = await getT();
  return (
    <p role="alert" className={styles.notice}>
      {isDatabaseConfigured()
        ? t("La base de données ne répond pas. Vérifiez SUPABASE_URL et SUPABASE_SECRET_KEY, puis rechargez la page.")
        : t("La base de données n’est pas reliée : ajoutez les variables SUPABASE_URL et SUPABASE_SECRET_KEY, puis redémarrez le site.")}
    </p>
  );
}

/** Null when the database cannot be read. The reason goes to the server's log. */
export async function readOrNull<T>(list: () => Promise<T[]>): Promise<T[] | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    return await list();
  } catch (error) {
    console.error("Admin list failed:", error instanceof Error ? error.message : error);
    return null;
  }
}
