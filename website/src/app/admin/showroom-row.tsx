"use client";

import { useActionState, useState } from "react";
import { ArrowSquareOut, CaretDown } from "@phosphor-icons/react";
import { useT } from "@/components/language-provider";
import type { Showroom, WebsiteStatus } from "@/lib/showrooms";
import CodeResult from "./code-result";
import EndDateField from "./end-date-field";
import { newCode, saveEnd, turn, type Result } from "./website-actions";
import styles from "./admin.module.css";

const STATUS: Record<WebsiteStatus, { label: string }> = {
  online: { label: "En ligne" },
  hidden: { label: "Masqué par le showroom" },
  off: { label: "Désactivé" },
  ended: { label: "Terminé" },
  none: { label: "Sans site" },
};

type Props = {
  showroom: Showroom;
  today: string;
  soon: boolean;
  /** Written on the server, in the language of the page. */
  end: string | null;
  remaining: string | null;
  synced: string;
};

export default function ShowroomRow({ showroom, today, soon, end, remaining, synced }: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const { id, name, phone, address, status } = showroom;
  const panel = `manage-${id}`;

  return (
    <li className={styles.row}>
      <div className={styles.summary}>
        <div className={styles.who}>
          <h2>{name || t("Sans nom")}</h2>
          {address ? (
            <a href={`https://${address}`} target="_blank" rel="noreferrer">
              <bdi dir="ltr">{address}</bdi><ArrowSquareOut aria-hidden="true" size={16} />
            </a>
          ) : null}
        </div>
        <p><span className={styles.status} data-status={status}>{t(STATUS[status].label)}</span></p>
        <dl className={styles.facts}>
          <div>
            <dt>{t("Fin de l’abonnement")}</dt>
            <dd>{address ? end ?? t("Sans date de fin") : "–"}</dd>
            {remaining ? <dd className={soon ? styles.soon : styles.small}>{remaining}</dd> : null}
          </div>
          <div>
            <dt>{t("Derniers changements reçus")}</dt>
            <dd>{synced}</dd>
            <dd className={styles.small}>{t("{n} véhicule|{n} véhicules", { n: showroom.vehicles })}{phone ? <> · <bdi dir="ltr">{phone}</bdi></> : null}</dd>
          </div>
        </dl>
        {address ? (
          <button type="button" className={styles.manage} aria-expanded={open} aria-controls={panel} aria-label={t("Gérer {name}", { name })} onClick={() => setOpen(!open)}>
            {t("Gérer")}<CaretDown aria-hidden="true" weight="bold" size={16} />
          </button>
        ) : null}
      </div>
      {address ? (
        <div id={panel} hidden={!open} className={styles.panels}>
          <EndForm showroom={showroom} today={today} />
          <TurnForm showroom={showroom} />
          {status === "online" || status === "hidden" ? <MoveForm address={address} endsOn={showroom.ends_on} /> : null}
        </div>
      ) : null}
    </li>
  );
}

export function Feedback({ result }: { result: Result }) {
  return (
    <div aria-live="polite" className={styles.feedback}>
      {result?.error ? <p className={styles.error}>{result.error}</p> : null}
      {result?.done ? <p>{result.done}</p> : null}
    </div>
  );
}

function EndForm({ showroom: { id, ends_on, status }, today }: { showroom: Showroom; today: string }) {
  const t = useT();
  const [result, action, pending] = useActionState(saveEnd, null);
  return (
    <form action={action}>
      <h3>{t("Date de fin")}</h3>
      <p>
        {status === "off" ? t("La date est gardée pour le jour où vous réactiverez le site.")
          : status === "ended" ? t("Une nouvelle date remet le site en ligne.")
          : t("Le site reste en ligne jusqu’à la fin de ce jour, puis se ferme tout seul.")}
      </p>
      <input type="hidden" name="showroomId" value={id} />
      {/* Starts again from the saved date when it changes. */}
      <EndDateField key={ends_on} id={`end-${id}`} saved={ends_on} today={today} />
      <button type="submit" className={`button button--dark ${styles.action}`} disabled={pending}>{t(pending ? "Enregistrement…" : "Enregistrer la date")}</button>
      <Feedback result={result} />
    </form>
  );
}

function TurnForm({ showroom: { id, status } }: { showroom: Showroom }) {
  const t = useT();
  const [result, action, pending] = useActionState(turn, null);
  const off = status === "off";
  return (
    <form action={action}>
      <h3>{t(off ? "Réactiver le site" : "Désactiver le site")}</h3>
      {status === "ended" ? <p>{t("L’abonnement est terminé : le site est déjà fermé.")}</p> : (
        <>
          <p>
            {off ? t("Le site revient en ligne avec la même date de fin, et le PC recommence à envoyer ses véhicules.")
              : t("Les visiteurs ne voient plus les véhicules et le PC n’envoie plus rien. L’application continue de fonctionner, et vous pouvez réactiver le site à tout moment.")}
          </p>
          <input type="hidden" name="showroomId" value={id} />
          <input type="hidden" name="on" value={off ? "yes" : "no"} />
          <button type="submit" className={`button ${off ? "button--dark" : styles.outline} ${styles.action}`} disabled={pending}>{t(off ? "Réactiver" : "Désactiver")}</button>
        </>
      )}
      <Feedback result={result} />
    </form>
  );
}

function MoveForm({ address, endsOn }: { address: string; endsOn: string | null }) {
  const t = useT();
  const [result, action, pending] = useActionState(newCode, null);
  return (
    <form action={action}>
      <h3>{t("Changer de PC")}</h3>
      <p>{t("Le showroom entre ce code dans l’application du nouveau PC. L’ancien PC n’envoie alors plus rien, et la date de fin ne change pas.")}</p>
      <input type="hidden" name="address" value={address} />
      <input type="hidden" name="endsOn" value={endsOn ?? ""} />
      <button type="submit" className={`button ${styles.outline} ${styles.action}`} disabled={pending}>{t(pending ? "Création…" : "Créer un code")}</button>
      <Feedback result={result} />
      {result?.code ? <CodeResult code={result.code} /> : null}
    </form>
  );
}
