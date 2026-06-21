// Reads model.config.json — the single source of truth for which model noad
// runs. Swapping models never touches code; it edits that one file.
import config from "../../model.config.json";

export interface ModelRuntimeBrowser {
  runtime: string;
  repo: string;
  dtype: Record<string, string>;
}

export interface ModelRuntimeHelper {
  runtime: string;
  gguf: string;
  quant: string;
}

export interface ResolvedModel {
  id: string;
  label: string;
  license: string;
  licenseConfirmed: boolean;
  browser: ModelRuntimeBrowser;
  helper: ModelRuntimeHelper;
  promptTemplate: string;
}

type RawModels = Record<string, Omit<ResolvedModel, "id">>;

export function resolveModel(id: string): ResolvedModel {
  const models = config.models as unknown as RawModels;
  const m = models[id];
  if (!m) {
    throw new Error(
      `Unknown model "${id}". Known models: ${Object.keys(models).join(", ")}`,
    );
  }
  return { id, ...m };
}

/** The model currently selected by `active` in model.config.json. */
export function resolveActiveModel(): ResolvedModel {
  return resolveModel(config.active as string);
}

/** Every model configured in model.config.json — for the "LLMs" sidebar. */
export function listModels(): ResolvedModel[] {
  const models = config.models as unknown as RawModels;
  return Object.keys(models).map((id) => ({ id, ...models[id] }) as ResolvedModel);
}

/**
 * Guardrail for build PR-01 / release: refuse to ship a model whose license we
 * haven't confirmed. The default (Gemma) is flagged unconfirmed on purpose.
 */
export function assertShippableLicense(m: ResolvedModel): void {
  if (!m.licenseConfirmed) {
    throw new Error(
      `Model "${m.id}" has license "${m.license}" which is not yet confirmed permissive. ` +
        `Confirm it, or switch "active" to a verified Apache-2.0 model (qwen2.5-0.5b, smollm2-360m).`,
    );
  }
}
