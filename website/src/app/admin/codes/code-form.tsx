"use client";

import { useActionState, useState } from "react";
import { useT } from "@/components/language-provider";
import styles from "../admin.module.css";
import CodeResult from "../code-result";
import EndDateField from "../end-date-field";
import { newCode } from "../website-actions";

export default function CodeForm({ today }: { today: string }) {
  const t = useT();
  const [address, setAddress] = useState("");
  const [result, action, pending] = useActionState(newCode, null);
  return (
    <section className={styles.create}>
      <h2>{t("Nouveau code")}</h2>
      <form action={action}>
        <div className={styles.field}>
          <label htmlFor="address">{t("Adresse du site")}</label>
          <input
            id="address"
            name="address"
            dir="ltr"
            required
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="nour-auto.vercel.app"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
          <p>{t("La même adresse que dans Vercel.")}</p>
        </div>
        <EndDateField id="end" saved={null} today={today} />
        <button type="submit" className={`button button--dark ${styles.action}`} disabled={pending}>{t(pending ? "Création…" : "Créer un code")}</button>
      </form>
      {result?.error ? <p role="alert" className={styles.error}>{result.error}</p> : null}
      {result?.code ? <CodeResult code={result.code} /> : null}
    </section>
  );
}
