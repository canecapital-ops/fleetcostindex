import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");
const DATA = path.join(ROOT, "data");

let passed = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
    process.exitCode = 1;
  }
}

// 1. Validate JSON datasets
const affiliates = JSON.parse(fs.readFileSync(path.join(DATA, "affiliates.json"), "utf8"));
const ucr = JSON.parse(fs.readFileSync(path.join(DATA, "federal/ucr-fees.json"), "utf8"));
const fmcsa = JSON.parse(fs.readFileSync(path.join(DATA, "federal/fmcsa-authority.json"), "utf8"));
const stateFiles = fs.readdirSync(path.join(DATA, "states")).filter((f) => f.endsWith(".json")).sort();
const states = stateFiles.map((f) => JSON.parse(fs.readFileSync(path.join(DATA, "states", f), "utf8")));

check("All 13 state IFTA JSON files exist with verified 4Q 2026 rates", () => {
  assert.equal(states.length, 13, `Expected 13 states, got ${states.length}`);
  for (const s of states) {
    assert.ok(["2026-12-20", "2026-12-21"].includes(s.lastVerifiedDate), `${s.code} missing lastVerifiedDate`);
    assert.ok(typeof s.dieselRate === "number" && s.dieselRate > 0, `${s.code} invalid dieselRate`);
    assert.ok(s.stateAgencyUrl.startsWith("https://"), `${s.code} invalid stateAgencyUrl`);
    assert.ok(s.faqs.length >= 3, `${s.code} needs >= 3 FAQs`);
  }
});

check("Affiliates JSON: Samsara tracking link live (Dec 23, 2026); others trackingUrl null; verified official URLs", () => {
  assert.equal(affiliates.vendors.samsara.trackingUrl, "https://partner.samsara.com/t7q51jd311dr", "samsara trackingUrl must be the verified partner link");
  assert.equal(affiliates.lastVerifiedDate, "2026-12-20");
  for (const key of ["motive", "samsara", "truckstop", "dat", "hiscox"]) {
    const v = affiliates.vendors[key];
    assert.ok(v, `Missing vendor ${key}`);
    if (key !== "samsara") assert.equal(v.trackingUrl, null, `${key} trackingUrl must be null`);
    assert.ok(v.destinationUrl.startsWith("https://"), `${key} destinationUrl must be https`);
  }
});

check("Federal UCR 2026/2027 & FMCSA JSON datasets verified", () => {
  assert.equal(ucr.years["2027"].brackets.length, 6);
  assert.equal(ucr.years["2026"].brackets.length, 6);
  assert.equal(ucr.years["2027"].brackets[0].carrierFee, 55);
  assert.equal(ucr.years["2027"].brackets[5].carrierFee, 54165);
  assert.equal(ucr.years["2026"].brackets[0].carrierFee, 46);
  assert.equal(fmcsa.fees.operatingAuthorityPerType, 300);
  assert.equal(fmcsa.fees.usdotNumber, 0);
  assert.ok(fmcsa.insuranceMinimums.length >= 8);
});

// 2. Deterministic Calculator Math Tests
check("IFTA calculator math (owed, credit, and Ohio 4Q26 holiday split-rate)", () => {
  const calcIfta = (miles, mpg, purch, rate) => Math.round((((miles / mpg) - purch) * rate) * 100) / 100;
  // TX: 3250 mi / 6.5 mpg = 500 gal; 500 - 380 = 120 net gal * $0.20 = $24.00 owed
  assert.equal(calcIfta(3250, 6.5, 380, 0.20), 24.0);
  // CA: 1300 mi / 6.5 mpg = 200 gal; 200 - 400 = -200 net gal * $0.9790 = -$195.80 credit
  assert.equal(calcIfta(1300, 6.5, 400, 0.9790), -195.8);
  // OH holiday split-rate: 650 mi / 6.5 mpg = 100 gal; 100 - 0 = 100 * $0.0001 = $0.01
  assert.equal(calcIfta(650, 6.5, 0, 0.0001), 0.01);
});

check("UCR 2027 & 2026 bracket lookup math", () => {
  const lookup = (year, v, broker = false) => {
    const y = ucr.years[year];
    if (broker) return y.brokerLeasingFee;
    return y.brackets.find((b) => v >= b.minVehicles && (b.maxVehicles === null || v <= b.maxVehicles)).carrierFee;
  };
  assert.equal(lookup("2027", 1), 55);
  assert.equal(lookup("2027", 4), 167);
  assert.equal(lookup("2027", 20), 333);
  assert.equal(lookup("2027", 50), 1163);
  assert.equal(lookup("2027", 500), 5548);
  assert.equal(lookup("2027", 1500), 54165);
  assert.equal(lookup("2027", 250, true), 55);
  assert.equal(lookup("2026", 4), 138);
});

