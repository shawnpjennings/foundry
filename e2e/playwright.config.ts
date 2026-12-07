import { defineConfig, devices } from "@playwright/test";

// Specs are named by bead id: specs/<id>-*.spec.ts (the close gate matches *<id>*.spec.ts).
export default defineConfig({
  testDir: "./specs",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://localhost:5190",
    viewport: { width: 1440, height: 900 },
    // foundry-k8b: no per-action DOM snapshots (~20s on the W-U2 walk); screencast, actions, console, network kept on failure.
    trace: { mode: "retain-on-failure", snapshots: false },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
  webServer: {
    command: "bun run --cwd ../apps/studio dev",
    url: "http://localhost:5190",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
