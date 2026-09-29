import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import RemoveLogoPageContent from "@/components/remove-logo/RemoveLogoPageContent";

export const metadata: Metadata = {
  title: "Xóa Logo / Vật thể bằng AI Inpainting — Chạy thẳng trên trình duyệt, miễn phí",
  description:
    "Công cụ hiếm hoi chạy AI inpainting (vẽ lại nền) hoàn toàn trên trình duyệt bằng WebAssembly — không cần gửi ảnh lên server AI trả phí nào. Kéo khung lên logo/vật thể cần xóa, AI tự tái tạo nền hòa hợp. Miễn phí, không giới hạn, ảnh không rời khỏi máy bạn.",
};

export default function RemoveLogoPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Xóa Logo / Vật thể (AI)"
        categoryName={CATEGORY_DISPLAY_NAME.ai}
      />
      <RemoveLogoPageContent />
    </div>
  );
}
