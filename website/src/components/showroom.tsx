"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useRef } from "react";
import { use3d, useOnScreen } from "@/lib/browser";
import { useLanguage, useT } from "./language-provider";
import SceneBoundary from "./scene-boundary";
import styles from "./showroom.module.css";

const ShowroomScene = dynamic(() => import("./showroom-scene"), { ssr: false });

const STEPS = [
  {
    title: "Tout le stock, d’un coup d’œil",
    text: "Voitures et motos, à vendre ou à louer. Chaque fiche garde les photos, le kilométrage, le prix et la disponibilité.",
  },
  {
    title: "La vente part avec sa facture",
    text: "Choisissez le véhicule, le client et le mode de paiement. Le stock se met à jour et la facture est numérotée toute seule.",
  },
  {
    title: "Les locations reviennent à l’heure",
    text: "Réservation, remise des clés, retour, prolongation. Un véhicule ne peut pas être loué deux fois aux mêmes dates.",
  },
  {
    title: "Chaque échéance est suivie",
    text: "Pour une vente à crédit, Autevo établit l’échéancier, enregistre les paiements reçus et signale les retards.",
  },
  {
    title: "Clients et factures, toujours classés",
    text: "Retrouvez les achats, les locations et les prêts d’un client. Imprimez une facture ou enregistrez-la en PDF.",
  },
];

const poster = <Image src="/posters/showroom.webp" alt="" fill sizes="100vw" className={styles.poster} />;

export default function Showroom() {
  const t = useT();
  const { mirrored } = useLanguage();
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const show3d = use3d();
  const { near, visible } = useOnScreen(section);

  /** Which text is in the middle of the screen, as a decimal. */
  const readStep = useCallback(() => {
    if (!list.current) return 0;
    const { top, height } = list.current.getBoundingClientRect();
    return (window.innerHeight / 2 - top) / (height / STEPS.length) - 0.5;
  }, []);

  return (
    <section ref={section} id="showroom" aria-labelledby="showroom-title" className={styles.showroom} data-tone="light">
      <div className={styles.stage}>
        {show3d ? (near ? <SceneBoundary fallback={poster}><ShowroomScene active={visible} readStep={readStep} mirrored={mirrored} /></SceneBoundary> : null) : poster}
      </div>
      <div className={styles.copy}>
        <h2 id="showroom-title" className="sr-only">{t("Une journée au showroom avec Autevo")}</h2>
        <ol ref={list}>
          {STEPS.map((step) => (
            <li key={step.title}>
              <div className={styles.step}>
                <h3>{t(step.title)}</h3>
                <p>{t(step.text)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
