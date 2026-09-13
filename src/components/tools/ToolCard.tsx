import Link from "next/link";
import type { Tool } from "@/lib/tools";

export default function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;

  const content = (
    <>
      <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white">
        <Icon size={22} />
      </span>
      <h3 className="mt-4 font-semibold text-slate-900">{tool.name}</h3>
      <p className="mt-1 text-sm text-slate-500">{tool.shortDescription}</p>
      {!tool.available && (
        <span className="mt-3 inline-block w-fit rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
          Sắp ra mắt
        </span>
      )}
    </>
  );

  if (!tool.available) {
    return (
      <div className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 opacity-70">
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/${tool.slug}`}
      className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md"
    >
      {content}
    </Link>
  );
}
