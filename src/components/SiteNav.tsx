import { SmartImage } from "@/components/SmartImage";
import { usePassport } from "@/hooks/use-passport";
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import opostalHorizontalTransparent from "@/assets/brand/opostal-horizontal-transparent.png.asset.json";

const NAV_LINKS: { href: string; label: string }[] = [
  { href: "/#cidades", label: "Roteiros gratuitos" },
];

/** Selo de borracha: o sinal do passaporte, sempre junto ao link. */
function StampMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" strokeDasharray="1.6 2.1" opacity="0.75" />
      <circle cx="12" cy="12" r="6.6" />
      <path
        d="M12 8.6l1 2.4 2.4.3-1.8 1.7.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.7 2.4-.3z"
        strokeWidth="0.9"
      />
    </svg>
  );
}

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const passport = usePassport();
  const carimbos = useMemo(
    () => Object.values(passport).reduce((n, c) => n + Object.keys(c?.stamps ?? {}).length, 0),
    [passport],
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.5);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  // Menu aberto: foco no primeiro link, fecha com Escape ou ao tocar fora.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!(e.target instanceof Node) || navRef.current?.contains(e.target)) return;
      setOpen(false);
      // O toque dá foco ao que foi tocado (no telemóvel, só ao levantar o dedo);
      // depois disso devolvemo-lo ao botão do menu. Campos de escrita ficam com o foco.
      const restore = (ev: Event) => {
        window.clearTimeout(expire);
        const el = ev.target instanceof Element ? ev.target : null;
        if (el?.closest("input, textarea, select, [contenteditable='true']")) return;
        toggleRef.current?.focus({ preventScroll: true });
      };
      const expire = window.setTimeout(
        () => document.removeEventListener("click", restore, true),
        800,
      );
      document.addEventListener("click", restore, { capture: true, once: true });
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  /** Fecha depois de escolher um destino e devolve o foco ao botão do menu. */
  const closeMenu = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  const linkClass = scrolled
    ? "text-cream/70 hover:text-cream"
    : "text-shadow-postal text-cream/90 hover:text-cream";

  const passportClass = scrolled ? "text-gold-soft" : "text-shadow-postal text-gold";

  return (
    <nav
      ref={navRef}
      aria-label="Navegação principal"
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ease-out ${
        scrolled
          ? "border-b border-gold/15 bg-background/70 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-8">
        <Link
          to="/"
          aria-label="O Postal"
          className={`ml-1 inline-flex items-center transition duration-300 hover:scale-[1.01] hover:opacity-85 ${
            scrolled ? "" : "drop-shadow-postal"
          }`}
        >
          <SmartImage
            src={opostalHorizontalTransparent.url}
            alt="O Postal"
            priority
            className="h-8 w-auto object-contain md:h-10"
          />
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`text-xs uppercase tracking-[0.2em] transition-colors ${linkClass}`}
            >
              {l.label}
            </a>
          ))}

          <Link
            to="/passaporte"
            className={`group inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] transition-colors ${passportClass}`}
          >
            <StampMark className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-rotate-6" />
            <span className="border-b border-gold/50 pb-0.5 transition-colors group-hover:border-gold">
              O meu passaporte
            </span>
            {carimbos > 0 && (
              <span className="border border-gold/50 px-1.5 py-0.5 text-[10px] tracking-[0.14em] text-gold/90">
                {carimbos} {carimbos === 1 ? "carimbo" : "carimbos"}
              </span>
            )}
          </Link>

          <a href="/roteiro-personalizado" className="gold-link text-xs uppercase tracking-[0.2em]">
            Roteiro personalizado
          </a>
        </div>

        <button
          type="button"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          ref={toggleRef}
          aria-expanded={open}
          aria-controls="menu-movel"
          onClick={() => setOpen((v) => !v)}
          className={`icon-glass md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full ${linkClass}`}
        >
          {open ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div
          id="menu-movel"
          ref={panelRef}
          className="md:hidden border-t border-gold/15 bg-background/95 backdrop-blur-xl"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4">
            <Link
              to="/passaporte"
              onClick={closeMenu}
              className="mb-1 flex items-center gap-3 border-b border-gold/15 px-3 pb-4 text-xs uppercase tracking-[0.22em] text-gold"
            >
              <StampMark className="h-5 w-5 shrink-0" />
              <span className="border-b border-gold/50 pb-0.5">O meu passaporte</span>
              {carimbos > 0 && (
                <span className="border border-gold/50 px-1.5 py-0.5 text-[10px] tracking-[0.14em] text-gold/90">
                  {carimbos} {carimbos === 1 ? "carimbo" : "carimbos"}
                </span>
              )}
            </Link>

            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={closeMenu}
                className="px-3 py-3 text-xs uppercase tracking-[0.22em] text-cream/80 transition-colors hover:text-cream"
              >
                {l.label}
              </a>
            ))}
            <a
              href="/roteiro-personalizado"
              onClick={closeMenu}
              className="gold-link mt-2 inline-flex items-center px-3 py-2.5 text-[11px] uppercase tracking-[0.22em]"
            >
              Roteiro personalizado
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
