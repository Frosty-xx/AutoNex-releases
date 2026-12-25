"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import LanguageSelector from "./language-selector";
import { useT } from "./language-provider";
import styles from "./site-nav.module.css";

const LINKS = [
  { href: "#showroom", label: "Le showroom" },
  { href: "#application", label: "L’application" },
  { href: "#site-web", label: "Site web" },
  { href: "#tarifs", label: "Tarifs" },
  { href: "#bientot", label: "Bientôt" },
];

/** Takes the colours of the section behind it. */
export default function SiteNav() {
  const t = useT();
  const [tone, setTone] = useState("dark");
  const [top, setTop] = useState(true);

  useEffect(() => {
    const update = () => {
      const line = 40;
      const behind = [...document.querySelectorAll<HTMLElement>("[data-tone]")].find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= line && bottom > line;
      });
      // The end of the hero is already filled with the light of the next section.
      const daylight = behind?.id === "accueil" && behind.getBoundingClientRect().bottom < window.innerHeight * 1.75 && behind.offsetHeight > window.innerHeight * 1.5;
      setTone(daylight ? "light" : behind?.dataset.tone ?? "dark");
      setTop(window.scrollY < 40);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);

  return (
    <header className={`${styles.nav} ${top ? styles.top : ""}`} data-nav={tone}>
      <a href="#accueil" aria-label={t("Autevo, haut de la page")} className={styles.logo}>
        <Image src={`/brand/Autevo_Horizontal_${tone === "light" ? "OnLight" : "OnDark"}.svg`} alt="" width={159} height={42} priority unoptimized />
      </a>
      <nav aria-label={t("Navigation principale")}>
        {LINKS.map((link) => <a key={link.href} href={link.href}>{t(link.label)}</a>)}
        <a href="#telecharger" className={styles.download}>{t("Télécharger")}</a>
        <LanguageSelector />
      </nav>
    </header>
  );
}
