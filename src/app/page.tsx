import ToolCard from "@/components/tools/ToolCard";
import { tools } from "@/lib/tools";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Công cụ xử lý ảnh & file trực tuyến, miễn phí
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600">
          Xử lý ảnh và file ngay trên trình duyệt của bạn — nhanh, riêng tư, không cần
          upload lên bất kỳ máy chủ nào.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </div>
  );
}
