"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { useReducedMotion } from "@/lib/browser";

/** Eases the mouse wheel. Touch scrolling, the keyboard and reduced motion keep the browser's own behaviour. */
export default function SmoothScroll() {
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    if (reducedMotion) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: true, autoRaf: true });
    return () => lenis.destroy();
  }, [reducedMotion]);
  return null;
}
