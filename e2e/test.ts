import { expect, test as base } from "@playwright/test";

// `test` dùng chung cho mọi spec: gom sự kiện securitypolicyviolation (CSP) và báo lỗi nếu có.
// CSP đang ở chế độ Report-Only nên không chặn gì, nhưng sự kiện vẫn bắn → test lộ ra chỗ nào
// sẽ vỡ nếu bật CSP_ENFORCE=1.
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
          // Bỏ qua eval: thư viện is-generator-function (kéo vào bởi dependency) dò tính năng bằng
          // Function("return function*(){}") trong try/catch — bị CSP chặn thì chỉ trả về false,
          // không ảnh hưởng chức năng. Mọi vi phạm khác vẫn bị báo.
          if (e.blockedURI === "eval") return;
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
