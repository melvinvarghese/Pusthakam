import process from "node:process";
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  testMatch: "**/*.smoke.mjs",
  timeout: 60_000,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4179",
    ...(process.env.PUSTHAKAM_SMOKE_EDGE === "1" ? { channel: "msedge" } : {}),
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4179 --strictPort",
    url: "http://127.0.0.1:4179",
    timeout: 60_000,
    reuseExistingServer: !process.env.CI,
  },
  outputDir: "node_modules/.cache/pusthakam-playwright",
});
