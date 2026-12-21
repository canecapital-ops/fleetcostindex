import type { AffiliateVendor } from "./data";

export function buildOutboundUrl(vendor: AffiliateVendor, subId?: string): string {
  const base = vendor.trackingUrl || vendor.destinationUrl;
  if (!vendor.trackingUrl || !subId) {
    return base;
  }
  const url = new URL(base);
  url.searchParams.set(vendor.subIdParam || "subid", subId);
  return url.toString();
}
