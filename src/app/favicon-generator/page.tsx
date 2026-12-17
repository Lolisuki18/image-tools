import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CATEGORY_DISPLAY_NAME } from "@/lib/tools";
import ToolBreadcrumb from "@/components/tools/ToolBreadcrumb";
import FaviconPageContent from "@/components/favicon/FaviconPageContent";

export const metadata: Metadata = buildMetadata({
  title: "Tạo favicon online — Xuất favicon.ico, PNG, Apple Touch Icon miễn phí",
  description:
    "Tạo bộ favicon (favicon.ico, PNG 16/32/48, Apple Touch Icon, icon Android) từ logo của bạn ngay trên trình duyệt. Miễn phí, không upload ảnh lên máy chủ.",
  path: "/favicon-generator",
});

export default function FaviconGeneratorPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ToolBreadcrumb
        toolName="Tạo favicon"
        categoryName={CATEGORY_DISPLAY_NAME.utility}
      />
      <FaviconPageContent />
    </div>
  );
}
