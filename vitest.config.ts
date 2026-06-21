import { defineConfig } from "vitest/config";

// One config for the whole workspace. Vite resolves the @downlow/* workspace
// packages (and their model.config.json import) the same way the app builds do.
export default defineConfig({
  test: {
    include: ["packages/**/*.test.ts"],
    environment: "node",
  },
});
