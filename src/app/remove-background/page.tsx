import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import BgRemovePageContent from "@/components/bg-remove/BgRemovePageContent";

export const metadata: Metadata = {
  title: "Xóa nền ảnh online miễn phí — AI tự động, không upload server",
  description:
    "Xóa phông nền ảnh tự động bằng AI ngay trên trình duyệt. Miễn phí, bảo mật tuyệt đối — ảnh không rời khỏi thiết bị của bạn.",
};

export default function XoaNenAnhPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Xóa nền ảnh" categoryName={CATEGORY_DISPLAY_NAME.ai} />
      <BgRemovePageContent />
    </div>
  );
}
