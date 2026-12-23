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
  Scan,
  SquareUserRound,
  AppWindowMac,
  Grid3x3,
  Workflow,
  ListOrdered,
  RotateCw,
  Scissors,
  Hash,
  Droplets,
  PenTool,
  FileCode,
  FileSearch,
  Focus,
  Wand2,
  IdCard,
  Maximize2,
  Star,
  LayoutGrid,
  FileMinus,
  Minimize2,
  LockKeyhole,
  TextCursorInput,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "image" | "document" | "ai" | "utility";

export type Tool = {
  slug: string;
  name: string;
  shortDescription: string;
  // Tên/mô tả tiếng Anh — dùng cho giao diện và metadata của các trang /en.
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
    shortDescriptionEn:
      "Stamp a logo or text watermark on batches of images, export as ZIP.",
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
    shortDescriptionEn:
      "Scan text from photos of books, documents, or business cards to copy instantly.",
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
    shortDescriptionEn:
      "Strip hidden GPS, device, and timestamp data from images before posting.",
    icon: ShieldOff,
    available: true,
    category: "utility",
    accentColor: "emerald",
  },
  {
    slug: "crop-circle-avatar",
    name: "Cắt ảnh đại diện tròn",
    shortDescription:
      "Cắt ảnh đại diện hình tròn, thêm màu nền pastel hoặc viền quanh ảnh.",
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
    shortDescription:
      "Kéo khung chữ nhật để làm mờ hoặc che pixel vùng nhạy cảm trong ảnh.",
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
    shortDescription:
      "Thêm khung cửa sổ macOS, nền gradient và đổ bóng đẹp cho ảnh chụp màn hình.",
    nameEn: "Screenshot Frame",
    shortDescriptionEn:
      "Add a macOS window frame, gradient background, and shadow to screenshots.",
    icon: AppWindowMac,
    available: true,
    category: "image",
    accentColor: "indigo",
  },
  {
    slug: "image-grid-splitter",
    name: "Chia lưới ảnh cho Social (Carousel)",
    shortDescription:
      "Cắt vuông và chia ảnh thành nhiều mảnh lưới (1x3, 3x3...) để đăng carousel, tải về .zip.",
    nameEn: "Image Grid Splitter",
    shortDescriptionEn:
      "Crop to square and split into a grid (1x3, 3x3...) for carousel posts, download as .zip.",
    icon: Grid3x3,
    available: true,
    category: "image",
    accentColor: "fuchsia",
  },
  {
    slug: "image-pipeline-builder",
    name: "Quy trình ảnh (Pipeline)",
    shortDescription:
      "Ghép nhiều bước xử lý ảnh thành 1 quy trình tự động — kéo-thả, chạy 1 lần.",
    nameEn: "Image Pipeline Builder",
    shortDescriptionEn:
      "Chain multiple processing steps into one automated pipeline — drag, drop, run once.",
    icon: Workflow,
    available: true,
    category: "utility",
    accentColor: "violet",
  },
  {
    slug: "organize-pdf",
    name: "Sắp xếp trang PDF",
    shortDescription: "Đổi thứ tự, xoay và xóa trang PDF ngay trên trình duyệt.",
    nameEn: "Organize PDF",
    shortDescriptionEn: "Reorder, rotate, and remove PDF pages right in your browser.",
    icon: ListOrdered,
    available: true,
    category: "document",
    accentColor: "slate",
  },
  {
    slug: "rotate-pdf",
    name: "Xoay trang PDF",
    shortDescription: "Xoay từng trang PDF bị lệch chiều theo góc 90, 180, 270 độ.",
    nameEn: "Rotate PDF",
    shortDescriptionEn: "Rotate misaligned PDF pages by 90, 180, or 270 degrees.",
    icon: RotateCw,
    available: true,
    category: "document",
    accentColor: "sky",
  },
  {
    slug: "split-pdf",
    name: "Tách trang PDF",
    shortDescription:
      "Chọn trang cần giữ, gộp thành 1 file mới hoặc tách mỗi trang thành file riêng.",
    nameEn: "Split PDF",
    shortDescriptionEn:
      "Pick pages to keep, merge into one file, or split each page into its own file.",
    icon: Scissors,
    available: true,
    category: "document",
    accentColor: "orange",
  },
  {
    slug: "crop-pdf",
    name: "Cắt trang PDF",
    shortDescription: "Kéo khung để chọn vùng muốn giữ lại trên mọi trang PDF.",
    nameEn: "Crop PDF",
    shortDescriptionEn: "Drag a box to pick the area to keep on every PDF page.",
    icon: Crop,
    available: true,
    category: "document",
    accentColor: "emerald",
  },
  {
    slug: "pdf-page-numbers",
    name: "Đánh số trang PDF",
    shortDescription:
      "Tự động thêm số trang vào file PDF, chọn vị trí và định dạng tùy ý.",
    nameEn: "PDF Page Numbers",
    shortDescriptionEn:
      "Automatically add page numbers to a PDF, with your choice of position and format.",
    icon: Hash,
    available: true,
    category: "document",
    accentColor: "indigo",
  },
  {
    slug: "watermark-pdf",
    name: "Đóng dấu Watermark PDF",
    shortDescription:
      "Đóng dấu chữ hoặc logo mờ lên mọi trang PDF, tùy chỉnh vị trí và độ mờ.",
    nameEn: "Watermark PDF",
    shortDescriptionEn:
      "Stamp text or a logo watermark on every PDF page, with custom position and opacity.",
    icon: Droplets,
    available: true,
    category: "document",
    accentColor: "amber",
  },
  {
    slug: "sign-pdf",
    name: "Ký PDF",
    shortDescription: "Vẽ chữ ký hoặc tải ảnh chữ ký, chèn vào bất kỳ trang PDF nào.",
    nameEn: "Sign PDF",
    shortDescriptionEn:
      "Draw a signature or upload one, and insert it into any PDF page.",
    icon: PenTool,
    available: true,
    category: "document",
    accentColor: "violet",
  },
  {
    slug: "pdf-to-markdown",
    name: "PDF sang Markdown",
    shortDescription:
      "Trích văn bản PDF và chuyển thành Markdown có cấu trúc (heading, danh sách).",
    nameEn: "PDF to Markdown",
    shortDescriptionEn:
      "Extract PDF text and convert it into structured Markdown (headings, lists).",
    icon: FileCode,
    available: true,
    category: "document",
    accentColor: "fuchsia",
  },
  {
    slug: "ocr-pdf",
    name: "OCR PDF",
    shortDescription:
      "Nhận diện chữ trong PDF dạng bản scan/ảnh, nhúng lớp văn bản ẩn để tìm kiếm và copy.",
    nameEn: "OCR PDF",
    shortDescriptionEn:
      "Recognize text in a scanned/image-based PDF and embed a hidden layer to search and copy.",
    icon: FileSearch,
    available: true,
    category: "document",
    accentColor: "rose",
  },
  {
    slug: "blur-background",
    name: "Làm mờ nền ảnh",
    shortDescription:
      "AI tự động nhận diện chủ thể và làm mờ nền như ảnh chụp chân dung.",
    nameEn: "Blur Background",
    shortDescriptionEn:
      "AI automatically detects the subject and blurs the background like a portrait photo.",
    icon: Focus,
    available: true,
    category: "ai",
    accentColor: "sky",
  },
  {
    slug: "remove-logo",
    name: "Xóa Logo / Vật thể (AI)",
    shortDescription:
      "Kéo khung lên logo/vật thể cần xóa, AI inpainting tự vẽ lại nền hòa hợp.",
    nameEn: "Remove Logo / Object (AI)",
    shortDescriptionEn:
      "Drag a box over a logo or object to remove — AI inpainting redraws the background.",
    icon: Wand2,
    available: true,
    category: "ai",
    accentColor: "fuchsia",
  },
  {
    slug: "upscale-image",
    name: "Làm nét & Tăng độ phân giải ảnh (AI)",
    shortDescription:
      "AI Real-ESRGAN tăng độ phân giải ảnh lên 4 lần và tái tạo chi tiết sắc nét hơn — hữu ích khi cần in ấn hoặc phóng to xem chi tiết.",
    nameEn: "AI Sharpen & Upscale",
    shortDescriptionEn:
      "Real-ESRGAN AI quadruples resolution and reconstructs sharper detail — useful for printing or zooming in.",
    icon: Maximize2,
    available: true,
    category: "ai",
    accentColor: "indigo",
  },
  {
    slug: "compress-pdf",
    name: "Nén PDF",
    shortDescription: "Giảm dung lượng PDF scan/ảnh để gửi email hoặc nộp hồ sơ online.",
    nameEn: "Compress PDF",
    shortDescriptionEn:
      "Shrink scanned/photo PDFs to email them or submit applications online.",
    icon: Minimize2,
    available: true,
    category: "document",
    accentColor: "rose",
  },
  {
    slug: "id-photo-kit",
    name: "Bộ ảnh hồ sơ / CCCD",
    shortDescription:
      "Nén ảnh, xóa metadata ẩn và tùy chọn đóng dấu ghi chú — chuẩn bị ảnh nộp hồ sơ chỉ 1 lần bấm.",
    nameEn: "ID Photo Kit",
    shortDescriptionEn:
      "Compress, strip hidden metadata, and optionally stamp a note — prep an application photo in one click.",
    icon: IdCard,
    available: true,
    category: "utility",
    accentColor: "emerald",
  },
  {
    slug: "favicon-generator",
    name: "Tạo favicon",
    shortDescription:
      "Tạo favicon.ico, PNG và Apple Touch Icon từ logo cho website của bạn.",
    nameEn: "Favicon Generator",
    shortDescriptionEn:
      "Generate favicon.ico, PNG and Apple Touch icons from your logo for your website.",
    icon: Star,
    available: true,
    category: "utility",
    accentColor: "violet",
  },
  {
    slug: "remove-blank-pdf-pages",
    name: "Xóa trang trống PDF",
    shortDescription:
      "Tự động tìm và loại bỏ các trang trắng trong PDF scan hoặc xuất từ phần mềm.",
    nameEn: "Remove Blank PDF Pages",
    shortDescriptionEn:
      "Automatically find and drop blank pages from scanned or exported PDFs.",
    icon: FileMinus,
    available: true,
    category: "document",
    accentColor: "rose",
  },
  {
    slug: "extract-pdf-images",
    name: "Trích ảnh từ PDF",
    shortDescription:
      "Lấy lại các ảnh JPEG nhúng trong PDF nguyên bản, không giảm chất lượng.",
    nameEn: "Extract Images from PDF",
    shortDescriptionEn:
      "Pull embedded JPEG images out of a PDF in their original quality.",
    icon: ImageDown,
    available: true,
    category: "document",
    accentColor: "violet",
  },
  {
    slug: "photo-collage",
    name: "Ghép ảnh",
    shortDescription:
      "Ghép nhiều ảnh thành một ảnh dạng lưới, chỉnh cột, khoảng cách và bo góc.",
    nameEn: "Photo Collage",
    shortDescriptionEn:
      "Combine several photos into one grid image with custom spacing and corners.",
    icon: LayoutGrid,
    available: true,
    category: "image",
    accentColor: "pink",
  },
  {
    slug: "edit-pdf",
    name: "Điền & ghi chữ PDF",
    shortDescription: "Điền form PDF hoặc gõ chữ vào bất kỳ vị trí nào trên trang.",
    nameEn: "Fill & Type on PDF",
    shortDescriptionEn: "Fill in PDF forms or type text anywhere on the page.",
    icon: TextCursorInput,
    available: true,
    category: "document",
    accentColor: "sky",
  },
  {
    slug: "protect-pdf",
    name: "Mật khẩu PDF",
    shortDescription: "Đặt mật khẩu mở file, hoặc gỡ mật khẩu khi bạn đã biết nó.",
    nameEn: "PDF Password",
    shortDescriptionEn: "Lock a PDF with a password, or remove a password you know.",
    icon: LockKeyhole,
    available: true,
    category: "document",
    accentColor: "emerald",
  },
  {
    slug: "scan-document",
    name: "Quét giấy tờ",
    shortDescription: "Chụp giấy tờ, tự nắn thẳng, làm rõ chữ rồi xuất PDF.",
    nameEn: "Scan Document",
    shortDescriptionEn: "Photograph documents, straighten them, and export a clean PDF.",
    icon: Scan,
    available: true,
    category: "document",
    accentColor: "indigo",
  },
  {
    slug: "id-photo-maker",
    name: "Tạo ảnh thẻ",
    shortDescription: "Ảnh 3×4, 4×6 nền trắng hoặc xanh, xếp sẵn tờ in nhiều ảnh.",
    nameEn: "ID Photo Maker",
    shortDescriptionEn:
      "ID and visa photos with a new background and ready-to-print sheets.",
    icon: SquareUserRound,
    available: true,
    category: "ai",
    accentColor: "indigo",
  },
  {
    slug: "redact-pdf",
    name: "Che thông tin PDF",
    shortDescription: "Bôi đen số CCCD, số tài khoản và xóa hẳn nội dung bên dưới.",
    nameEn: "Redact PDF",
    shortDescriptionEn: "Black out sensitive details and remove the content underneath.",
    icon: EyeOff,
    available: true,
    category: "document",
    accentColor: "slate",
  },
];

