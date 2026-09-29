import type { Metadata } from "next";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import ScreenshotFramePageContent from "@/components/screenshot-frame/ScreenshotFramePageContent";

export const metadata: Metadata = {
  title: "Đóng khung ảnh chụp màn hình online miễn phí — Khung macOS, nền gradient",
  description:
    "Thêm khung cửa sổ macOS, nền gradient và đổ bóng đẹp cho ảnh chụp màn hình chỉ 1 click. Hỗ trợ dán clipboard, xử lý hoàn toàn trên trình duyệt.",
};

export default function DepAnhChupManHinhPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Đóng khung ảnh chụp màn hình"
        categoryName={CATEGORY_DISPLAY_NAME.image}
      />
      <ScreenshotFramePageContent />
    </div>
  );
}
