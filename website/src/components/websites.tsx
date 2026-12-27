"use client";

import Image from "next/image";
import { CaretLeft, CaretRight, DeviceMobile, PaintBrush, PencilSimple, WhatsappLogo } from "@phosphor-icons/react";
import { useCarousel } from "@/lib/use-carousel";
import { mailto } from "@/lib/site";
import { useLanguage, useT } from "./language-provider";
import styles from "./websites.module.css";

/** The home pages that an owner can choose from, with the names they have in the app. */
const DESIGNS = [
  { id: "road", name: "Route du désert", text: "La voiture roule au coucher du soleil." },
  { id: "unveiling", name: "Dévoilement", text: "Le voile glisse et la voiture apparaît." },
  { id: "miniature", name: "Showroom miniature", text: "Un petit showroom animé, avec votre enseigne." },
  { id: "exploded", name: "Vue éclatée", text: "La voiture s’ouvre pièce par pièce, sur fond clair." },
  { id: "blueprint", name: "Plan technique", text: "La voiture se dessine trait par trait." },
  { id: "turntable", name: "Plateau tournant", text: "La voiture tourne dans un showroom sombre." },
  { id: "studio", name: "Studio noir", text: "Une voiture de sport argentée, éclairée dans le noir." },
  { id: "sunset", name: "Coucher de soleil", text: "Une voiture sur une piste, feux allumés." },
  { id: "coast", name: "Route côtière", text: "La route longe la mer, dans la brume du soir." },
];

/** The two kinds of home page, and where each one starts in the list above. */
const FIRST_PHOTO = DESIGNS.findIndex(({ id }) => id === "studio");
const KINDS = [
  { name: "En 3D", start: 0 },
  { name: "En photo", start: FIRST_PHOTO },
];

/** The pages that every website has, whatever its home page. */
const PAGES = [
  { id: "acheter", title: "La page Acheter", text: "Vos véhicules en vente, avec leur photo, leur prix et leur kilométrage. Vos clients filtrent par marque, budget, carburant ou boîte." },
  { id: "louer", title: "La page Louer", text: "Le tarif par jour de chaque véhicule. Ceux qui sont déjà loués ou réservés le disent, avec les dates." },
];

/** An order, on both sides: the customer's phone and the owner's computer. */
const ORDERS = { title: "Les commandes arrivent dans l’application", text: "Sur votre site, un client commande une voiture ou réserve ses dates, sans paiement en ligne. Autevo vous prévient sur votre PC. Acceptez la demande : la vente ou la location s’ouvre déjà remplie." };

const POINTS = [
  { icon: PaintBrush, title: "À la couleur du showroom", text: "La scène 3D, les boutons et les titres prennent votre couleur." },
  { icon: PencilSimple, title: "Vos textes et vos photos", text: "Écrivez vos phrases, ajoutez jusqu’à 4 photos, et voyez le résultat en direct dans l’application." },
  { icon: WhatsappLogo, title: "Votre stock, à jour", text: "Vos véhicules disponibles suivent l’application. Vos clients vous écrivent sur WhatsApp." },
  { icon: DeviceMobile, title: "Fluide sur téléphone", text: "Un téléphone trop lent pour la 3D affiche une photo à la place." },
];

