import { FloppyDiskBack, Globe, ArrowsClockwise, WifiSlash } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";
import styles from "./facts.module.css";

const FACTS = [
  { icon: WifiSlash, title: "Sans Internet", text: "L’application et sa base de données sont sur votre PC. Une coupure de connexion n’arrête pas une vente." },
  { icon: FloppyDiskBack, title: "Sauvegarde sur clé USB", text: "Copiez tout dans un dossier ou sur une clé, et restaurez sur un nouveau PC. AutoNex garde aussi une copie de la base chaque jour." },
  { icon: ArrowsClockwise, title: "Mises à jour automatiques", text: "Les nouvelles versions se téléchargent en arrière-plan. Vous choisissez le moment de redémarrer." },
];

export default function Facts() {
  return (
    <section aria-labelledby="facts-title" className={styles.section} data-tone="light">
      <h2 id="facts-title">Vos données restent dans votre showroom</h2>
      <ul className={styles.list}>
        {FACTS.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Icon size={32} aria-hidden="true" />
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
      <div className={styles.option}>
        <Globe size={40} aria-hidden="true" />
        <div>
          <h3>En option, un site web pour vos clients</h3>
          <p>
            Vos véhicules disponibles apparaissent en ligne et suivent votre stock. Vos clients vous écrivent sur
            WhatsApp. Le site s’active avec un code, depuis l’application.
          </p>
        </div>
        {SITE.contactEmail ? <a className="button button--dark" href={`mailto:${SITE.contactEmail}?subject=Site%20web%20de%20mon%20showroom`}>Demander un site</a> : null}
      </div>
    </section>
  );
}
