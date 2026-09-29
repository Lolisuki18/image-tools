import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import CensorBlurPageContent from "@/components/censor-blur/CensorBlurPageContent";

export const metadata: Metadata = {
  title: "Làm mờ / Che thông tin nhạy cảm trong ảnh online miễn phí",
  description:
    "Kéo khung chữ nhật để làm mờ hoặc pixelate vùng nhạy cảm (số tài khoản, tên, số tiền...) trong ảnh trước khi chia sẻ. Xử lý hoàn toàn trên trình duyệt, không upload lên server.",
};

export default function CheMoAnhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Làm mờ / Che nhạy cảm"
        categoryName={CATEGORY_DISPLAY_NAME.utility}
      />
      <CensorBlurPageContent />
    </div>
  );
}
