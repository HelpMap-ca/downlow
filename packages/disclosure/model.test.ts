import { test, expect } from "vitest";
import { observed, inferred, unknown, emptyDisclosure } from "./model";

test("a fresh disclosure is entirely unknown — no field is a guess", () => {
  const d = emptyDisclosure();
  for (const f of [d.what, d.who, d.whereWhen, d.why]) {
    expect(f.status).toBe("unknown");
    expect(f.value).toBe("");
    expect(f.source).toBe(null);
  }
});

test("observed() refuses to exist without a real signal source", () => {
  // @ts-expect-error — empty source is rejected at runtime
  expect(() => observed("BrandX", "")).toThrow();
});

test("an empty observed value degrades to honest unknown, never a blank fact", () => {
  expect(observed("", "ads.txt").status).toBe("unknown");
});

test("inferred is always labelled inferred — it can never become observed", () => {
  expect(inferred("running shoes", "url-heuristic").status).toBe("inferred");
});

test("unknown carries zero confidence", () => {
  expect(unknown().confidence).toBe(0);
});
