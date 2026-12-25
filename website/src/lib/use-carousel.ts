"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

/**
 * Index, arrows, keyboard and drag for a carousel. `position` is a decimal while dragging, so the slides follow the hand.
 * `mirrored` is for Arabic: the next slide is on the left.
 * With `loop`, the index keeps counting past the ends: read the slide with `current`.
 */
export function useCarousel(count: number, { loop = false, slideWidth = 420, mirrored = false } = {}) {
  const [index, setIndex] = useState(0);
  const [offset, setOffset] = useState(0);
  const start = useRef<{ x: number; id: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const clamp = (value: number) => (loop ? value : Math.min(count - 1, Math.max(0, value)));
  const goTo = (value: number) => setIndex(clamp(value));

  const end = () => {
    if (!start.current) return;
    start.current = null;
    setDragging(false);
    // A short swipe is enough to change slide.
    const moved = Math.abs(offset) > 0.12 && Math.abs(offset) < 0.5 ? Math.sign(offset) : Math.round(offset);
    goTo(index + moved);
    setOffset(0);
  };

  return {
    index,
    current: ((index % count) + count) % count,
    position: index + offset,
    dragging,
    goTo,
    previous: () => goTo(index - 1),
    next: () => goTo(index + 1),
    atStart: !loop && index === 0,
    atEnd: !loop && index === count - 1,
    /** Spread on the area to drag. Its CSS needs `touch-action: pan-y`, so that the page still scrolls. */
    dragArea: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (event.button !== 0) return;
        start.current = { x: event.clientX, id: event.pointerId };
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        if (!start.current) return;
        const moved = ((start.current.x - event.clientX) / slideWidth) * (mirrored ? -1 : 1);
        if (!dragging && Math.abs(moved) < 0.015) return;
        if (!dragging) { event.currentTarget.setPointerCapture(start.current.id); setDragging(true); }
        const beyond = clamp(index + moved) !== index + moved;
        setOffset(beyond ? moved * 0.25 : moved);
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
    onKeyDown(event: KeyboardEvent) {
      if (event.key === (mirrored ? "ArrowLeft" : "ArrowRight")) goTo(index + 1);
      else if (event.key === (mirrored ? "ArrowRight" : "ArrowLeft")) goTo(index - 1);
      else return;
      event.preventDefault();
    },
  };
}
