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
  CircleUserRound,
  EyeOff,
  AppWindowMac,
  Grid3x3,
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
  {
    slug: "bo-goc-anh",
    name: "Cắt ảnh đại diện tròn",
    shortDescription: "Cắt ảnh đại diện hình tròn, thêm màu nền pastel hoặc viền quanh ảnh.",
    icon: CircleUserRound,
    available: true,
  },
  {
    slug: "che-mo-anh",
    name: "Làm mờ / Che thông tin nhạy cảm",
    shortDescription: "Kéo khung chữ nhật để làm mờ hoặc che pixel vùng nhạy cảm trong ảnh.",
    icon: EyeOff,
    available: true,
  },
  {
    slug: "dep-anh-chup-man-hinh",
    name: "Đóng khung ảnh chụp màn hình",
    shortDescription: "Thêm khung cửa sổ macOS, nền gradient và đổ bóng đẹp cho ảnh chụp màn hình.",
    icon: AppWindowMac,
    available: true,
  },
  {
    slug: "chia-luoi-anh",
    name: "Chia lưới ảnh cho Social (Carousel)",
    shortDescription: "Cắt vuông và chia ảnh thành nhiều mảnh lưới (1x3, 3x3...) để đăng carousel, tải về .zip.",
    icon: Grid3x3,
    available: true,
  },
];

export function getAvailableTools() {
  return tools.filter((tool) => tool.available);
}
