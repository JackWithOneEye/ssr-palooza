import { defineConfig } from "@playwright/test";
import { apps } from "./apps";

export default defineConfig({
  testDir: "./tests",
  // All apps share one database, and each test resets it.
  workers: 1,
  fullyParallel: false,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [["list"], ["json", { outputFile: "test-results/results.json" }]],
  use: {
    trace: "retain-on-failure",
    colorScheme: "dark",
    viewport: { width: 1280, height: 800 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    ...Object.entries(apps).map(([name, baseURL]) => ({
      name,
      testMatch: "app.spec.ts",
      use: { baseURL: process.env.BASE_URL ?? baseURL },
    })),
    { name: "stack", testMatch: ["stack.spec.ts", "layout.spec.ts"] },
  ],
});
