import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import UpscaleImagePageContent from "@/components/upscale-image/UpscaleImagePageContent";

export const metadata: Metadata = {
  title: "Làm nét & phóng to ảnh bằng AI online miễn phí — Tăng độ phân giải 4 lần",
  description:
    "Làm nét và tăng độ phân giải ảnh nhỏ/mờ lên 4 lần bằng AI Real-ESRGAN, chạy thẳng trên trình duyệt bằng WebAssembly — không cần gửi ảnh lên server AI trả phí nào. Phù hợp nhất với ảnh cũ, ảnh chụp màn hình, ảnh nén quá nhiều. Miễn phí, không giới hạn, ảnh không rời khỏi máy bạn.",
};

export default function UpscaleImagePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Làm nét & Phóng to ảnh (AI)"
        categoryName={CATEGORY_DISPLAY_NAME.ai}
      />
      <UpscaleImagePageContent />
    </div>
  );
}
