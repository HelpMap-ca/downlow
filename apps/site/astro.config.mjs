// @ts-check
import { defineConfig } from "astro/config";

// downlow.ca — static, tracker-free, calm by default. No third-party scripts,
// no integrations that inject anything. The sitemap is a hand-maintained static
// file at public/sitemap.xml (kept dependency-free and Astro-version-proof).
export default defineConfig({
  site: "https://downlow.ca",
  output: "static",
  build: {
    inlineStylesheets: "auto",
  },
});