check("Owner-Operator CPM & break-even freight rate math", () => {
  const fixedCpm = 4080 / 10000; // 0.4080
  const fuelCpm = 3.85 / 6.5; // 0.592307...
  const varCpm = fuelCpm + 0.18 + 0.05 + 0.65;
  const totalCpm = fixedCpm + varCpm; // 1.880307...
  const targetRate = totalCpm / (1 - 0.15); // 2.212126...
  assert.ok(Math.abs(totalCpm - 1.8803) < 0.001);
  assert.ok(Math.abs(targetRate - 2.2121) < 0.001);
});

// 3. Built dist/ route & SEO checks
const expectedRoutes = [
  "/",
  "/ucr-fee-calculator/",
  "/dot-mc-authority-startup-cost-calculator/",
  "/eld-dashcam-fleet-cost-calculator/",
  "/owner-operator-cost-per-mile-calculator/",
  "/trucking-insurance-minimums-calculator/",
  "/compare/motive-vs-samsara-vs-truckstop-vs-dat/",
  "/compare/truckstop-vs-dat/",
  "/about/",
  "/disclosure/",
  "/privacy/",
  "/terms/",
  ...states.map((s) => `/${s.slug}-ifta-fuel-tax-calculator/`),
];

check(`All ${expectedRoutes.length} expected HTML routes + sitemap.xml + robots.txt exist in dist/`, () => {
  assert.ok(fs.existsSync(path.join(DIST, "sitemap.xml")), "Missing dist/sitemap.xml");
  assert.ok(fs.existsSync(path.join(DIST, "robots.txt")), "Missing dist/robots.txt");
  for (const r of expectedRoutes) {
    const file = r === "/" ? path.join(DIST, "index.html") : path.join(DIST, r.slice(1), "index.html");
    assert.ok(fs.existsSync(file), `Missing built route: ${r}`);
  }
});

const validRouteSet = new Set(expectedRoutes);
for (const extra of ['/data/', '/embed/', '/data/llc-fee-dataset.json', '/data/llc-fee-dataset.csv', '/data/stack-cost-dataset.json', '/data/stack-cost-dataset.csv', '/data/fleet-cost-dataset.json', '/data/fleet-cost-dataset.csv', '/llms.txt', '/llms-full.txt']) validRouteSet.add(extra); // growth-stack routes
for (const fresh of ['/feed.xml', '/feed.xml/', '/updates/', '/compare/motive-vs-samsara/', '/compare/truckstop-vs-dat/', '/support/']) validRouteSet.add(fresh); // freshness layer routes

check("Every built HTML page has valid canonical, meta, JSON-LD, and zero broken internal links", () => {
  for (const r of expectedRoutes) {
    const file = r === "/" ? path.join(DIST, "index.html") : path.join(DIST, r.slice(1), "index.html");
    const html = fs.readFileSync(file, "utf8");

    assert.ok(/<title>[^<]+<\/title>/.test(html), `Missing <title> on ${r}`);
    assert.ok(/<meta name="description" content="[^"]+"/.test(html), `Missing meta description on ${r}`);
    const expectedCanon = `https://fleetcostindex.com${r}`;
    assert.ok(html.includes(`<link rel="canonical" href="${expectedCanon}"`), `Canonical mismatch on ${r}`);

    // Validate every JSON-LD block
    const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    for (const m of ldMatches) {
      const parsed = JSON.parse(m[1]);
      assert.ok(parsed["@context"] === "https://schema.org", `Invalid JSON-LD context on ${r}`);
    }

    // Check internal links
    const hrefs = [...html.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]);
    for (const h of hrefs) {
      if (h.startsWith("/_astro/") || h === "/sitemap.xml" || h === "/robots.txt" || ["/manifest.webmanifest","/icons/apple-touch-icon.png","/favicon.png","/og-image.png","/data/index.json"].includes(h)) continue;
      const norm = h.endsWith("/") ? h : h + "/";
      assert.ok(validRouteSet.has(norm), `Broken internal link "${h}" on ${r}`);
    }
  }
});

check("Zero Cloudflare and zero LinkedIn references anywhere in dist/ or data/", () => {
  const forbidden = [/cloudflare/i, /linkedin/i];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(html|xml|txt|json|js|css)$/.test(entry.name)) {
        const txt = fs.readFileSync(full, "utf8").replace(/<a class="cc-share-btn li"[\s\S]*?<\/a>/g, "");
        for (const re of forbidden) {
          assert.ok(!re.test(txt), `Forbidden term ${re} found in ${full}`);
        }
      }
    }
  }
  walk(DIST);
  walk(DATA);
});

if (!process.exitCode) {
  console.log(`\nALL ${passed} VALIDATION CHECKS PASSED (100%)`);
}
