"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const never = () => () => {};

export function useMedia(query: string) {
  return useSyncExternalStore(
    (changed) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", changed);
      return () => list.removeEventListener("change", changed);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");

let supported: boolean | null = null;
function canShow3d() {
  if (supported === null) {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    supported = !saveData && Boolean(document.createElement("canvas").getContext("webgl2"));
  }
  return supported;
}

/** False on the server, without WebGL and in data-saver mode: a still picture is shown instead. */
export const use3d = () => useSyncExternalStore(never, canShow3d, () => false);

/** `near` turns true once, a little before the element shows, to load it. `visible` follows the screen, to pause it. */
export function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [state, setState] = useState({ near: false, visible: false });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const near = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setState((s) => ({ ...s, near: true })); near.disconnect(); }
    }, { rootMargin: "120% 0px" });
    const visible = new IntersectionObserver(([entry]) => setState((s) => ({ ...s, visible: entry.isIntersecting })));
    near.observe(element);
    visible.observe(element);
    return () => { near.disconnect(); visible.disconnect(); };
  }, [ref]);
  return state;
}
