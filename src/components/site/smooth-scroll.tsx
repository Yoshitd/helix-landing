"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Lenis scrolling: every in-page link takes the same short time, however far it goes. */
export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const lenis = new Lenis({ autoRaf: true, lerp: 0.14 });

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.hash.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;

      event.preventDefault();
      if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
      lenis.scrollTo(id === "top" ? 0 : target, {
        duration: 0.7,
        easing: (t) => 1 - (1 - t) ** 4,
        onComplete: () => {
          // keep keyboard users where they landed
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
          target.style.outline = "none";
          target.focus({ preventScroll: true });
        },
      });
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);

  return null;
}
