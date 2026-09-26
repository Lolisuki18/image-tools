import React from "react";

const variantStyles = {
  default: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border dark:border-emerald-800/40",
  warning: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 dark:border dark:border-amber-800/40",
  info:    "bg-primary-light text-primary dark:bg-indigo-950/60 dark:text-indigo-300 dark:border dark:border-indigo-800/40",
  danger:  "bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400 dark:border dark:border-red-800/40",
} as const;

type BadgeProps = React.ComponentProps<"span"> & {
  variant?: keyof typeof variantStyles;
};

export function Badge({ variant = "default", className = "", ...props }: BadgeProps) {
  const base =
    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium";

  return (
    <span
      className={`${base} ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
}
