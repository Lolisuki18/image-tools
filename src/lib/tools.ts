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
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "image" | "document" | "ai" | "utility";

export type Tool = {
  slug: string;
  name: string;
  shortDescription: string;
  icon: LucideIcon;
  available: boolean;
  category: ToolCategory;
  accentColor: string;
};

export const tools: Tool[] = [
  {
    slug: "nen-anh",
    name: "Nén ảnh",
    shortDescription: "Giảm dung lượng ảnh JPG, PNG, WebP mà vẫn giữ chất lượng.",
    icon: ImageDown,
    available: true,
    category: "image",
    accentColor: "indigo",
  },
  {
    slug: "doi-dinh-dang-anh",
    name: "Đổi định dạng ảnh",
    shortDescription: "Chuyển đổi qua lại giữa JPG, PNG, WebP.",
    icon: FileImage,
    available: true,
    category: "image",
    accentColor: "sky",
  },
  {
    slug: "xoa-nen-anh",
    name: "Xóa nền ảnh",
    shortDescription: "Tự động xóa phông nền ảnh chỉ với một cú nhấp.",
    icon: Eraser,
    available: true,
    category: "ai",
    accentColor: "fuchsia",
  },
  {
    slug: "tao-qr-code",
    name: "Tạo QR Code",
    shortDescription: "Tạo mã QR nhanh từ văn bản hoặc đường dẫn.",
    icon: QrCode,
    available: true,
    category: "utility",
    accentColor: "amber",
  },
  {
    slug: "ghep-pdf",
    name: "Ghép PDF",
    shortDescription: "Gộp, xoay, cắt trang PDF ngay trên trình duyệt.",
    icon: FileStack,
    available: true,
    category: "document",
    accentColor: "rose",
  },
  {
    slug: "cat-thu-nho-anh",
    name: "Crop & Resize ảnh",
    shortDescription: "Cắt ảnh theo tỷ lệ 16:9, 1:1, 4:3 hoặc thu nhỏ kích thước.",
    icon: Crop,
    available: true,
    category: "image",
    accentColor: "emerald",
  },
  {
    slug: "dong-dau-anh",
    name: "Đóng dấu ảnh (Watermark)",
    shortDescription: "Đóng logo hoặc chữ chìm lên hàng loạt ảnh, xuất file ZIP.",
    icon: Stamp,
    available: true,
    category: "image",
    accentColor: "amber",
  },
  {
    slug: "anh-sang-pdf",
    name: "Ảnh sang PDF",
    shortDescription: "Gộp nhiều ảnh chụp thành một file PDF, sắp xếp thứ tự dễ dàng.",
    icon: Images,
    available: true,
    category: "document",
    accentColor: "rose",
  },
  {
    slug: "pdf-sang-anh",
    name: "PDF sang ảnh",
    shortDescription: "Tách từng trang PDF thành ảnh JPG hoặc PNG riêng lẻ.",
    icon: FileOutput,
    available: true,
    category: "document",
    accentColor: "orange",
  },
  {
    slug: "trich-xuat-chu",
    name: "Trích xuất chữ (OCR)",
    shortDescription: "Quét chữ từ ảnh chụp sách, tài liệu, card visit để copy nhanh.",
    icon: ScanText,
    available: true,
    category: "ai",
    accentColor: "violet",
  },
  {
    slug: "trich-xuat-mau",
    name: "Trích xuất bảng màu",
    shortDescription: "Lấy mã màu HEX/RGB chủ đạo từ một tấm ảnh.",
    icon: Palette,
    available: true,
    category: "utility",
    accentColor: "pink",
  },
  {
    slug: "xoa-metadata",
    name: "Xóa metadata ảnh (EXIF)",
    shortDescription: "Xóa sạch GPS, tên máy, ngày giờ chụp ẩn trong ảnh trước khi đăng.",
    icon: ShieldOff,
    available: true,
    category: "utility",
    accentColor: "emerald",
  },
  {
    slug: "bo-goc-anh",
    name: "Cắt ảnh đại diện tròn",
    shortDescription: "Cắt ảnh đại diện hình tròn, thêm màu nền pastel hoặc viền quanh ảnh.",
    icon: CircleUserRound,
    available: true,
    category: "image",
    accentColor: "sky",
  },
  {
    slug: "che-mo-anh",
    name: "Làm mờ / Che thông tin nhạy cảm",
    shortDescription: "Kéo khung chữ nhật để làm mờ hoặc che pixel vùng nhạy cảm trong ảnh.",
    icon: EyeOff,
    available: true,
    category: "utility",
    accentColor: "slate",
  },
  {
    slug: "dep-anh-chup-man-hinh",
    name: "Đóng khung ảnh chụp màn hình",
    shortDescription: "Thêm khung cửa sổ macOS, nền gradient và đổ bóng đẹp cho ảnh chụp màn hình.",
    icon: AppWindowMac,
    available: true,
    category: "image",
    accentColor: "indigo",
  },
  {
    slug: "chia-luoi-anh",
    name: "Chia lưới ảnh cho Social (Carousel)",
    shortDescription: "Cắt vuông và chia ảnh thành nhiều mảnh lưới (1x3, 3x3...) để đăng carousel, tải về .zip.",
    icon: Grid3x3,
    available: true,
    category: "image",
    accentColor: "fuchsia",
  },
  {
    slug: "quy-trinh-anh",
    name: "Quy trình ảnh (Pipeline)",
    shortDescription: "Ghép nhiều bước xử lý ảnh thành 1 quy trình tự động — kéo-thả, chạy 1 lần.",
    icon: Workflow,
    available: true,
    category: "utility",
    accentColor: "violet",
  },
];

export function getAvailableTools() {
  return tools.filter((tool) => tool.available);
}

// Tên hiển thị đầy đủ của từng category — dùng cho ToolBreadcrumb ở mỗi trang tool,
// khác với nhãn ngắn (accentMap/categoryLabel) hiển thị trên badge của ToolCard.
export const CATEGORY_DISPLAY_NAME: Record<ToolCategory, string> = {
  image: "Xử lý ảnh",
  document: "Xử lý PDF",
  ai: "Trí tuệ nhân tạo (AI)",
  utility: "Tiện ích",
};

// Danh sách tool được liên kết nhanh ở Footer + "Công cụ nổi bật" trong mega
// dropdown của Header — 1 nguồn duy nhất để 2 nơi luôn khớp nhau.
export const POPULAR_TOOL_SLUGS = ["nen-anh", "xoa-nen-anh", "tao-qr-code", "ghep-pdf", "che-mo-anh"];

export function getPopularTools() {
  return POPULAR_TOOL_SLUGS.map((slug) => tools.find((t) => t.slug === slug)).filter(
    (t): t is Tool => Boolean(t)
  );
}

