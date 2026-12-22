import { describe, expect, it } from "vitest";
import { calculateCRC16, generateVietQRString } from "./vietqr";

describe("calculateCRC16", () => {
  it("khớp vector chuẩn CRC-16/CCITT-FALSE của '123456789'", () => {
    expect(calculateCRC16("123456789")).toBe("29B1");
  });

  it("trả về đúng 4 ký tự hex viết hoa, đệm số 0 phía trước", () => {
    expect(calculateCRC16("")).toBe("FFFF");
    expect(calculateCRC16("A")).toMatch(/^[0-9A-F]{4}$/);
  });
});

describe("generateVietQRString", () => {
  const base = { bankBin: "970436", accountNumber: "0123456789" };

  it("trả về chuỗi rỗng khi thiếu BIN hoặc số tài khoản", () => {
    expect(generateVietQRString({ bankBin: "", accountNumber: "123" })).toBe("");
    expect(generateVietQRString({ bankBin: "970436", accountNumber: "  " })).toBe("");
  });

  it("QR tĩnh (không số tiền) dùng phương thức khởi tạo 11 và không có tag 54", () => {
    const qr = generateVietQRString(base);
    expect(qr.startsWith("000201010211")).toBe(true);
    // Không có tag 54: tag 53 (tiền tệ) đi liền ngay tag 58 (quốc gia).
    expect(qr).toContain("53037045802VN");
  });

  it("QR động (có số tiền) dùng phương thức 12 và ghi số tiền sạch", () => {
    const qr = generateVietQRString({ ...base, amount: "1.500.000 đ" });
    expect(qr.startsWith("000201010212")).toBe(true);
    expect(qr).toContain("54071500000");
  });

  it("số tiền bằng 0 hoặc không phải số được coi là QR tĩnh", () => {
    expect(
      generateVietQRString({ ...base, amount: "0" }).startsWith("000201010211")
    ).toBe(true);
    expect(
      generateVietQRString({ ...base, amount: "abc" }).startsWith("000201010211")
    ).toBe(true);
  });

  it("chứa thông tin ngân hàng NAPAS và service code", () => {
    const qr = generateVietQRString(base);
    expect(qr).toContain("A000000727");
    expect(qr).toContain("0006970436");
    expect(qr).toContain("01100123456789");
    expect(qr).toContain("0208QRIBFTTA");
  });

  it("thêm nội dung chuyển khoản vào tag 62.08", () => {
    const qr = generateVietQRString({ ...base, message: "  tien nha  " });
    expect(qr).toContain("62" + "12" + "0808" + "tien nha");
  });

  it("kết thúc bằng CRC hợp lệ tính trên toàn bộ phần trước nó", () => {
    const qr = generateVietQRString({ ...base, amount: "50000", message: "test" });
    const body = qr.slice(0, -4);
    expect(body.endsWith("6304")).toBe(true);
    expect(qr.slice(-4)).toBe(calculateCRC16(body));
  });
});
