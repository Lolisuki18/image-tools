import Link from "next/link";
import { ChevronRight, Home, ShieldCheck } from "lucide-react";

interface ToolBreadcrumbProps {
  toolName: string;
  categoryName?: string;
}

export default function ToolBreadcrumb({ toolName, categoryName }: ToolBreadcrumbProps) {
  return (
    <nav className="mb-6 flex flex-wrap items-center justify-between gap-y-2 text-xs text-slate-500">
      <div className="flex items-center gap-1.5">
        <Link 
          href="/" 
          className="flex items-center gap-1 font-medium text-slate-500 transition-colors hover:text-primary"
        >
          <Home size={13} />
          <span>Trang chủ</span>
        </Link>
        <ChevronRight size={13} className="text-slate-300" />
        {categoryName && (
          <>
            <span className="font-medium text-slate-400">{categoryName}</span>
            <ChevronRight size={13} className="text-slate-300" />
          </>
        )}
        <span className="font-semibold text-slate-800">{toolName}</span>
      </div>

      <div className="flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        <ShieldCheck size={12} className="text-emerald-600" />
        <span>100% Client-side</span>
      </div>
    </nav>
  );
}
