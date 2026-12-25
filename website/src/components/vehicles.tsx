"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { use3d, useOnScreen, useReducedMotion } from "@/lib/browser";
import { useCarousel } from "@/lib/use-carousel";
import { useLanguage, useT } from "./language-provider";
import SceneBoundary from "./scene-boundary";
import type { VehicleName } from "./scale-vehicle";
import styles from "./vehicles.module.css";

const VehiclesScene = dynamic(() => import("./vehicles-scene"), { ssr: false });

/** Invented examples, in the app's own words. */
const VEHICLES: { model: VehicleName; name: string; listing: "À vendre" | "À louer"; price: string; perDay?: boolean; facts: string[] }[] = [
  { model: "car-suv", name: "SUV", listing: "À vendre", price: "6 350 000", facts: ["2023", "22 600 km", "Diesel", "Automatique"] },
  { model: "motorcycle-sport", name: "Moto sportive", listing: "À vendre", price: "1 750 000", facts: ["2023", "7 400 km", "Essence", "Manuelle"] },
  { model: "car-convertible", name: "Cabriolet", listing: "À louer", price: "13 500", perDay: true, facts: ["2024", "Essence", "Automatique"] },
  { model: "van-delivery", name: "Utilitaire", listing: "À louer", price: "9 000", perDay: true, facts: ["2022", "Diesel", "Manuelle"] },
  { model: "car-sedan", name: "Berline", listing: "À vendre", price: "5 950 000", facts: ["2024", "8 200 km", "Hybride", "Automatique"] },
  { model: "motorcycle-cruiser", name: "Moto cruiser", listing: "À louer", price: "5 500", perDay: true, facts: ["2023", "Essence", "Manuelle"] },
  { model: "car-pickup", name: "Pick-up", listing: "À vendre", price: "7 100 000", facts: ["2022", "38 900 km", "Diesel", "Manuelle"] },
];
const MODELS = VEHICLES.map((vehicle) => vehicle.model);
const poster = <Image src="/posters/vehicles.webp" alt="" fill sizes="100vw" className={styles.poster} />;

export default function Vehicles() {
  const t = useT();
  const { mirrored } = useLanguage();
  const section = useRef<HTMLElement>(null);
  const show3d = use3d();
  const reducedMotion = useReducedMotion();
  const { near, visible } = useOnScreen(section);
  const carousel = useCarousel(VEHICLES.length, { loop: true, slideWidth: 460, mirrored });
  const vehicle = VEHICLES[carousel.current];

  return (
    <section ref={section} aria-labelledby="vehicles-title" className={styles.section} data-tone="light">
      <div className={styles.head}>
        <h2 id="vehicles-title">{t("De la moto à l’utilitaire, tout tient dans votre stock")}</h2>
      </div>
      <div
        className={styles.stage}
        role="group"
        aria-roledescription={t("carrousel")}
        aria-label={t("Exemples de véhicules")}
        tabIndex={0}
        onKeyDown={carousel.onKeyDown}
        {...carousel.dragArea}
      >
        {show3d ? (near ? (
          <SceneBoundary fallback={poster}>
            <VehiclesScene names={MODELS} position={carousel.position} active={visible} reducedMotion={reducedMotion} mirrored={mirrored} />
          </SceneBoundary>
        ) : null) : poster}
      </div>
      <div className={styles.bar}>
        <button type="button" className="round" aria-label={t("Véhicule précédent")} onClick={carousel.previous}><CaretLeft size={20} weight="bold" aria-hidden="true" /></button>
        <div className={styles.card} aria-live="polite">
          <div className={styles.title}>
            <h3>{t(vehicle.name)}</h3>
            <span>{t(vehicle.listing)}</span>
          </div>
          <p className={styles.price}>{t(vehicle.perDay ? "{price} DA par jour" : "{price} DA", { price: vehicle.price })}</p>
          <ul>{vehicle.facts.map((fact) => <li key={fact}>{/^\d{4}$/.test(fact) ? fact : fact.endsWith(" km") ? t("{n} km", { n: fact.slice(0, -3) }) : t(fact)}</li>)}</ul>
        </div>
        <button type="button" className="round" aria-label={t("Véhicule suivant")} onClick={carousel.next}><CaretRight size={20} weight="bold" aria-hidden="true" /></button>
      </div>
    </section>
  );
}
