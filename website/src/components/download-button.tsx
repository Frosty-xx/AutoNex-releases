"use client";

import { useState, useSyncExternalStore } from "react";
import { DownloadSimple, ShareNetwork } from "@phosphor-icons/react";
import type { Release } from "@/lib/release";
import { useT } from "./language-provider";

const never = () => () => {};
const isPhone = () => /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);

/** On a phone the installer is useless, so the button sends the link to the PC instead. `light` is for a dark background. */
export default function DownloadButton({ release, large = false, light = false }: { release: Release | null; large?: boolean; light?: boolean }) {
  const t = useT();
  const phone = useSyncExternalStore(never, isPhone, () => false);
  const [copied, setCopied] = useState(false);
  const className = `button button--${light ? "light" : "dark"}${large ? " button--large" : ""}`;

  if (!phone) {
    return (
      <a href="/telecharger" className={className} title={release ? t("Version {version}", { version: release.version }) : undefined}>
        <DownloadSimple aria-hidden="true" weight="bold" size={20} />
        {t("Télécharger pour Windows")}
      </a>
    );
  }

  async function send() {
    const url = `${location.origin}/#telecharger`;
    try {
      if (navigator.share) await navigator.share({ title: t("Autevo pour Windows"), url });
      else { await navigator.clipboard.writeText(url); setCopied(true); }
    } catch { /* The person closed the share sheet. */ }
  }

  return (
    <button type="button" className={className} onClick={send}>
      <ShareNetwork aria-hidden="true" weight="bold" size={20} />
      <span aria-live="polite">{t(copied ? "Lien copié" : "Envoyer le lien à mon PC")}</span>
    </button>
  );
}
