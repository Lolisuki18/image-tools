import {
  ImageDown,
  FileImage,
  Eraser,
  QrCode,
  FileStack,
  Crop,
  Stamp,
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
    available: true,
  },
  {
    slug: "xoa-nen-anh",
    name: "Xóa nền ảnh",
    shortDescription: "Tự động xóa phông nền ảnh chỉ với một cú nhấp.",
    icon: Eraser,
    available: true,
  },
  {
    slug: "tao-qr-code",
    name: "Tạo QR Code",
    shortDescription: "Tạo mã QR nhanh từ văn bản hoặc đường dẫn.",
    icon: QrCode,
    available: true,
  },
  {
    slug: "ghep-pdf",
    name: "Ghép PDF",
    shortDescription: "Gộp, xoay, cắt trang PDF ngay trên trình duyệt.",
    icon: FileStack,
    available: true,
  },
  {
    slug: "cat-thu-nho-anh",
    name: "Crop & Resize ảnh",
    shortDescription: "Cắt ảnh theo tỷ lệ 16:9, 1:1, 4:3 hoặc thu nhỏ kích thước.",
    icon: Crop,
    available: true,
  },
  {
    slug: "dong-dau-anh",
    name: "Đóng dấu ảnh (Watermark)",
    shortDescription: "Đóng logo hoặc chữ chìm lên hàng loạt ảnh, xuất file ZIP.",
    icon: Stamp,
    available: true,
  },
];

export function getAvailableTools() {
  return tools.filter((tool) => tool.available);
}
