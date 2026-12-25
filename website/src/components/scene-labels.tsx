"use client";

import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import styles from "./scene-labels.module.css";

/**
 * Labels that float over a 3D scene. They are ordinary elements of the page, next to the canvas, and a LabelAnchor in
 * the scene moves each one. (The Html component of drei opens a second React root per label, which React reports as an
 * error when the scene goes away while the page renders.)
 */
export type Labels = RefObject<HTMLDivElement | null>;

export function SceneLabels({ labels, items }: { labels: Labels; items: { id: string; text: ReactNode; strong?: boolean }[] }) {
  return (
    <div ref={labels} className={styles.layer} aria-hidden="true">
      {items.map(({ id, text, strong }) => (
        <div key={id} data-label={id} className={`${styles.label} ${strong ? styles.strong : ""}`}>{text}</div>
      ))}
    </div>
  );
}

/** Keeps the label `id` over this point of the scene. `shown` gives its opacity, for each picture. */
export function LabelAnchor({ id, labels, position, shown }: { id: string; labels: Labels; position: [number, number, number]; shown: () => number }) {
  const anchor = useRef<THREE.Group>(null);
  const point = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }) => {
    const label = labels.current?.querySelector<HTMLElement>(`[data-label="${id}"]`);
    if (!label || !anchor.current) return;
    anchor.current.getWorldPosition(point).project(camera);
    const opacity = point.z < 1 ? shown() : 0;
    label.style.opacity = String(opacity);
    if (opacity > 0) label.style.transform = `translate(${((point.x + 1) / 2) * size.width}px, ${((1 - point.y) / 2) * size.height}px) translate(-50%, -50%)`;
  });

  return <group ref={anchor} position={position} />;
}
