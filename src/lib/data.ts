import fs from "node:fs";
import path from "node:path";

export interface AffiliateVendor {
  id: string;
  name: string;
  category: string;
  tagline: string;
  destinationUrl: string;
  trackingUrl: string | null;
  subIdParam: string;
  pricingSummary: string;
  highlights: string[];
  ctaLabel: string;
  officialSourceUrl: string;
}

export interface AffiliatesData {
  lastVerifiedDate: string;
  ownerEntity: string;
  subIdParamDefault: string;
  vendors: Record<string, AffiliateVendor>;
}

export interface UcrBracket {
  code: string;
  label: string;
  minVehicles: number;
  maxVehicles: number | null;
  carrierFee: number;
  brokerFee: number;
}

export interface UcrFeesData {
  lastVerifiedDate: string;
  sourceName: string;
  sourceUrl: string;
  federalRegisterNote: string;
  years: Record<string, {
    effectiveDate: string;
    dueBefore: string;
    brokerLeasingFee: number;
    brackets: UcrBracket[];
  }>;
}

export interface InsuranceMinimum {
  id: string;
  entityType: string;
  vehicleType: string;
  bipdMinimum: number;
  cargoMinimum: number;
  suretyBondMinimum: number;
  forms: string;
  cfr: string;
  marketNote: string;
}

export interface FmcsaAuthorityData {
  lastVerifiedDate: string;
  sources: {
    operatingAuthorityFee: string;
    insuranceRequirements: string;
    processAgentsBoc3: string;
  };
  fees: {
    usdotNumber: number;
    operatingAuthorityPerType: number;
    nameChange: number;
    authorityReinstatement: number;
    boc3TypicalRange: { low: number; default: number; high: number };
    boc3Note: string;
  };
  insuranceMinimums: InsuranceMinimum[];
}

export interface StateIftaData {
  slug: string;
  code: string;
  name: string;
  quarter: string;
  iftaMatrixUpdated: string;
  lastVerifiedDate: string;
  dieselRate: number;
  gasolineRate: number | null;
  surchargeRate: number;
  splitRateNote: string | null;
  alternateDieselRate?: {
    label: string;
    rate: number;
    effectiveRange: string;
  } | null;
  iftaSourceUrl: string;
  stateAgencyName: string;
  stateAgencyUrl: string;
  irpNote: string;
  fuelPermitNote: string;
  corridorHighlights: string;
  faqs: { q: string; a: string }[];
}

const DATA_DIR = path.resolve(process.cwd(), "data");

export function loadAffiliates(): AffiliatesData {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, "affiliates.json"), "utf8"));
}

export function loadUcrFees(): UcrFeesData {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, "federal/ucr-fees.json"), "utf8"));
}

export function loadFmcsaAuthority(): FmcsaAuthorityData {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, "federal/fmcsa-authority.json"), "utf8"));
}

export function loadAllStates(): StateIftaData[] {
  const dir = path.join(DATA_DIR, "states");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  return files
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as StateIftaData)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getStateBySlug(slug: string): StateIftaData | undefined {
  return loadAllStates().find((s) => s.slug === slug);
}
