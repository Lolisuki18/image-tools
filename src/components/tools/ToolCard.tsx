import Link from "next/link";
import type { Tool } from "@/lib/tools";
import { Badge } from "@/components/ui/Badge";

export default function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;

  const inner = (
    <>
      {/* Icon */}
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary-light to-violet-100 text-primary transition-all duration-200 group-hover:from-primary group-hover:to-primary-dark group-hover:text-white group-hover:shadow-md">
        <Icon size={22} />
      </span>

      <div className="mt-4 flex-1">
        <h3 className="font-semibold text-slate-900">{tool.name}</h3>
        <p className="mt-1 text-sm text-slate-500">{tool.shortDescription}</p>
      </div>

      {!tool.available && (
        <div className="mt-3">
          <Badge variant="default" className="animate-pulse">
            🕐 Sắp ra mắt
          </Badge>
        </div>
      )}

      {tool.available && (
        <p className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          Dùng ngay →
        </p>
      )}
    </>
  );

  if (!tool.available) {
    return (
      <div className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 opacity-60">
        {inner}
      </div>
    );
  }

  return (
    <Link
      href={`/${tool.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10"
    >
      {/* Top accent bar */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-primary to-violet-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />
      {inner}
    </Link>
  );
}
