import { SmartImage } from "@/components/SmartImage";
import { usePassport } from "@/hooks/use-passport";
import { InkStamp } from "@/components/passport/InkStamp";
import { STAMP_STYLE, seeded } from "@/components/passport/stamps";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { CITIES, visitStampLabel, type CityMeta } from "@/data/cities";
import { AdminLinks } from "@/components/AdminLinks";
import { AuthorBlock } from "@/components/AuthorBlock";

/** Zona livre de cada foto (céu, água) para o carimbo — nunca sobre o monumento. */
const STAMP_SPOT: Record<string, CSSProperties> = {
  paris: { top: "20%", left: "5%" },
  florenca: { top: "2%", left: "30%" },
  lisboa: { top: "12%", right: "2%" },
};
import hubHero from "@/assets/hub-hero.jpg";
import pragaImg from "@/assets/city-praga.jpg";
import istambulImg from "@/assets/istambul/home-card.jpg";
import florencaImg from "@/assets/city-florenca.jpg";
import londresImg from "@/assets/city-londres.jpg";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { StampCounter } from "@/components/StampCounter";
import { XmasStrip } from "@/components/natal/XmasStrip";
import { MesaPostais } from "@/components/home/MesaPostais";
import { startPostalTransition } from "@/lib/postal-transition";
import { luzDoMomento, type Luz } from "@/lib/luz";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "O Postal | Roteiros de viagem gratuitos em português" },
      {
        name: "description",
        content:
          "Roteiros de viagem gratuitos em português, testados no terreno, cidade a cidade. Para viajar com calma, ver bem e fugir às turistadas.",
      },
      { property: "og:title", content: "O Postal: roteiros de viagem gratuitos" },
      {
        property: "og:description",
        content: "Roteiros de viagem gratuitos em português, testados no terreno, cidade a cidade.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://opostal.pt/" },
      { property: "og:image", content: "https://opostal.pt/og-default.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "O Postal: roteiros de viagem gratuitos" },
      {
        name: "twitter:description",
        content: "Roteiros de viagem gratuitos em português, testados no terreno, cidade a cidade.",
      },
      { name: "twitter:image", content: "https://opostal.pt/og-default.jpg" },
    ],
    links: [
      { rel: "canonical", href: "https://opostal.pt/" },
      { rel: "preload", as: "image", href: hubHero, fetchPriority: "high" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: "O Postal",
              url: "https://opostal.pt/",
              logo: "https://opostal.pt/web-app-manifest-512x512.png",
              sameAs: ["https://www.tiktok.com/@opostal.pt", "https://www.youtube.com/@opostalpt"],
            },
            { "@type": "WebSite", name: "O Postal", url: "https://opostal.pt/" },
          ],
        }),
      },
    ],
  }),
  component: Home,
});

/** Luz do momento, lida do relógio do dispositivo só depois de o ecrã carregar. */
function useLuz(): Luz | null {
  const [luz, setLuz] = useState<Luz | null>(null);
  useEffect(() => {
    const read = () => setLuz(luzDoMomento(new Date()));
    read();
    const id = window.setInterval(read, 5 * 60_000);
    return () => window.clearInterval(id);
  }, []);
  return luz;
}

function Home() {
  const luz = useLuz();
  return (
    <main
      id="top"
      data-luz={luz ?? undefined}
      className="relative min-h-screen overflow-x-clip bg-background"
    >
      <SiteNav />
      <Hero />
      <XmasStrip />
      <MesaPostais />
      <CityGrid />
      <StampCounter />
      <HowItWorks />
      <About />
      <SiteFooter />
      <AdminLinks floating />
    </main>
  );
}

/* ---------------- HERO ---------------- */

const HERO_SLIDES: { src: string; alt: string }[] = [
  { src: hubHero, alt: "Telhados e cúpulas de uma cidade europeia ao anoitecer" },
  { src: pragaImg, alt: "Praga ao pôr-do-sol sobre o rio Vltava" },
  { src: istambulImg, alt: "Istambul à hora azul sobre o Bósforo" },
  { src: florencaImg, alt: "Florença com o Duomo e os telhados ao fim da tarde" },
  { src: londresImg, alt: "Londres com o Big Ben e o Tamisa à hora dourada" },
  {
    src: "/img/cities/paris-hero-1920.jpg",
    alt: "Paris com a Torre Eiffel vista do Trocadéro à luz dourada",
  },
];

