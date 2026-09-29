import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import BgRemovePageContent from "@/components/bg-remove/BgRemovePageContent";

export const metadata: Metadata = {
  title: "Xóa nền ảnh bằng AI online miễn phí — Không giới hạn, không watermark",
  description:
    "Xóa phông nền ảnh tự động bằng AI chạy thẳng trên trình duyệt — không cần tài khoản, không giới hạn số ảnh, không chèn watermark quảng cáo như nhiều dịch vụ khác. Ảnh không rời khỏi thiết bị của bạn, bảo mật tuyệt đối.",
};

export default function XoaNenAnhPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Xóa nền ảnh" categoryName={CATEGORY_DISPLAY_NAME.ai} />
      <BgRemovePageContent />
    </div>
  );
}
