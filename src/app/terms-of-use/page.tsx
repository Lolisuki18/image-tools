import type { Metadata } from "next";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import TermsOfUseContent from "@/components/legal/TermsOfUseContent";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng — Hub Xử Lý Ảnh & File",
  description:
    "Điều khoản sử dụng dịch vụ của Hub Xử Lý Ảnh: quy định bản quyền, quyền riêng tư và cam kết dịch vụ miễn phí client-side.",
};

export default function DieuKhoanSuDungPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Điều khoản sử dụng" />
      <TermsOfUseContent />
    </div>
  );
}
