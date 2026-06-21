# noad

**A calm, on-device ad-transparency tool. An accessibility tool.**

Today an ad is often a blank screen and a countdown — *"your content resumes in 5… 4… 3…"*. You're told to wait, but never told what just happened. **noad** does the opposite. When it detects an ad slot, it replaces that slot with a calm, honest **transparency card** that explains, in plain language:

- **What** is being sold
- **By whom** (the brand and the ad seller behind it)
- **Where / when** you're seeing it
- **Why** you're seeing it (the targeting reason)

A simple prompt after you see something — *"show me less of this"* — honestly updates **your own on-device model** and preferences, so your dashboard becomes more yours over time. Because noad lives **on your device**, parents can set an **easy local password** for proper parental guidance, and an **audit mode** lets anyone see the full who/what/where/when/why behind every card.

> noad is open source and community-driven. Disclosure quality grows as the community contributes. By default, **nothing leaves your device.**

---

## The one rule: noad never makes things up

Every field on a card is one of three things, and it's always labelled:

| Status | Meaning |
| --- | --- |
| **observed** | Read from a real signal (the ad's own markup, `ads.txt`, `sellers.json`, a "Why am I seeing this?" disclosure). |
| **inferred** | A reasonable guess from heuristics — **always shown as a guess.** |
| **unknown** | We couldn't verify it. We say so. We never fill the gap with a guess dressed as a fact. |

The on-device model is only ever a **gentle re-phraser** of facts noad already has. It is never a source of facts. A traceability check demotes any claim the model can't trace back to a real signal to **unknown**. "No fabricated field" is a tested, CI-enforced invariant.

---

## What's in this repo

```
noad/
├─ docs/build/00-INDEX.md   ← the master build prompt (the executable spec, Phase 0–7)
├─ apps/
│  ├─ site/                  ← noad.ca landing page (Astro, static, no trackers)
│  └─ extension/             ← browser extension (WXT, MV3): detect + replace ad slots
└─ packages/
   ├─ disclosure/            ← the disclosure data model (observed / inferred / unknown)
   └─ model/                 ← pluggable, model-agnostic on-device model loader
```

The **desktop helper** (Tauri — hosts the model and system-wide parental controls) arrives in build Phase 5; it is intentionally *not* in this initial scaffold. The extension works on its own with an in-browser model and falls back gracefully when the helper isn't installed.

## Run the scaffold

```bash
pnpm install

pnpm site:dev    # noad.ca landing page  ->  http://localhost:4321
pnpm ext:dev     # builds the extension for load-unpacked dev
```

Then load the extension unpacked (Chrome: `chrome://extensions` → Developer mode → Load unpacked → `apps/extension/.output/chrome-mv3`) and open a page with ad slots — the detector logs what it finds. Replacement, the transparency card, and the model loader land in build phases 2–4 (see `docs/build/00-INDEX.md`).

## Model & licensing

The model is chosen in **`model.config.json`** — one file, no code changes. The default is a small **Gemma 4** model; verified **Apache-2.0** alternates (Qwen2.5-0.5B, SmolLM2) are one line away.

> **License note:** Gemma 4 is licensed under **Apache-2.0** ([source](https://ai.google.dev/gemma/apache_2)), so it's a clean public default. Older Gemma versions (1/2/3) use the *Gemma Terms of Use* — confirm per model. Qwen2.5 and SmolLM2 are also verified Apache-2.0.

## License

[Apache-2.0](./LICENSE) © And Can Did Inc. — model weights are **not** part of this repo and carry their own upstream licenses.
