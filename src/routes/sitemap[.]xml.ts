import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { lastmodFor } from "@/data/page-dates";

const BASE_URL = "https://opostal.pt";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/abordagem", changefreq: "monthly", priority: "0.8" },
          { path: "/roteiro-personalizado", changefreq: "monthly", priority: "0.8" },
          { path: "/privacidade", changefreq: "yearly", priority: "0.3" },
          {
            path: "/mercados-de-natal",
            lastmod: "2026-12-17",
            changefreq: "weekly",
            priority: "0.8",
          },
          {
            path: "/mercados-de-natal/viena",
            lastmod: "2026-11-20",
            changefreq: "weekly",
            priority: "0.8",
          },
          {
            path: "/mercados-de-natal/praga",
            lastmod: "2026-11-20",
            changefreq: "weekly",
            priority: "0.8",
          },
          {
            path: "/mercados-de-natal/budapeste",
            lastmod: "2026-11-20",
            changefreq: "weekly",
            priority: "0.8",
          },
          {
            path: "/mercados-de-natal/bruxelas",
            lastmod: "2026-12-17",
            changefreq: "weekly",
            priority: "0.8",
          },
          { path: "/praga", changefreq: "monthly", priority: "0.9" },
          { path: "/istambul", changefreq: "monthly", priority: "0.9" },
          { path: "/florenca", changefreq: "monthly", priority: "0.9" },
          { path: "/londres", changefreq: "monthly", priority: "0.9" },
          { path: "/paris", changefreq: "monthly", priority: "0.9" },
          { path: "/barcelona", changefreq: "monthly", priority: "0.9" },
          { path: "/viena", changefreq: "monthly", priority: "0.9" },
          { path: "/lisboa", changefreq: "monthly", priority: "0.9" },
          { path: "/budapeste", changefreq: "monthly", priority: "0.9" },
          { path: "/onde-ficar/praga", changefreq: "monthly", priority: "0.7" },
          { path: "/onde-ficar/lisboa", changefreq: "monthly", priority: "0.7" },
          { path: "/carimbos/praga", changefreq: "monthly", priority: "0.6" },
          { path: "/carimbos/istambul", changefreq: "monthly", priority: "0.6" },
          { path: "/carimbos/florenca", changefreq: "monthly", priority: "0.6" },
          { path: "/carimbos/londres", changefreq: "monthly", priority: "0.6" },
          { path: "/carimbos/paris", changefreq: "monthly", priority: "0.6" },
          { path: "/carimbos/barcelona", changefreq: "monthly", priority: "0.6" },
          { path: "/carimbos/viena", changefreq: "monthly", priority: "0.6" },
          { path: "/carimbos/lisboa", changefreq: "monthly", priority: "0.6" },
          { path: "/carimbos/budapeste", changefreq: "monthly", priority: "0.6" },
        ];
        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            (e.lastmod ?? lastmodFor(e.path))
              ? `    <lastmod>${e.lastmod ?? lastmodFor(e.path)}</lastmod>`
              : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );
        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
