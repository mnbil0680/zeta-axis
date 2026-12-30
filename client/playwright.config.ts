import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const API_PORT = 3001;
// Use localhost rather than 127.0.0.1: Next dev treats the loopback IP as a
// different origin and blocks its HMR client, which prevents hydration.
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${PORT}`;
const apiURL = process.env.API_URL ?? `http://localhost:${API_PORT}/api`;
// Keep test orders and service requests out of the developer's local data.
const dataDir = process.env.ZETAAXIS_DATA_DIR ?? path.resolve("..", ".data/e2e");

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 30_000,
  expect: {
    timeout: 7_500,
  },
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: "desktop-chromium",
      testIgnore: /\.mobile\.spec\.ts$/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile-chromium",
      testIgnore: /\.desktop\.spec\.ts$/,
      use: {
        ...devices["Pixel 7"],
        viewport: { width: 375, height: 812 },
      },
    },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : [
        {
          command: "cd ../server && bun run start:dev",
          url: `http://localhost:${API_PORT}/api/health`,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
          env: {
            API_PORT: String(API_PORT),
            ZETAAXIS_DATA_DIR: dataDir,
            CLIENT_ORIGIN: baseURL,
          },
        },
        {
          command: `bunx next dev -p ${PORT}`,
          url: baseURL,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
          env: {
            NEXT_TELEMETRY_DISABLED: "1",
            API_URL: apiURL,
          },
        },
      ],
});
