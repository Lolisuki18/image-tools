import type { LucideIcon } from "lucide-react";

export type ToolFeature = {
  icon: LucideIcon;
  title: string;
  description: string;
  color?: "primary" | "emerald" | "amber" | "fuchsia" | "rose";
};

const colorMap: Record<NonNullable<ToolFeature["color"]>, string> = {
  primary: "bg-blue-50 text-primary dark:bg-blue-950/60 dark:text-blue-400",
  emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
  fuchsia: "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950/60 dark:text-fuchsia-400",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400",
};

export default function ToolFeatureGrid({ features }: { features: ToolFeature[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 pt-2 sm:grid-cols-3">
      {features.map((f) => (
        <div key={f.title} className="space-y-2">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${colorMap[f.color ?? "primary"]}`}
            >
              <f.icon size={16} />
            </span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {f.title}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {f.description}
          </p>
        </div>
      ))}
    </div>
  );
}