function Hero() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const postmarkRef = useRef<HTMLDivElement | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "80px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pausa escolhida pela pessoa; quem prefere menos movimento começa em pausa.
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (reduce) setPaused(true);
  }, [reduce]);

  const running = !paused && !hovered && !focused && visible;

  // O temporizador recomeça a cada fotografia, também quando é escolhida à mão.
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => {
      setIndex((i) => (i + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearTimeout(id);
  }, [running, index]);

  const goToCidades = () => {
    document.getElementById("cidades")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      ref={sectionRef}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      className="relative z-[2] flex min-h-[100svh] items-end overflow-hidden md:min-h-screen"
    >
      <div className="absolute inset-0 -z-10">
        {HERO_SLIDES.map((slide, i) => {
          const active = i === index;
          return (
            <SmartImage
              sizes="100vw"
              key={slide.src}
              src={slide.src}
              alt={i === 0 ? slide.alt : ""}
              aria-hidden={i !== 0}
              width={1920}
              height={1080}
              fetchPriority={i === 0 ? "high" : "low"}
              decoding="async"
              loading={i === 0 ? "eager" : "lazy"}
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ease-in-out"
              style={{
                opacity: active ? 1 : 0,
              }}
            />
          );
        })}

        <div className="absolute inset-0 bg-background/25" />
        {/* Fim de tarde ou hora azul, conforme o relógio de quem visita. */}
        <div aria-hidden className="hero-luz absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>

      <div
        ref={postmarkRef}
        aria-hidden
        className="pointer-events-none absolute right-6 top-28 hidden md:right-12 md:top-32 md:block"
        style={{ transform: "rotate(-10deg)" }}
      >
        <div className="flex h-40 w-40 items-center justify-center rounded-full border-2 border-dashed border-gold opacity-60">
          <div className="flex h-[82%] w-[82%] flex-col items-center justify-center rounded-full border border-gold">
            <span className="font-serif text-[11px] uppercase tracking-[0.42em] text-gold">
              O Postal
            </span>
            <span className="mt-2 text-[10px] uppercase tracking-[0.3em] text-gold/85">MMXXVI</span>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-14 pt-32 md:px-10 md:pb-28 md:pt-44">
        <div className="max-w-4xl">
          <div className="mb-5 flex items-center gap-4 text-[11px] uppercase tracking-[0.4em] text-gold [text-shadow:0_1px_10px_rgba(0,0,0,0.6)]">
            <span className="h-px w-10 bg-gold/70 md:w-12" />
            Correspondência de viagem
          </div>
          <h1
            className="font-serif font-semibold text-cream [text-shadow:0_2px_24px_rgba(0,0,0,0.35)]"
            style={{
              margin: 0,
              lineHeight: 0.92,
              letterSpacing: "-0.025em",
              fontSize: "clamp(4.2rem, 15vw, 10rem)",
            }}
          >
            O Postal
          </h1>
          <p className="mt-6 max-w-xl font-serif text-xl italic leading-snug text-cream/90 md:text-2xl [text-shadow:0_1px_12px_rgba(0,0,0,0.45)]">
            Roteiros escritos à mão, cidade a cidade, depois de lá termos andado. Em português e de
            borla.
          </p>
          <div className="mt-8 h-px w-full max-w-xl bg-gradient-to-r from-gold/60 via-gold/20 to-transparent" />
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
            <button
              type="button"
              onClick={goToCidades}
              className="gold-link inline-flex min-h-11 items-center gap-2 text-[13px] uppercase tracking-[0.25em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Ver as cidades <span aria-hidden>↓</span>
            </button>
            <span className="font-hand text-[1.35rem] text-cream/80 [text-shadow:0_1px_10px_rgba(0,0,0,0.5)]">
              nove postais, nove cidades
            </span>
          </div>
        </div>

        {/* Controlos das fotografias: área de toque de 44 px, traço visual fino. */}
        <div className="-mb-[21px] -ml-1 mt-[19px] flex items-center md:mt-[35px]">
          <div className="flex items-center" role="group" aria-label="Escolher fotografia">
            {HERO_SLIDES.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Fotografia ${i + 1} de ${HERO_SLIDES.length}`}
                aria-current={i === index ? "true" : undefined}
                className="group flex h-11 items-center px-1 focus-visible:outline-none"
              >
                <span
                  aria-hidden
                  className={`block h-px transition-all duration-700 group-hover:bg-gold group-focus-visible:h-0.5 group-focus-visible:bg-gold ${i === index ? "w-10 bg-gold" : "w-5 bg-cream/55"}`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? "Retomar fotografias" : "Pausar fotografias"}
            className="icon-glass ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {paused ? (
              <Play aria-hidden className="h-4 w-4" />
            ) : (
              <Pause aria-hidden className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- CITY GRID (flip postcards) ---------------- */

const CITY_STAMP_CODES: Record<string, string> = {
  praga: "PRG",
  istambul: "IST",
  florenca: "FLR",
  londres: "LDN",
  barcelona: "BCN",
  paris: "PAR",
  viena: "VIE",
  lisboa: "LIS",
  budapeste: "BUD",
};

const CITY_MESSAGES: Record<string, string> = {
  praga:
    "Subi ao castelo ao fim da tarde e a cidade inteira ficou cor de mel. Guardei-te o melhor banco.",
  istambul:
    "Atravessei a pé de um continente ao outro. Cheira a especiarias, a chá e a maresia. Vem ver.",
  florenca:
    "O Duomo abriu-se entre os telhados como se fosse a primeira vez. O Renascimento ainda mora aqui.",
  londres:
    "Chuva miudinha, museus de graça e um chá a ferver. Saiu mais barato do que toda a gente jura.",
  barcelona: "Subi ao Park Güell antes do calor e desci até ao mar. Gaudí faz mais sentido a pé.",
  paris:
    "Croissant à janela em Montmartre e o Sena a brilhar ao fim do dia. Os cafés certos já estão escolhidos.",
  viena:
    "Bolo e café à hora certa, valsa no fundo e um palácio a cada esquina. Traz sapatos calmos.",
  lisboa: "Perdi-me de propósito em Alfama e acabei num miradouro só nosso. Vou levar-te lá.",
  budapeste:
    "Terminei o dia nas termas com o Parlamento aceso do outro lado do Danúbio. Inesquecível.",
};

function CityGrid() {
  // Só um postal pode estar virado de cada vez.
  const [flippedSlug, setFlippedSlug] = useState<string | null>(null);

  // Controlos do carrossel no telemóvel
  const trackRef = useRef<HTMLUListElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateScrollState = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < max - 8);
    const kids = el.children;
    if (kids.length > 1) {
      const step = (kids[1] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft;
      if (step > 0) {
        setActiveIdx(Math.min(kids.length - 1, Math.max(0, Math.round(el.scrollLeft / step))));
      }
    }
  };

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateScrollState);
    };
    updateScrollState();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToCard = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const kid = el.children[i] as HTMLElement | undefined;
    if (!kid) return;
    el.scrollTo({ left: kid.offsetLeft - 24, behavior: "smooth" });
  };

  const scrollStep = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const kids = el.children;
    if (kids.length < 2) return;
    const step = (kids[1] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section id="cidades" className="relative z-[2] scroll-mt-16 py-14 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-8 md:mb-14">
          <div className="mb-4 flex items-center gap-4 text-[11px] uppercase tracking-[0.35em] text-gold">
            <span className="h-px w-10 bg-gold/70 md:w-12" />
            N.º 01 — 09
          </div>
          <h2 className="max-w-3xl font-serif text-[2.6rem] leading-[1.02] text-cream md:text-6xl">
            Os postais que já mandámos
          </h2>
          <p className="mt-4 max-w-xl font-serif text-lg italic leading-relaxed text-muted-foreground">
            Toca num postal para o virar e ler o recado. Atrás está o roteiro.
          </p>
          <div className="mt-8 h-px w-full bg-gradient-to-r from-gold/50 via-gold/15 to-transparent" />
        </div>
      </div>

      {/* Telemóvel: fila deslizante; computador: grelha */}
      <div className="relative">
        {/* A máscara desvanece apenas a ponta onde ainda há postais. */}
        <ul
          ref={trackRef}
          className="postal-rail no-scrollbar flex snap-x snap-mandatory list-none gap-4 overflow-x-auto overscroll-x-contain scroll-px-6 px-6 pb-2 md:mx-auto md:grid md:max-w-6xl md:snap-none md:gap-7 md:overflow-visible md:p-0 md:px-6"
          style={
            {
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              "--rail-mask-start": canPrev ? "transparent" : "oklch(0 0 0)",
              "--rail-mask-end": canNext ? "transparent" : "oklch(0 0 0)",
            } as CSSProperties
          }
          aria-label="Postais das cidades"
        >
          {CITIES.map((city) => (
            <li
              key={city.slug}
              className="w-[78vw] max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none"
            >
              <PostcardFlip
                city={city}
                flipped={flippedSlug === city.slug}
                onToggle={() => setFlippedSlug((cur) => (cur === city.slug ? null : city.slug))}
              />
            </li>
          ))}
        </ul>
      </div>

      {/* Controlos do carrossel — só telemóvel */}
      <div className="mt-3 px-6 md:hidden">
        <div className="flex items-center justify-center" role="group" aria-label="Escolher postal">
          {CITIES.map((city, i) => (
            <button
              key={city.slug}
              type="button"
              aria-current={i === activeIdx ? "true" : undefined}
              aria-label={`Postal ${i + 1} de ${CITIES.length}: ${city.name}`}
              onClick={() => scrollToCard(i)}
              className="group flex h-11 min-w-0 max-w-11 flex-1 items-center justify-center focus-visible:outline-none"
            >
              <span
                aria-hidden
                className={`h-1.5 rounded-full transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-gold group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background ${
                  i === activeIdx ? "w-5 bg-gold" : "w-1.5 bg-cream/55"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollStep(-1)}
            disabled={!canPrev}
            aria-label="Postal anterior"
            className="icon-glass flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gold transition-opacity disabled:opacity-25"
          >
            <ChevronLeft aria-hidden className="h-5 w-5" />
          </button>
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground" aria-hidden>
            {activeIdx + 1} / {CITIES.length} · desliza
          </p>
          <button
            type="button"
            onClick={() => scrollStep(1)}
            disabled={!canNext}
            aria-label="Postal seguinte"
            className="icon-glass flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gold transition-opacity disabled:opacity-25"
          >
            <ChevronRight aria-hidden className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

function PostcardFlip({
  city,
  flipped,
  onToggle,
}: {
  city: CityMeta;
  flipped: boolean;
  onToggle: () => void;
}) {
  const ready = city.status === "ready";
  const code = CITY_STAMP_CODES[city.slug] ?? city.slug.slice(0, 3).toUpperCase();
  const message = CITY_MESSAGES[city.slug] ?? "Postal em preparação. Em breve mando-te notícias.";
  const passport = usePassport();
  const mine = passport[city.slug];
  const myStamps = mine ? Object.values(mine.stamps).sort((a, b) => a.at.localeCompare(b.at)) : [];
  const visited = myStamps.length > 0;
  const stampValue = visited ? "Visitado" : ready ? "Por ir" : "Em breve";
  const style = STAMP_STYLE[city.slug];
  const stampInk = ready ? "var(--terracotta)" : "var(--muted-foreground)";
  const reduce = useReducedMotion();

  // Recado escrito à mão: letra a letra ao virar (~1,2 s). null = tudo escrito.
  const [written, setWritten] = useState<number | null>(null);
  const skipRef = useRef(false);
  useEffect(() => {
    if (!flipped || reduce) {
      setWritten(null);
      return;
    }
    skipRef.current = false;
    setWritten(0);
    let raf = 0;
    // Espera que o postal acabe de mostrar o verso antes de começar a escrever.
    const start = performance.now() + 420;
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start) / 1200));
      if (skipRef.current || k >= 1) {
        setWritten(null);
        return;
      }
      setWritten(Math.round(k * message.length));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [flipped, reduce, message]);
  const writing = flipped && written !== null;

  return (
    <div className="postcard-perspective relative w-full" style={{ aspectRatio: "4 / 5" }}>
      <div
        data-flipped={flipped}
        className="postcard-flip absolute inset-0 rounded-[3px]"
        style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        {/* FRONT */}
        <article
          className="postcard-face postcard-front absolute inset-0 overflow-hidden rounded-[3px] shadow-postal"
          style={{ background: "color-mix(in oklch, var(--plum) 40%, transparent)" }}
        >
          <SmartImage
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 620px"
            src={city.cover}
            alt={city.name}
            loading="eager"
            fetchPriority="low"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ filter: ready ? undefined : "grayscale(1) brightness(.7)" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

          {/* Selo serrilhado */}
          <div className="absolute left-3 top-3" style={{ transform: "rotate(-6deg)" }}>
            <div
              className="flex h-[84px] w-[70px] flex-col items-center justify-between px-1 py-2 text-center"
              style={{
                background:
                  "linear-gradient(150deg, color-mix(in oklch, var(--cream) 92%, transparent), color-mix(in oklch, var(--cream) 75%, transparent))",
                WebkitMask:
                  "radial-gradient(circle 3px at 7px 0, transparent 98%, #000 100%) top/14px 7px repeat-x, radial-gradient(circle 3px at 7px 100%, transparent 98%, #000 100%) bottom/14px 7px repeat-x, radial-gradient(circle 3px at 0 7px, transparent 98%, #000 100%) left/7px 14px repeat-y, radial-gradient(circle 3px at 100% 7px, transparent 98%, #000 100%) right/7px 14px repeat-y, linear-gradient(#000,#000) center/calc(100% - 14px) calc(100% - 14px) no-repeat",
                mask: "radial-gradient(circle 3px at 7px 0, transparent 98%, #000 100%) top/14px 7px repeat-x, radial-gradient(circle 3px at 7px 100%, transparent 98%, #000 100%) bottom/14px 7px repeat-x, radial-gradient(circle 3px at 0 7px, transparent 98%, #000 100%) left/7px 14px repeat-y, radial-gradient(circle 3px at 100% 7px, transparent 98%, #000 100%) right/7px 14px repeat-y, linear-gradient(#000,#000) center/calc(100% - 14px) calc(100% - 14px) no-repeat",
              }}
            >
              <span
                aria-hidden
                className="font-serif text-[11px] font-semibold uppercase leading-none tracking-[0.14em]"
                style={{ color: "color-mix(in oklab, var(--terracotta) 70%, black)" }}
              >
                Postal
              </span>
              <span
                className="font-serif text-[20px] font-bold leading-none tracking-[0.04em]"
                style={{ color: "color-mix(in oklab, var(--terracotta) 88%, black)" }}
              >
                {code}
              </span>
              <span
                className="whitespace-nowrap font-serif text-[11px] font-bold uppercase leading-none tracking-[0.03em]"
                style={{ color: "color-mix(in oklab, var(--terracotta) 60%, black)" }}
              >
                {stampValue}
              </span>
            </div>
          </div>

          {/* Carimbo de tinta quando a pessoa já esteve na cidade */}
          {visited && style && (
            <div
              className="pointer-events-none absolute mix-blend-screen"
              style={STAMP_SPOT[city.slug] ?? { top: "10%", right: "4%" }}
            >
              <InkStamp
                top={city.name}
                center={visitStampLabel(city.dataVisita)}
                sub={`${myStamps.length} paragens`}
                motif={style.motif}
                ink="var(--cream)"
                shape={style.shape}
                size={128}
                rotate={-12 + seeded(city.slug) * 10}
                title={`Carimbado: ${myStamps.length} paragens em ${city.name}`}
              />
            </div>
          )}

          {/* Flip hint — texto simples, sem pílula */}
          <span
            aria-hidden
            className="absolute right-4 top-4 text-[11px] italic text-cream/85 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)]"
          >
            {flipped ? "verso" : "vira →"}
          </span>

          {/* Texto sobre a foto, sem caixa */}
          <div className="absolute inset-x-5 bottom-5">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-serif text-3xl leading-none text-cream [text-shadow:0_1px_10px_rgba(0,0,0,0.55)]">
                {city.name}
              </h3>
              <span className="text-[11px] uppercase tracking-[0.22em] text-cream/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
                {city.country}
              </span>
            </div>
            <p className="mt-2 font-serif italic text-cream/85 [text-shadow:0_1px_8px_rgba(0,0,0,0.5)]">
              {city.vibe}
            </p>
            <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-cream/85 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
              {city.duration} ·{" "}
              <span className="text-gold-soft">{ready ? "vira o postal →" : "em breve"}</span>
            </p>
          </div>
        </article>

        {/* BACK */}
        <article
          className="postcard-face postcard-back absolute inset-0 overflow-hidden rounded-[3px] shadow-postal"
          style={{
            background: "color-mix(in oklch, var(--plum) 90%, black)",
            backgroundImage:
              "repeating-linear-gradient(135deg, color-mix(in oklch, var(--gold) 4.5%, transparent) 0 2px, transparent 2px 13px)",
          }}
        >
          <div className="absolute inset-0 flex flex-col p-5">
            <div className="flex items-start justify-between">
              {/* Duas linhas curtas: o carimbo de tinta cai no canto direito. */}
              <span
                aria-hidden
                className="text-[11px] uppercase leading-snug tracking-[0.3em] text-gold"
              >
                Mensagem
                <br />
                {city.name}
              </span>
            </div>
            <p
              aria-hidden
              className="mt-2.5 font-hand text-[1.32rem] font-medium leading-snug text-cream"
            >
              {written === null ? (
                message
              ) : (
                <>
                  {message.slice(0, written)}
                  <span className="opacity-0">{message.slice(written)}</span>
                </>
              )}
            </p>
            <p
              aria-hidden
              className={`mt-auto font-hand text-[1.12rem] text-cream/85 transition-opacity duration-300 ${
                writing ? "opacity-0" : "opacity-100"
              }`}
            >
              — O Postal
            </p>

            <div className="mt-3.5 flex items-end justify-between border-t border-dashed border-gold/25 pt-3">
              {ready && city.to ? (
                /* O link "Abrir roteiro" fica fora do postal que roda; aqui só se guarda o lugar. */
                <span aria-hidden />
              ) : (
                <span className="text-[11px] uppercase tracking-[0.2em] text-cream/85">
                  Em breve
                </span>
              )}
              {/* mini postmark */}
              <div
                aria-hidden
                className="flex h-[62px] w-[62px] items-center justify-center rounded-full border-2 border-dashed border-gold/70"
                style={{ transform: "rotate(-10deg)" }}
              >
                <div className="flex h-[80%] w-[80%] flex-col items-center justify-center rounded-full border border-gold/80">
                  <span className="font-serif text-[11px] font-semibold uppercase leading-none tracking-[0.14em] text-gold">
                    {code}
                  </span>
                  <span className="stamp-micro mt-0.5 uppercase tracking-[0.18em] text-gold/85">
                    MMXXVI
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* INK STAMP que aparece ao virar */}
          {flipped && (
            <div aria-hidden className="stamp-press pointer-events-none absolute right-3.5 top-3.5">
              <div
                className="rounded-md px-2.5 py-1.5 font-serif text-sm font-bold uppercase tracking-[0.18em] opacity-90"
                style={{
                  border: `2.5px solid ${stampInk}`,
                  color: stampInk,
                  transform: "rotate(-12deg)",
                  boxShadow: `inset 0 0 0 1px ${stampInk}`,
                }}
              >
                {stampValue}
              </div>
            </div>
          )}
        </article>
      </div>

      {/* Botão nativo que vira o postal; o recado e o link são irmãos, nunca filhos. */}
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={`Virar postal de ${city.name}`}
        onClick={() => {
          // Um toque a meio da escrita salta para o recado completo.
          if (writing) {
            skipRef.current = true;
            setWritten(null);
            return;
          }
          onToggle();
        }}
        className="absolute inset-0 cursor-pointer rounded-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      />

      <p className="sr-only" aria-live="polite">
        {flipped ? `Recado de ${city.name}: ${message} — O Postal. ${stampValue}.` : ""}
      </p>

      {ready && city.to && (
        <Link
          to={city.to}
          tabIndex={flipped ? 0 : -1}
          aria-hidden={flipped ? undefined : true}
          onClick={(e) => {
            // A fotografia do postal cresce até ser a capa da cidade.
            if (reduce || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
              return;
            const card = e.currentTarget.parentElement;
            if (!card || !city.to) return;
            const r = card.getBoundingClientRect();
            const started = startPostalTransition({
              rect: { left: r.left, top: r.top, width: r.width, height: r.height },
              src: city.cover,
              to: city.to,
            });
            if (started) e.preventDefault();
          }}
          className={`postcard-open gold-link absolute bottom-5 left-5 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] ${
            flipped ? "is-visible" : ""
          }`}
        >
          Abrir roteiro<span className="sr-only"> de {city.name}</span> <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}

/* ---------------- HOW IT WORKS (carta) ---------------- */

const STEPS: { title: string; body: string }[] = [
  {
    title: "Escolhes a cidade.",
    body: "Viras o postal e abres o roteiro. Não pedimos email nem conta.",
  },
  {
    title: "Levas o roteiro no bolso.",
    body: "Dias, horários e mapa. Os horários são sugestões — atrasa-te à vontade.",
  },
  {
    title: "Vais aos sítios que valem.",
    body: "Só escrevemos sobre o que comemos e caminhámos. Ninguém nos paga para pôr lá nada.",
  },
  {
    title: "Na rua, ligas o modo de rua.",
    body: "Uma paragem de cada vez, letra grande, e um carimbo no teu passaporte por cada sítio onde estiveste.",
  },
];

function HowItWorks() {
  return (
    <section id="como-funciona" className="relative z-[2] px-6 py-16 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-center gap-4 text-[11px] uppercase tracking-[0.35em] text-gold">
          <span className="h-px w-10 bg-gold/70 md:w-12" />
          Como funciona
        </div>
        <h2 className="max-w-3xl font-serif text-[2.4rem] leading-[1.04] text-cream md:text-6xl">
          <span className="font-hand text-gold-soft">Olá,</span> sem complicações.
        </h2>
        <ol className="mt-10 list-none border-t border-gold/25 p-0 md:mt-14 md:grid md:grid-cols-4 md:border-t-0">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="flex gap-5 border-b border-gold/15 py-6 md:block md:border-b-0 md:border-l md:border-gold/20 md:px-8 md:py-2 md:first:border-l-0 md:first:pl-0"
            >
              <span
                aria-hidden
                className="shrink-0 font-serif text-5xl leading-none md:text-7xl"
                style={{
                  color: "transparent",
                  WebkitTextStroke: "1px color-mix(in oklab, var(--gold) 55%, transparent)",
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 md:mt-6">
                <h3 className="font-serif text-2xl leading-tight text-cream">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-[11px] uppercase tracking-[0.25em] text-gold/70">
          Gratuito · Sem registo · Em português
        </p>
      </div>
    </section>
  );
}

/* ---------------- ABOUT ---------------- */

function About() {
  return (
    <section id="sobre" className="relative z-[2] px-6 pb-20 pt-4 md:pb-28">
      <div className="mx-auto max-w-3xl border-t border-gold/25 pt-12 text-center md:pt-16">
        <p className="mb-5 text-[11px] uppercase tracking-[0.35em] text-gold/80">Quem escreve</p>
        <p className="font-serif text-2xl italic leading-snug text-cream/90 md:text-4xl">
          Viajamos devagar e voltamos com cadernos cheios. O que não valeu a pena fica de fora — o
          resto vem parar aqui.
        </p>
        <AuthorBlock />
        <p className="mt-10 font-hand text-2xl text-gold-soft">— Um abraço, O Postal</p>
      </div>
    </section>
  );
}
