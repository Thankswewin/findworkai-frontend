import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Uses a running production build. No connected services are required.
export default defineConfig({
  testDir: "./e2e",
  testMatch: "workspace.spec.ts",
  outputDir: process.env.WORKSPACE_TEST_OUTPUT || "./.workspace-test-results",
  reporter: [["list"]],
  workers: 2,
  use: {
    baseURL: process.env.WORKSPACE_TEST_URL || "http://127.0.0.1:3000",
    launchOptions: {
      executablePath:
        process.env.PLAYWRIGHT_CHROMIUM_PATH ||
        (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
      args: ["--no-sandbox"],
    },
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
});
