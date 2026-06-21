import { SELECTOR_FAMILIES } from "./selectors";

/** A detected (but NOT yet modified) ad slot. */
export interface DetectedSlot {
  element: Element;
  /** Stable slot id from the page (e.g. the GPT div id) when available. */
  slotId: string | null;
  /** Selector family that matched — recorded as the detection `source`. */
  source: string;
  /** Rendered box, used later for layout-stable replacement (build PR-22). */
  size: { width: number; height: number };
}

/**
 * Find ad slots on the current page. Observe-only: this function never mutates
 * the DOM. Replacement lands in build PR-22; for the scaffold we only detect
 * and log, so we can confirm coverage on real pages safely.
 */
export function detectSlots(root: ParentNode = document): DetectedSlot[] {
  const seen = new Set<Element>();
  const slots: DetectedSlot[] = [];

  for (const family of SELECTOR_FAMILIES) {
    let matches: Element[];
    try {
      matches = Array.from(root.querySelectorAll(family.selector));
    } catch {
      // A malformed selector should never take the whole detector down.
      continue;
    }
    for (const el of matches) {
      if (seen.has(el)) continue;
      seen.add(el);
      const rect = el.getBoundingClientRect();
      slots.push({
        element: el,
        slotId: el.id || el.getAttribute("data-adunit") || null,
        source: family.id,
        size: { width: Math.round(rect.width), height: Math.round(rect.height) },
      });
    }
  }

  return slots;
}
