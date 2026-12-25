"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { use3d, useOnScreen, useReducedMotion } from "@/lib/browser";
import { SHOWROOM_CAR } from "@/lib/models";
import { sectionProgress, smooth } from "@/lib/scroll";
import type { Release } from "@/lib/release";
import { useLanguage, useT } from "./language-provider";
import DownloadButton from "./download-button";
import SceneBoundary from "./scene-boundary";
import styles from "./hero.module.css";

const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

const poster = <Image src="/posters/hero.webp" alt="" fill priority sizes="100vw" className={styles.poster} />;

export default function Hero({ release }: { release: Release | null }) {
  preload(SHOWROOM_CAR, { as: "fetch", crossOrigin: "anonymous" });
  const t = useT();
  const { mirrored } = useLanguage();
  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const daylight = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const show3d = use3d();
  const reducedMotion = useReducedMotion();
  const { visible } = useOnScreen(section);
  const onReady = useCallback(() => setReady(true), []);

  // The text leaves first, then the light of the next section fills the gate.
  useEffect(() => {
    const update = () => {
      const p = reducedMotion ? 0 : sectionProgress(section.current);
      if (copy.current) {
        const gone = smooth(p, 0.04, 0.28);
        copy.current.style.opacity = String(1 - gone);
        copy.current.style.transform = `translateY(${gone * -48}px)`;
        copy.current.inert = gone > 0.9;
        if (veil.current) veil.current.style.opacity = String(1 - gone);
      }
      if (daylight.current) daylight.current.style.opacity = String(smooth(p, 0.66, 0.92));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [reducedMotion]);

  return (
    <section ref={section} id="accueil" aria-labelledby="hero-title" className={styles.hero} data-tone="dark">
      <div className={styles.stage}>
        <div className={`${styles.scene} ${ready || !show3d ? styles.sceneReady : ""}`}>
          {show3d ? (
            <SceneBoundary fallback={poster}>
              <HeroScene section={section} active={visible} reducedMotion={reducedMotion} mirrored={mirrored} onReady={onReady} />
            </SceneBoundary>
          ) : poster}
        </div>
        <div ref={veil} className={styles.veil} aria-hidden="true" />
        <div ref={copy} className={styles.copy}>
          <h1 id="hero-title">{t("Gérez votre showroom plus intelligemment.")}</h1>
          <p>{t("Stock, ventes, locations, échéances et factures dans une seule application Windows, qui fonctionne même sans Internet.")}</p>
          <div className={styles.actions}>
            <DownloadButton release={release} light />
            <a href="#showroom" className="button button--line">{t("Visiter le showroom")}</a>
          </div>
        </div>
        <div ref={daylight} className={styles.daylight} aria-hidden="true" />
      </div>
    </section>
  );
}
