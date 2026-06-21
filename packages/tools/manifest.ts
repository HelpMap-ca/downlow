/**
 * The verified tool-package format — the heart of downlow's "ready for apps".
 *
 * A tool package turns a base model the user already downloaded into an app, by
 * bundling three things:
 *   1. an INFERENCE STRUCTURE — how the model is wired (input/output contract,
 *      optional pipeline steps);
 *   2. a PROVEN PROMPT — a system prompt that has been tested to actually work;
 *   3. GOLDEN EXAMPLES — input/expectation pairs that PROVE the prompt works.
 *
 * Everything is Apache-2.0. A tool may only claim `status: "verified"` when it
 * carries golden examples AND its base model has a confirmed permissive license
 * (so we never bless an app that stands on shaky-licensed weights).
 */

import { resolveModel } from "@downlow/model";

export type ToolCategory =
  | "bookkeeping"
  | "accessibility"
  | "creative"
  | "writing"
  | "education"
  | "privacy"
  | "other";

/** How much we trust this package today. */
export type VerificationStatus = "verified" | "community" | "experimental";

/** How the user gets the tool. */
export type Distribution = "tool-package" | "browser-extension";

export type IoFormat = "text" | "image" | "audio" | "table" | "json" | "captions";

export interface InferenceStructure {
  kind: "single-shot" | "pipeline";
  input: { description: string; format: IoFormat };
  output: { description: string; format: IoFormat };
  /** Ordered steps, for a pipeline. The "structure" the user can inspect. */
  steps?: string[];
}

/** One proof that the proven prompt does what it claims. */
export interface GoldenExample {
  name: string;
  input: string;
  /** Substrings the output must contain to count as a pass. Kept simple and
   *  inspectable on purpose — an honest, runnable bar, not a vibe. */
  expectContains: string[];
}

export interface ToolPackage {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: ToolCategory;
  /** Key into model.config.json — the base model this is proven against. */
  baseModel: string;
  /** The proven prompt. */
  systemPrompt: string;
  /** The structure (think inference). */
  inference: InferenceStructure;
  /** Examples that prove it works — the verification gate. */
  golden: GoldenExample[];
  license: "Apache-2.0";
  author: string;
  status: VerificationStatus;
  distribution: Distribution;
  /** How this tool plugs into map.ca, when it does. */
  mapTieIn?: string;
  /** For extension-distributed tools (e.g. noad). */
  homepage?: string;
}

/**
 * Validate a tool package. Returns a list of problems — empty means it's well
 * formed. This is the deterministic, honest gate the catalog and CI run.
 */
export function validateToolPackage(t: ToolPackage): string[] {
  const problems: string[] = [];
  const id = t.id || "(missing id)";

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id)) {
    problems.push(`${id}: id must be kebab-case`);
  }
  for (const field of ["name", "tagline", "description", "systemPrompt", "author"] as const) {
    if (!t[field] || !String(t[field]).trim()) problems.push(`${id}: ${field} is required`);
  }

  // Apache-2.0 only — the whole point of downlow.
  if (t.license !== "Apache-2.0") {
    problems.push(`${id}: license must be Apache-2.0 (got "${t.license}")`);
  }

  // The base model must exist and, for verified tools, be license-confirmed.
  let baseLicenseConfirmed = false;
  try {
    const m = resolveModel(t.baseModel);
    baseLicenseConfirmed = m.licenseConfirmed;
  } catch (e) {
    problems.push(`${id}: baseModel "${t.baseModel}" is not in model.config.json`);
  }

  if (!t.inference?.input?.format || !t.inference?.output?.format) {
    problems.push(`${id}: inference structure needs input and output formats`);
  }
  if (t.inference?.kind === "pipeline" && (!t.inference.steps || t.inference.steps.length === 0)) {
    problems.push(`${id}: a pipeline inference must list its steps`);
  }

  // "verified" is a claim that has to be earned.
  if (t.status === "verified") {
    if (t.golden.length === 0) {
      problems.push(`${id}: a verified tool must carry at least one golden example`);
    }
    if (!baseLicenseConfirmed) {
      problems.push(
        `${id}: cannot be verified on base model "${t.baseModel}" — its license is not confirmed permissive`,
      );
    }
    for (const g of t.golden) {
      if (!g.input?.trim() || g.expectContains.length === 0) {
        problems.push(`${id}: golden "${g.name}" needs an input and at least one expectation`);
      }
    }
  }

  return problems;
}

/** True when the package is well formed. */
export function isValid(t: ToolPackage): boolean {
  return validateToolPackage(t).length === 0;
}
