import { test, expect } from "vitest";
import { TOOLS, getTool } from "./registry";
import { validateToolPackage, type ToolPackage } from "./manifest";

test("every tool in the catalog is well formed", () => {
  for (const t of TOOLS) {
    expect(validateToolPackage(t), `${t.id} should be valid`).toEqual([]);
  }
});

test("every tool is Apache-2.0 — the whole point of downlow", () => {
  for (const t of TOOLS) expect(t.license).toBe("Apache-2.0");
});

test("every tool points at a real base model from model.config.json", () => {
  // validateToolPackage flags an unknown base model; none should be flagged.
  for (const t of TOOLS) {
    const probs = validateToolPackage(t);
    expect(probs.some((p) => p.includes("not in model.config.json"))).toBe(false);
  }
});

test("'verified' is earned — it requires at least one golden example", () => {
  const base = getTool("tidy-books")!;
  const fake: ToolPackage = { ...base, id: "x-verified", status: "verified", golden: [] };
  expect(validateToolPackage(fake)).toContain(
    "x-verified: a verified tool must carry at least one golden example",
  );
});

test("a tool on an unknown base model is rejected", () => {
  const base = getTool("tidy-books")!;
  const bad: ToolPackage = { ...base, id: "x-badmodel", baseModel: "does-not-exist" };
  expect(validateToolPackage(bad).some((p) => p.includes("not in model.config.json"))).toBe(true);
});
