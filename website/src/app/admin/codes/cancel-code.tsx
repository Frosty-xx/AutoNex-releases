"use client";

import { useActionState } from "react";
import { useT } from "@/components/language-provider";
import styles from "../admin.module.css";
import { cancel } from "../website-actions";

export default function CancelCode({ hash, address }: { hash: string; address: string }) {
  const t = useT();
  const [result, action, pending] = useActionState(cancel, null);
  return (
    <form action={action}>
      <input type="hidden" name="hash" value={hash} />
      <button type="submit" className={styles.quiet} disabled={pending} aria-label={t("Annuler le code de {address}", { address })}>{t("Annuler le code")}</button>
      {result?.error ? <p role="alert" className={styles.error}>{result.error}</p> : null}
    </form>
  );
}
