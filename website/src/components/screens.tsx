"use client";

import Image from "next/image";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useCarousel } from "@/lib/use-carousel";
import { useLanguage, useT } from "./language-provider";
import styles from "./screens.module.css";

const SCREENS = [
  { file: "dashboard", name: "Tableau de bord", text: "Ce qui est en retard, ce qui arrive cette semaine, et où se trouve chaque véhicule du parc." },
  { file: "stock", name: "Stock", text: "Cherchez, triez et filtrez vos véhicules, à vendre comme à louer." },
  { file: "orders", name: "Commandes", text: "Les demandes d’achat et de location envoyées depuis votre site, à accepter ou à refuser." },
  { file: "sell", name: "Vendre / louer", text: "Le véhicule, le client, le paiement : une vente ou une location s’enregistre sur une seule page." },
  { file: "rentals", name: "Locations", text: "Remettez un véhicule ou marquez son retour en un clic." },
  { file: "loans", name: "Prêts et échéances", text: "Ce qui reste à encaisser, client par client." },
  { file: "customers", name: "Clients", text: "Les achats, les locations et les prêts de chaque client." },
  { file: "invoice", name: "Factures", text: "Un document numéroté, avec votre logo, prêt à imprimer." },
];

/** The app's real screens, standing side by side like panels in a showroom. */
export default function Screens() {
  const t = useT();
  const { language, mirrored } = useLanguage();
  const carousel = useCarousel(SCREENS.length, { slideWidth: 700, mirrored });
  const forward = mirrored ? -1 : 1;

  return (
    <section id="application" aria-labelledby="screens-title" className={styles.section} data-tone="light">
      <div className={styles.head}>
        <h2 id="screens-title">{t("Une application claire, écran après écran")}</h2>
        <div className={styles.arrows}>
          <button type="button" className="round" aria-label={t("Écran précédent")} onClick={carousel.previous} disabled={carousel.atStart}><CaretLeft size={20} weight="bold" aria-hidden="true" /></button>
          <button type="button" className="round" aria-label={t("Écran suivant")} onClick={carousel.next} disabled={carousel.atEnd}><CaretRight size={20} weight="bold" aria-hidden="true" /></button>
        </div>
      </div>

      <div
        className={`${styles.stage} ${carousel.dragging ? styles.dragging : ""}`}
        role="group"
        aria-roledescription={t("carrousel")}
        aria-label={t("Écrans de l’application")}
        tabIndex={0}
        onKeyDown={carousel.onKeyDown}
        {...carousel.dragArea}
      >
        {SCREENS.map((screen, i) => {
          const away = i - carousel.position;
          const side = Math.max(-1, Math.min(1, away));
          const distance = Math.abs(away);
          return (
            <figure
              key={screen.file}
              className={styles.slide}
              aria-hidden={i !== carousel.current}
              onClick={() => { if (!carousel.dragging && i !== carousel.current) carousel.goTo(i); }}
              style={{
                transform: `translate(-50%, -50%) translateX(${(side * 58 + (away - side) * 26) * forward}%) translateZ(${-260 * Math.min(distance, 3)}px) rotateY(${side * -38 * forward}deg)`,
                zIndex: 10 - Math.round(distance),
                visibility: distance > 3 ? "hidden" : "visible",
              }}
            >
              <Image src={`/screens/${language}/${screen.file}.webp`} alt={t("Écran « {name} », avec des données d’exemple", { name: t(screen.name) })} width={1800} height={1125} sizes="(max-width: 900px) 88vw, 1000px" draggable={false} />
              <span className={styles.shade} style={{ opacity: Math.min(0.5, distance * 0.28) }} />
            </figure>
          );
        })}
      </div>

      <div className={styles.foot}>
        <div className={styles.names}>
          {SCREENS.map((screen, i) => (
            <button key={screen.file} type="button" aria-pressed={i === carousel.current} onClick={() => carousel.goTo(i)}>{t(screen.name)}</button>
          ))}
        </div>
        <p aria-live="polite">{t(SCREENS[carousel.current].text)}</p>
      </div>
    </section>
  );
}
