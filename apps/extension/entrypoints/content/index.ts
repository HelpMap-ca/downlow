import { detectSlots } from "./detect";

// noad content script. Scaffold scope (build Phase 2, PR-21): DETECT AND LOG
// ONLY. We do not touch the page yet — replacement with the transparency card
// lands in PR-22/PR-33. This lets us confirm slot coverage on real sites with
// zero risk of breaking them.
export default defineContentScript({
  matches: ["<all_urls>"],
  runAt: "document_idle",
  main() {
    const report = () => {
      const slots = detectSlots();
      if (slots.length === 0) return;
      // eslint-disable-next-line no-console
      console.groupCollapsed(`[noad] detected ${slots.length} ad slot(s)`);
      for (const s of slots) {
        // eslint-disable-next-line no-console
        console.log(
          `· ${s.source} · ${s.slotId ?? "(no id)"} · ${s.size.width}×${s.size.height}`,
          s.element,
        );
      }
      // eslint-disable-next-line no-console
      console.groupEnd();
    };

    report();

    // Many slots are injected after load — re-scan when the DOM changes.
    const observer = new MutationObserver(() => report());
    observer.observe(document.documentElement, { childList: true, subtree: true });
  },
});