/** The showrooms' own websites. Each picture lights the floor under it: the only colours of the page are theirs. */
export default function Websites() {
  const t = useT();
  const { language, mirrored } = useLanguage();
  const carousel = useCarousel(DESIGNS.length, { loop: true, slideWidth: 760, mirrored });
  const count = DESIGNS.length;
  const design = DESIGNS[carousel.current];
  /** How far a page is from the middle, by the shortest way round, so that the first page follows the last one. */
  const awayFrom = (i: number, position: number) => ((((i - position) % count) + count * 1.5) % count) - count / 2;
  const goToPage = (i: number) => carousel.goTo(carousel.index + Math.round(awayFrom(i, carousel.index)));

  return (
    <section id="site-web" aria-labelledby="websites-title" className={styles.section} data-tone="dark">
      <div className={styles.head}>
        <h2 id="websites-title">{t("Un site pour vos clients, avec une page d’accueil sur mesure")}</h2>
        <p>{t("Choisissez une scène 3D, une photo prête à l’emploi ou votre propre photo. Vous pouvez en changer à tout moment dans l’application.")}</p>
      </div>

      <div className={styles.kinds} role="group" aria-label={t("Type de page d’accueil")}>
        {KINDS.map(({ name, start }) => {
          const chosen = (carousel.current >= FIRST_PHOTO) === (start === FIRST_PHOTO);
          return <button key={name} type="button" aria-pressed={chosen} onClick={() => { if (!chosen) goToPage(start); }}>{t(name)}</button>;
        })}
      </div>

      <div
        className={`${styles.stage} ${carousel.dragging ? styles.dragging : ""}`}
        role="group"
        aria-roledescription={t("carrousel")}
        aria-label={t("Pages d’accueil au choix")}
        tabIndex={0}
        onKeyDown={carousel.onKeyDown}
        {...carousel.dragArea}
      >
        {DESIGNS.map(({ id, name }, i) => {
          const away = awayFrom(i, carousel.position);
          const distance = Math.abs(away);
          const picture = `/sites/${language}/${id}`;
          return (
            <figure
              key={id}
              className={styles.slide}
              aria-hidden={i !== carousel.current}
              onClick={() => { if (!carousel.dragging && i !== carousel.current) goToPage(i); }}
              style={{
                transform: `translateX(-50%) translateX(${away * 104 * (mirrored ? -1 : 1)}%) scale(${1 - Math.min(distance, 1) * 0.1})`,
                opacity: distance > 2 ? 0 : 1 - Math.min(distance, 1) * 0.55,
                visibility: distance > 2.2 ? "hidden" : "visible",
              }}
            >
              <Image src={`${picture}.webp`} alt="" width={1600} height={1000} sizes="320px" className={styles.glow} draggable={false} />
              <Image src={`${picture}.webp`} alt={t("Page d’accueil « {name} » d’un showroom d’exemple", { name: t(name) })} width={1600} height={1000} sizes="(max-width: 900px) 88vw, 1040px" className={styles.screen} draggable={false} />
              <Image src={`${picture}-phone.webp`} alt="" width={585} height={1266} sizes="220px" className={styles.phone} draggable={false} />
            </figure>
          );
        })}
      </div>

      <div className={styles.bar}>
        <button type="button" className="round round--light" aria-label={t("Page précédente")} onClick={carousel.previous}><CaretLeft size={20} weight="bold" aria-hidden="true" /></button>
        <div className={styles.name} aria-live="polite">
          <h3>{t(design.name)}</h3>
          <p>{t(design.text)}</p>
        </div>
        <button type="button" className="round round--light" aria-label={t("Page suivante")} onClick={carousel.next}><CaretRight size={20} weight="bold" aria-hidden="true" /></button>
      </div>

      <div className={styles.pages}>
        {PAGES.map(({ id, title, text }) => (
          <article key={id} className={styles.page}>
            <div className={styles.words}>
              <h3>{t(title)}</h3>
              <p>{t(text)}</p>
            </div>
            <div className={styles.shot}>
              <Image src={`/sites/${language}/${id}.webp`} alt="" width={1600} height={1000} sizes="320px" className={styles.glow} />
              <Image src={`/sites/${language}/${id}.webp`} alt={t("{title} d’un showroom d’exemple", { title: t(title) })} width={1600} height={1000} sizes="(max-width: 900px) 92vw, 860px" className={styles.screen} />
              <Image src={`/sites/${language}/${id}-phone.webp`} alt="" width={585} height={1266} sizes="200px" className={styles.phone} />
            </div>
          </article>
        ))}
        <article className={styles.page}>
          <div className={styles.words}>
            <h3>{t(ORDERS.title)}</h3>
            <p>{t(ORDERS.text)}</p>
          </div>
          <div className={styles.shot}>
            <Image src={`/screens/${language}/orders.webp`} alt="" width={1800} height={1125} sizes="320px" className={styles.glow} />
            <Image src={`/screens/${language}/orders.webp`} alt={t("Écran « {name} », avec des données d’exemple", { name: t("Commandes") })} width={1800} height={1125} sizes="(max-width: 900px) 92vw, 860px" className={styles.screen} />
            <Image src={`/sites/${language}/order-phone.webp`} alt={t("Un client choisit ses dates de location sur le site")} width={585} height={1266} sizes="200px" className={styles.phone} />
          </div>
        </article>
      </div>

      <ul className={styles.points}>
        {POINTS.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Icon size={28} aria-hidden="true" />
            <h3>{t(title)}</h3>
            <p>{t(text)}</p>
          </li>
        ))}
      </ul>
      <a className={`button button--light ${styles.ask}`} href={mailto(t("Site web de mon showroom"))}>{t("Demander un code de site")}</a>
    </section>
  );
}
