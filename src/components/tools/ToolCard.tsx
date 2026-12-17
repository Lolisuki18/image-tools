"use client";

import type { Tool } from "@/lib/tools";
import { Clock, Star } from "lucide-react";
import { toggleFavorite, useFavorites } from "@/lib/favorites";
import { Badge } from "@/components/ui/Badge";
import { getHoverDemoKind } from "@/lib/toolHoverDemo";
import { useLocale } from "@/hooks/useLocale";
import TiltCardShell from "./TiltCardShell";
import ToolCardHoverDemo from "./ToolCardHoverDemo";

const accentMap: Record<string, { icon: string; bg: string; border: string }> = {
  indigo: {
    icon: "text-indigo-600 dark:text-indigo-400",
    bg: "bg-indigo-50 dark:bg-indigo-950/50",
    border: "border-indigo-200/60 dark:border-indigo-500/30",
  },
  sky: {
    icon: "text-sky-600 dark:text-sky-400",
    bg: "bg-sky-50 dark:bg-sky-950/50",
    border: "border-sky-200/60 dark:border-sky-500/30",
  },
  emerald: {
    icon: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    border: "border-emerald-200/60 dark:border-emerald-500/30",
  },
  amber: {
    icon: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/50",
    border: "border-amber-200/60 dark:border-amber-500/30",
  },
  fuchsia: {
    icon: "text-fuchsia-600 dark:text-fuchsia-400",
    bg: "bg-fuchsia-50 dark:bg-fuchsia-950/50",
    border: "border-fuchsia-200/60 dark:border-fuchsia-500/30",
  },
  rose: {
    icon: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-950/50",
    border: "border-rose-200/60 dark:border-rose-500/30",
  },
  orange: {
    icon: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-50 dark:bg-orange-950/50",
    border: "border-orange-200/60 dark:border-orange-500/30",
  },
  violet: {
    icon: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-50 dark:bg-violet-950/50",
    border: "border-violet-200/60 dark:border-violet-500/30",
  },
  pink: {
    icon: "text-pink-600 dark:text-pink-400",
    bg: "bg-pink-50 dark:bg-pink-950/50",
    border: "border-pink-200/60 dark:border-pink-500/30",
  },
  slate: {
    icon: "text-slate-600 dark:text-slate-400",
    bg: "bg-slate-100 dark:bg-slate-800/50",
    border: "border-slate-200/60 dark:border-slate-700/50",
  },
};

const categoryLabel: Record<string, string> = {
  image: "Ảnh",
  document: "PDF",
  ai: "AI",
  utility: "Tiện ích",
};

const categoryLabelEn: Record<string, string> = {
  image: "Image",
  document: "PDF",
  ai: "AI",
  utility: "Utility",
};

const categoryStyles: Record<string, string> = {
  image:
    "bg-indigo-50 text-indigo-700 border-indigo-200/60 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60",
  document:
    "bg-rose-50 text-rose-700 border-rose-200/60 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60",
  ai: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/60 dark:bg-fuchsia-950/60 dark:text-fuchsia-300 dark:border-fuchsia-800/60",
  utility:
    "bg-amber-50 text-amber-700 border-amber-200/60 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
};

const categoryGlow: Record<string, string> = {
  image: "hover:glow-indigo dark:hover:border-indigo-500/30",
  document: "hover:glow-rose dark:hover:border-rose-500/30",
  ai: "hover:glow-fuchsia dark:hover:border-fuchsia-500/30",
  utility: "hover:glow-amber dark:hover:border-amber-500/30",
};

const categoryAccentBar: Record<string, string> = {
  image: "from-indigo-500 via-indigo-400 to-blue-400",
  document: "from-rose-500 via-rose-400 to-orange-400",
  ai: "from-fuchsia-500 via-fuchsia-400 to-pink-400",
  utility: "from-amber-500 via-amber-400 to-orange-400",
};

export default function ToolCard({ tool }: { tool: Tool }) {
  const locale = useLocale();
  const Icon = tool.icon;
  const accent = accentMap[tool.accentColor] ?? accentMap.indigo;
  const label = locale === "en" ? categoryLabelEn : categoryLabel;
  const isFavorite = useFavorites().includes(tool.slug);

  const inner = (
    <>
      {/*  Category badge (top-right) */}
      <span
        className={`absolute right-4 top-4 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${categoryStyles[tool.category] ?? "bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"}`}
      >
        {label[tool.category] ?? tool.category}
      </span>

      {/*  Icon (có hiệu ứng ánh sáng lướt qua khi hover) */}
      <span
        className={`relative mb-4 flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border ${accent.bg} ${accent.border} transition-transform duration-300 group-hover:scale-110`}
      >
        <Icon size={26} className={accent.icon} />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full dark:via-white/15"
        />
      </span>

      {/* Text */}
      <div className="flex-1">
        <h3 className="pr-14 font-semibold text-slate-900 transition-colors duration-200 group-hover:text-primary dark:text-white dark:group-hover:text-blue-400">
          {locale === "en" ? tool.nameEn : tool.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {locale === "en" ? tool.shortDescriptionEn : tool.shortDescription}
        </p>
      </div>

      {/* Footer */}
      {!tool.available && (
        <div className="mt-4">
          <Badge variant="default" className="animate-pulse gap-1">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {locale === "en" ? "Coming soon" : "Sắp ra mắt"}
          </Badge>
        </div>
      )}

      {tool.available && (
        <p className="mt-4 flex items-center gap-1 text-xs font-semibold text-primary opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 dark:text-blue-400">
          {locale === "en" ? "Use now →" : "Dùng ngay →"}
        </p>
      )}
    </>
  );

  if (!tool.available) {
    return (
      <TiltCardShell className="group relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 opacity-55 dark:border-slate-800 dark:bg-[#111726]">
        {inner}
      </TiltCardShell>
    );
  }

  const glow =
    categoryGlow[tool.category] ?? "hover:glow-primary dark:hover:border-blue-500/30";
  const accentBar =
    categoryAccentBar[tool.category] ?? "from-primary via-blue-400 to-sky-400";

  const displayName = locale === "en" ? tool.nameEn : tool.name;

  return (
    <div className="relative h-full">
      <TiltCardShell
        href={`/${tool.slug}`}
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/20 hover:shadow-xl dark:border-slate-800/80 dark:bg-[#111726] ${glow}`}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-0 transition-opacity duration-300 group-hover:opacity-60 dark:bg-grid-pattern-dark"
        />

        <ToolCardHoverDemo
          kind={getHoverDemoKind(tool.slug)}
          accentColor={tool.accentColor}
          className="absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />

        <span
          aria-hidden
          className={`absolute inset-x-0 top-0 h-0.5 scale-x-0 bg-gradient-to-r ${accentBar} opacity-0 transition-all duration-300 group-hover:scale-x-100 group-hover:opacity-100`}
        />

        {inner}
      </TiltCardShell>
      <button
        type="button"
        aria-pressed={isFavorite}
        aria-label={
          locale === "en"
            ? `${isFavorite ? "Remove from" : "Add to"} favorites: ${displayName}`
            : `${isFavorite ? "Bỏ yêu thích" : "Yêu thích"}: ${displayName}`
        }
        onClick={() => toggleFavorite(tool.slug)}
        className={`absolute bottom-3 right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
          isFavorite
            ? "text-amber-500"
            : "text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800"
        }`}
      >
        <Star size={17} fill={isFavorite ? "currentColor" : "none"} />
      </button>
    </div>
  );
}
