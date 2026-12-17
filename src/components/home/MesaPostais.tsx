import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  animate,
  easeOut,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { CITIES, type CityMeta } from "@/data/cities";
import { InkStamp } from "@/components/passport/InkStamp";
import { STAMP_STYLE } from "@/components/passport/stamps";
import { SmartImage } from "@/components/SmartImage";

/**
 * Mesa dos postais: os postais espalham-se e vão sendo carimbados um a um.
 * Computador: secção fixada, guiada pelo scroll. Telemóvel: leque curto que
 * se anima uma vez ao entrar no ecrã. Sem JS ou com menos movimento: estado
 * final, já espalhado e carimbado. É decoração — o texto está sempre visível.
 */
type Spot = { x: number; y: number; r: number };

/** Posições finais em % do tamanho do próprio postal. */
const DESK_SPOTS: Spot[] = [
  { x: -256, y: -62, r: -9 },
  { x: -128, y: -74, r: 5 },
  { x: 0, y: -58, r: -4 },
  { x: 130, y: -76, r: 8 },
  { x: 258, y: -60, r: -6 },
  { x: -194, y: 58, r: 7 },
  { x: -64, y: 66, r: -8 },
  { x: 66, y: 56, r: 4 },
  { x: 196, y: 64, r: -5 },
];
const FAN_SPOTS: Spot[] = [
  { x: -150, y: 9, r: -14 },
  { x: -75, y: -1, r: -7 },
  { x: 0, y: -6, r: 0 },
  { x: 75, y: -1, r: 7 },
  { x: 150, y: 9, r: 14 },
];

const READY = CITIES.filter((c) => c.status === "ready");

function MesaCard({
  city,
  spot,
  index,
  count,
  progress,
}: {
  city: CityMeta;
  spot: Spot;
  index: number;
  count: number;
  progress: MotionValue<number>;
}) {
  const spread = useTransform(progress, [0, 0.42], [0, 1], { ease: easeOut, clamp: true });
  const x = useTransform(spread, (v) => `${spot.x * v}%`);
  const y = useTransform(spread, (v) => `${spot.y * v - (1 - v) * index * 1.2}%`);
  const rotate = useTransform(spread, (v) => spot.r * v + (1 - v) * (index % 2 ? 2 : -2));
  const at = 0.48 + (index / count) * 0.46;
  const stampOpacity = useTransform(progress, [at, at + 0.025], [0, 0.95], { clamp: true });
  const stampScale = useTransform(progress, [at, at + 0.05], [2, 1], { clamp: true });
  const style = STAMP_STYLE[city.slug];

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 -ml-[calc(var(--mesa-w)/2)] -mt-[calc(var(--mesa-w)*0.625)] aspect-[4/5] w-(--mesa-w) bg-cream p-[3px] shadow-postal md:p-1"
      style={{ x, y, rotate, zIndex: index }}
    >
      <SmartImage
        src={city.cover.replace("-1024.jpg", "-480.jpg")}
        alt=""
        loading="lazy"
        decoding="async"
        width={480}
        height={600}
        className="h-full w-full object-cover"
      />
      <motion.div
        className="absolute inset-0 grid place-items-center"
        style={{ opacity: stampOpacity, scale: stampScale }}
      >
        <InkStamp
          top={city.name}
          center={style?.code ?? ""}
          motif={style?.motif ?? "✦"}
          ink="var(--cream)"
          shape={style?.shape ?? "circle"}
          size="82%"
          rotate={index % 2 ? 9 : -11}
        />
      </motion.div>
    </motion.div>
  );
}

export function MesaPostais() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const fanRef = useRef<HTMLDivElement | null>(null);
  // Só depois de o ecrã carregar é que a mesa passa a ser guiada pelo scroll.
  const [live, setLive] = useState(false);
  useEffect(() => setLive(!reduce), [reduce]);

  const done = useMotionValue(1);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  const fan = useMotionValue(1);
  const fanSeen = useInView(fanRef, { once: true, amount: 0.6 });
  const fanPlayed = useRef(false);
  useEffect(() => {
    if (!live || fanPlayed.current) return;
    if (!fanSeen) {
      // Ainda fora do ecrã: recolhe o leque para o abrir quando lá chegar.
      if (fanRef.current && fanRef.current.getBoundingClientRect().top > window.innerHeight) {
        fan.set(0);
      }
      return;
    }
    fanPlayed.current = true;
    if (fan.get() >= 1) return;
    const controls = animate(fan, 1, { duration: 2.4, ease: "linear" });
    return () => controls.stop();
  }, [live, fanSeen, fan]);

  const deskProgress = live ? scrollYProgress : done;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="mesa-titulo"
      className={`relative z-[2] ${live ? "md:h-[190vh]" : ""}`}
    >
      <div className="bg-grain relative overflow-hidden border-y border-gold/15 md:sticky md:top-0 md:flex md:h-screen md:flex-col md:justify-center">
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 62%, color-mix(in oklch, var(--plum) 85%, transparent), transparent 70%), linear-gradient(180deg, var(--background), color-mix(in oklch, var(--twilight) 70%, var(--background)))",
          }}
        />
        <div className="relative mx-auto w-full max-w-6xl px-6 pt-14 md:pt-0">
          <div className="mb-4 flex items-center gap-4 text-[11px] uppercase tracking-[0.35em] text-gold">
            <span className="h-px w-10 bg-gold/70 md:w-12" />
            Em cima da mesa
          </div>
          <h2
            id="mesa-titulo"
            className="max-w-3xl font-serif text-[2.2rem] leading-[1.04] text-cream md:text-5xl"
          >
            Um postal por cidade, um carimbo por paragem.
          </h2>
          <p className="mt-3 max-w-xl font-serif text-lg italic leading-relaxed text-muted-foreground">
            Os roteiros são de borla. Os carimbos ganham-se na rua, no sítio, com o telemóvel na
            mão.
          </p>
          <p className="mt-2">
            <Link
              to="/passaporte"
              className="gold-link inline-flex min-h-11 items-center gap-2 text-[13px] uppercase tracking-[0.25em]"
            >
              Ver o passaporte <span aria-hidden>→</span>
            </Link>
          </p>
        </div>

        {/* Computador: os nove postais, guiados pelo scroll. */}
        <div
          aria-hidden
          className="relative mx-auto hidden h-[min(56vh,520px)] w-full max-w-6xl md:block"
          style={{ "--mesa-w": "clamp(100px, 11vw, 150px)" } as React.CSSProperties}
        >
          {READY.slice(0, DESK_SPOTS.length).map((city, i) => (
            <MesaCard
              key={city.slug}
              city={city}
              spot={DESK_SPOTS[i] ?? { x: 0, y: 0, r: 0 }}
              index={i}
              count={DESK_SPOTS.length}
              progress={deskProgress}
            />
          ))}
        </div>

        {/* Telemóvel: leque de cinco, sem secção fixada. */}
        <div
          ref={fanRef}
          aria-hidden
          className="relative mx-auto mb-12 mt-8 h-[36vw] w-full md:hidden"
          style={{ "--mesa-w": "21vw" } as React.CSSProperties}
        >
          {READY.slice(0, FAN_SPOTS.length).map((city, i) => (
            <MesaCard
              key={city.slug}
              city={city}
              spot={FAN_SPOTS[i] ?? { x: 0, y: 0, r: 0 }}
              index={i}
              count={FAN_SPOTS.length}
              progress={fan}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
