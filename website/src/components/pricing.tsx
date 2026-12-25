import { getT } from "@/lib/language";
import { SITE, mailto } from "@/lib/site";
import type { Release } from "@/lib/release";
import DownloadButton from "./download-button";
import styles from "./pricing.module.css";

export default async function Pricing({ release }: { release: Release | null }) {
  const t = await getT();
  return (
    <section id="tarifs" aria-labelledby="pricing-title" className={styles.section} data-tone="light">
      <h2 id="pricing-title">{t("L’application est gratuite pour le moment")}</h2>
      <div className={styles.offers}>
        <div className={styles.app}>
          <h3>{t("Application Windows")}</h3>
          <p className={styles.price}>{t("0 DA")}</p>
          <p>{t("Le stock, les ventes, les locations, les échéances et les factures : tout est compris.")}</p>
          <DownloadButton release={release} light />
        </div>
        <div className={styles.site}>
          <h3>{t("Site web, en option")}</h3>
          <p className={styles.price}>{t("Sur demande")}</p>
          <p>{t("Le site s’active avec un code, facturé séparément. Écrivez-nous pour connaître le tarif et recevoir le vôtre, puis entrez-le dans l’application.")}</p>
          <a className="button button--dark" href={mailto(t("Site web de mon showroom"))}>{t("Demander un code de site")}</a>
          <p className={styles.address}><bdi dir="ltr">{SITE.contactEmail}</bdi></p>
        </div>
      </div>
    </section>
  );
}
