import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against the in-memory PREVIEW mode (DATA_MODE=fixtures):
// no database, no Cloudinary, no real email. Safe to run anywhere.
const PORT = Number(process.env.E2E_PORT || 3100);
const chromePath = process.env.PW_CHROME_PATH; // optional: use an installed Chrome

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
    launchOptions: chromePath ? { executablePath: chromePath, args: ["--no-sandbox"] } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      DATA_MODE: "fixtures",
      NEXT_PUBLIC_UPLOAD_MODE: "local",
      TOKEN_SECRET: "e2e-preview-secret",
      EMAIL_TRANSPORT: "json",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
