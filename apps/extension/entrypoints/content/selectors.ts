/**
 * Ad-slot selector families. This list is DATA, not logic — in build PR-60 it
 * becomes catalog-driven (fetched, signed, community-improvable). Keeping it as
 * a plain array now means the detector never has to change when coverage grows.
 */
export interface SelectorFamily {
  /** Stable id for the family — also the `source` recorded on a detection. */
  id: string;
  /** Human label shown in audit mode. */
  label: string;
  /** CSS selector that finds candidate slots. */
  selector: string;
}

export const SELECTOR_FAMILIES: SelectorFamily[] = [
  {
    id: "gpt",
    label: "Google Publisher Tag",
    selector: '[id^="div-gpt-ad"], [id^="google_ads_"]',
  },
  {
    id: "adsense",
    label: "Google AdSense",
    selector: "ins.adsbygoogle",
  },
  {
    id: "prebid",
    label: "Prebid.js slot",
    selector: "[data-adunit], [data-google-query-id]",
  },
  {
    id: "iab-iframe",
    label: "Ad network iframe (common host)",
    // Matched loosely; the extractor (build PR-31) confirms the host.
    selector:
      'iframe[src*="doubleclick.net"], iframe[src*="googlesyndication.com"], iframe[src*="adnxs.com"], iframe[src*="amazon-adsystem.com"]',
  },
  {
    id: "aria-ad",
    label: "Region labelled as advertisement",
    selector: '[aria-label="Advertisement" i], [aria-label="Ad" i]',
  },
];
