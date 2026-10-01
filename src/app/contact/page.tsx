import type { Metadata } from "next";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ContactContent from "@/components/legal/ContactContent";

export const metadata: Metadata = {
  title: "Liên hệ & Góp ý — PixForge",
  description:
    "Thông tin liên hệ, gửi phản hồi, báo lỗi hoặc đề xuất tính năng mới cho bộ công cụ PixForge.",
};

export default function LienHePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Liên hệ" />
      <ContactContent />
    </div>
  );
}
