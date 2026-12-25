import { FloppyDiskBack, ArrowsClockwise, WifiSlash } from "@phosphor-icons/react/dist/ssr";
import { getT } from "@/lib/language";
import styles from "./facts.module.css";

const FACTS = [
  { icon: WifiSlash, title: "Sans Internet", text: "L’application et sa base de données sont sur votre PC. Une coupure de connexion n’arrête pas une vente." },
  { icon: FloppyDiskBack, title: "Sauvegarde sur clé USB", text: "Copiez tout dans un dossier ou sur une clé, et restaurez sur un nouveau PC. Autevo garde aussi une copie de la base chaque jour." },
  { icon: ArrowsClockwise, title: "Mises à jour automatiques", text: "Les nouvelles versions se téléchargent en arrière-plan. Vous choisissez le moment de redémarrer." },
];

export default async function Facts() {
  const t = await getT();
  return (
    <section aria-labelledby="facts-title" className={styles.section} data-tone="light">
      <h2 id="facts-title">{t("Vos données restent dans votre showroom")}</h2>
      <ul className={styles.list}>
        {FACTS.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Icon size={32} aria-hidden="true" />
            <h3>{t(title)}</h3>
            <p>{t(text)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
