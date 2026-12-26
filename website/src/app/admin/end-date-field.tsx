"use client";

import { useState } from "react";
import { useT } from "@/components/language-provider";
import { addMonths } from "@/lib/days";
import styles from "./admin.module.css";

/** The last day online. The buttons add time to the date in the field, or to today when it is empty or passed. */
export default function EndDateField({ id, saved, today }: { id: string; saved: string | null; today: string }) {
  const t = useT();
  const [day, setDay] = useState(saved ?? "");
  const extend = (months: number) => setDay(addMonths(day > today ? day : today, months));

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{t("Dernier jour en ligne")}</label>
      <input id={id} name="endsOn" type="date" min={today} value={day} onChange={(event) => setDay(event.target.value)} />
      <div className={styles.quick}>
        <button type="button" onClick={() => extend(1)}>{t("+ 1 mois")}</button>
        <button type="button" onClick={() => extend(12)}>{t("+ 1 an")}</button>
        <button type="button" onClick={() => setDay("")} aria-pressed={day === ""}>{t("Sans date de fin")}</button>
      </div>
    </div>
  );
}
