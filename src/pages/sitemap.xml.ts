import type { APIRoute } from "astro";
import { loadAllStates } from "../lib/data";

export const GET: APIRoute = () => {
  const origin = "https://fleetcostindex.com";
  const states = loadAllStates();
  const staticPaths = [
    "/",
    "/ucr-fee-calculator/",
    "/dot-mc-authority-startup-cost-calculator/",
    "/eld-dashcam-fleet-cost-calculator/",
    "/owner-operator-cost-per-mile-calculator/",
    "/trucking-insurance-minimums-calculator/",
    "/compare/motive-vs-samsara-vs-truckstop-vs-dat/",
    "/about/",
    "/disclosure/",
    "/privacy/",
    "/terms/",
    "/data/", "/compare/motive-vs-samsara/", "/updates/",
    "/embed/",
  ];
  const statePaths = states.map((s) => `/${s.slug}-ifta-fuel-tax-calculator/`);
  const allUrls = [...staticPaths, ...statePaths];
  const lastmod = "2026-12-20";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map((p) => `  <url><loc>${origin}${p}</loc><lastmod>${lastmod}</lastmod></url>`).join("\n")}
</urlset>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
