import { test } from "node:test";
import assert from "node:assert/strict";
import { observed, inferred, unknown, emptyDisclosure } from "./model.ts";

// Run with: node --test --experimental-strip-types (Node >= 22.6)
// Also runs in CI (added in build PR-01).

test("a fresh disclosure is entirely unknown — no field is a guess", () => {
  const d = emptyDisclosure();
  for (const f of [d.what, d.who, d.whereWhen, d.why]) {
    assert.equal(f.status, "unknown");
    assert.equal(f.value, "");
    assert.equal(f.source, null);
  }
});

test("observed() refuses to exist without a real signal source", () => {
  // @ts-expect-error — empty source is rejected at runtime
  assert.throws(() => observed("BrandX", ""));
});

test("an empty observed value degrades to honest unknown, never a blank fact", () => {
  const f = observed("", "ads.txt");
  assert.equal(f.status, "unknown");
});

test("inferred is always labelled inferred — it can never become observed", () => {
  const f = inferred("running shoes", "url-heuristic");
  assert.equal(f.status, "inferred");
});

test("unknown carries zero confidence", () => {
  assert.equal(unknown().confidence, 0);
});
