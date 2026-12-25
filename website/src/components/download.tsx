import { languageInfo } from "@/lib/i18n";
import { getLanguage, getT } from "@/lib/language";
import type { Release } from "@/lib/release";
import DownloadButton from "./download-button";
import styles from "./download.module.css";

const STEPS = [
  { title: "Téléchargez", text: "Un seul fichier, à ouvrir sur le PC du showroom." },
  { title: "Installez", text: "L’installateur n’est pas encore signé. Si Windows affiche « Windows a protégé votre ordinateur », cliquez sur Informations complémentaires, puis sur Exécuter quand même." },
  { title: "Créez votre showroom", text: "Le nom, le logo et votre compte propriétaire. Ces informations figurent ensuite sur vos factures." },
];

export default async function Download({ release }: { release: Release | null }) {
  const t = await getT();
  const { language } = await getLanguage();
  const date = release?.date && new Intl.DateTimeFormat(`${languageInfo(language).locale}-u-nu-latn`, { dateStyle: "long", timeZone: "Africa/Algiers" }).format(new Date(release.date));
  const details = [
    !release ? t("Dernière version") : date ? t("Version {version} du {date}", { version: release.version, date }) : t("Version {version}", { version: release.version }),
    release?.size ? t("{n} Mo", { n: release.size }) : null,
    t("Windows 10 et 11, 64 bits"),
  ].filter(Boolean);
  // Until the first release under the new name.
  const oldName = release?.url.includes("AutoNex-Setup");

  return (
    <section id="telecharger" aria-labelledby="download-title" className={styles.section} data-tone="light">
      <svg className={styles.symbol} viewBox="0 0 416 416" aria-hidden="true">
        <path fill="#1A1A1A" d="M166,0 250,0 296.29,116 119.71,116Z M113.33,132 302.67,132 325.02,188 217.02,188 208,165.4 198.98,188 90.98,188Z M82.2,210 190.2,210 167.06,268 59.06,268Z M225.8,210 333.8,210 356.94,268 248.94,268Z M45.49,302 153.49,302 108,416 0,416Z M262.51,302 370.51,302 416,416 308,416Z" />
      </svg>
      <div className={styles.copy}>
        <h2 id="download-title">{t("Installez Autevo aujourd’hui")}</h2>
        <ul className={styles.details}>{details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
        <DownloadButton release={release} large />
        {oldName ? <p className={styles.note}>{t("Autevo s’appelait AutoNex : le fichier à télécharger porte encore ce nom.")}</p> : null}
        <ol className={styles.steps}>
          {STEPS.map((step) => (
            <li key={step.title}><h3>{t(step.title)}</h3><p>{t(step.text)}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
