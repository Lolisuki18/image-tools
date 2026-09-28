import type { Metadata } from "next";
import NotFoundContent from "@/components/layout/NotFoundContent";

export const metadata: Metadata = {
  title: "Không tìm thấy trang — Hub Xử Lý Ảnh & File",
  description: "Trang bạn tìm không tồn tại hoặc đã bị di chuyển.",
};

export default function NotFound() {
  return <NotFoundContent />;
}
