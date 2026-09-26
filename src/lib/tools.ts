import {
  ImageDown,
  FileImage,
  Eraser,
  QrCode,
  FileStack,
  Crop,
  Stamp,
  Images,
  FileOutput,
  ScanText,
  Palette,
  ShieldOff,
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
  {
    slug: "anh-sang-pdf",
    name: "Ảnh sang PDF",
    shortDescription: "Gộp nhiều ảnh chụp thành một file PDF, sắp xếp thứ tự dễ dàng.",
    icon: Images,
    available: true,
  },
  {
    slug: "pdf-sang-anh",
    name: "PDF sang ảnh",
    shortDescription: "Tách từng trang PDF thành ảnh JPG hoặc PNG riêng lẻ.",
    icon: FileOutput,
    available: true,
  },
  {
    slug: "trich-xuat-chu",
    name: "Trích xuất chữ (OCR)",
    shortDescription: "Quét chữ từ ảnh chụp sách, tài liệu, card visit để copy nhanh.",
    icon: ScanText,
    available: true,
  },
  {
    slug: "trich-xuat-mau",
    name: "Trích xuất bảng màu",
    shortDescription: "Lấy mã màu HEX/RGB chủ đạo từ một tấm ảnh.",
    icon: Palette,
    available: true,
  },
  {
    slug: "xoa-metadata",
    name: "Xóa metadata ảnh (EXIF)",
    shortDescription: "Xóa sạch GPS, tên máy, ngày giờ chụp ẩn trong ảnh trước khi đăng.",
    icon: ShieldOff,
    available: true,
  },
];

export function getAvailableTools() {
  return tools.filter((tool) => tool.available);
}
