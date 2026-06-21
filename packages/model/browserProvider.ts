import type {
  ChatMessage,
  GenerateOptions,
  LoadProgress,
  ModelProvider,
} from "./provider";
import { resolveActiveModel, type ResolvedModel } from "./loadConfig";

/**
 * In-browser model provider (transformers.js). Mirrors the proven map.ca
 * pattern: a singleton that dynamically imports the runtime, probes WebGPU and
 * falls back to WASM, reports load progress, and relies on transformers.js's
 * IndexedDB cache so the second load is fully offline.
 *
 * SCAFFOLD STATUS: the dynamic import is GUARDED so the repo builds without
 * @huggingface/transformers installed. Installing it + finishing `generate()`
 * is build PR-41. Until then `load()` reports an honest "runtime not installed"
 * error rather than pretending to be ready.
 */
export class BrowserModelProvider implements ModelProvider {
  readonly id: string;
  runtime: "webgpu" | "wasm" | "helper" = "wasm";

  private model: ResolvedModel;
  private pipe: unknown = null;
  private loading: Promise<void> | null = null;

  constructor(model: ResolvedModel = resolveActiveModel()) {
    this.model = model;
    this.id = model.id;
  }

  /** WebGPU when available, else WASM — decided once, surfaced honestly. */
  private async pickRuntime(): Promise<"webgpu" | "wasm"> {
    const gpu = (navigator as unknown as { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
    if (gpu) {
      try {
        const adapter = await gpu.requestAdapter();
        if (adapter) return "webgpu";
      } catch {
        /* fall through to wasm */
      }
    }
    return "wasm";
  }

  async load(onProgress?: (p: LoadProgress) => void): Promise<void> {
    if (this.pipe) return;
    if (this.loading) return this.loading;

    this.loading = (async () => {
      this.runtime = await this.pickRuntime();
      const dtype = this.model.browser.dtype[this.runtime] ?? "q4";
      onProgress?.({ phase: "downloading", message: `preparing ${this.model.label}` });

      let transformers: any;
      try {
        // Guarded so the scaffold builds without the runtime present.
        // @ts-ignore — optional peer; installed in build PR-41.
        transformers = await import(/* @vite-ignore */ "@huggingface/transformers");
      } catch {
        onProgress?.({
          phase: "error",
          message:
            "@huggingface/transformers is not installed yet (arrives in build PR-41).",
        });
        throw new Error("model runtime not installed");
      }

      const { pipeline } = transformers;
      this.pipe = await pipeline("text-generation", this.model.browser.repo, {
        device: this.runtime,
        dtype,
        progress_callback: (e: { status?: string; file?: string; progress?: number }) => {
          onProgress?.({
            phase: e.status === "ready" ? "ready" : "loading",
            progress: typeof e.progress === "number" ? e.progress / 100 : undefined,
            file: e.file,
          });
        },
      });
      onProgress?.({ phase: "ready", progress: 1 });
    })();

    return this.loading;
  }

  async generate(messages: ChatMessage[], opts: GenerateOptions = {}): Promise<string> {
    if (!this.pipe) await this.load();
    const pipe = this.pipe as (
      m: ChatMessage[],
      o: Record<string, unknown>,
    ) => Promise<Array<{ generated_text: ChatMessage[] }>>;
    const out = await pipe(messages, {
      max_new_tokens: opts.maxTokens ?? 160,
      temperature: opts.temperature ?? 0.2,
      do_sample: (opts.temperature ?? 0.2) > 0,
    });
    const turns = out[0]?.generated_text ?? [];
    return turns[turns.length - 1]?.content ?? "";
  }

  async unload(): Promise<void> {
    const pipe = this.pipe as { dispose?: () => Promise<void> } | null;
    await pipe?.dispose?.();
    this.pipe = null;
    this.loading = null;
  }
}
