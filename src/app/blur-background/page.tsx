import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import BlurBackgroundPageContent from "@/components/blur-background/BlurBackgroundPageContent";

export const metadata: Metadata = {
  title: "Làm mờ nền ảnh bằng AI — Chỉnh lại tức thì, không cần upload lại",
  description:
    "AI tự nhận diện chủ thể và làm mờ nền như ảnh chụp chân dung chuyên nghiệp, chạy thẳng trên trình duyệt bằng WebAssembly — không gửi ảnh lên server AI nào. Đổi cường độ mờ hay chọn thêm vùng giữ nét đều xử lý lại tức thì, không cần chạy lại AI. Miễn phí, không giới hạn.",
};

export default function BlurBackgroundPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb toolName="Làm mờ nền ảnh" categoryName={CATEGORY_DISPLAY_NAME.ai} />
      <BlurBackgroundPageContent />
    </div>
  );
}
