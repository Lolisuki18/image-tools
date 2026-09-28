import type { Metadata } from "next";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import QRCodePageContent from "@/components/qr-code/QRCodePageContent";

export const metadata: Metadata = {
  title: "Tạo mã QR Code online miễn phí — Hỗ trợ VietQR, Wi-Fi, vCard, Logo",
  description:
    "Tạo mã QR Code trực tuyến nhanh chóng, bảo mật tuyệt đối 100% trên trình duyệt. Hỗ trợ VietQR chuyển khoản NAPAS, kết nối Wi-Fi, danh thiếp vCard, tùy chỉnh màu sắc và tải file SVG/PNG.",
};

export default function TaoQRCodePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Tạo mã QR Code" categoryName="Tiện ích" />
      <QRCodePageContent />
    </div>
  );
}
