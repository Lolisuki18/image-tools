import { expect, test as base } from "@playwright/test";

// `test` dùng chung cho mọi spec: gom sự kiện securitypolicyviolation (CSP) và báo lỗi nếu có.
// Bản build production chặn thật nên vi phạm nào ở đây cũng là tính năng đang hỏng.
export const test = base.extend<{ cspGuard: void }>({
  cspGuard: [
    async ({ page }, use) => {
      const violations = new Set<string>();
      await page.exposeFunction("__reportCsp", (message: string) =>
        violations.add(message)
      );
      await page.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", (e) => {
          const report = (window as unknown as { __reportCsp: (m: string) => void })
            .__reportCsp;
          report(`${e.violatedDirective} ← ${e.blockedURI || "inline"}`);
        });
      });
      await use();
      expect([...violations], "vi phạm Content-Security-Policy").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
