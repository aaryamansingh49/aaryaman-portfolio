"use client";

import { useEffect, useId, useRef } from "react";
import { motion } from "framer-motion";

const SHELL = "#e8eef7";
const SHADE = "#b9c6d8";
const VISOR = "#0b1220";
const GLOW = "#34d399";

/** How far the eyes can move from the centre, in SVG units. */
const EYE_RANGE = 4;

/** Head on its own, used as the assistant's avatar inside the chat. */
export function RobotFace({ className }: { className: string }) {
  return (
    <svg viewBox="4 0 72 56" aria-hidden="true" className={`shrink-0 ${className}`}>
      <Head outlined />
      <ellipse cx="32" cy="32" rx="3.8" ry="5" fill={GLOW} />
      <ellipse cx="48" cy="32" rx="3.8" ry="5" fill={GLOW} />
    </svg>
  );
}

/** The outline keeps the pale shell visible on the light chat theme. */
function Head({ outlined = false }: { outlined?: boolean }) {
  return (
    <>
      <path d="M40 8v8" stroke={SHADE} strokeWidth="3" />
      <circle cx="40" cy="6" r="4" fill={GLOW} />
      <rect x="7" y="26" width="9" height="15" rx="4.5" fill={GLOW} />
      <rect x="64" y="26" width="9" height="15" rx="4.5" fill={GLOW} />
      <rect
        x="12"
        y="14"
        width="56"
        height="40"
        rx="18"
        fill={SHELL}
        stroke={outlined ? "#8fa1b8" : undefined}
        strokeWidth="2.5"
      />
      <rect x="19" y="21" width="42" height="26" rx="12" fill={VISOR} />
    </>
  );
}

/** Full figure: the eyes follow the cursor, and it blinks and waves. */
export default function Robot({ eager, className }: { eager: boolean; className: string }) {
  const bodyGradient = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);

  // Written straight to the DOM so moving the mouse doesn't re-render.
  useEffect(() => {
    const look = (e: PointerEvent) => {
      const box = svgRef.current?.getBoundingClientRect();
      if (!box || !eyesRef.current) return;
      const dx = e.clientX - (box.left + box.width / 2);
      const dy = e.clientY - (box.top + box.height * 0.36);
      const reach = EYE_RANGE / Math.max(Math.hypot(dx, dy), 60);
      eyesRef.current.style.transform = `translate(${dx * reach * 1.4}px, ${dy * reach}px)`;
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => window.removeEventListener("pointermove", look);
  }, []);

  return (
    <motion.svg
      ref={svgRef}
      viewBox="0 0 88 92"
      aria-hidden="true"
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      className={`overflow-visible ${className}`}
    >
      <defs>
        <linearGradient id={bodyGradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#60a5fa" />
          <stop offset="1" stopColor={GLOW} />
        </linearGradient>
      </defs>

      {/* Resting arm */}
      <path d="M22 64l-6 14" stroke={SHADE} strokeWidth="8" strokeLinecap="round" />

      {/* Waving arm, turning at the shoulder */}
      <motion.g
        key={eager ? "eager" : "calm"}
        style={{ originX: 0.1, originY: 0.9 }}
        animate={{ rotate: [0, 22, -8, 22, -8, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, repeatDelay: eager ? 1 : 7, delay: 0.6, ease: "easeInOut" }}
      >
        <path d="M58 66l14-14" stroke={SHADE} strokeWidth="8" strokeLinecap="round" />
        <circle cx="75" cy="49" r="6.5" fill={GLOW} />
      </motion.g>

      <rect x="21" y="57" width="38" height="32" rx="13" fill={SHELL} />
      <rect x="31" y="66" width="18" height="12" rx="6" fill={`url(#${bodyGradient})`} />

      <Head />
      <g ref={eyesRef} className="transition-transform duration-150 ease-out">
        {[32, 48].map((cx) => (
          <motion.ellipse
            key={cx}
            cx={cx}
            cy="33"
            rx="3.8"
            ry="5"
            fill={GLOW}
            animate={{ scaleY: [1, 0.1, 1] }}
            transition={{ duration: 0.22, repeat: Infinity, repeatDelay: 3.8 }}
          />
        ))}
      </g>
    </motion.svg>
  );
}
