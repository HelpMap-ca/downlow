import { resolveActiveModel } from "@downlow/model";

// noad background service worker. Scaffold scope: it resolves which on-device
// model is configured and answers a status query from the options page. Model
// routing (helper-hosted vs in-browser, build PR-52) plugs in here later.
export default defineBackground(() => {
  // eslint-disable-next-line no-console
  console.log("[noad] background ready");

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "noad:model-status") {
      const model = resolveActiveModel();
      sendResponse({
        // No model is loaded in the scaffold; we only report what's configured.
        active: model.id,
        label: model.label,
        runtime: "in-browser (transformers.js) · helper provider arrives in Phase 5",
        loaded: false,
      });
      return true; // async response
    }
    return false;
  });
});
