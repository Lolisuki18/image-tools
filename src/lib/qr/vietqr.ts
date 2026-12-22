import type { VietQRData } from "@/components/qr-code/types";

/**
 * Tạo chuỗi TLV (Tag-Length-Value) theo chuẩn EMVCo
 */
function buildTLV(id: string, value: string): string {
  const len = String(value.length).padStart(2, "0");
  return `${id}${len}${value}`;
}

/**
 * Tính mã kiểm tra CRC16-CCITT (Polynomial 0x1021, Init 0xFFFF)
 * Chuỗi đầu vào PHẢI bao gồm cả "6304" ở cuối cùng.
 * Kết quả trả về 4 ký tự Hex viết hoa, ví dụ: "0A4F".
 */
export function calculateCRC16(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Sinh chuỗi VietQR chuẩn NAPAS / EMVCo chạy 100% Client-side (Zero-Server)
 */
export function generateVietQRString(data: VietQRData): string {
  const bankBin = data.bankBin.trim();
  const accNum = data.accountNumber.trim();

  if (!bankBin || !accNum) {
    return "";
  }

  // Tag 38: Thông tin tài khoản thụ hưởng (NAPAS)
  const tag38_00 = buildTLV("00", "A000000727"); // GUID NAPAS
  const tag38_01_00 = buildTLV("00", bankBin); // Mã BIN ngân hàng
  const tag38_01_01 = buildTLV("01", accNum); // Số tài khoản
  const tag38_01 = buildTLV("01", tag38_01_00 + tag38_01_01);
  const tag38_02 = buildTLV("02", "QRIBFTTA"); // Service Code chuyển nhanh 247 qua tài khoản
  const tag38 = buildTLV("38", tag38_00 + tag38_01 + tag38_02);

  const cleanAmount = data.amount ? data.amount.replace(/\D/g, "") : "";
  const hasAmount = Boolean(cleanAmount && Number(cleanAmount) > 0);

  // Tag 00: Phiên bản định dạng ("01")
  let payload = buildTLV("00", "01");

  // Tag 01: Phương thức khởi tạo theo EMVCo ("12" = động nếu có số tiền, "11" = tĩnh)
  payload += buildTLV("01", hasAmount ? "12" : "11");

  // Tag 38: Thông tin Napas
  payload += tag38;

  // Tag 53: Loại tiền tệ (704 = VND)
  payload += buildTLV("53", "704");

  // Tag 54: Số tiền giao dịch (nếu có)
  if (hasAmount) {
    payload += buildTLV("54", cleanAmount);
  }

  // Tag 58: Mã quốc gia ("VN")
  payload += buildTLV("58", "VN");

  // Tag 62: Thông tin bổ sung (Nội dung chuyển khoản / Lời nhắn)
  if (data.message && data.message.trim()) {
    const purpose = buildTLV("08", data.message.trim());
    payload += buildTLV("62", purpose);
  }

  // Tag 63: CRC16 — chuỗi tính băm bao gồm cả "6304"
  const payloadForCRC = payload + "6304";
  const crc = calculateCRC16(payloadForCRC);

  return payloadForCRC + crc;
}
