import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import QRCodePageContent from "@/components/qr-code/QRCodePageContent";

export const metadata: Metadata = buildMetadata({
  title: "Tạo mã QR online miễn phí — VietQR, Wi-Fi, vCard",
  description:
    "Tạo mã QR trực tuyến, xử lý 100% trên trình duyệt. Hỗ trợ VietQR chuyển khoản NAPAS, Wi-Fi, danh thiếp vCard, tùy chỉnh màu, logo và tải SVG/PNG.",
  path: "/qr-code-generator",
});

export default function TaoQRCodePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Tạo mã QR Code" categoryName="Tiện ích" />
      <QRCodePageContent />
    </div>
  );
}
