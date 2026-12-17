import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { suggestCaption } from "@/lib/caption.functions";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight, Share2 } from "lucide-react";
import { CITIES } from "@/data/cities";
import { STAMP_STOPS, type StampStop } from "@/data/stamp-stops";
import {
  type Stamp,
  compressPhoto,
  setStampPhoto,
  stampWithPhoto,
  setStampCaption,
  addCityPhoto,
  removeCityPhoto,
  CITY_PHOTOS_MAX,
} from "@/lib/passport";
import { usePassport } from "@/hooks/use-passport";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { Passport } from "@/lib/passport";
import { InkStamp } from "./InkStamp";
import { BadgeSeal } from "./BadgeSeal";
import { STAMP_STYLE, inkFor, seeded, stampDate } from "./stamps";
import { Link } from "@tanstack/react-router";
import { XmasStamp } from "@/components/natal/XmasStamp";
import { XmasStampViewer } from "@/components/natal/XmasStampViewer";
import { XMAS_SEASON, isXmasSlug, type XmasSlug } from "@/data/natal-stamps";

const XMAS_PAGE: { slug: XmasSlug; city: string }[] = [
  { slug: "viena", city: "Viena" },
  { slug: "praga", city: "Praga" },
  { slug: "budapeste", city: "Budapeste" },
  { slug: "bruxelas", city: "Bruxelas" },
];

