import Image from "next/image";
import { getT } from "@/lib/language";
import { SITE } from "@/lib/site";
import styles from "./site-footer.module.css";

export default async function SiteFooter() {
  const t = await getT();
  return (
    <footer className={styles.footer}>
      <div className={styles.row}>
        <Image src="/brand/Autevo_Horizontal_OnDark.svg" alt="Autevo" width={159} height={42} unoptimized />
        <ul>
          <li><a href={`mailto:${SITE.contactEmail}`}>{t("Nous écrire")}</a></li>
          <li><a href={SITE.releases}>{t("Toutes les versions")}</a></li>
        </ul>
      </div>
      <p>{t("© {year} Autevo. Tous droits réservés.", { year: new Date().getFullYear() })}</p>
      {/* The first licence (CC BY 4.0) requires this credit. */}
      <p>
        {t("Modèles 3D :")} <a href="https://sketchfab.com/3d-models/mercedes-benz-maybach-2022-979f37a878f04b2a8d888b62ea6027e9"><bdi>Mercedes-Benz Maybach 2022</bdi></a>{" "}
        <a href="https://sketchfab.com/mpgs.studio"><bdi>Mpgs Studios</bdi></a>, <a href="https://creativecommons.org/licenses/by/4.0/"><bdi>CC BY 4.0</bdi></a>{" "}
        ({t("repeint et optimisé pour le web")}), <a href="https://github.com/munimtechnologies/munim-maps"><bdi>munim-maps-vehicles</bdi></a>,{" "}
        <a href="/models/scale-vehicles.LICENSE.txt"><bdi>Apache 2.0</bdi></a>. {t("Les marques citées appartiennent à leurs propriétaires.")}
      </p>
    </footer>
  );
}
