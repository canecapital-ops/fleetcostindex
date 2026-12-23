import type { AffiliateVendor } from "./data";

export function buildOutboundUrl(vendor: AffiliateVendor, subId?: string): string {
  const base = vendor.trackingUrl || vendor.destinationUrl;
  if (!vendor.trackingUrl || !subId) {
    return base;
  }
  // Samsara partner link (approved by Alan Dec 23, 2026): keep the verified tracking URL verbatim, no subid appended.
  if (vendor.id === "samsara") {
    return vendor.trackingUrl.trim();
  }
  const url = new URL(base);
  url.searchParams.set(vendor.subIdParam || "subid", subId);
  return url.toString();
}
