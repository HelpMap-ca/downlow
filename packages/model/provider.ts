/**
 * ModelProvider — the model- and runtime-agnostic seam.
 *
 * Both the in-browser runtime (transformers.js) and the desktop-helper runtime
 * (llama.cpp over loopback) implement this one interface, so the rest of noad
 * never knows or cares which is active. Swapping models is a config edit
 * (model.config.json); swapping runtimes is choosing a different provider.
 */

export type ChatRole = "system" | "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface GenerateOptions {
  maxTokens?: number;
  temperature?: number;
  signal?: AbortSignal;
}

export type LoadPhase = "idle" | "downloading" | "loading" | "ready" | "error";

export interface LoadProgress {
  phase: LoadPhase;
  /** 0..1 when known. */
  progress?: number;
  file?: string;
  message?: string;
}

export interface ModelProvider {
  readonly id: string;
  /** Which compute path this provider uses, for honest UI ("running on…"). */
  readonly runtime: "webgpu" | "wasm" | "helper";
  load(onProgress?: (p: LoadProgress) => void): Promise<void>;
  generate(messages: ChatMessage[], opts?: GenerateOptions): Promise<string>;
  unload(): Promise<void>;
}
