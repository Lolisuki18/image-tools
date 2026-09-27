import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Tool } from "@/lib/tools";
import ToolCard from "@/components/tools/ToolCard";
import AdSlot from "@/components/ads/AdSlot";

export default function RelatedToolsSection({ tools }: { tools: Tool[] }) {
  if (tools.length === 0) return null;

  return (
    <section className="mt-16">
      {/* Vị trí quảng cáo an toàn, không cản trở thao tác xử lý ảnh của tool */}
      <AdSlot className="mb-10" />

      <div className="border-t border-slate-200 pt-10 dark:border-slate-800">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Khám phá thêm công cụ khác
          </h2>
          <Link
            href="/#tools-explorer"
            className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-dark dark:text-blue-400 dark:hover:text-blue-300 sm:flex"
          >
            Xem tất cả <ArrowRight size={14} />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
        <Link
          href="/#tools-explorer"
          className="mt-5 flex items-center justify-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-dark dark:text-blue-400 dark:hover:text-blue-300 sm:hidden"
        >
          Xem tất cả công cụ <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}
