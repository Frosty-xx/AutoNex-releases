import type { Release } from "@/lib/release";
import DownloadButton from "./download-button";
import styles from "./download.module.css";

const STEPS = [
  { title: "Téléchargez", text: "Un seul fichier, à ouvrir sur le PC du showroom." },
  { title: "Installez", text: "L’installateur n’est pas encore signé. Si Windows affiche « Windows a protégé votre ordinateur », cliquez sur Informations complémentaires, puis sur Exécuter quand même." },
  { title: "Créez votre showroom", text: "Le nom, le logo et votre compte propriétaire. Ces informations figurent ensuite sur vos factures." },
];

export default function Download({ release }: { release: Release | null }) {
  const details = [
    release ? `Version ${release.version}` : "Dernière version",
    release?.date ? `du ${release.date}` : null,
  ].filter(Boolean).join(" ");

  return (
    <section id="telecharger" aria-labelledby="download-title" className={styles.section} data-tone="dark">
      <svg className={styles.symbol} viewBox="0 0 416 416" aria-hidden="true">
        <path fill="#E11D2A" d="M166,0 250,0 296.29,116 119.71,116Z M113.33,132 302.67,132 325.02,188 217.02,188 208,165.4 198.98,188 90.98,188Z M82.2,210 190.2,210 167.06,268 59.06,268Z M225.8,210 333.8,210 356.94,268 248.94,268Z M45.49,302 153.49,302 108,416 0,416Z M262.51,302 370.51,302 416,416 308,416Z" />
      </svg>
      <div className={styles.copy}>
        <h2 id="download-title">Installez AutoNex aujourd’hui</h2>
        <p className={styles.details}>{details}{release?.size ? `, ${release.size}` : ""}. Pour Windows 10 et 11, 64 bits.</p>
        <DownloadButton release={release} large />
        <ol className={styles.steps}>
          {STEPS.map((step) => (
            <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
