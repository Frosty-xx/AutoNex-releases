import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { hasSession, isConfigured } from "@/lib/admin-session";
import { signOut } from "./actions";
import TokenForm from "./token-form";
import styles from "./admin.module.css";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await hasSession())) {
    return (
      <main className={styles.gate}>
        <div className={styles.panel}>
          <Image src="/brand/AutoNex_Symbol_Red.svg" alt="" width={48} height={48} unoptimized />
          <h1>Administration</h1>
          {isConfigured() ? <TokenForm /> : (
            <p className={styles.note}>
              L’accès est fermé : aucun jeton n’est défini. Ajoutez la variable <code>ADMIN_TOKEN</code> (32 caractères
              minimum), puis redémarrez le site.
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <div className={styles.admin}>
      <header className={styles.bar}>
        <Link href="/" aria-label="AutoNex, retour au site">
          <Image src="/brand/AutoNex_Horizontal_FullColor.svg" alt="" width={148} height={34} unoptimized />
        </Link>
        <form action={signOut}><button type="submit" className={styles.quiet}>Se déconnecter</button></form>
      </header>
      <main className={styles.content}>
        <h1>Administration</h1>
        <p>Rien à gérer pour le moment. Les sites des showrooms et les statistiques prendront place ici.</p>
      </main>
    </div>
  );
}
