import { useId, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Percurso do dia: uma linha tracejada de correio que se desenha com o scroll
 * e liga as paragens (os círculos de cada paragem ficam sobre a linha).
 * Decorativa: sem JS fica a linha base; com menos movimento fica completa.
 */
export function DayRouteLine() {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  const maskId = `rota-${useId().replace(/:/g, "")}`;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 55%"] });
  const full = useMotionValue(1);
  const progress = reduce ? full : scrollYProgress;
  const tipY = useTransform(progress, (v) => `${(v - 1) * 100}%`);
  const tipOpacity = useTransform(progress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute bottom-4 left-[22px] top-4 w-3 md:left-[30px]"
    >
      <svg
        viewBox="0 0 12 100"
        preserveAspectRatio="none"
        fill="none"
        className="h-full w-full overflow-visible"
      >
        <path
          d="M6 0 V100"
          stroke="color-mix(in oklab, var(--gold) 26%, transparent)"
          strokeWidth="1"
          strokeDasharray="2 6"
          vectorEffect="non-scaling-stroke"
        />
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="12" height="100">
          <motion.path
            d="M6 0 V100"
            stroke="white"
            strokeWidth="12"
            style={{ pathLength: progress }}
          />
        </mask>
        <path
          d="M6 0 V100"
          mask={`url(#${maskId})`}
          stroke="var(--gold)"
          strokeWidth="1.5"
          strokeDasharray="6 5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* Ponta da linha: onde vai o percurso neste momento. */}
      <motion.div className="absolute inset-0" style={{ y: tipY, opacity: tipOpacity }}>
        <span className="absolute bottom-0 left-1/2 h-[7px] w-[7px] -translate-x-1/2 translate-y-1/2 rounded-full bg-gold shadow-[0_0_10px_color-mix(in_oklab,var(--gold)_70%,transparent)]" />
      </motion.div>
    </div>
  );
}
