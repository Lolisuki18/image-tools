import { describe, expect, it, vi } from "vitest";
import {
  assertWebP,
  createId,
  fileNameForBlob,
  runWithConcurrency,
  withExtension,
  withTimeout,
} from "./async";

describe("createId", () => {
  it("sinh id khác nhau mỗi lần gọi", () => {
    const ids = new Set(Array.from({ length: 200 }, () => createId()));
    expect(ids.size).toBe(200);
  });
});

describe("Safari trả PNG khi được yêu cầu WebP", () => {
  const png = new Blob([], { type: "image/png" });
  const webp = new Blob([], { type: "image/webp" });

  it("sửa đuôi .webp theo nội dung thật, giữ nguyên tên khác", () => {
    expect(fileNameForBlob("a.webp", png)).toBe("a.png");
    expect(fileNameForBlob("a.webp", webp)).toBe("a.webp");
    expect(fileNameForBlob("a.jpg", png)).toBe("a.jpg");
  });

  it("báo lỗi khi người dùng chọn rõ WebP", () => {
    expect(() => assertWebP(true, png, "en")).toThrow("can't create WebP");
    expect(() => assertWebP(true, webp, "en")).not.toThrow();
    expect(() => assertWebP(false, png, "en")).not.toThrow();
  });
});

describe("withExtension", () => {
  it("đổi đuôi file", () => {
    expect(withExtension("photo.png", "jpg")).toBe("photo.jpg");
  });

  it("chỉ đổi đuôi cuối cùng", () => {
    expect(withExtension("my.photo.final.png", "webp")).toBe("my.photo.final.webp");
  });

  it("thêm đuôi khi tên file không có đuôi", () => {
    expect(withExtension("scan", "pdf")).toBe("scan.pdf");
  });
});

describe("withTimeout", () => {
  it("trả về kết quả nếu xong kịp", async () => {
    await expect(withTimeout(Promise.resolve(42), 100, "timeout")).resolves.toBe(42);
  });

  it("chuyển tiếp lỗi của promise gốc", async () => {
    await expect(
      withTimeout(Promise.reject(new Error("boom")), 100, "timeout")
    ).rejects.toThrow("boom");
  });

  it("báo lỗi và gọi onTimeout khi quá hạn", async () => {
    vi.useFakeTimers();
    try {
      const onTimeout = vi.fn();
      const pending = new Promise<never>(() => {});
      const result = withTimeout(pending, 50, "quá lâu", onTimeout);
      const assertion = expect(result).rejects.toThrow("quá lâu");
      await vi.advanceTimersByTimeAsync(60);
      await assertion;
      expect(onTimeout).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("runWithConcurrency", () => {
  it("xử lý hết mọi phần tử", async () => {
    const done: number[] = [];
    await runWithConcurrency(
      [1, 2, 3, 4, 5],
      2,
      async (n) => {
        done.push(n);
      },
      new Set()
    );
    expect(done.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("không bao giờ chạy quá giới hạn song song", async () => {
    let running = 0;
    let peak = 0;
    await runWithConcurrency(
      Array.from({ length: 10 }, (_, i) => i),
      3,
      async () => {
        running++;
        peak = Math.max(peak, running);
        await new Promise((resolve) => setTimeout(resolve, 5));
        running--;
      },
      new Set()
    );
    expect(peak).toBeLessThanOrEqual(3);
    expect(peak).toBeGreaterThan(1);
  });

  it("giới hạn áp dụng chung qua nhiều lần gọi dùng cùng một Set", async () => {
    let running = 0;
    let peak = 0;
    const shared = new Set<Promise<void>>();
    const work = async () => {
      running++;
      peak = Math.max(peak, running);
      await new Promise((resolve) => setTimeout(resolve, 5));
      running--;
    };
    await Promise.all([
      runWithConcurrency([1, 2, 3, 4], 2, work, shared),
      runWithConcurrency([5, 6, 7, 8], 2, work, shared),
    ]);
    expect(peak).toBeLessThanOrEqual(2);
  });
});
