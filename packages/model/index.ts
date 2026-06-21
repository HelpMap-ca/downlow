// Public surface of the model layer. NOTE: browserProvider is intentionally not
// re-exported here — it carries a dynamic import of @huggingface/transformers,
// and keeping it off the default path means consumers that only need config
// (e.g. the background worker showing model status) don't pull a model runtime
// into their bundle. Import it explicitly via "@noad/model/browser".
export * from "./provider";
export * from "./loadConfig";
