"use client";

import { motion, useScroll } from "motion/react";

/** Thin brand-coloured bar pinned to the top that tracks page scroll. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: scrollYProgress }}
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-brand"
    />
  );
}
