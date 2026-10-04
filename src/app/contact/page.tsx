import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ContactContent from "@/components/legal/ContactContent";

export const metadata: Metadata = buildMetadata({
  title: "Liên hệ & Góp ý",
  description:
    "Thông tin liên hệ, gửi phản hồi, báo lỗi hoặc đề xuất tính năng mới cho bộ công cụ xử lý ảnh và file miễn phí Picsmith.",
  path: "/contact",
});

export default function LienHePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Liên hệ" />
      <ContactContent />
    </div>
  );
}
