"use client";

import { useState, useSyncExternalStore } from "react";
import { DownloadSimple, ShareNetwork } from "@phosphor-icons/react";
import type { Release } from "@/lib/release";

const never = () => () => {};
const isPhone = () => /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);

/** On a phone the installer is useless, so the button sends the link to the PC instead. */
export default function DownloadButton({ release, large = false }: { release: Release | null; large?: boolean }) {
  const phone = useSyncExternalStore(never, isPhone, () => false);
  const [copied, setCopied] = useState(false);
  const className = `button button--red${large ? " button--large" : ""}`;

  if (!phone) {
    return (
      <a href="/telecharger" className={className} title={release ? `Version ${release.version}` : undefined}>
        <DownloadSimple aria-hidden="true" weight="bold" size={20} />
        Télécharger pour Windows
      </a>
    );
  }

  async function send() {
    const url = `${location.origin}/#telecharger`;
    try {
      if (navigator.share) await navigator.share({ title: "AutoNex pour Windows", url });
      else { await navigator.clipboard.writeText(url); setCopied(true); }
    } catch { /* The person closed the share sheet. */ }
  }

  return (
    <button type="button" className={className} onClick={send}>
      <ShareNetwork aria-hidden="true" weight="bold" size={20} />
      <span aria-live="polite">{copied ? "Lien copié" : "Envoyer le lien à mon PC"}</span>
    </button>
  );
}
