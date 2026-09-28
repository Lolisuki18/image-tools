import type { Metadata } from "next";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import PrivacyPolicyContent from "@/components/legal/PrivacyPolicyContent";

export const metadata: Metadata = {
  title: "Chính sách bảo mật — Hub Xử Lý Ảnh & File",
  description:
    "Chính sách bảo mật của Hub Xử Lý Ảnh: cam kết 100% Client-side, không lưu trữ ảnh, không thu thập dữ liệu cá nhân.",
};

export default function ChinhSachBaoMatPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Chính sách bảo mật" />
      <PrivacyPolicyContent />
    </div>
  );
}
