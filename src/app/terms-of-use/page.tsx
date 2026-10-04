import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import TermsOfUseContent from "@/components/legal/TermsOfUseContent";

export const metadata: Metadata = buildMetadata({
  title: "Điều khoản sử dụng",
  description:
    "Điều khoản sử dụng dịch vụ của Picsmith: quy định về bản quyền, quyền riêng tư và cam kết dịch vụ miễn phí, xử lý hoàn toàn trên trình duyệt.",
  path: "/terms-of-use",
});

export default function DieuKhoanSuDungPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Điều khoản sử dụng" />
      <TermsOfUseContent />
    </div>
  );
}
