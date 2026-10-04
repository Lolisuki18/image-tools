import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PrivacyPolicyContent from "@/components/legal/PrivacyPolicyContent";

export const metadata: Metadata = buildMetadata({
  title: "Chính sách bảo mật",
  description:
    "Chính sách bảo mật của Picsmith: cam kết xử lý 100% trên trình duyệt (client-side), không lưu trữ ảnh, không thu thập dữ liệu cá nhân của bạn.",
  path: "/privacy-policy",
});

export default function ChinhSachBaoMatPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Chính sách bảo mật" />
      <PrivacyPolicyContent />
    </div>
  );
}
