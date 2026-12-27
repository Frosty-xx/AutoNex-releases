"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/browser";
import { clamp01 } from "@/lib/scroll";
import { useLanguage, useT } from "./language-provider";
import styles from "./condition-report.module.css";

const STEPS = [
  { title: "Avant de remettre les clés", text: "Autevo vous propose quatre photos : l’avant, l’arrière et les deux côtés." },
  { title: "Au retour du véhicule", text: "Vous reprenez les mêmes côtés. Les photos du départ sont alors verrouillées : personne ne peut plus les changer." },
  { title: "Si le client conteste", text: "Ouvrez la comparaison, agrandissez la photo, imprimez le document ou enregistrez-le en PDF." },
];

/**
 * The condition report of a rental, told as the owner lives it. First the problem: a scratch, and a customer who denies it.
 * Then, as the page scrolls, the photo of the departure takes its place next to it, and the dark room turns light.
 * With reduced motion, both parts simply follow each other.
 */
export default function ConditionReport() {
  const t = useT();
  const { language } = useLanguage();
  const story = useRef<HTMLDivElement>(null);
  const [solved, setSolved] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const element = story.current;
    if (!element || reducedMotion) return;
    const update = () => {
      const { top, height } = element.getBoundingClientRect();
      const progress = clamp01(-top / (height - window.innerHeight));
      // Still at both ends, so that each half can be read.
      const reveal = clamp01((progress - 0.3) / 0.35);
      element.style.setProperty("--reveal", String(reveal * reveal * (3 - 2 * reveal)));
      setSolved(reveal > 0.5);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [reducedMotion]);

  return (
    <section id="etat-des-lieux" aria-labelledby="report-title" className={styles.section}>
      <div ref={story} className={styles.story} data-tone={solved && !reducedMotion ? "light" : "dark"}>
        <div className={styles.stage}>
          <div className={styles.daylight} aria-hidden="true" />
          <div className={styles.words}>
            <div className={styles.problem}>
              <h2 id="report-title">{t("« Cette rayure était déjà là. »")}</h2>
              <p>{t("La voiture revient de location avec une rayure. Le client dit qu’elle date d’avant. Sans preuve, c’est sa parole contre la vôtre.")}</p>
            </div>
            <div className={styles.solution}>
              <h3>{t("Montrez-lui la photo du départ")}</h3>
              <p>{t("L’état des lieux garde le véhicule en photos, avant et après chaque location. La réponse est sous vos yeux, et sous les siens.")}</p>
            </div>
          </div>
          <div className={styles.photos}>
            <figure className={styles.before}>
              <Image src="/etat-des-lieux/depart.webp" alt={t("La voiture au départ, sans rayure")} width={1600} height={1000} sizes="(max-width: 760px) 92vw, (orientation: portrait) 80vw, 46vw" />
              <figcaption>{t("Au départ")}</figcaption>
            </figure>
            <figure className={styles.after}>
              <Image src="/etat-des-lieux/retour.webp" alt={t("La même voiture au retour, avec une rayure sur les portes")} width={1600} height={1000} sizes="(max-width: 760px) 92vw, 64vw" />
              <figcaption>{t("Au retour")}</figcaption>
            </figure>
          </div>
        </div>
      </div>

      <div className={styles.how} data-tone="light">
        <div className={styles.copy}>
          <h3>{t("Un état des lieux à chaque location")}</h3>
          <ol>
            {STEPS.map(({ title, text }) => (
              <li key={title}><h4>{t(title)}</h4><p>{t(text)}</p></li>
            ))}
          </ol>
          <p className={styles.note}>{t("Les photos sont facultatives et restent sur votre PC. Nouveau dans Autevo 2.5.0, la version « État des lieux ».")}</p>
        </div>
        <Image src={`/screens/${language}/photos.webp`} alt={t("La comparaison avant et après dans l’application, avec des données d’exemple")} width={1800} height={1125} sizes="(max-width: 960px) 92vw, 900px" className={styles.screen} />
      </div>
    </section>
  );
}
