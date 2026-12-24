import Image from "next/image";
import { SITE } from "@/lib/site";
import styles from "./site-footer.module.css";

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.row}>
        <Image src="/brand/AutoNex_Horizontal_Reversed.svg" alt="AutoNex" width={158} height={36} unoptimized />
        <ul>
          {SITE.contactEmail ? <li><a href={`mailto:${SITE.contactEmail}`}>Contact</a></li> : null}
          <li><a href={SITE.releases}>Toutes les versions</a></li>
        </ul>
      </div>
      <p>© {new Date().getFullYear()} AutoNex. Tous droits réservés.</p>
      {/* The first licence (CC BY 4.0) requires this credit. */}
      <p>
        Modèles 3D : <a href="https://sketchfab.com/3d-models/mercedes-benz-maybach-2022-979f37a878f04b2a8d888b62ea6027e9">Mercedes-Benz Maybach 2022</a> par{" "}
        <a href="https://sketchfab.com/mpgs.studio">Mpgs Studios</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>, repeint et optimisé pour le web ; maquettes d’après{" "}
        <a href="https://github.com/munimtechnologies/munim-maps">munim-maps-vehicles</a>, <a href="/models/scale-vehicles.LICENSE.txt">Apache 2.0</a>. Les marques citées appartiennent à leurs propriétaires.
      </p>
    </footer>
  );
}
