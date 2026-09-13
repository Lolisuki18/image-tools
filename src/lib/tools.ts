import {
  ImageDown,
  FileImage,
  Eraser,
  QrCode,
  FileStack,
  type LucideIcon,
} from "lucide-react";

export type Tool = {
  slug: string;
  name: string;
  shortDescription: string;
  icon: LucideIcon;
  available: boolean;
};

export const tools: Tool[] = [
  {
    slug: "nen-anh",
    name: "Nén ảnh",
    shortDescription: "Giảm dung lượng ảnh JPG, PNG, WebP mà vẫn giữ chất lượng.",
    icon: ImageDown,
    available: true,
  },
  {
    slug: "doi-dinh-dang-anh",
    name: "Đổi định dạng ảnh",
    shortDescription: "Chuyển đổi qua lại giữa JPG, PNG, WebP.",
    icon: FileImage,
    available: false,
  },
  {
    slug: "xoa-nen-anh",
    name: "Xóa nền ảnh",
    shortDescription: "Tự động xóa phông nền ảnh chỉ với một cú nhấp.",
    icon: Eraser,
    available: false,
  },
  {
    slug: "tao-qr-code",
    name: "Tạo QR Code",
    shortDescription: "Tạo mã QR nhanh từ văn bản hoặc đường dẫn.",
    icon: QrCode,
    available: false,
  },
  {
    slug: "ghep-pdf",
    name: "Ghép PDF",
    shortDescription: "Gộp, xoay, cắt trang PDF ngay trên trình duyệt.",
    icon: FileStack,
    available: false,
  },
];

export function getAvailableTools() {
  return tools.filter((tool) => tool.available);
}
