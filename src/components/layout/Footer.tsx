import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          © {year} Hub Xử Lý Ảnh. Mọi công cụ chạy trực tiếp trên trình duyệt của bạn.
        </p>
        <div className="flex gap-4">
          <Link href="/gioi-thieu" className="hover:text-blue-600">
            Giới thiệu
          </Link>
          <Link href="/chinh-sach-bao-mat" className="hover:text-blue-600">
            Chính sách bảo mật
          </Link>
        </div>
      </div>
    </footer>
  );
}
