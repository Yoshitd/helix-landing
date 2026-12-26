"use client";

import { useEffect } from "react";

const DURATION = 380; // ms, however far away the section is

/** Quick in-page jumps. Wheel and touch scrolling stay native. */
export function SmoothScroll() {
  useEffect(() => {
    let frame = 0;
    const stop = () => cancelAnimationFrame(frame);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.hash.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;

      event.preventDefault();
      stop();
      if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
      const from = window.scrollY;
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const to = id === "top" ? 0 : target.getBoundingClientRect().top + from - margin;
      const began = performance.now();

      const step = () => {
        const t = Math.min(1, (performance.now() - began) / DURATION);
        window.scrollTo(0, from + (to - from) * (1 - (1 - t) ** 3));
        if (t < 1) {
          frame = requestAnimationFrame(step);
          return;
        }
        // keep keyboard users where they landed
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.style.outline = "none";
        target.focus({ preventScroll: true });
      };
      step();
    };

    document.addEventListener("click", onClick);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    return () => {
      stop();
      document.removeEventListener("click", onClick);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, []);

  return null;
}
