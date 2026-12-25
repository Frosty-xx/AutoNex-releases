"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { use3d, useOnScreen, useReducedMotion } from "@/lib/browser";
import { clamp01 } from "@/lib/scroll";
import { mailto } from "@/lib/site";
import { useLanguage, useT } from "./language-provider";
import SceneBoundary from "./scene-boundary";
import styles from "./coming-soon.module.css";

const TrackingScene = dynamic(() => import("./tracking-scene"), { ssr: false });

/** Invented examples. The order is the one of ROUTES in tracking-scene. */
const RENTED = ["SUV", "Utilitaire", "Moto cruiser"];
const poster = <Image src="/posters/tracking.webp" alt="" fill sizes="100vw" className={styles.poster} />;

export default function ComingSoon() {
  const t = useT();
  const { language, mirrored } = useLanguage();
  const map = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const [followed, setFollowed] = useState(0);
  const show3d = use3d();
  const reducedMotion = useReducedMotion();
  const { near, visible } = useOnScreen(map);

  // The laptop opens as it comes up the screen.
  useEffect(() => {
    const update = () => {
      if (!lid.current?.parentElement) return;
      const { top, height } = lid.current.parentElement.getBoundingClientRect();
      const open = reducedMotion ? 1 : clamp01((window.innerHeight * 1.02 - top) / (height * 1.05));
      lid.current.style.transform = `rotateX(${(1 - open) * -88}deg)`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [reducedMotion]);

  return (
    <section id="bientot" aria-labelledby="soon-title" className={styles.section} data-tone="dark">
      <h2 id="soon-title" className={styles.title}>{t("Bientôt dans Autevo")}</h2>

      <div ref={map} className={styles.map}>
        {show3d ? (near ? (
          <SceneBoundary fallback={poster}>
            <TrackingScene followed={followed} active={visible} reducedMotion={reducedMotion} mirrored={mirrored} names={RENTED.map((name) => t(name))} />
          </SceneBoundary>
        ) : null) : poster}
        <div className={styles.veil} aria-hidden="true" />
        <div className={styles.copy}>
          <h3>{t("Vos véhicules loués, suivis en direct")}</h3>
          <p>{t("Le suivi GPS montrera sur une carte où se trouve chaque véhicule en location, pendant qu’il roule.")}</p>
          {show3d ? (
            <div className={styles.fleet} role="group" aria-label={t("Véhicule à suivre")}>
              {RENTED.map((name, index) => (
                <button key={name} type="button" aria-pressed={index === followed} onClick={() => setFollowed(index)}>{t(name)}</button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className={styles.mac}>
        <div className={styles.laptop} aria-hidden="true">
          <div ref={lid} className={styles.lid}>
            <Image src={`/screens/${language}/dashboard.webp`} alt="" width={1800} height={1125} sizes="(max-width: 900px) 80vw, 720px" />
          </div>
          <div className={styles.base} />
        </div>
        <div className={styles.macCopy}>
          <h3>{t("Autevo arrive sur Mac")}</h3>
          <p>{t("La même application, pour les showrooms qui travaillent sur un ordinateur Apple.")}</p>
          <a className="button button--line" href={mailto(t("Prévenez-moi des nouveautés d’Autevo"))}>{t("Me prévenir par e-mail")}</a>
        </div>
      </div>
    </section>
  );
}
