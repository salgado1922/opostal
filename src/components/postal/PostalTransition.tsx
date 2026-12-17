import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { setPostalTransitionListener, type Job } from "@/lib/postal-transition";

/**
 * Transição postal → cidade: a fotografia do postal cresce até encher o ecrã,
 * a página da cidade entra por baixo e a fotografia desvanece sobre a capa.
 * Só anima transform e opacity. Vive na raiz para sobreviver à navegação.
 */
const EASE = [0.3, 0.7, 0.2, 1] as const;

export function PostalTransition() {
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const t = useMotionValue(0);
  const fade = useMotionValue(1);
  const [vp, setVp] = useState({ w: 1, h: 1 });

  useEffect(() => {
    setPostalTransitionListener((j) => {
      setVp({ w: window.innerWidth, h: window.innerHeight });
      t.set(0);
      fade.set(1);
      setJob(j);
    });
    return () => setPostalTransitionListener(null);
  }, [t, fade]);

  useEffect(() => {
    if (!job) return;
    let alive = true;
    const run = async () => {
      const small = window.innerWidth < 768;
      await animate(t, 1, { duration: small ? 0.42 : 0.6, ease: EASE });
      try {
        await router.navigate({ to: job.to });
      } catch {
        window.location.assign(job.to);
        return;
      }
      // A capa da cidade tem de estar no topo quando a fotografia desvanece.
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      await animate(fade, 0, { duration: 0.5, ease: "easeOut" });
      if (alive) setJob(null);
    };
    void run();
    return () => {
      alive = false;
    };
  }, [job, router, t, fade]);

  const r = job?.rect ?? { left: 0, top: 0, width: 1, height: 1 };
  const sx0 = r.width / vp.w;
  const sy0 = r.height / vp.h;
  const k0 = Math.max(sx0, sy0);
  const lerp = (a: number, v: number) => a + (1 - a) * v;

  const x = useTransform(t, (v) => r.left * (1 - v));
  const y = useTransform(t, (v) => r.top * (1 - v));
  const scaleX = useTransform(t, (v) => lerp(sx0, v));
  const scaleY = useTransform(t, (v) => lerp(sy0, v));
  // A fotografia desfaz a deformação da moldura: cresce sempre proporcional.
  const imgScaleX = useTransform(t, (v) => lerp(k0, v) / lerp(sx0, v));
  const imgScaleY = useTransform(t, (v) => lerp(k0, v) / lerp(sy0, v));

  if (!job) return null;

  return (
    <motion.div aria-hidden className="fixed inset-0 z-[100]" style={{ opacity: fade }}>
      <motion.div
        className="absolute inset-0 overflow-hidden bg-background shadow-postal will-change-transform"
        style={{ x, y, scaleX, scaleY, transformOrigin: "0 0" }}
      >
        <motion.img
          src={job.src}
          alt=""
          decoding="sync"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ scaleX: imgScaleX, scaleY: imgScaleY }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </motion.div>
    </motion.div>
  );
}
