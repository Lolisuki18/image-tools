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
  // Tên/mô tả tiếng Anh — dùng khi bật chế độ Anh ở Header/Footer (xem
  // useLocale.ts). Trang tool đích vẫn hiển thị nội dung tiếng Việt khi bấm
  // vào cho tới khi được dịch ở đợt sau.
  nameEn: string;
  shortDescriptionEn: string;
  icon: LucideIcon;
  available: boolean;
  category: ToolCategory;
  accentColor: string;
};

export const tools: Tool[] = [
  {
    slug: "compress-image",
    name: "Nén ảnh",
    shortDescription: "Giảm dung lượng ảnh JPG, PNG, WebP mà vẫn giữ chất lượng.",
    nameEn: "Compress Image",
    shortDescriptionEn: "Reduce JPG, PNG, WebP file size while keeping quality.",
    icon: ImageDown,
    available: true,
    category: "image",
    accentColor: "indigo",
  },
  {
    slug: "convert-image-format",
    name: "Đổi định dạng ảnh",
    shortDescription: "Chuyển đổi qua lại giữa JPG, PNG, WebP.",
    nameEn: "Convert Image Format",
    shortDescriptionEn: "Convert between JPG, PNG, and WebP.",
    icon: FileImage,
    available: true,
    category: "image",
    accentColor: "sky",
  },
  {
    slug: "remove-background",
    name: "Xóa nền ảnh",
    shortDescription: "Tự động xóa phông nền ảnh chỉ với một cú nhấp.",
    nameEn: "Remove Background",
    shortDescriptionEn: "Automatically remove image backgrounds with one click.",
    icon: Eraser,
    available: true,
    category: "ai",
    accentColor: "fuchsia",
  },
  {
    slug: "qr-code-generator",
    name: "Tạo QR Code",
    shortDescription: "Tạo mã QR nhanh từ văn bản hoặc đường dẫn.",
    nameEn: "QR Code Generator",
    shortDescriptionEn: "Quickly generate a QR code from text or a link.",
    icon: QrCode,
    available: true,
    category: "utility",
    accentColor: "amber",
  },
  {
    slug: "merge-pdf",
    name: "Ghép PDF",
    shortDescription: "Gộp, xoay, cắt trang PDF ngay trên trình duyệt.",
    nameEn: "Merge PDF",
    shortDescriptionEn: "Merge, rotate, and crop PDF pages right in your browser.",
    icon: FileStack,
    available: true,
    category: "document",
    accentColor: "rose",
  },
  {
    slug: "crop-resize-image",
    name: "Crop & Resize ảnh",
    shortDescription: "Cắt ảnh theo tỷ lệ 16:9, 1:1, 4:3 hoặc thu nhỏ kích thước.",
    nameEn: "Crop & Resize Image",
    shortDescriptionEn: "Crop to 16:9, 1:1, 4:3, or shrink the dimensions.",
    icon: Crop,
    available: true,
    category: "image",
    accentColor: "emerald",
  },
  {
    slug: "watermark-image",
    name: "Đóng dấu ảnh (Watermark)",
    shortDescription: "Đóng logo hoặc chữ chìm lên hàng loạt ảnh, xuất file ZIP.",
    nameEn: "Watermark Image",
    shortDescriptionEn: "Stamp a logo or text watermark on batches of images, export as ZIP.",
    icon: Stamp,
    available: true,
    category: "image",
    accentColor: "amber",
  },
  {
    slug: "images-to-pdf",
    name: "Ảnh sang PDF",
    shortDescription: "Gộp nhiều ảnh chụp thành một file PDF, sắp xếp thứ tự dễ dàng.",
    nameEn: "Images to PDF",
    shortDescriptionEn: "Combine multiple photos into a single PDF, easy to reorder.",
    icon: Images,
    available: true,
    category: "document",
    accentColor: "rose",
  },
  {
    slug: "pdf-to-images",
    name: "PDF sang ảnh",
    shortDescription: "Tách từng trang PDF thành ảnh JPG hoặc PNG riêng lẻ.",
    nameEn: "PDF to Images",
    shortDescriptionEn: "Split each PDF page into separate JPG or PNG images.",
    icon: FileOutput,
    available: true,
    category: "document",
    accentColor: "orange",
  },
  {
    slug: "extract-text-ocr",
    name: "Trích xuất chữ (OCR)",
    shortDescription: "Quét chữ từ ảnh chụp sách, tài liệu, card visit để copy nhanh.",
    nameEn: "Extract Text (OCR)",
    shortDescriptionEn: "Scan text from photos of books, documents, or business cards to copy instantly.",
    icon: ScanText,
    available: true,
    category: "ai",
    accentColor: "violet",
  },
  {
    slug: "extract-color-palette",
    name: "Trích xuất bảng màu",
    shortDescription: "Lấy mã màu HEX/RGB chủ đạo từ một tấm ảnh.",
    nameEn: "Extract Color Palette",
    shortDescriptionEn: "Get the dominant HEX/RGB colors from an image.",
    icon: Palette,
    available: true,
    category: "utility",
    accentColor: "pink",
  },
  {
    slug: "remove-image-metadata",
    name: "Xóa metadata ảnh (EXIF)",
    shortDescription: "Xóa sạch GPS, tên máy, ngày giờ chụp ẩn trong ảnh trước khi đăng.",
    nameEn: "Remove Image Metadata (EXIF)",
    shortDescriptionEn: "Strip hidden GPS, device, and timestamp data from images before posting.",
    icon: ShieldOff,
    available: true,
    category: "utility",
    accentColor: "emerald",
  },
  {
    slug: "crop-circle-avatar",
    name: "Cắt ảnh đại diện tròn",
    shortDescription: "Cắt ảnh đại diện hình tròn, thêm màu nền pastel hoặc viền quanh ảnh.",
    nameEn: "Crop Circle Avatar",
    shortDescriptionEn: "Crop a circular avatar and add a pastel background or border.",
    icon: CircleUserRound,
    available: true,
    category: "image",
    accentColor: "sky",
  },
  {
    slug: "blur-censor-image",
    name: "Làm mờ / Che thông tin nhạy cảm",
    shortDescription: "Kéo khung chữ nhật để làm mờ hoặc che pixel vùng nhạy cảm trong ảnh.",
    nameEn: "Blur / Censor Image",
    shortDescriptionEn: "Drag a box to blur or censor sensitive areas in an image.",
    icon: EyeOff,
    available: true,
    category: "utility",
    accentColor: "slate",
  },
  {
    slug: "screenshot-frame",
    name: "Đóng khung ảnh chụp màn hình",
    shortDescription: "Thêm khung cửa sổ macOS, nền gradient và đổ bóng đẹp cho ảnh chụp màn hình.",
    nameEn: "Screenshot Frame",
    shortDescriptionEn: "Add a macOS window frame, gradient background, and shadow to screenshots.",
    icon: AppWindowMac,
    available: true,
    category: "image",
    accentColor: "indigo",
  },
  {
    slug: "image-grid-splitter",
    name: "Chia lưới ảnh cho Social (Carousel)",
    shortDescription: "Cắt vuông và chia ảnh thành nhiều mảnh lưới (1x3, 3x3...) để đăng carousel, tải về .zip.",
    nameEn: "Image Grid Splitter",
    shortDescriptionEn: "Crop to square and split into a grid (1x3, 3x3...) for carousel posts, download as .zip.",
    icon: Grid3x3,
    available: true,
    category: "image",
    accentColor: "fuchsia",
  },
  {
    slug: "image-pipeline-builder",
    name: "Quy trình ảnh (Pipeline)",
    shortDescription: "Ghép nhiều bước xử lý ảnh thành 1 quy trình tự động — kéo-thả, chạy 1 lần.",
    nameEn: "Image Pipeline Builder",
    shortDescriptionEn: "Chain multiple processing steps into one automated pipeline — drag, drop, run once.",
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

// Bản tiếng Anh của CATEGORY_DISPLAY_NAME — dùng ở Header khi bật chế độ Anh.
export const CATEGORY_DISPLAY_NAME_EN: Record<ToolCategory, string> = {
  image: "Image Tools",
  document: "PDF Tools",
  ai: "Artificial Intelligence (AI)",
  utility: "Utilities",
};

// Danh sách tool được liên kết nhanh ở Footer + "Công cụ nổi bật" trong mega
// dropdown của Header — 1 nguồn duy nhất để 2 nơi luôn khớp nhau.
export const POPULAR_TOOL_SLUGS = [
  "compress-image",
  "remove-background",
  "qr-code-generator",
  "merge-pdf",
  "blur-censor-image",
];

export function getPopularTools() {
  return POPULAR_TOOL_SLUGS.map((slug) => tools.find((t) => t.slug === slug)).filter(
    (t): t is Tool => Boolean(t)
  );
}