/** Página especial de Natal: os carimbos dos mercados da época. */
function XmasPage({ p }: { p: Passport }) {
  const got = XMAS_PAGE.filter((c) => p[c.slug]?.natal?.[XMAS_SEASON]).length;
  const [view, setView] = useState<(typeof XMAS_PAGE)[number]["slug"] | null>(null);
  const vc = XMAS_PAGE.find((c) => c.slug === view);
  const vs = vc ? p[vc.slug]?.natal?.[XMAS_SEASON] : undefined;
  return (
    <div
      className="relative h-full overflow-hidden px-6 pb-6 pt-5"
      style={{
        backgroundColor: "var(--passport-paper)",
        backgroundImage:
          "var(--paper-grain), radial-gradient(circle at 12% 8%, color-mix(in oklab, var(--holly-berry) 10%, transparent), transparent 35%), repeating-radial-gradient(circle at 50% 120%, transparent 0 9px, color-mix(in oklab, var(--passport-paper-shade) 55%, transparent) 9px 10px), linear-gradient(90deg, color-mix(in oklab, var(--passport-paper-shade) 70%, transparent), transparent 8%)",
        color: "var(--ink)",
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-2 border"
        style={{ borderColor: "color-mix(in oklab, var(--foil-mid) 75%, transparent)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[11px] border"
        style={{ borderColor: "color-mix(in oklab, var(--foil-mid) 40%, transparent)" }}
      />
      <div className="relative flex items-baseline justify-between text-[10px] uppercase tracking-[0.3em] opacity-70">
        <span>Vistos · Natal</span>
        <span>{XMAS_SEASON}</span>
      </div>
      <div className="mt-1 h-px opacity-30" style={{ background: "var(--ink)" }} />
      <p className="mt-4 font-serif text-4xl leading-none" style={{ color: "var(--stamp-natal)" }}>
        Natal
      </p>
      <p className="mt-1 text-[11px] uppercase tracking-[0.25em] opacity-70">
        Edição rara · só nos mercados ❄
      </p>
      <p className="mt-3 font-serif text-sm italic opacity-80">
        {got
          ? `${got} de ${XMAS_PAGE.length} mercados carimbados`
          : "Só se carimba dentro dos mercados"}
      </p>
      <div className="mt-3 grid grid-cols-2 justify-items-center gap-x-2 gap-y-1">
        {XMAS_PAGE.map((c, i) => {
          const s = p[c.slug]?.natal?.[XMAS_SEASON];
          const cls =
            "flex w-[110px] max-w-full flex-col items-center rounded-sm text-center transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ink)]";
          const inner = (
            <>
              <XmasStamp
                slug={c.slug}
                city={c.city}
                at={s?.at}
                rotate={s ? ([-9, 7, -4, 8][i] ?? 0) : 0}
                className="w-full"
              />
              <span className="mt-1 font-serif text-base leading-tight">{c.city}</span>
              <span className="line-clamp-2 max-w-full text-[9px] uppercase leading-tight tracking-[0.08em] opacity-60">
                {s ? s.market : "por carimbar"}
              </span>
            </>
          );
          return s ? (
            <button
              key={c.slug}
              type="button"
              onClick={() => setView(c.slug)}
              className={cls}
              aria-label={`Natal em ${c.city}, carimbado em ${s.market}. Ver em grande`}
            >
              {inner}
            </button>
          ) : (
            <Link
              key={c.slug}
              to="/mercados-de-natal/$cidade"
              params={{ cidade: c.slug }}
              aria-label={`Natal em ${c.city}, por carimbar`}
              className={cls}
            >
              {inner}
            </Link>
          );
        })}
      </div>
      {vc && vs && (
        <XmasStampViewer
          open
          onOpenChange={(o) => !o && setView(null)}
          slug={vc.slug}
          city={vc.city}
          at={vs.at}
          market={vs.market}
        />
      )}
    </div>
  );
}

function Cover() {
  return (
    <div
      className="relative flex h-full flex-col items-center justify-between px-8 py-12 text-center"
      style={{
        background:
          "radial-gradient(120% 90% at 30% 20%, var(--passport-cover), var(--passport-cover-deep))",
        color: "var(--gold)",
      }}
    >
      <div
        className="absolute inset-3 border"
        style={{ borderColor: "color-mix(in oklab, var(--gold) 45%, transparent)" }}
      />
      <p className="relative text-[11px] uppercase tracking-[0.5em]">República dos Postais</p>
      <div className="relative">
        <svg viewBox="0 0 120 120" width="110" aria-hidden className="mx-auto">
          <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="2" />
          <ellipse
            cx="60"
            cy="60"
            rx="22"
            ry="52"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <line x1="8" x2="112" y1="60" y2="60" stroke="currentColor" strokeWidth="1.2" />
          <path d="M14 38 H106 M14 82 H106" stroke="currentColor" strokeWidth="1" />
        </svg>
        <h3
          className="mt-6 font-serif text-4xl tracking-[0.1em] sm:text-5xl"
          style={{ textShadow: "0 1px 0 color-mix(in oklab, black 50%, transparent)" }}
        >
          PASSAPORTE
        </h3>
        <p className="mt-2 font-serif text-lg italic opacity-80">Passport · Passeport</p>
      </div>
      <p className="relative text-[11px] uppercase tracking-[0.5em]">O Postal</p>
    </div>
  );
}

function CityPage({
  slug,
  p,
  n,
  total,
  onOpen,
  onSeal,
}: {
  slug: string;
  p: Passport;
  n: number;
  total: number;
  onOpen: (o: Open) => void;
  onSeal: (slug: string) => void;
}) {
  const city = CITIES.find((c) => c.slug === slug)!;
  const cp = p[slug];
  const style = STAMP_STYLE[slug] ?? {
    shape: "circle" as const,
    motif: "✦",
    code: slug.slice(0, 3).toUpperCase(),
  };
  const entries = cp
    ? Object.entries(cp.stamps).sort((a, b) => a[1].at.localeCompare(b[1].at))
    : [];
  const ink = inkFor(slug);
  const confirmed = entries.filter(([, s]) => s.verified).length;
  const xs = isXmasSlug(slug) ? cp?.natal?.[XMAS_SEASON] : undefined;
  const [xview, setXview] = useState(false);
  return (
    <div
      className="relative h-full overflow-hidden px-6 pb-6 pt-5"
      style={{
        backgroundColor: "var(--passport-paper)",
        backgroundImage:
          "var(--paper-grain), repeating-radial-gradient(circle at 50% 120%, transparent 0 9px, color-mix(in oklab, var(--passport-paper-shade) 55%, transparent) 9px 10px), linear-gradient(90deg, color-mix(in oklab, var(--passport-paper-shade) 70%, transparent), transparent 8%)",
        color: "var(--ink)",
      }}
    >
      <div className="flex items-baseline justify-between text-[10px] uppercase tracking-[0.3em] opacity-70">
        <span>Vistos · Visas</span>
        <span>
          {n} / {total}
        </span>
      </div>
      <div className="mt-1 h-px opacity-30" style={{ background: "var(--ink)" }} />
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-serif text-4xl leading-none">{city.name}</p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.25em] opacity-70">{city.country}</p>
          <p className="mt-3 font-serif text-sm italic opacity-80">
            {entries.length
              ? `${entries.length} de ${cp!.total} carimbos · ${confirmed} confirmadas`
              : "Por carimbar"}
          </p>
          {isXmasSlug(slug) &&
            (xs ? (
              <button
                type="button"
                onClick={() => setXview(true)}
                aria-label={`Carimbo de Natal de ${city.name}, ganho no mercado de ${xs.market}. Ver em grande`}
                className="mt-3 flex w-full max-w-[210px] items-center gap-2.5 rounded-sm text-left transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ink)]"
              >
                <XmasStamp
                  slug={slug as XmasSlug}
                  city={city.name}
                  at={xs.at}
                  rotate={-3}
                  className="w-[42px] shrink-0"
                />
                <span className="min-w-0">
                  <span className="block text-[11px] uppercase leading-tight tracking-[0.1em] opacity-80">
                    Edição de Natal · rara
                  </span>
                  <span className="block truncate font-serif text-sm italic">
                    {xs.market} · {stampDate(xs.at)}
                  </span>
                </span>
              </button>
            ) : (
              <Link
                to="/mercados-de-natal/$cidade"
                params={{ cidade: slug as XmasSlug }}
                aria-label={`Carimbo de Natal de ${city.name}, por carimbar. Ver os mercados de Natal`}
                className="mt-3 flex w-full max-w-[210px] items-center gap-2.5 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ink)]"
              >
                <XmasStamp
                  slug={slug as XmasSlug}
                  city={city.name}
                  className="w-[42px] shrink-0"
                  still
                />
                <span className="min-w-0">
                  <span className="block text-[11px] uppercase leading-tight tracking-[0.1em] opacity-80">
                    Edição de Natal · rara
                  </span>
                  <span className="block font-serif text-sm italic leading-tight opacity-75">
                    Só no mercado
                  </span>
                </span>
              </Link>
            ))}
        </div>
        <button
          type="button"
          onClick={() => onSeal(slug)}
          aria-label={`Selo de ${city.name}. Ver em grande`}
          className="flex shrink-0 flex-col items-center rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ink)]"
        >
          <BadgeSeal
            title={city.name}
            glyph={style.motif}
            earned={entries.length >= 3}
            size={132}
            onPaper
          />
          {entries.length < 3 && (
            <p className="mt-1 max-w-[11ch] text-center text-[10px] uppercase tracking-[0.18em] opacity-60">
              {entries.length === 0
                ? "3 carimbos para colar"
                : `faltam ${3 - entries.length} para colar`}
            </p>
          )}
        </button>
      </div>

      <div className="relative mt-2 grid grid-cols-3 gap-x-2 gap-y-0">
        {(STAMP_STOPS[slug] ?? []).map((st) => {
          const s = cp?.stamps[st.title];
          const r = seeded(st.title);
          return (
            <button
              key={st.title}
              type="button"
              onClick={() => onOpen({ slug, stop: st, stamp: s })}
              aria-label={`${st.label}${s ? ", carimbado" : ", por carimbar"}. Ver carimbo`}
              className="flex justify-center rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ink)]"
              style={{
                transform: `translate(${(r - 0.5) * 12}px, ${(seeded(st.title + "y") - 0.5) * 10}px)`,
              }}
            >
              <InkStamp
                top={st.label.length > 16 ? `${st.label.slice(0, 15).trim()}…` : st.label}
                bottom={city.name}
                center={s ? stampDate(s.at).split(" ").slice(0, 2).join(" ") : ""}
                icon={st.motif}
                ink={ink}
                shape={style.shape}
                size={84}
                rotate={(r - 0.5) * 24}
                ghost={!s}
                tier={s?.verified ? "verified" : "plain"}
                photo={s?.photo}
              />
            </button>
          );
        })}
      </div>

      {xs && (
        <XmasStampViewer
          open={xview}
          onOpenChange={(o) => !o && setXview(false)}
          slug={slug as XmasSlug}
          city={city.name}
          at={xs.at}
          market={xs.market}
        />
      )}
    </div>
  );
}

export type Open = { slug: string; stop: StampStop; stamp?: Stamp };

function PhotoPick({ label, onFile }: { label: string; onFile: (dataUrl: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          try {
            onFile(await compressPhoto(f, 900));
          } finally {
            setBusy(false);
          }
        }}
      />
      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={busy}
        className="mt-5 inline-block min-h-11 font-serif text-base italic underline decoration-[color:var(--gold)] decoration-2 underline-offset-4 disabled:opacity-50"
      >
        {busy ? "A preparar a fotografia…" : label}
      </button>
    </>
  );
}

function MemoryCaption({
  slug,
  title,
  place,
  city,
  photo,
  saved,
}: {
  slug: string;
  title: string;
  place: string;
  city: string;
  photo: string;
  saved?: string;
}) {
  const suggest = useServerFn(suggestCaption);
  const [text, setText] = useState(saved ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [elements, setElements] = useState<string[]>([]);
  const ask = async () => {
    setBusy(true);
    setErr(null);
    try {
      const r = await suggest({ data: { image: photo, place, city } });
      if (r.error) setErr(r.error);
      else {
        setText(r.caption);
        setElements(r.elements);
      }
    } catch {
      setErr("Não foi possível sugerir uma legenda.");
    } finally {
      setBusy(false);
    }
  };
  // Primeira vez que a fotografia aparece sem legenda: sugere logo uma.
  useEffect(() => {
    if (!saved) void ask();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const dirty = text.trim() !== (saved ?? "");
  return (
    <div className="mt-4 text-left">
      {elements.length > 0 && (
        <p className="text-[10px] uppercase tracking-[0.2em] opacity-60">
          Na fotografia · {elements.join(" · ")}
        </p>
      )}
      <label className="sr-only" htmlFor={`cap-${title}`}>
        Legenda da memória
      </label>
      <textarea
        id={`cap-${title}`}
        value={busy && !text ? "" : text}
        onChange={(e) => setText(e.target.value)}
        placeholder={
          busy ? "A olhar para a tua fotografia…" : "Escreve uma legenda para esta memória"
        }
        rows={2}
        maxLength={160}
        className="mt-2 w-full resize-none border-0 border-b bg-transparent py-2 font-serif text-lg italic leading-snug outline-none focus:border-[color:var(--gold)]"
        style={{
          borderColor: "color-mix(in oklab, var(--ink) 30%, transparent)",
          fontSize: "16px",
        }}
      />
      {err && (
        <p className="mt-1 text-xs" role="alert">
          {err}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <button
          type="button"
          onClick={ask}
          disabled={busy}
          className="min-h-11 underline decoration-[color:var(--gold)] underline-offset-4 disabled:opacity-50"
        >
          {busy ? "A sugerir…" : text ? "Outra sugestão" : "Sugerir legenda"}
        </button>
        {dirty && text.trim() && (
          <button
            type="button"
            onClick={() => setStampCaption(slug, title, text)}
            className="min-h-11 font-medium underline decoration-[color:var(--gold)] decoration-2 underline-offset-4"
          >
            Guardar legenda
          </button>
        )}
        {!dirty && saved && <span className="opacity-60">Legenda guardada</span>}
      </div>
    </div>
  );
}

export function StampPreview({ open, onClose }: { open: Open | null; onClose: () => void }) {
  const live = usePassport();
  const stamp = open ? (live[open.slug]?.stamps[open.stop.title] ?? open.stamp) : undefined;
  if (open) open = { ...open, stamp };
  const city = open ? CITIES.find((c) => c.slug === open.slug) : undefined;
  const style = open ? STAMP_STYLE[open.slug] : undefined;
  return (
    <Dialog open={!!open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-h-[88dvh] max-w-sm overflow-y-auto overscroll-contain rounded-none border-0 p-8 text-center"
        style={{ backgroundColor: "var(--passport-paper)", color: "var(--ink)" }}
      >
        {open && city && style && (
          <>
            <div className="flex justify-center">
              <InkStamp
                top={open.stop.label}
                bottom={city.name}
                center={open.stamp ? stampDate(open.stamp.at) : ""}
                icon={open.stop.motif}
                ink={inkFor(open.slug)}
                shape={style.shape}
                size={250}
                rotate={-4}
                ghost={!open.stamp}
                tier={open.stamp?.verified ? "verified" : "plain"}
              />
            </div>
            <DialogTitle className="mt-4 font-serif text-3xl font-normal">
              {open.stop.label}
            </DialogTitle>
            <DialogDescription
              className="font-serif text-base italic"
              style={{ color: "var(--ink)" }}
            >
              {city.name} ·{" "}
              {open.stamp
                ? `${new Date(open.stamp.at).toLocaleString("pt-PT", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })} · ${open.stamp.via === "photo" ? "confirmado por fotografia" : open.stamp.verified ? "confirmado no local" : "sem confirmação"}`
                : "por carimbar — abre o modo de rua quando lá estiveres"}
            </DialogDescription>
            {open.stamp?.photo && (
              <p className="mt-5 text-[10px] uppercase tracking-[0.3em] opacity-70">
                A tua memória
              </p>
            )}
            {open.stamp?.photo && (
              <img
                src={open.stamp.photo}
                alt={`A tua fotografia em ${open.stop.label}`}
                className="mx-auto mt-5 w-full max-w-[16rem] rotate-1 border-[8px] border-[color:var(--cream)] shadow-md"
              />
            )}
            {open.stamp?.photo && (
              <MemoryCaption
                key={`${open.slug}:${open.stop.title}:${open.stamp.photo.length}`}
                slug={open.slug}
                title={open.stop.title}
                place={open.stop.label}
                city={city.name}
                photo={open.stamp.photo}
                saved={open.stamp.caption}
              />
            )}
            {open.stamp && (
              <div>
                <PhotoPick
                  label={open.stamp.photo ? "Trocar fotografia" : "Juntar uma fotografia"}
                  onFile={(d) => setStampPhoto(open!.slug, open!.stop.title, d)}
                />
              </div>
            )}
            {!open.stamp && (
              <div
                className="mt-6 border-t pt-5"
                style={{ borderColor: "color-mix(in oklab, var(--ink) 20%, transparent)" }}
              >
                <p className="font-serif text-lg">Já lá estiveste?</p>
                <p className="mt-1 text-sm opacity-75">
                  Junta uma fotografia tua da viagem. A fotografia é a prova — o carimbo fica
                  confirmado.
                </p>
                <PhotoPick
                  label="Carimbar com uma fotografia minha"
                  onFile={(d) => stampWithPhoto(open!.slug, open!.stop.title, d)}
                />
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function SealPreview({ slug, onClose }: { slug: string | null; onClose: () => void }) {
  const p = usePassport();
  const city = slug ? CITIES.find((c) => c.slug === slug) : undefined;
  const cp = slug ? p[slug] : undefined;
  const count = cp ? Object.keys(cp.stamps).length : 0;
  const earned = count >= 3;
  const photos = cp?.photos ?? [];
  const style = slug ? STAMP_STYLE[slug] : undefined;
  return (
    <Dialog open={!!slug} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-h-[88dvh] overscroll-contain max-w-sm overflow-y-auto rounded-none border-0 p-8 text-center"
        style={{ backgroundColor: "var(--passport-paper)", color: "var(--ink)" }}
      >
        {slug && city && (
          <>
            <div className="flex justify-center">
              <BadgeSeal
                title={city.name}
                glyph={style?.motif ?? "✦"}
                earned={earned}
                size={250}
                onPaper
              />
            </div>
            <DialogTitle className="mt-4 font-serif text-3xl font-normal">
              Selo de {city.name}
            </DialogTitle>
            <DialogDescription
              className="font-serif text-base italic"
              style={{ color: "var(--ink)" }}
            >
              {earned
                ? `Colado · ${count} de ${cp!.total} carimbos`
                : count === 0
                  ? "Junta 3 carimbos desta cidade para colar o selo."
                  : `Faltam ${3 - count} carimbos para colar o selo.`}
            </DialogDescription>
            {earned && (
              <>
                {photos.length > 0 && (
                  <>
                    <p className="mt-6 text-[10px] uppercase tracking-[0.3em] opacity-70">
                      Memórias de {city.name}
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      {photos.map((ph, i) => (
                        <figure
                          key={i}
                          className="relative"
                          style={{ transform: `rotate(${(seeded(slug + i) - 0.5) * 6}deg)` }}
                        >
                          <img
                            src={ph}
                            alt={`Memória ${i + 1} de ${city.name}`}
                            className="aspect-square w-full border-[6px] border-[color:var(--cream)] object-cover shadow-md"
                          />
                          <button
                            type="button"
                            onClick={() => removeCityPhoto(slug, i)}
                            aria-label={`Retirar memória ${i + 1}`}
                            className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full text-sm"
                            style={{ background: "var(--ink)", color: "var(--passport-paper)" }}
                          >
                            ×
                          </button>
                        </figure>
                      ))}
                    </div>
                  </>
                )}
                {photos.length < CITY_PHOTOS_MAX ? (
                  <PhotoPick
                    label={
                      photos.length ? "Juntar mais uma fotografia" : "Juntar fotografias da viagem"
                    }
                    onFile={(d) => addCityPhoto(slug, d)}
                  />
                ) : (
                  <p className="mt-5 text-xs italic opacity-70">
                    Máximo de {CITY_PHOTOS_MAX} memórias por cidade.
                  </p>
                )}
              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Largura mínima (px) para a qual as páginas do passaporte são desenhadas. */
const SHEET_MIN = 350;

/**
 * Passaporte em livro: capa e uma página de vistos por cidade.
 * Folheia-se a arrastar (telemóvel), com as setas do ecrã ou do teclado.
 * A folha roda sobre a lombada e deixa ver a página seguinte por baixo.
 */
export function PassportBook({
  p,
  onSharePage,
}: {
  p: Passport;
  /** Só no passaporte da própria pessoa: partilhar a página aberta como imagem. */
  onSharePage?: (slug: string) => void;
}) {
  const reduce = useReducedMotion();
  const cities = CITIES.filter((c) => c.status === "ready").map((c) => c.slug);
  const pages = ["cover", ...cities, "natal"];
  const last = pages.length - 1;
  const [page, setPage] = useState(0);
  // Folha a virar: 1 = para a frente (sai a página atual), -1 = para trás (volta a anterior).
  const [turn, setTurn] = useState<1 | -1 | null>(null);
  const dirMv = useMotionValue<number>(1);
  const progress = useMotionValue(0);
  const busy = useRef(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ x: number; y: number; dir: 1 | -1 | 0 | null } | null>(null);
  const [openStamp, setOpenStamp] = useState<Open | null>(null);
  const [openSeal, setOpenSeal] = useState<string | null>(null);
  // As páginas são desenhadas para um livro com pelo menos SHEET_MIN px de largura;
  // em ecrãs mais estreitos a folha inteira encolhe, em vez de cortar carimbos.
  const [fit, setFit] = useState(1);
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setFit(Math.min(1, el.clientWidth / SHEET_MIN));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 0 = folha assente, 1 = folha virada para o outro lado.
  const angle = useTransform([progress, dirMv], ([v = 0, d = 1]: number[]) =>
    d === 1 ? v : 1 - v,
  );
  const rotateY = useTransform(angle, (a) => -105 * a);
  const leafOpacity = useTransform(angle, (a) =>
    a < 0.72 ? 1 : Math.max(0, 1 - (a - 0.72) / 0.28),
  );
  const shade = useTransform(angle, (a) => 0.35 * (1 - a));
  const flat = useMotionValue(0);
  const solid = useMotionValue(1);

  useEffect(() => {
    if (turn === null) progress.set(0);
  }, [turn, progress]);

  const begin = (dir: 1 | -1) => {
    dirMv.set(dir);
    progress.set(0);
    setTurn(dir);
  };
  const settle = (dir: 1 | -1, complete: boolean) => {
    busy.current = true;
    const left = complete ? 1 - progress.get() : progress.get();
    animate(progress, complete ? 1 : 0, {
      duration: 0.12 + 0.45 * left,
      ease: [0.3, 0.7, 0.2, 1],
    }).then(() => {
      if (complete) setPage((pg) => Math.max(0, Math.min(last, pg + dir)));
      setTurn(null);
      busy.current = false;
    });
  };
  const go = (to: number) => {
    const n = Math.max(0, Math.min(last, to));
    if (n === page || busy.current) return;
    if (reduce || Math.abs(n - page) > 1) {
      setPage(n);
      return;
    }
    const dir = n > page ? 1 : -1;
    begin(dir);
    settle(dir, true);
  };

  const leafIdx = turn === null ? null : turn === 1 ? page : page - 1;
  const baseIdx = turn === 1 ? page + 1 : page;
  // Sempre por ordem de página, para a página aberta nunca mudar de sítio no DOM.
  const layers = (leafIdx === null ? [baseIdx] : [leafIdx, baseIdx]).sort((x, y) => x - y);
  const current = pages[page] ?? "cover";
  const nameOf = (pg: string) =>
    pg === "cover" ? "Capa" : pg === "natal" ? "Natal" : CITIES.find((c) => c.slug === pg)?.name;
  const label = nameOf(current);
  const isCity = current !== "cover" && current !== "natal";
  const stampCount = isCity ? Object.keys(p[current]?.stamps ?? {}).length : 0;

  const renderPage = (idx: number) => (
    <div
      className="h-full w-full origin-top-left"
      style={
        fit < 1
          ? {
              width: `${100 / fit}%`,
              height: `${100 / fit}%`,
              transform: `scale(${fit})`,
            }
          : undefined
      }
    >
      {renderSheet(idx)}
    </div>
  );
  const renderSheet = (idx: number) => {
    const pg = pages[idx] ?? "cover";
    return pg === "cover" ? (
      <Cover />
    ) : pg === "natal" ? (
      <XmasPage p={p} />
    ) : (
      <CityPage
        slug={pg}
        p={p}
        n={idx}
        total={cities.length}
        onOpen={setOpenStamp}
        onSeal={setOpenSeal}
      />
    );
  };

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <StampPreview open={openStamp} onClose={() => setOpenStamp(null)} />
      <SealPreview slug={openSeal} onClose={() => setOpenSeal(null)} />
      <div
        ref={boxRef}
        className="relative aspect-[5/7] w-full touch-pan-y [perspective:1600px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        onTouchStart={(e) => {
          const t = e.touches[0];
          drag.current = t && !busy.current ? { x: t.clientX, y: t.clientY, dir: null } : null;
        }}
        onTouchMove={(e) => {
          const d = drag.current;
          const t = e.touches[0];
          if (!d || !t || reduce) return;
          const dx = t.clientX - d.x;
          const dy = t.clientY - d.y;
          if (d.dir === null) {
            if (Math.abs(dx) < 10) return;
            if (Math.abs(dx) < Math.abs(dy) * 1.2) {
              d.dir = 0; // gesto vertical: deixa a página rolar
              return;
            }
            const dir = dx < 0 ? 1 : -1;
            if ((dir === 1 && page >= last) || (dir === -1 && page <= 0)) {
              d.dir = 0;
              return;
            }
            d.dir = dir;
            begin(dir);
          }
          if (d.dir === 0) return;
          const w = boxRef.current?.clientWidth ?? 320;
          progress.set(Math.max(0, Math.min(1, ((-dx * d.dir) / w) * 1.2)));
        }}
        onTouchEnd={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          if (d.dir === 1 || d.dir === -1) {
            settle(d.dir, progress.get() > 0.28);
            return;
          }
          // Menos movimento: sem arrastar a folha, um gesto largo muda de página.
          const t = e.changedTouches[0];
          if (reduce && t) {
            const dx = t.clientX - d.x;
            if (Math.abs(dx) > 50) go(page + (dx < 0 ? 1 : -1));
          }
        }}
        onTouchCancel={() => {
          const d = drag.current;
          drag.current = null;
          if (d && (d.dir === 1 || d.dir === -1)) settle(d.dir, false);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(page + 1);
          if (e.key === "ArrowLeft") go(page - 1);
          if (e.key === "Home") go(0);
          if (e.key === "End") go(last);
        }}
        tabIndex={0}
        role="group"
        aria-roledescription="livro"
        aria-label={`Passaporte, página ${page + 1} de ${pages.length}: ${label}. Setas para folhear.`}
      >
        {/* páginas por baixo, a dar espessura */}
        <div
          className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-r-md"
          style={{ background: "var(--passport-paper-shade)" }}
        />
        <div
          className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-r-md"
          style={{ background: "var(--passport-paper)" }}
        />
        {/*
          Página assente e folha a virar são irmãs com chave própria e ficam sempre
          montadas: se a página tocada fosse recriada ao começar a virar, o dedo
          perdia o alvo e o gesto morria a meio.
        */}
        {layers.map((idx) => {
          const isLeaf = idx === leafIdx;
          return (
            <motion.div
              key={pages[idx]}
              aria-hidden={isLeaf && turn !== null ? true : undefined}
              className={`absolute inset-0 overflow-hidden rounded-r-md shadow-[0_24px_50px_-24px_rgba(0,0,0,0.9)] ${
                turn === null ? "" : "pointer-events-none"
              } ${isLeaf ? "z-[2] will-change-transform" : ""}`}
              style={{
                transformOrigin: "left center",
                rotateY: isLeaf ? rotateY : flat,
                opacity: isLeaf ? leafOpacity : solid,
              }}
            >
              {renderPage(idx)}
              {turn !== null && !isLeaf && (
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-black"
                  style={{ opacity: shade }}
                />
              )}
            </motion.div>
          );
        })}
      </div>
      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => go(page - 1)}
          disabled={page === 0}
          aria-label="Página anterior"
          className="grid h-12 w-12 place-items-center text-gold disabled:opacity-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
        >
          <ChevronLeft aria-hidden className="h-6 w-6" />
        </button>
        <p className="font-serif text-lg italic text-cream/80" aria-live="polite">
          {label}
        </p>
        <button
          type="button"
          onClick={() => go(page + 1)}
          disabled={page === last}
          aria-label="Página seguinte"
          className="grid h-12 w-12 place-items-center text-gold disabled:opacity-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
        >
          <ChevronRight aria-hidden className="h-6 w-6" />
        </button>
      </div>
      <div className="mt-1 flex justify-center">
        {pages.map((pg, i) => (
          <button
            key={pg}
            type="button"
            onClick={() => go(i)}
            aria-label={nameOf(pg)}
            aria-current={i === page ? "true" : undefined}
            className="grid h-11 max-w-7 flex-1 place-items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
          >
            <span
              className={`block h-1 rounded-full transition-all ${i === page ? "w-4 bg-gold" : "w-1 bg-cream/35"}`}
            />
          </button>
        ))}
      </div>
      {onSharePage && isCity && (
        <div className="mt-5 flex justify-center">
          {stampCount > 0 ? (
            <button
              type="button"
              onClick={() => onSharePage(current)}
              className="inline-flex min-h-[48px] items-center gap-2 border border-gold/50 px-5 font-serif text-lg italic text-gold hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
            >
              <Share2 className="h-4 w-4" aria-hidden />
              Partilhar esta página
            </button>
          ) : (
            <p className="text-center text-sm text-cream/60">
              Carimba uma paragem em {label} para poderes partilhar esta página.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
