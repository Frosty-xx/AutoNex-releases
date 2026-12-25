"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { LANGUAGES, languageInfo, type Language } from "@/lib/i18n";
import { useLanguage, useT } from "./language-provider";
import styles from "./language-selector.module.css";

/** The number plates of the app and of the showroom websites, in the black and white of the brand. */
export default function LanguageSelector() {
  const t = useT();
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // Closes with Escape, or with a click elsewhere.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onPointer); document.removeEventListener("keydown", onKey); };
  }, [open]);

  function pick(next: Language) {
    setOpen(false);
    trigger.current?.focus();
    if (next !== language) setLanguage(next);
  }

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const plates = Array.from(event.currentTarget.querySelectorAll("button"));
    const current = plates.indexOf(document.activeElement as HTMLButtonElement);
    plates[(current + step + plates.length) % plates.length].focus();
  }

  return (
    <div ref={root} className={styles.root}>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={t("Langue : {name}", { name: languageInfo(language).name })}
        aria-haspopup="menu"
        aria-expanded={open}
        className={styles.trigger}
      >
        <span lang={language} className={styles.plate}>{languageInfo(language).short}</span>
      </button>
      {open ? (
        <div role="menu" aria-label={t("Langue")} onKeyDown={moveFocus} className={styles.panel}>
          {LANGUAGES.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              role="menuitemradio"
              aria-checked={id === language}
              autoFocus={id === language}
              lang={id}
              onClick={() => pick(id)}
              className={styles.plate}
            >
              {name}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
