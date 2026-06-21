// Options/dashboard logic. Asks the background worker which model is configured
// and renders its status. Local-first: no network, no account.
function set(id: string, text: string) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

chrome.runtime.sendMessage({ type: "noad:model-status" }, (res) => {
  if (!res) {
    set("model-active", "unavailable");
    set("model-runtime", "—");
    set("model-loaded", "background worker not responding");
    return;
  }
  set("model-active", `${res.label} (${res.active})`);
  set("model-runtime", res.runtime);
  set("model-loaded", res.loaded ? "loaded" : "not loaded yet (scaffold)");
});
