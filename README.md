# FleetCostIndex.com — Commercial Fleet, DOT/MC Authority & IFTA Compliance Directory

**Entity:** Cane Capital LLC  
**Selected Domain:** `fleetcostindex.com` (Backups: `truckingcostindex.com`, `carriercomplianceindex.com`)  
**Stack:** Astro (static HTML export) • Porkbun (Domain & DNS) • GitHub • Vercel or GitHub Pages • Google Search Console & Bing IndexNow  
**Zero Cloudflare:** No Cloudflare DNS, Pages, CDN, or Analytics anywhere.

---

## Included Seed Pages (21 Pages)

- **Homepage (`/`):** Instant IFTA, UCR, and DOT/MC startup quick-calculators + 10-state 4Q 2026 IFTA diesel tax table.
- **10 State IFTA Fuel Tax & Compliance Calculators (`/[state]-ifta-fuel-tax-calculator/`):** TX, CA, FL, IL, OH (including 4Q 2026 holiday split-rate toggle), PA, GA, IN, TN, NC.
- **5 Federal Authority & Fleet Cost Calculators:**
  - `/ucr-fee-calculator/` (2026 & 2027 UCR brackets from `plan.ucr.gov`)
  - `/dot-mc-authority-startup-cost-calculator/` (FMCSA $300 filing + BOC-3 + UCR + insurance)
  - `/eld-dashcam-fleet-cost-calculator/` (Motive vs. Samsara 1–3 yr TCO modeler)
  - `/owner-operator-cost-per-mile-calculator/` (Fixed + variable CPM & break-even freight rate)
  - `/trucking-insurance-minimums-calculator/` (49 CFR Part 387 BIPD/cargo/bond minimums)
- **1 Flagship Fleet Stack Comparison Matrix:** `/compare/motive-vs-samsara-vs-truckstop-vs-dat/`
- **4 Trust & Legal Pages:** `/about/`, `/disclosure/`, `/privacy/`, `/terms/`
- **SEO Assets:** `/sitemap.xml`, `/robots.txt`, JSON-LD (`WebSite`, `SoftwareApplication`, `FAQPage`, `BreadcrumbList`).

---

## Local Build & Validation

```bash
npm install
npm run build
npm run validate
```

---

## Deployment (Vercel or GitHub Pages — Zero Cloudflare)

### Option A: Vercel (Recommended, $0/mo Free Tier)
1. Push this repository to GitHub under Cane Capital LLC.
2. Import the GitHub repo in Vercel (Framework Preset: **Astro**, Build Command: `npm run build`, Output Directory: `dist`).
3. Register `fleetcostindex.com` on **Porkbun** (~$11/yr, free WHOIS privacy & DNS).
4. Point Porkbun DNS `A` record (`76.76.21.21`) and `www` `CNAME` (`cname.vercel-dns.com`) to Vercel for automatic SSL.

### Option B: GitHub Pages ($0/mo Free Tier)
1. Add a GitHub Actions workflow using `withastro/action@v3` to build and deploy `dist/` to GitHub Pages.
2. Point Porkbun DNS `A` records to GitHub Pages IPs and configure `fleetcostindex.com` as the custom domain.

### Indexing & Affiliate Activation (Day 2)
1. Verify `fleetcostindex.com` in **Google Search Console** and **Bing Webmaster Tools**, then submit `https://fleetcostindex.com/sitemap.xml`.
2. Activate **IndexNow** key file in `public/` to ping Bing/ChatGPT Search/Perplexity on every nightly deploy.
3. Once affiliate applications (Motive, Truckstop, DAT, Hiscox) are approved, populate `trackingUrl` in `data/affiliates.json`; all CTA links automatically append SubID attribution.

---

## Nightly Publishing Workflow (1 Page / Night)

1. Add a new verified state JSON file under `data/states/<code-lower>.json` (using official IFTA, Inc. quarterly tax matrix rates and state DOR portal URLs) — Astro automatically generates `/[state]-ifta-fuel-tax-calculator/` and updates `sitemap.xml`, the homepage table, and cross-links.
2. Run `npm run build && npm run validate`.
3. Commit and push to `main` to trigger automatic static deployment.
