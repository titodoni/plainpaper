"use client";

import { useEffect, useRef, useState } from "react";

/** Counts up to `value` once, unless the reader prefers reduced motion. */
export function useCountUp(value: number, ms = 900): number {
  const [n, setN] = useState(0);
  const first = useRef(true);
  useEffect(() => {
    // State is only set inside animation-frame callbacks, never synchronously in the effect body.
    let raf = 0;
    const jump = () => {
      raf = requestAnimationFrame(() => setN(value));
    };
    if (!first.current || value === 0) {
      jump();
      return () => cancelAnimationFrame(raf);
    }
    first.current = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      jump();
      return () => cancelAnimationFrame(raf);
    }
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return n;
}
