"use client";

import { useEffect } from "react";

/**
 * Scroll reveal for [data-reveal] elements. Server HTML is fully visible; only elements that start
 * below the fold are hidden after hydration and shown when they scroll in. Skipped for reduced motion.
 */
export function RevealRoot() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // Also reveal what was scrolled past (anchor jumps), not only what is on screen.
          if (e.isIntersecting || e.boundingClientRect.top < 0) {
            (e.target as HTMLElement).dataset.revealState = "in";
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.dataset.revealState = "out";
        io.observe(el);
      }
    }
    return () => {
      io.disconnect();
      for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) delete el.dataset.revealState;
    };
  }, []);
  return null;
}
