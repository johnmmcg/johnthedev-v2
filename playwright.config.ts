import { defineConfig, devices } from "@playwright/test";

/* Runs against the built site in dist/, so `bun run build` comes first. It has its own
   port and never reuses a server, so it can't end up testing another checkout. */
const PORT = 14387;
const ci = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests",
  timeout: 90_000,
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  workers: ci ? "100%" : undefined,
  reporter: ci ? [["github"], ["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: `node node_modules/astro/bin/astro.mjs preview --port ${PORT} --ignore-lock`,
    port: PORT,
    reuseExistingServer: false,
  },
});
