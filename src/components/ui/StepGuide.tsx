import type { LucideIcon } from "lucide-react";

export type GuideStep = {
  icon: LucideIcon;
  title: string;
  description: string;
};

type StepGuideProps = {
  steps: GuideStep[];
  title?: string;
};

/** "Hướng dẫn sử dụng" dạng timeline ngang (desktop) / danh sách dọc đánh số
 * (mobile) — dùng cho các trang tool chính thay cho <ol> liệt kê thuần văn bản. */
export default function StepGuide({ steps, title = "Hướng dẫn sử dụng" }: StepGuideProps) {
  return (
    <section className="mt-10 space-y-5">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>

      {/* Desktop — timeline ngang có đường nối */}
      <div className="relative hidden sm:flex sm:justify-between sm:gap-4">
        <div
          aria-hidden
          className="absolute left-[10%] right-[10%] top-5 h-0.5 bg-slate-200 dark:bg-slate-700"
        />
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <div key={step.title} className="relative flex flex-1 flex-col items-center px-2 text-center">
              <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-white shadow-md shadow-primary/20 ring-4 ring-[var(--color-surface)]">
                {index + 1}
              </span>
              <Icon size={18} className="mt-2 text-primary dark:text-blue-400" />
              <h3 className="mt-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {step.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {step.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Mobile — danh sách dọc đánh số */}
      <ol className="space-y-4 sm:hidden">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <li key={step.title} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                {index + 1}
              </span>
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  <Icon size={14} className="text-primary dark:text-blue-400" />
                  {step.title}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {step.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