// 3 tool thường dùng tiếp theo, theo mục đích chứ không theo thứ tự danh sách.
const RELATED_TOOL_SLUGS: Record<string, [string, string, string]> = {
  "compress-image": ["convert-image-format", "crop-resize-image", "images-to-pdf"],
  "convert-image-format": ["compress-image", "crop-resize-image", "images-to-pdf"],
  "remove-background": [
    "blur-background",
    "crop-circle-avatar",
    "image-pipeline-builder",
  ],
  "qr-code-generator": ["watermark-image", "favicon-generator", "images-to-pdf"],
  "merge-pdf": ["organize-pdf", "compress-pdf", "pdf-page-numbers"],
  "crop-resize-image": ["compress-image", "crop-circle-avatar", "image-grid-splitter"],
  "watermark-image": [
    "compress-image",
    "remove-image-metadata",
    "image-pipeline-builder",
  ],
  "images-to-pdf": ["scan-document", "merge-pdf", "compress-pdf"],
  "pdf-to-images": ["extract-pdf-images", "compress-image", "pdf-to-markdown"],
  "extract-text-ocr": ["ocr-pdf", "pdf-to-markdown", "images-to-pdf"],
  "extract-color-palette": ["favicon-generator", "qr-code-generator", "photo-collage"],
  "remove-image-metadata": ["blur-censor-image", "compress-image", "id-photo-kit"],
  "crop-circle-avatar": ["remove-background", "crop-resize-image", "compress-image"],
  "blur-censor-image": ["remove-image-metadata", "blur-background", "remove-logo"],
  "screenshot-frame": ["blur-censor-image", "compress-image", "photo-collage"],
  "image-grid-splitter": ["photo-collage", "crop-resize-image", "watermark-image"],
  "image-pipeline-builder": ["compress-image", "remove-background", "watermark-image"],
  "organize-pdf": ["merge-pdf", "rotate-pdf", "remove-blank-pdf-pages"],
  "rotate-pdf": ["organize-pdf", "crop-pdf", "merge-pdf"],
  "split-pdf": ["organize-pdf", "merge-pdf", "compress-pdf"],
  "crop-pdf": ["rotate-pdf", "organize-pdf", "compress-pdf"],
  "pdf-page-numbers": ["watermark-pdf", "merge-pdf", "organize-pdf"],
  "watermark-pdf": ["protect-pdf", "sign-pdf", "pdf-page-numbers"],
  "sign-pdf": ["edit-pdf", "protect-pdf", "compress-pdf"],
  "pdf-to-markdown": ["ocr-pdf", "extract-pdf-images", "split-pdf"],
  "ocr-pdf": ["pdf-to-markdown", "extract-text-ocr", "compress-pdf"],
  "blur-background": ["remove-background", "blur-censor-image", "upscale-image"],
  "remove-logo": ["upscale-image", "blur-censor-image", "remove-background"],
  "upscale-image": ["remove-logo", "crop-resize-image", "compress-image"],
  "compress-pdf": ["merge-pdf", "split-pdf", "remove-blank-pdf-pages"],
  "id-photo-kit": ["id-photo-maker", "compress-image", "images-to-pdf"],
  "favicon-generator": ["remove-background", "extract-color-palette", "compress-image"],
  "remove-blank-pdf-pages": ["organize-pdf", "compress-pdf", "ocr-pdf"],
  "extract-pdf-images": ["pdf-to-images", "compress-image", "pdf-to-markdown"],
  "photo-collage": ["image-grid-splitter", "crop-resize-image", "compress-image"],
  "scan-document": ["ocr-pdf", "images-to-pdf", "compress-pdf"],
  "id-photo-maker": ["id-photo-kit", "compress-image", "remove-background"],
  "redact-pdf": ["protect-pdf", "ocr-pdf", "compress-pdf"],
  "edit-pdf": ["sign-pdf", "protect-pdf", "merge-pdf"],
  "protect-pdf": ["redact-pdf", "sign-pdf", "compress-pdf"],
};

export function getTool(slug: string): Tool {
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) throw new Error(`Unknown tool "${slug}"`);
  return tool;
}

export function getRelatedTools(slug: string): Tool[] {
  return (RELATED_TOOL_SLUGS[slug] ?? []).map(getTool);
}

export function getAvailableTools() {
  return tools.filter((tool) => tool.available);
}

export const CATEGORY_DISPLAY_NAME: Record<ToolCategory, string> = {
  image: "Xử lý ảnh",
  document: "Xử lý PDF",
  ai: "Trí tuệ nhân tạo (AI)",
  utility: "Tiện ích",
};

export const CATEGORY_DISPLAY_NAME_EN: Record<ToolCategory, string> = {
  image: "Image Tools",
  document: "PDF Tools",
  ai: "Artificial Intelligence (AI)",
  utility: "Utilities",
};

export const POPULAR_TOOL_SLUGS = [
  "remove-logo",
  "blur-background",
  "image-pipeline-builder",
  "pdf-to-markdown",
  "remove-background",
];

export function getPopularTools() {
  return POPULAR_TOOL_SLUGS.map((slug) => tools.find((t) => t.slug === slug)).filter(
    (t): t is Tool => Boolean(t)
  );
}
