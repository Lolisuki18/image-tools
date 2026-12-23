import { defineConfig, devices } from "@playwright/test";

// E2E chạy trên BẢN BUILD PRODUCTION (`npm run build` trước) vì có những lỗi chỉ
// lộ ra ở production (vd worker/chunk của Turbopack). Cổng riêng để không đụng dev server.
const PORT = 3917;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 30_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      // Máy local dùng Chrome đã cài sẵn; CI cài Chromium của Playwright.
      use: {
        ...devices["Desktop Chrome"],
        channel: process.env.CI ? undefined : "chrome",
        // Windows có thể tắt cuộn mượt; bật để máy local giống CI.
        launchOptions: { args: ["--enable-smooth-scrolling"] },
      },
    },
    // WebKit (gần Safari) chỉ chạy ở CI, nơi trình duyệt này được cài sẵn.
    ...(process.env.CI
      ? [
          {
            name: "webkit",
            testMatch: "safari.spec.ts",
            use: { ...devices["Desktop Safari"] },
          },
        ]
      : []),
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: BASE_URL,
    // Không tái sử dụng server có sẵn: cổng đang chạy có thể là một app khác và test sẽ chạy nhầm.
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
