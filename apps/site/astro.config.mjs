// @ts-check
import { defineConfig } from "astro/config";

// noad.ca — static, tracker-free, calm by default.
// No integrations that inject third-party scripts. A tool about ad transparency
// must itself ship zero trackers.
export default defineConfig({
  site: "https://noad.ca",
  // Static output: the whole site is plain HTML/CSS, no server, no client JS by default.
  output: "static",
  build: {
    inlineStylesheets: "auto",
  },
});
