"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";

// where the dot sits vertically in the viewport (0 = top, 1 = bottom)
const ANCHOR = 0.62;

// The line's horizontal stops, as fractions of the page width. The first
// stretch stays in the right margin, clear of the first headline.
const COLS = [0.95, 0.95, 0.13, 0.87, 0.16, 0.84, 0.14, 0.86, 0.5];

type Size = { w: number; h: number; vh: number; start: number };

/**
 * A single line that winds down the whole page. The line is part of the page,
 * so the browser scrolls it natively. A glowing dot stays pinned around the
 * middle-lower of the viewport, sliding left/right to keep riding the line.
 */
export function Tracer() {
  const layer = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  const { scrollY } = useScroll();
  const dotX = useMotionValue(0);
  // hidden until the anchor reaches the start of the line, then fades in
  const dotOpacity = useMotionValue(0);

  useEffect(() => {
    const page = layer.current?.parentElement;
    if (!page) return;
    const measure = () => {
      // begin below the hero and the marquee so nothing crosses the headline
      const intro = document.getElementById("top");
      const last = intro?.nextElementSibling ?? intro;
      const next = {
        w: page.clientWidth,
        h: page.offsetHeight,
        vh: window.innerHeight,
        start: last ? last.getBoundingClientRect().bottom + window.scrollY : 0,
      };
      setSize((old) =>
        old && old.w === next.w && old.h === next.h && old.vh === next.vh && old.start === next.start
          ? old
          : next,
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(page);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const place = (scroll: number) => {
    if (!size) return;
    const y = scroll + size.vh * ANCHOR;
    dotX.set(xAtY(size, y));
    dotOpacity.set(Math.min(1, Math.max(0, (y - size.start) / 80)));
  };
  useEffect(() => place(scrollY.get()));
  useMotionValueEvent(scrollY, "change", place);

  return (
    <>
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        {size && (
          <svg width={size.w} height={size.h} fill="none" className="absolute left-0 top-0">
            <path d={buildPath(size)} stroke="#00cbbb" strokeOpacity={0.28} strokeWidth={2} strokeLinecap="round" />
          </svg>
        )}
      </div>
      {/* Motion controls translateX here, so centering lives on the child. */}
      <motion.div
        aria-hidden
        style={{ x: dotX, opacity: dotOpacity, top: `${ANCHOR * 100}%` }}
        className="pointer-events-none fixed left-0 z-30"
      >
        <div className="absolute h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand shadow-[0_0_16px_4px_rgba(0,203,187,0.55)]">
          <div className="absolute left-1/2 top-1/2 h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
        </div>
      </motion.div>
    </>
  );
}

const rowHeight = ({ h, start }: Size) => (h - start) / (COLS.length - 1);

/** The curve's x at a page height, solved from the same Béziers as the path. */
function xAtY(size: Size, y: number) {
  const at = Math.min(COLS.length - 1.0001, Math.max(0, (y - size.start) / rowHeight(size)));
  const i = Math.floor(at);
  const goal = at - i;
  let lo = 0;
  let hi = 1;
  for (let n = 0; n < 14; n++) {
    const t = (lo + hi) / 2;
    // both control points sit halfway down the row
    if (1.5 * t * (1 - t) + t ** 3 < goal) lo = t;
    else hi = t;
  }
  const t = (lo + hi) / 2;
  return size.w * (COLS[i] + (COLS[i + 1] - COLS[i]) * (3 * t ** 2 - 2 * t ** 3));
}

/** Smooth alternating left/right S-curve from `start` to the bottom of the page. */
function buildPath(size: Size) {
  const row = rowHeight(size);
  let d = `M ${size.w * COLS[0]} ${size.start}`;
  for (let i = 1; i < COLS.length; i++) {
    const x0 = size.w * COLS[i - 1];
    const x1 = size.w * COLS[i];
    const y1 = size.start + row * i;
    d += ` C ${x0} ${y1 - row / 2}, ${x1} ${y1 - row / 2}, ${x1} ${y1}`;
  }
  return d;
}
