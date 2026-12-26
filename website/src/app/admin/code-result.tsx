"use client";

import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { useT } from "@/components/language-provider";
import type { Result } from "./website-actions";
import styles from "./admin.module.css";

export default function CodeResult({ code }: { code: NonNullable<NonNullable<Result>["code"]> }) {
  const t = useT();
  const [copied, setCopied] = useState<string | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code.value);
      setCopied(code.value);
    } catch { /* The browser refused: the code can still be selected. */ }
  }

  return (
    <div role="status" className={styles.code}>
      <p><bdi dir="ltr">{code.address}</bdi></p>
      <div>
        <code dir="ltr">{code.value}</code>
        <button type="button" onClick={copy}>
          {copied === code.value ? <Check aria-hidden="true" weight="bold" size={18} /> : <Copy aria-hidden="true" weight="bold" size={18} />}
          {t(copied === code.value ? "Copié" : "Copier")}
        </button>
      </div>
      <p>{code.end} {t("Copiez le code maintenant : il ne sera plus affiché. Il fonctionne une fois, pendant 7 jours.")}</p>
    </div>
  );
}
