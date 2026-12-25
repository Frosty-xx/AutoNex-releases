"use client";

import { useActionState } from "react";
import { useT } from "@/components/language-provider";
import { signIn } from "./actions";
import styles from "./admin.module.css";

export default function TokenForm() {
  const t = useT();
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className={styles.form}>
      <label htmlFor="token">{t("Jeton d’accès")}</label>
      <input
        id="token"
        name="token"
        type="password"
        required
        autoFocus
        autoComplete="current-password"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "token-error" : undefined}
      />
      {error ? <p id="token-error" role="alert" className={styles.error}>{t(error)}</p> : null}
      <button type="submit" className="button button--dark" disabled={pending}>{t(pending ? "Vérification…" : "Entrer")}</button>
    </form>
  );
}
