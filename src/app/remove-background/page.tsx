import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import BgRemovePageContent from "@/components/bg-remove/BgRemovePageContent";

export const metadata: Metadata = buildMetadata({
  title: "Xóa nền ảnh bằng AI — Miễn phí, không watermark",
  description:
    "Xóa phông nền ảnh tự động bằng AI chạy ngay trên trình duyệt: không cần tài khoản, không giới hạn số ảnh, không watermark. Ảnh không rời khỏi thiết bị của bạn.",
  path: "/remove-background",
});

export default function XoaNenAnhPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Xóa nền ảnh" categoryName={CATEGORY_DISPLAY_NAME.ai} />
      <BgRemovePageContent />
    </div>
  );
}
