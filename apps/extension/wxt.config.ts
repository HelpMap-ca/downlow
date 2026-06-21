import { defineConfig } from "wxt";

// noad browser extension (MV3). Minimal permissions — a transparency tool
// asks for as little as it can. `storage` for local-first preferences; host
// access so the content script can read ad-slot signals on the pages you visit.
export default defineConfig({
  manifest: {
    name: "noad — honest ad transparency",
    description:
      "Replaces ad slots with a calm, honest card: what is being sold, by whom, where, when, and why. Nothing leaves your device.",
    permissions: ["storage"],
    host_permissions: ["<all_urls>"],
  },
});
