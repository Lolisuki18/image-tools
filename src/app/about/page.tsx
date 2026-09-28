import type { Metadata } from "next";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import AboutContent from "@/components/about/AboutContent";

export const metadata: Metadata = {
  title: "Giới thiệu — Hub Xử Lý Ảnh & File Trực Tuyến",
  description:
    "Hub Xử Lý Ảnh là bộ công cụ xử lý ảnh và file miễn phí, chạy hoàn toàn trên trình duyệt của bạn — không upload, không máy chủ, không giới hạn lượt dùng.",
};

export default function GioiThieuPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Giới thiệu" />
      <AboutContent />
    </div>
  );
}
