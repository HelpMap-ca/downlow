/**
 * The disclosure data model — noad's honesty backbone.
 *
 * Every fact on a transparency card is exactly one of three things, and it is
 * ALWAYS labelled. This module makes "unknown beats a guess" a type-level and
 * runtime guarantee: you cannot construct an `observed` field without naming the
 * real signal it came from.
 */

export type DisclosureStatus = "observed" | "inferred" | "unknown";

export const STATUS_LABEL: Record<DisclosureStatus, string> = {
  observed: "observed",
  inferred: "inferred",
  unknown: "unknown",
};

/** Where a fact came from — recorded so audit mode can trace every claim. */
export type SignalSource =
  | "dom"
  | "ads.txt"
  | "sellers.json"
  | "why-this-ad"
  | "iab"
  | "url-heuristic"
  | "catalog"
  | "llm-rephrase";

export interface DisclosureField {
  /** Human-readable value. Empty when status is `unknown`. */
  value: string;
  /** The signal this came from, or null when unknown. */
  source: SignalSource | null;
  /** 0..1 — how sure we are. Unknown is always 0. */
  confidence: number;
  status: DisclosureStatus;
}

export interface Disclosure {
  what: DisclosureField;
  who: DisclosureField;
  whereWhen: DisclosureField;
  why: DisclosureField;
  /** Raw signals behind this card, surfaced verbatim in audit mode. */
  provenance: ProvenanceSignal[];
}

export interface ProvenanceSignal {
  source: SignalSource;
  detail: string;
}

/** A field read from a real signal. Refuses to exist without a source. */
export function observed(
  value: string,
  source: SignalSource,
  confidence = 0.9,
): DisclosureField {
  if (!source) {
    throw new Error("observed() requires a real signal source — that is the point.");
  }
  if (!value) {
    // An empty observed value is a contradiction; fall back to honest unknown.
    return unknown();
  }
  return { value, source, confidence, status: "observed" };
}

/** A labelled guess from heuristics. Never masquerades as observed. */
export function inferred(
  value: string,
  source: SignalSource = "url-heuristic",
  confidence = 0.5,
): DisclosureField {
  return { value, source, confidence, status: "inferred" };
}

/** The honest default: we couldn't verify this. */
export function unknown(): DisclosureField {
  return { value: "", source: null, confidence: 0, status: "unknown" };
}

/** A blank disclosure — every field unknown until a signal fills it in. */
export function emptyDisclosure(): Disclosure {
  return {
    what: unknown(),
    who: unknown(),
    whereWhen: unknown(),
    why: unknown(),
    provenance: [],
  };
}
