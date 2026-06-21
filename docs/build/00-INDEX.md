# downlow — Master Build Prompt (00-INDEX)

> *"Truly I tell you, whatever you did for one of the least of these brothers and sisters of mine, you did for me."* — **Matthew 25:40**

> This is the executable spec for **downlow** (downlow.ca). Hand any phase to an engineer or an AI agent and it can be built without further context. It is incremental: each PR is independently shippable and leaves the product in a working state. Build top to bottom.

---

## 0. What we are building (read this first)

**downlow.ca — "Down Low Able"** is an advocacy site and distribution hub for **free, accessible, Apache-2.0 AI tools**. The name is a play on words: *downloadable*, kept on the *low* (on your own device), and *able* (accessibility). The play:

1. **Get a model once.** Recommend a safe, verified **Gemma** download (by Google 🙏, Apache-2.0), sized to the user's device. Runs on-device; nothing phones home.
2. **Add tools, get apps.** A **verified tool package** bundles an **inference structure** (how the model is wired) with a **proven prompt** (tested to work) and **golden examples** (that prove it). Point the already-downloaded model at one → an app: bookkeeping, captioning, writing help, and more — free.
3. **Community + the map.** Anyone can contribute a tool package; the best are featured and tie into **[map.ca](https://map.ca)** so people find real, local help.

**Apache-2.0 only** — safest for users (a real OSI license with a patent grant, no surprise terms), truly free to build on, and the honest home for a rising search trend. Gemma 4 is Apache-2.0 ([source](https://ai.google.dev/gemma/apache_2)); older Gemma 1/2/3 use the Gemma Terms of Use; Qwen2.5/SmolLM2 are verified Apache-2.0 alternates.

### The first tool we build: noad

To prove the whole stack end-to-end, the reference tool is **noad** — a calm, on-device **ad-transparency** browser tool. When noad detects an ad slot, instead of a blank "your content resumes in 5…4…3…" countdown, it **replaces the slot with a transparency card** that says, in plain language:

- **What** is being sold
- **By whom** — the brand, and the ad seller behind it
- **Where / when** — the page and time
- **Why** — the targeting reason

A one-tap prompt (*"show me less of this"*) updates the user's **own on-device model**. noad is **local-first**, **community-driven** (a shared, signed catalog), has **local parental controls**, and an **audit mode** that exposes the raw signals behind every card. Phases 2–7 below build noad; Phase 1 builds the downlow.ca site and Phase T defines the tool-package format every future tool uses.

### The non-negotiable principle — honesty

Honesty is the rule across all of downlow: a tool is only "verified" when its golden examples pass, and **noad never fabricates a disclosure.** Every card field is exactly one of:

- `observed` — read from a real signal
- `inferred` — a labelled heuristic guess
- `unknown` — we couldn't verify it; we say so

The model is **only** a gentle re-phraser of facts noad already holds. It is **never** a source of facts. A deterministic post-validator demotes any model claim not traceable to a real signal back to `unknown`. **"No fabricated field" is a CI-enforced, tested invariant** (see PR-42, PR-71).

### Form factor (decided)

- **Browser extension** (MV3, Chrome/Firefox/Edge) — detects + replaces ad slots, hosts the dashboard and parental lock UI. Works standalone.
- **Desktop helper** (Tauri 2 + Rust) — optional enhancement that hosts the on-device model and **system-wide** parental controls; pairs with the extension over authenticated loopback. The extension falls back to an in-browser model when the helper is absent.

### Tech stack (decided)

| Component | Choice |
| --- | --- |
| Advocacy site + tool catalog | **Astro** (static, zero-JS by default, no trackers) — downlow.ca |
| Extension | **WXT** + TypeScript + Vite (cross-browser MV3) |
| Desktop helper | **Tauri 2 + Rust** |
| Helper model runtime | **llama.cpp** (`llama-cpp-2`) or bundled llamafile (GGUF) |
| In-browser model runtime | **transformers.js** (`@huggingface/transformers`) — WebGPU→WASM, IndexedDB cache |
| Default model | **Gemma 4** small instruct (Apache-2.0), **pluggable** via `model.config.json`; verified alternates: Qwen2.5-0.5B, SmolLM2 |
| Tool packages | typed manifest in **packages/tools**: base model + inference structure + proven prompt + golden examples; Apache-2.0 only |

### Repo layout

```
downlow/
├─ docs/build/00-INDEX.md        ← this file
├─ apps/site/                    ← downlow.ca advocacy site + tool catalog (Astro)
├─ apps/extension/               ← noad — the first tool (WXT MV3)
├─ apps/helper/                  ← Tauri desktop helper for noad (Phase 5)
├─ packages/tools/               ← the verified tool-package format + tools (Phase T)
├─ packages/disclosure/          ← noad's disclosure data model + extractors
├─ packages/model/               ← pluggable ModelProvider + providers
├─ packages/catalog/             ← signed community disclosure catalog (Phase 6)
└─ model.config.json             ← the one file that selects the model
```

### Conventions every PR follows

- TypeScript everywhere in JS land; Rust for the helper. `pnpm` workspaces.
- Local-first: no network call sends user browsing data off-device by default. The only outbound calls are (a) read-only catalog fetch and (b) opt-in, anonymized "card was wrong" reports.
- Accessibility is a feature, not a polish step: WCAG 2.2 AA, reduced-motion default, calm defaults, no layout shift, no dark patterns. Every UI PR includes an axe check.
- Every PR lists: **Goal**, **Key files**, **Acceptance check**. Don't merge without the acceptance check passing.
- Tests live beside code (`*.test.ts`) and run in CI.

---

## Phase 0 — Repo & scaffold

### PR-00 · Repo init
**Goal:** Standalone Apache-2.0 monorepo that installs clean.
**Key files:** `package.json`, `pnpm-workspace.yaml`, `LICENSE` (Apache-2.0), `tsconfig.base.json`, `.gitignore`, `.editorconfig`, `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`.
**Acceptance:** `pnpm install` succeeds from a clean clone; `pnpm typecheck` runs.

### PR-01 · CI + release provenance
**Goal:** CI that proves the download is what the source says it is — this is how "verified safe" stops being a slogan.
**Key files:** `.github/workflows/ci.yml` (lint, typecheck, test, axe), `.github/workflows/release.yml`.
**Details:**
- Release job builds installers from a tagged commit and publishes: per-artifact **SHA-256**, a **signed `SHASUMS`** file, **build provenance attestations** (SLSA / GitHub artifact attestations), and the **exact commit/tag** the binary was built from.
- Signing: Windows Authenticode + macOS notarization (wire the secrets later; the pipeline shape lands now).
**Acceptance:** CI green on PR; release dry-run emits `SHASUMS` + attestation for a placeholder artifact.

---

## Phase 1 — downlow.ca advocacy site

### PR-10 · Astro skeleton + a11y baseline
**Goal:** Calm, fast, tracker-free shell for downlow.ca.
**Key files:** `apps/site/astro.config.mjs`, `apps/site/src/layouts/Base.astro`, `apps/site/src/styles/calm.css`, `apps/site/public/robots.txt`.
**Details:** reduced-motion default, prefers-color-scheme, skip link, visible focus, large hit targets, no third-party scripts. SEO: canonical, Open Graph, `WebSite` JSON-LD with the Apache-2.0 / on-device keywords.
**Acceptance:** `pnpm site:build` passes; axe 0 serious/critical; Lighthouse a11y ≥ 95; zero third-party network requests.

### PR-11 · Home: title + verse + the play + Gemma CTA
**Goal:** Communicate the mission in one calm screen.
**Key files:** `apps/site/src/pages/index.astro`, `apps/site/src/pages/get-model.astro`, `apps/site/src/pages/verified-safe.astro`.
**Details:** H1 "Down Low Able" with **Matthew 25:40 directly under the title**; the 3-step play (get a model once → add tools → community + map); **device-tiered Gemma download** crediting Google (link to the official Gemma page, don't re-host weights); "why Apache-2.0 only" with the SEO/trend angle. "Verified safe" is backed by concrete facts (real license, source link, checksums for anything we host, golden-example proof for tools) — never a vague badge.
**Acceptance:** verse renders under the title; Gemma tiers + Google credit present; `/get-model` and `/verified-safe` render; copy ≈ grade 8.

### PR-12 · Tool catalog pages (data-driven from packages/tools)
**Goal:** Browse and inspect every tool.
**Key files:** `apps/site/src/pages/tools/index.astro`, `apps/site/src/pages/tools/[id].astro`.
**Details:** read the registry from `@downlow/tools`; list cards with Apache-2.0 + status + category badges; a detail page per tool via `getStaticPaths` showing base model, inference structure, **the proven prompt verbatim**, and the golden examples. Status (`verified`/`community`/`experimental`) is shown honestly.
**Acceptance:** every tool in the registry has a page; the proven prompt and goldens render; adding a tool to the registry adds a page with no other code change.

---

## Phase T — The verified tool-package format (the "ready for apps" core)

### PR-T0 · Tool-package manifest + validator
**Goal:** The typed format that turns a downloaded model into apps.
**Key files:** `packages/tools/manifest.ts`, `packages/tools/manifest.test.ts`.
**Details:** `ToolPackage` = `{ id, name, tagline, description, category, baseModel, systemPrompt (the proven prompt), inference (the structure: single-shot|pipeline + I/O contract + steps), golden[] (proof), license: 'Apache-2.0', author, status, distribution, mapTieIn? }`. `validateToolPackage()` enforces: Apache-2.0 only; base model exists in `model.config.json`; **`verified` requires golden examples AND a license-confirmed base model**. CI-gated.
**Acceptance:** validator rejects non-Apache, unknown base model, and a `verified` tool with no goldens; all catalog tools validate clean.

### PR-T1 · Seed tools + registry
**Goal:** Worked examples that prove the format.
**Key files:** `packages/tools/registry.ts`, `packages/tools/tools/tidy-books.ts`, `tools/plain-captions.ts`, `tools/noad.ts`.
**Details:** **Tidy Books** (bookkeeping, single-shot), **Plain Captions** (accessibility, Whisper→Gemma pipeline), and **noad** (browser-extension tool). Each carries a proven prompt + golden examples.
**Acceptance:** `pnpm test` passes; the catalog pages render all three.

### PR-T2 · Golden-example runner (turns "community" → "verified")
**Goal:** Actually run each tool's goldens against the base model and gate `verified` on passing.
**Key files:** `packages/tools/runGoldens.ts`, CI step.
**Details:** load the `baseModel` via `@downlow/model`, run each golden's input through the proven prompt, assert the output contains the `expectContains` substrings; flip status to `verified` only when all pass in CI. This is what makes "verified" honest rather than a label.
**Acceptance:** a tool whose goldens fail cannot be marked `verified`; the runner reports pass/fail per example.

---

## Phase 2 — noad: extension skeleton + ad detection

### PR-20 · WXT MV3 skeleton
**Goal:** Installable dev extension across Chrome/Firefox/Edge.
**Key files:** `apps/extension/wxt.config.ts`, `apps/extension/entrypoints/background.ts`, `apps/extension/entrypoints/content/index.ts`, `apps/extension/entrypoints/options/index.html` + `options/main.tsx`.
**Acceptance:** `pnpm ext:dev` builds; load-unpacked works in Chrome; options page opens; background service worker boots.

### PR-21 · Ad-slot detector v1 (observe only)
**Goal:** Reliably find ad slots; **do not** modify the page yet — log + highlight only.
**Key files:** `apps/extension/entrypoints/content/detect.ts`, `apps/extension/entrypoints/content/selectors.ts`, `detect.test.ts`.
**Details:** detect Google Publisher Tag (`div[id^="div-gpt-ad"]`), `ins.adsbygoogle`, Prebid markers, known network iframe hosts, common slot sizes. Emit a `DetectedSlot {element, slotId, size, signals}` list. Selector list is data, ready to be catalog-driven later.
**Acceptance:** on a fixture page with GPT + adsbygoogle slots, detector returns the right count with no DOM mutation; unit tests cover each selector family.

### PR-22 · Slot replacement engine (Shadow DOM, layout-stable)
**Goal:** Replace a detected slot with a placeholder **without layout shift** and without breaking the host page.
**Key files:** `apps/extension/entrypoints/content/replace.ts`, `apps/extension/entrypoints/content/Slot.tsx`, `replace.test.ts`.
**Details:** render into an attached **Shadow DOM** (style isolation); reserve the **exact** original slot box (no CLS); per-site enable/disable; never spoof clicks/impressions — only replace the *rendered* node client-side. MutationObserver re-applies on dynamically inserted slots.
**Acceptance:** replaced slot occupies identical box (CLS ≈ 0); host page scripts don't throw; toggle restores the original.

---

## Phase 3 — Transparency card + deterministic disclosure

### PR-30 · Disclosure data model + status
**Goal:** The honesty backbone — a typed struct produced **before** any model call.
**Key files:** `packages/disclosure/model.ts`, `packages/disclosure/model.test.ts`.
**Details:** `Disclosure { what, who, whereWhen, why, provenance[], }`; each field `{ value, source, confidence, status: 'observed'|'inferred'|'unknown' }`. Helpers to build fields and to render unknown/inferred safely.
**Acceptance:** types compile; a field built from no signal is `unknown`; builder refuses to mark a field `observed` without a `source`.

### PR-31 · Tier-1 extractors (observed)
**Goal:** Turn real signals into `observed` fields.
**Key files:** `packages/disclosure/extractors/dom.ts`, `extractors/adsTxt.ts`, `extractors/sellersJson.ts`, `extractors/whyThisAd.ts`, tests for each.
**Details:** DOM/creative (landing URL, declared brand, alt text); publisher **`ads.txt`/`app-ads.txt`** (authorized sellers); **`sellers.json`** (seller ID → legal name); provider **"Why am I seeing this ad?"** payloads when present. Each output carries its `source`.
**Acceptance:** fixtures for each source yield `observed` fields with correct `source`; a missing file yields `unknown`, never an error-as-fact.

### PR-32 · Tier-2 heuristics (inferred — always labelled)
**Goal:** Best-effort category/targeting guesses, explicitly marked `inferred`.
**Key files:** `packages/disclosure/heuristics.ts`, `heuristics.test.ts`.
**Acceptance:** every heuristic output has `status: 'inferred'`; no heuristic can emit `observed`.

### PR-33 · Transparency-card UI
**Goal:** The calm card the user actually sees.
**Key files:** `apps/extension/entrypoints/content/Card.tsx`, `content/card.css`, `Card.test.tsx`.
**Details:** plain-language what/who/where-when/why; `inferred` and `unknown` get a clear visual treatment (e.g. dotted underline + "we're not sure"); a single gentle **"Show me less of this"** action; **"See full disclosure"** opens audit mode. No motion that could startle; respects reduced-motion.
**Acceptance:** card renders from a `Disclosure`; unknown/inferred are visually distinct; keyboard + screen-reader navigable; axe clean.

---

## Phase 4 — On-device model loader

### PR-40 · ModelProvider interface + config
**Goal:** Model- and runtime-agnostic seam.
**Key files:** `packages/model/provider.ts`, `packages/model/loadConfig.ts`, `model.config.json`, `packages/model/model.config.schema.json`.
**Details:** `ModelProvider { id, status$, load(onProgress), generate(messages, opts), unload() }`. Config selects model + browser/helper runtime + dtype/quant + prompt template. Swapping models = editing the config only.
**Acceptance:** config validates against schema; switching `active` to `qwen2.5-0.5b` changes the resolved provider with no code change.

### PR-41 · In-browser provider (transformers.js)
**Goal:** Run the model fully on-device in the browser.
**Key files:** `packages/model/browserProvider.ts`, `browserProvider.test.ts`.
**Details:** singleton; dynamic `import('@huggingface/transformers')`; probe `navigator.gpu.requestAdapter()` → `webgpu`, else `wasm` with quantized dtype; **progress callbacks**; weights cached in **IndexedDB** → offline after first load. The deterministic card never blocks on the model.
**Acceptance:** model loads with visible progress; second load is offline from cache; WebGPU-absent path falls back to WASM.

### PR-42 · Gentle-phrasing prompt + anti-hallucination validator
**Goal:** Let the model phrase facts kindly — and **only** facts.
**Key files:** `packages/model/phrase.ts`, `packages/model/validate.ts`, `validate.test.ts`.
**Details:** strict system prompt ("rephrase ONLY the provided facts; never add or infer; unknown stays unknown"); a **traceability validator** that demotes any named entity/claim not present in the input signals back to `unknown`. This is the honesty enforcement point.
**Acceptance (invariant):** given facts that omit the advertiser, no model output can introduce one — the field stays `unknown`; adversarial fixtures (model tries to invent a brand) are caught and demoted. **This test is required and CI-gating.**

---

## Phase 5 — Desktop helper + parental controls

### PR-50 · Tauri shell + loopback server + pairing token
**Goal:** A small, secure local server the extension can pair with.
**Key files:** `apps/helper/src-tauri/src/main.rs`, `.../server.rs`, `.../pairing.rs`, `apps/helper/src/App.tsx`.
**Details:** bind **loopback only**, random port, **pairing token required on every call**, reject non-extension origins (CSRF-safe). UI shows pairing status.
**Acceptance:** extension pairs over loopback; calls without the token are rejected; non-loopback origin is refused.

### PR-51 · Helper model provider (llama.cpp)
**Goal:** Host the model in the helper, OpenAI-style.
**Key files:** `apps/helper/src-tauri/src/model.rs` (exposes `/chat`).
**Details:** llama.cpp/GGUF; same prompt templates as the browser provider so the two are interchangeable behind `ModelProvider`.
**Acceptance:** `/chat` returns completions matching the browser provider's contract; model swap via `model.config.json` honored.

### PR-52 · Pairing + health + graceful fallback
**Goal:** Use the helper when present; degrade invisibly when not.
**Key files:** `packages/model/helperProvider.ts`, `packages/model/router.ts`, `router.test.ts`.
**Details:** route to helper if paired + healthy; else in-browser WebGPU; else WASM. Active path always shown in the dashboard.
**Acceptance:** with helper down, the extension still produces cards via the browser provider; dashboard reflects the active path.

### PR-53 · Parental vault + scope gating + recovery
**Goal:** Easy local parental password with an honest recovery story.
**Key files:** `apps/helper/src-tauri/src/vault.rs` (Argon2id + OS keychain), `apps/extension/entrypoints/options/ParentalLock.tsx`, `vault.test.rs`.
**Details:** gates: disabling noad, changing model/runtime, per-site replacement, viewing/altering learned preferences, leaving "calm/kids" profile. **Recovery code** shown once at setup; with helper, OS-keychain-assisted reset; **factory reset** wipes lock + all local data as the documented last resort. No cloud account, no email reset — state the local-first trade-off plainly.
**Acceptance:** wrong password can't change gated settings; recovery code restores access; factory-reset path is explicit and irreversible-by-design.

---

## Phase 6 — Community feedback loop

### PR-60 · Signed disclosure catalog (read-only fetch)
**Goal:** Shared, improvable disclosure knowledge without shipping user data.
**Key files:** `packages/catalog/format.ts`, `packages/catalog/fetch.ts`, `packages/catalog/verify.ts`, public `noad-catalog` repo.
**Details:** catalog holds ad-slot selectors, ad-tech-ID → readable-name maps, targeting-reason templates; **versioned + signed**; extension fetches **read-only** and verifies the signature before use.
**Acceptance:** tampered catalog fails verification and is rejected; valid catalog improves detection/naming coverage.

### PR-61 · Opt-in anonymized "card was wrong" report
**Goal:** Let users improve the catalog without leaking themselves.
**Key files:** `apps/extension/entrypoints/content/Report.tsx`, `packages/catalog/contribute.ts`, `contribute.test.ts`.
**Details:** **opt-in only**; strips personal context; produces a candidate catalog PR (selector/name fix). On-device personalization never syncs.
**Acceptance:** report contains no PII fields; nothing is sent unless the user opts in per report.

---

## Phase 7 — Audit mode + accessibility hardening

### PR-70 · Audit view + global log
**Goal:** Full transparency backstop.
**Key files:** `apps/extension/entrypoints/options/Audit.tsx`, `content/AuditPanel.tsx`.
**Details:** per card, show complete who/what/where/when/why **plus raw provenance signals** and per-field `observed/inferred/unknown`. A global, local-only log of cards seen.
**Acceptance:** every field traces to a listed signal or shows `unknown`; no audit field exists without provenance.

### PR-71 · Accessibility pass + CI axe gate
**Goal:** Lock in the "calm, never spooks" promise.
**Key files:** `tests/a11y/*.spec.ts`, `.github/workflows/ci.yml` (axe gate).
**Details:** screen-reader labels, focus order, reduced-motion everywhere, calm defaults, no startling motion/sound; automated axe across site + extension surfaces.
**Acceptance:** axe 0 serious/critical across all surfaces in CI; manual screen-reader pass documented.

---

## Cross-cutting invariants (must hold at every phase)

1. **No fabricated field.** Unknown beats a guess. Enforced by PR-42 + PR-70 tests.
2. **Local-first.** No user browsing data leaves the device except opt-in anonymized reports (PR-61).
3. **No layout shift / no startle.** Replacement is box-exact; motion respects reduced-motion.
4. **Helper is optional.** The extension is fully functional without it.
5. **Honest "verified safe."** The claim is always backed by checksums + signing + provenance + source link (PR-01, PR-11).
6. **Permissive weights only.** Gemma 4 is Apache-2.0 (https://ai.google.dev/gemma/apache_2) and is a clean default; confirm any other model's license before defaulting to it (older Gemma 1/2/3 use the Gemma Terms of Use).

## Known risks (carry these into every relevant PR)

- **Ad-network ToS / site breakage** — per-site toggle, box-exact replacement, clear "may break some sites" notice; never falsify the ad auction. Document legal posture before launch.
- **Gemma license** — Gemma 4 is Apache-2.0 (https://ai.google.dev/gemma/apache_2), so it's a clean default; older Gemma 1/2/3 use the Gemma Terms of Use. Qwen2.5/SmolLM2 remain one-line Apache-2.0 alternates.
- **Low-end performance** — deterministic card renders immediately; model phrasing is a non-blocking enhancement; q4/q8 + caching; honest "showing raw facts" state.
- **Loopback security** — loopback-only, random port, token on every call, reject non-extension origins.
- **Signal coverage** — many sites lack ads.txt/sellers.json/"why this ad"; `unknown` is correct, not failure; catalog grows coverage.
