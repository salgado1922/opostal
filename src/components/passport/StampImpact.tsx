import { stampStopFor } from "@/data/stamp-stops";
import { InkStamp } from "./InkStamp";
import { STAMP_STYLE, inkFor, stampDate } from "./stamps";

/* ---------------- Carimbo a cair, com salpico de tinta ---------------- */

const BLOBS: [number, number, number][] = [
  [-78, -34, 7],
  [-52, -76, 4],
  [10, -92, 5],
  [66, -62, 8],
  [92, -6, 4],
  [74, 52, 6],
  [22, 90, 5],
  [-40, 82, 7],
  [-90, 30, 4],
  [-104, -4, 2.5],
  [48, -98, 2.5],
  [104, 34, 2.5],
];

export function StampImpact({
  slug,
  city,
  title,
  verified,
}: {
  slug: string;
  city: string;
  title: string;
  verified: boolean;
}) {
  const st = stampStopFor(slug, title);
  const style = STAMP_STYLE[slug];
  const label = st?.label ?? title;
  return (
    <div
      aria-hidden
      className="stamp-impact pointer-events-none fixed inset-0 z-[80] grid place-items-center"
      style={{
        background:
          "radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--background) 88%, transparent) 0 22%, transparent 58%)",
      }}
    >
      <div className="relative grid place-items-center">
        {/* Folha do passaporte: a tinta lê-se como no papel, mesmo de noite na rua. */}
        <div
          className="absolute h-[272px] w-[272px] -rotate-3 rounded-[3px] shadow-postal"
          style={{
            backgroundColor: "var(--passport-paper)",
            backgroundImage: "var(--paper-grain)",
          }}
        />
        <svg
          viewBox="-120 -120 240 240"
          className="ink-splash absolute h-[262px] w-[262px]"
          style={{ color: inkFor(slug) }}
        >
          {BLOBS.map(([x, y, r], i) => (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={r}
              ry={r * 0.72}
              fill="currentColor"
              transform={`rotate(${(Math.atan2(y, x) * 180) / Math.PI} ${x} ${y})`}
            />
          ))}
        </svg>
        <div className="stamp-press">
          <InkStamp
            top={label.length > 16 ? `${label.slice(0, 15).trim()}…` : label}
            bottom={city}
            center={stampDate(new Date().toISOString()).split(" ").slice(0, 2).join(" ")}
            {...(st ? { icon: st.motif } : {})}
            ink={inkFor(slug)}
            shape={style?.shape ?? "circle"}
            size={196}
            tier={verified ? "verified" : "plain"}
          />
        </div>
      </div>
    </div>
  );
}
